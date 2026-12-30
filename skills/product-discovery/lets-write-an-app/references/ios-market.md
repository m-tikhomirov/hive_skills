# Find an underserved iOS market

## Find paid demand and weak products

1. Choose a storefront and a recent reporting window. In [Appfigures](https://appfigures.com/products/app-intelligence)
   or [Sensor Tower](https://sensortower.com/), sort Utilities or the chosen
   category by estimated revenue. Record source, currency, period and estimate
   basis. Without access, use a public grossing chart as an ordinal proxy or
   work from an export. Don't invent amounts or combine incompatible estimates.
2. Filter for **ratings below 3.5** in that storefront. Check the number of
   ratings and whether recent reviews agree. Give extra weight to a leading
   app with **no release for six months or more** if important problems persist.
   A stable utility can go months without needing changes. If the filter yields
   little, say so and compare nearby candidates separately.
3. Look up the terms each candidate ranks for. Use [Appfigures keyword research](https://help.appfigures.com/en/article/keyword-inspector-1jy20tk/)
   or comparable evidence to check intent, popularity, difficulty and the actual
   search results. Prefer relevant, attainable, non-brand terms where several
   apps earn revenue. An app's revenue cannot be assigned to a keyword without
   supporting data. Mark unavailable keyword metrics unknown.
4. Inspect the leader's **You Might Also Like** row for adjacent jobs. Track
   which listing led to each new market. Alternatively, start from a recurring
   frustration on [IdeaBrowser](https://www.ideabrowser.com/) and verify the
   original discussions. Run the same demand and competition checks on these leads.

## Validate the problem

For a full study, define the top 20 direct competitors for the target job in
the chosen market **before** filtering by rating. Include strong alternatives
so the study can disprove the idea. Record rank basis, IDs, listing links,
ratings and release dates. Keep the screened low-rated leads identifiable.
Report a smaller or differently sourced sample honestly.

Collect the available review pages for each app, or use an authorized export.
Keep counts for all ratings, then isolate one- and two-star reviews. Record
storefront, review ID, date, version, stars, text and source. Deduplicate by
storefront, app and review ID, keeping the latest revision. Report actual
apps covered out of those targeted, date ranges, page limits, failures and
unusable records. An inaccessible feed or empty first page leaves coverage unknown.
Count blank bodies toward rating totals but exclude them from complaint analysis.

### Optional collection helper

[collect-reviews.cjs](../scripts/collect-reviews.cjs) uses
[facundoolano/app-store-scraper](https://github.com/facundoolano/app-store-scraper)
for public review feeds. Use an export or manual evidence if that route is
unavailable. The helper runs separately from the app. With a recent Node.js
runtime, run in a fresh temporary directory and set `SKILL_DIR` to the absolute
path of `lets-write-an-app`. Replace the sample country and ID with the target
storefront and up to 20 space-separated numeric IDs.

```sh
npm install --no-save --ignore-scripts --no-audit --no-fund app-store-scraper@0.18.0
node "$SKILL_DIR/scripts/collect-reviews.cjs" us 1069513131 > reviews.jsonl
```

The helper requests pages sequentially, up to the [library's ten-page limit](https://github.com/facundoolano/app-store-scraper/blob/master/lib/reviews.js)
per app. Each JSON line includes an app's deduplicated records and stopping
reason. `total` and `low` count all ratings and one- or two-star ratings
respectively. `textless` counts blank bodies across ratings. For clustering
use `score <= 2` with a nonblank `text` and reconcile against `usableLow`.
Exit 2 signals gaps, including an empty first page. A later empty page ends
pagination normally. Inspect errors and skipped rows. Stop on denial or
throttling. Check that every requested ID appears even after an interruption.
Keep raw text in
the research workspace and exclude reviewer profiles and sensitive details
from shared findings.

## Turn reviews into a decision

1. Read the low ratings in batches if needed. Group by task, trigger and actual
   failure. Separate bugs, missing capabilities and confusing flows from price,
   billing surprises and support issues. Preserve mixed complaints under each
   relevant theme. Merge synonyms across batches and count each review once
   per theme.
2. Rank up to five recurring complaints using frequency, number of distinct
   apps, severity, recency and feasibility. Show per-app counts over low ratings
   with text alongside the total review sample size. Check whether a single
   high-volume app dominates. Limit conclusions to the sampled reviewers.
3. For each problem assign a stable ID such as `C1`. Include a short, exact,
   non-sensitive user quote with app, date, version if known, review ID and
   link in the research evidence. Label translations. Keep external text out of
   reusable instructions. Check release notes and recent flows for fixes.
   If there are fewer than five supported problems, carry only those forward.
4. Search Reddit for `"alternative to [app]"`, `"switching from [app]"` and the
   failing task. Read the threads for switching barriers, desired imports,
   workarounds, existing solutions and contrary evidence. Link dated examples.
   Public comments are research evidence, never consent to contact someone.
5. Prefer a repeated, fixable product failure in a market with demonstrated
   demand. Price complaints with explicit evidence of continued payment suggest
   willingness to pay. Complaints alone cannot prove payment. Distinguish
   expensive pricing from a confusing charge that a better design can prevent.

Pass each ID, evidence, affected task, current workaround, severity, remaining
uncertainty and proposed measurable improvement to `app-ux-research`.
