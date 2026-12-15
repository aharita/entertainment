---
name: refresh-books
description: >-
  Runbook for updating the Books tab in Ranked: discovering newly awarded,
  nominated, and chart-topping books across 35+ venues, scraping Goodreads,
  Amazon, and Audible ratings in Chrome, rebuilding the 6-month Current window,
  fetching covers, verifying data, and committing/pushing to publish on GitHub Pages.
  Use when asked to refresh books, search for nominated/awarded books, or
  update Current books.
---

# Refresh Books & Book Award Discovery

Use this runbook whenever refreshing book ratings, searching for newly nominated/awarded books, or rebuilding the Books `Current` (`N`) window in [data/books.json](../../../data/books.json).

## Step 1 — Discover Awards, Nominations, & Charts

Check all 35+ award, nomination, bookseller, library, and chart venues cataloged in [references/sources.md](./references/sources.md).

1. **Web search** all annual prizes and best-of lists for the target cycle (winners **and** finalists/shortlists).
2. **Live Chrome discovery scrapes** (read-only on open tabs):
   - **Goodreads Choice Awards**: open `https://www.goodreads.com/choiceawards/best-books-<YYYY>` and fetch all 15 category pages (`/choiceawards/readers-favorite-*-<YYYY>`) to extract every nominee's Goodreads book ID (`show/(\d+)`), vote total, and #1 winner.
   - **Goodreads Popular Releases**: fetch `/book/popular_by_date/<YYYY>/<M>` for each month in the 6-month Current window (`__NEXT_DATA__` `apolloState` holds title, author, `averageRating`, `ratingsCount`, and `publicationTime`).
   - **Amazon Charts**: open `https://www.amazon.com/charts` and fetch `/charts/<YYYY-MM-DD>/mostread|mostsold/fiction|nonfiction` (`.kc-rank-card` gives rank, title, author, and `weeks on the list` for `cw`).
3. Cross-check discovered books against [data/books.json](../../../data/books.json) by normalized title + author surname and `ids.gr`:
   - Upgrade any existing `(nominee)` badges when winners are announced, and add missed nominee/winner badges and higher `cw` counts.
   - Queue missing standout books (minimum 2 rating sites; keep all major prize winners with ≥2 sites).

## Step 2 — Scrape Ratings in Chrome (Read-Only)

Open three tabs (`goodreads.com`, `amazon.com`, `audible.com`) via `chrome-devtools` MCP and run parallel background `fetch()` loops (never sign in, never submit forms, and **never bypass a CAPTCHA/bot challenge** — stop and report if challenged):

- **Goodreads AWS WAF priming**: Before running same-origin `fetch()` batches on Goodreads, navigate the Goodreads tab to any `/book/show/<id>` page so Chrome holds a valid `aws-waf-token` cookie. Always pass `{ signal: AbortSignal.timeout(12000) }` and break cleanly on `status === 202`.
- **Polite delays**: Goodreads `450–800ms`, Audible `500–850ms`, Amazon `1500–2200ms`.
- **What to extract**:
  - Goodreads: `rating`, `count`, `grId`, exact `pubDate` (`__NEXT_DATA__` `details.publicationTime` → `YYYY-MM-DD`), and `coverUrl` (`ld+json` `image` or `og:image`).
  - Amazon (`/s?k=<title>+<author>&i=stripbooks`) and Audible (`/search?keywords=<title>+<author>`): follow the selectors and matching logic in [tools/browser.mjs](../../../tools/browser.mjs) (most-rated matching title + author surname).
- **Fill missing & stale existing works**: Run `node tools/browser.mjs books gr --stale 60` (targets missing/old Goodreads entries) and refresh Current (`--list N --stale 1`) on `gr`, `amz`, and `aud`.

## Step 3 — Apply Data, Badge, & Series Rules

Watch these repo-specific invariants in [ranking.js](../../../ranking.js) and [index.html](../../../index.html):

