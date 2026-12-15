---
name: refresh-books
description: >-
  Runbook for updating the Books tab in Ranked: discovering newly awarded,
  nominated, and chart-topping books across 60+ venues, scraping Goodreads,
  Amazon, and Audible ratings in Chrome, rebuilding the 6-month Current window,
  fetching covers, validating data, and committing/pushing to publish on GitHub Pages.
  Use when asked to refresh books, search for nominated/awarded books, or
  update Current books.
---

# Refresh Books & Book Award Discovery

Use this runbook whenever refreshing book ratings, searching for newly nominated/awarded books, or rebuilding the Books `Current` (`N`) window in [data/books.json](../../../data/books.json).

## Run Modes & Inclusion Rules

- **Quick Refresh (~5 min):** Refresh Amazon Charts `cw` weeks, Goodreads Popular releases for recent months, newly announced major prizes (with prior-year lookback), and rebuild Current (`N`).
- **Full Sweep (~15 min):** Check all 60+ venues in [references/sources.md](./references/sources.md), refresh stale/missing ratings on existing works (`tools/browser.mjs`), expand Modern (`M`), and rebuild Current (`N`).
- **Inclusion Bar:**
  - Always include **major prize winners** with `>= 2` rating sites.
  - Non-winning nominees, longlists, and chart/community picks should generally have weighted score **`>= 4.45`** or strong multi-venue consensus (≥2 sources) so `Modern` stays curated.
  - **Year Convention:** Use first English/US publication year for translated works (`y`) matching Goodreads, and **ceremony year** for awards (`aw`).

---

## Step 1 — Discover Awards, Nominations, & Charts

Check the 60+ venues in [references/sources.md](./references/sources.md), remembering the **Prior-Year Lookback Rule** (spring/summer prizes honor `YYYY-1` and `YYYY-2` books already in `data/books.json`, not just `YYYY` books).

1. **Web search** for winners and shortlists/finalists across literary, SFF/LitRPG, mystery/thriller, romance, nonfiction/business/science, youth, and audiobook prizes.
2. **Generate Chrome discovery scripts** (read-only):
   ```sh
   node .agents/skills/refresh-books/scripts/make-scrapers.mjs --discover --year <YYYY> --months <m1,m2,...>
   ```
   - Run `.cache/discover-grc.js` on `goodreads.com/choiceawards/best-books-<YYYY>` (all 15 Goodreads Choice categories).
   - Run `.cache/discover-gr-popular.js` on `goodreads.com` (after priming `/book/show/<id>`).
   - Run `.cache/discover-amz-charts.js` on `amazon.com/charts` (dynamically uses dated `/charts/<YYYY-MM-DD>/...` URLs; see [references/scraping.md](./references/scraping.md)).
3. Cross-check against `data/books.json` by `(normalized title, author surname)` and `ids.gr`: upgrade `(nominee)` badges when winners are announced, update `cw` on existing Amazon Charts perennials, and build `.cache/candidates.json` for missing standouts.

## Step 2 — Scrape Ratings in Chrome (Read-Only)

Generate parallel Goodreads, Amazon, and Audible scrapers (never sign in, never submit forms, and **never bypass CAPTCHAs** — stop and report if challenged):

```sh
node .agents/skills/refresh-books/scripts/make-scrapers.mjs .cache/candidates.json
```

1. Open three tabs via `chrome-devtools` MCP (`goodreads.com` primed on a `/book/show/<id>` page, `amazon.com`, `audible.com`) and run `.cache/scrape-gr.js`, `.cache/scrape-amz.js`, and `.cache/scrape-aud.js` in parallel.
2. Poll `window.__rankedJob.done + '/' + window.__rankedJob.total` (Goodreads extracts `rating`, `count`, `grId`, exact `pubDate`, and `coverUrl`). See [references/scraping.md](./references/scraping.md) for fallback tricks on short titles, diacritics, pen names, and UK-vs-US titles.
3. For missing or stale existing books, also run `node tools/browser.mjs books gr --stale 60` (and `--list N --stale 1` for Current across `gr`, `amz`, `aud`).

## Step 3 — Apply Data, Badge, & Series Rules

1. **Award badges (`ranking.js:93`, `index.html:359`):** Suffix every non-winning shortlist/finalist with **`(nominee)`** — never `(finalist)` or `(shortlist)`.
2. **Special editions:** *Harry Potter* uses **Jim Dale** on Audible; *Dracula* (`dracula-2026`) uses the **Audible Original**; manually guard *Wuthering Heights* (Amazon), *East of Eden* (Amazon), and *The Diary of a Young Girl* (Audible).
3. **Current (`N`) & Series:**
   - Roll `current` to `[today - 6 months, today]`.
   - Series in both `M` and `N` use a `-cur` series ID in `N` with `· New` on the new entry's `no`; delete aged-out `-cur` series when rolling forward.
   - Rank eligible in-window works/series with `rankList('books', ...)` and keep the top 25–30 in `lists.N`.
   - Promote notable aged-out `N` titles into `lists.M` (or remove non-notable ones cleanly from `works` along with their unused covers) so zero works are unlisted.

## Step 4 — Fetch Covers & Write Summaries

1. Fetch and convert covers (`112×168` WebP via Open Library + Goodreads fallback):
   ```sh
   node .agents/skills/refresh-books/scripts/fetch-covers.mjs .cache/candidates.json .cache/search-gr.json
   ```
2. Write crisp, original, 1–2 sentence spoiler-free summaries (`sum`) and assign genres matching `FAMILIES.books` in [index.html](../../../index.html).
3. Merge via `node tools/apply.mjs` / `save('books', d)` from [tools/lib.mjs](../../../tools/lib.mjs).

## Step 5 — Validate & Verify

1. **Book invariants validator:**
   ```sh
   node .agents/skills/refresh-books/scripts/validate-books.mjs
   ```
   Must print `books validation OK` (catches `(finalist)`/`(shortlist)` bugs, `Other` genres, standalone series members, duplicates, missing covers, `<2` sites).
2. **Repo-wide check & diff:**
   - `node tools/check.mjs` → must exit `0`, print `OK`, zero `STALE` on `books`, ~100% Goodreads coverage, zero thin works, zero newly unused book covers.
   - `node tools/diff.mjs` → review rank changes; if `#1` Modern book changed, update [tools/og.html](../../../tools/og.html) and run [tools/render-images.sh](../../../tools/render-images.sh).
3. **Local browser check & hygiene:** Preview via `python3 -m http.server` in Chrome (desktop & mobile: Modern, Current, All, Year, `Has awards`, Genre filter, series expansion, HTTP 200 covers, 0 console errors), then stop the temporary server and close any temporary scraping Chrome tabs.

## Step 6 — Publish to GitHub Pages (Commit & Push)

When verified changes are done (unless the user explicitly asked not to):
1. Check `git status -s` and stage **only** the intentional changed/added files (avoid blind `git add -A` if unrelated untracked files exist in `covers/`).
2. Commit with a clear summary and run `git push origin main` so GitHub Pages (`https://aharita.github.io/entertainment/`) updates live.
3. Verify `git log -n 1 --oneline` and `git status -s` (and optionally spot-check the live URL after Pages builds).
