'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { collect } = require('./collect-reviews.cjs');

const review = (id, score, updated = '2026-03-04') => ({
  id, score, updated, version: '2', title: 'Example', text: 'A test review',
  userName: 'private', userUrl: 'private',
});

async function run(reviews, ids = ['12']) {
  const rows = [], calls = [], pauses = [];
  const store = {
    sort: { RECENT: 'mostRecent' },
    reviews: opts => { calls.push(opts); return reviews(opts); },
  };
  const code = await collect('gb', ids, store, row => rows.push(row), ms => pauses.push(ms));
  return { rows, calls, pauses, code };
}

test('keeps all scores, counts low scores after deduplication, preserves evidence without profiles', async () => {
  const { rows, calls, pauses, code } = await run(({ page }) => [
    [review('1', 1), review('2', 2), review('3', 3)],
    [review('1', 5, '2026-03-05'), review('4', 1)], [],
  ][page - 1]);
  assert.equal(code, 0);
  assert.deepEqual(calls.map(c => [c.id, c.country, c.page, c.sort]), [
    ['12', 'gb', 1, 'mostRecent'], ['12', 'gb', 2, 'mostRecent'], ['12', 'gb', 3, 'mostRecent'],
  ]);
  assert.deepEqual(pauses, [1000, 1000]);
  const [row] = rows;
  assert.equal(row.stop, 'empty-page');
  assert.equal(row.duplicates, 1);
  assert.equal(row.total, 4);
  assert.equal(row.low, 2);
  assert.equal(row.reviews[0].page, 2);
  assert.equal(row.reviews[0].score, 5);
  assert.doesNotMatch(JSON.stringify(row), /private/);
});

test('caps each feed at ten pages and keeps review IDs separate across apps', async () => {
  const ids = Array.from({ length: 20 }, (_, i) => String(i + 1));
  const { rows, calls, code } = await run(({ page }) => [review(page, 2)], ids);
  assert.equal(code, 0);
  assert.equal(calls.length, 200);
  assert.deepEqual(rows.map(r => r.appId), ids);
  assert.ok(rows.every(r => r.total === 10 && r.pages === 10 && r.stop === 'page-limit'));
});

test('preserves partial results and stops all further requests on rate limiting', async () => {
  const { code, rows, calls } = await run(({ page }) => {
    if (page === 1) return [review('7', 2)];
    throw { response: { statusCode: 429 } };
  }, ['555', '666']);
  assert.equal(code, 2);
  assert.equal(calls.length, 2);
  assert.equal(rows[0].total, 1);
  assert.equal(rows[0].httpStatus, 429);
  assert.equal(rows[0].failedPage, 2);
  assert.equal(rows[1].stop, 'not-requested');
});

test('distinguishes malformed records, failed apps and empty feeds', async () => {
  const { code, rows } = await run(({ id, page }) => {
    if (id === '1') throw new Error('network failure');
    if (id === '2' && page === 1) return [review('7', 0), review('9', 3, 'bad date'), null];
    return [];
  }, ['1', '2', '3']);
  assert.equal(code, 2);
  assert.equal(rows[0].stop, 'request-failed');
  assert.equal(rows[1].skipped, 3);
  assert.equal(rows[2].stop, 'empty-first-page');
  assert.equal(rows[2].total, 0);
});

test('a first empty response cannot establish review coverage', async () => {
  const { code, rows } = await run(() => []);
  assert.equal(code, 2);
  assert.equal(rows[0].stop, 'empty-first-page');
});

test('blank bodies count toward ratings but cannot support a complaint', async () => {
  const { code, rows: [row] } = await run(({ page }) => page === 1 ? [
    { ...review('1', 1), text: '  \n ' },
    { ...review('2', 5), text: '' },
    review('3', 2),
  ] : []);
  assert.equal(code, 0);
  assert.equal(row.stop, 'empty-page');
  assert.equal(row.total, 3);
  assert.equal(row.low, 2);
  assert.equal(row.textless, 2);
  assert.equal(row.usableLow, 1);
});

test('invalid input makes no requests', async () => {
  let called = false;
  const reviews = () => { called = true; return []; };
  for (const ids of [[], ['1', '1'], ['123', 'bad'], Array.from({ length: 21 }, (_, i) => String(i + 1))]) {
    await assert.rejects(run(reviews, ids), /Usage/);
  }
  await assert.rejects(collect('invalid', ['12'], { reviews }, () => {}), /Usage/);
  assert.equal(called, false);
});
