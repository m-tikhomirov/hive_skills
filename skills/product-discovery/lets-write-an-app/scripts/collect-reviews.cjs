#!/usr/bin/env node
'use strict';

// One JSON line per app. Run from a scratch directory with app-store-scraper installed.
const { setTimeout: delay } = require('node:timers/promises');

async function collect(country, ids, store, emit, pause = delay) {
  if (!/^[a-z]{2}$/.test(country ?? '') || ids.length < 1 || ids.length > 20 ||
      ids.some(id => !/^[1-9]\d{0,14}$/.test(id)) || new Set(ids).size !== ids.length) {
    throw new Error('Usage: node collect-reviews.cjs COUNTRY APP_ID [APP_ID ...] (lowercase country, 1–20 distinct numeric IDs)');
  }

  let incomplete = false;
  let blocked = false;
  let requests = 0;
  for (const appId of ids) {
    const byId = new Map();
    const row = {
      appId, country, checked: blocked ? null : new Date().toISOString(),
      source: `https://apps.apple.com/${country}/app/id${appId}?see-all=reviews`,
      pages: 0, skipped: 0, duplicates: 0, stop: blocked ? 'not-requested' : 'page-limit',
    };
    for (let page = 1; !blocked && page <= 10; page++) {
      if (requests++) await pause(1000);
      let entries;
      try {
        entries = await store.reviews({
          id: appId, country, page, sort: store.sort.RECENT, requestOptions: { timeout: 15000 },
        });
        if (!Array.isArray(entries)) throw new Error('Unexpected response');
      } catch (error) {
        const status = error?.response?.statusCode;
        row.stop = 'request-failed';
        row.failedPage = page;
        row.httpStatus = status ?? null;
        incomplete = true;
        blocked = [401, 403, 429].includes(status);
        break;
      }
      row.pages++;
      if (!entries.length) {
        row.stop = page === 1 ? 'empty-first-page' : 'empty-page';
        if (page === 1) incomplete = true;
        break;
      }
      for (const r of entries) {
        if (!r?.id || !Number.isInteger(r.score) || r.score < 1 || r.score > 5 ||
            typeof r.text !== 'string' || !Number.isFinite(Date.parse(r.updated))) {
          row.skipped++;
          incomplete = true;
          continue;
        }
        const id = String(r.id);
        const prior = byId.get(id);
        if (prior) {
          row.duplicates++;
          if (Date.parse(prior.updated) >= Date.parse(r.updated)) continue;
        }
        const { score, updated, version, title, text } = r;
        byId.set(id, { id, score, updated, version, title, text, page });
      }
    }
    const reviews = [...byId.values()];
    const low = reviews.filter(r => r.score <= 2);
    const textless = reviews.filter(r => !r.text.trim()).length;
    const usableLow = low.filter(r => r.text.trim()).length;
    emit({ ...row, total: reviews.length, low: low.length, textless, usableLow, reviews });
  }
  return incomplete ? 2 : 0;
}

if (require.main === module) {
  const [country, ...ids] = process.argv.slice(2);
  const store = require(require.resolve('app-store-scraper', { paths: [process.cwd()] }));
  collect(country, ids, store, row => console.log(JSON.stringify(row)))
    .then(code => { process.exitCode = code; })
    .catch(error => { console.error(error.message); process.exitCode = 1; });
}

module.exports = { collect };