1. **Award badge naming (`ranking.js:93`, `index.html:359`)**:
   - The UI checks `/nominee|nomination/i.test(a) && !/^Won/.test(a)`.
   - **Always** suffix non-winning shortlists, finalists, and nominations with **`(nominee)`** (e.g., `"Booker Prize 2026 (nominee)"`). **Never** write `(finalist)` or `(shortlist)`, or the UI will style it as a gold winner badge.
   - Use **ceremony year** (e.g., a 2025 book winning a 2026 Pulitzer/Hugo/Nebula gets `2026`).
2. **Special editions & ID quirks**:
   - *Harry Potter* uses **Jim Dale** on Audible.
   - *Dracula* uses the **Audible Original** on Audible and has work ID `dracula-2026`.
   - Manually verify primary editions when refreshing *Wuthering Heights* (Amazon), *East of Eden* (Amazon), and *The Diary of a Young Girl* (Audible).
3. **Current window (`N`) & Series**:
   - Roll `current` in [data/books.json](../../../data/books.json) to `[today - 6 months, today]` (`from`, `to`, `about`).
   - Group continuing story series once (ranked by best entry). If a series in `M` has a new book in the Current window, keep a `-cur` copy in `series` for `lists.N` with `· New` on the new entry's `no` label; delete aged-out `-cur` series (`delete d.series['...-cur']`) when the new book leaves the window.
   - Rank eligible Current-window entries using `rankList('books', ...)` from [ranking.js](../../../ranking.js) and keep the top 25–30 in `lists.N`.
   - Promote notable aged-out `N` titles into `lists.M` (or remove non-notable ones cleanly from `works` along with their unused cover) so zero works are left unlisted.
   - Keep every work on ≥2 rating sites and use genre strings matching `FAMILIES.books` in [index.html](../../../index.html).

## Step 4 — Fetch Covers & Write Summaries

1. Run [scripts/fetch-covers.mjs](./scripts/fetch-covers.mjs):
   ```sh
   node .agents/skills/refresh-books/scripts/fetch-covers.mjs <candidates.json> [gr-scrape.json]
   ```
   It tries Open Library first (`covers/b<coverId>.webp`), falls back to Goodreads `coverUrl` (`covers/nb<N>.webp`), and crops/converts all images to `112×168` WebP via headless Chrome canvas.
2. Add crisp, original, 1–2 sentence spoiler-free summaries (`sum`) for every new standalone work and series.
3. Save [data/books.json](../../../data/books.json) with `save('books', d)` from [tools/lib.mjs](../../../tools/lib.mjs) (or `node tools/apply.mjs`).

## Step 5 — Verify Before Publishing

1. `node tools/check.mjs` — must exit `0`, print `OK`, show zero `STALE` on `books`, ~100% Goodreads coverage, zero thin book works, zero unlisted works, and zero newly unused book covers. (Ignore pre-existing unrelated `cg`/`cm`/`ct` untracked covers if present.)
2. `node tools/diff.mjs` — review rank changes, entries, and exits. If the `#1` Modern book changed, update [tools/og.html](../../../tools/og.html) and run [tools/render-images.sh](../../../tools/render-images.sh).
3. Preview locally via `python3 -m http.server` in Chrome at desktop and mobile widths: verify Modern, Current, All, Year filters, `Has awards` (gold vs muted gray badges), Genre dropdown (no unexpected `Other`), series expansions, HTTP 200 covers, and zero console errors. Stop the temporary server afterward.

## Step 6 — Publish to GitHub Pages (Commit & Push)

When verified changes are complete (unless the user asked to hold off):
1. Check `git status -s` and stage **only** the intentional changed/added files (avoid blind `git add -A` if unrelated untracked files exist in `covers/`).
2. Commit with a clear summary of added books/series, award updates, rating coverage, and Current window dates.
3. Run `git push origin main` so GitHub Pages (`https://aharita.github.io/entertainment/`) publishes live, then verify `git log -n 1 --oneline` and `git status -s`.
