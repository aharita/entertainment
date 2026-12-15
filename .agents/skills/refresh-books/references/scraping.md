# Chrome Scraping Mechanics & Pitfalls

Exact site behaviors observed when scraping Goodreads, Amazon, and Audible in Chrome via `chrome-devtools` MCP (`make-scrapers.mjs` handles these automatically).

## 1. Ethics, Safety, & Pacing

- **Read-only only**: Never sign in, submit forms, or modify account state.
- **Never bypass anti-bot challenges**: If Goodreads returns HTTP `202` (`x-amzn-waf-action: challenge`) or Amazon returns a CAPTCHA page (`validateCaptcha`), abort immediately and report the block.
- **Polite delays**:
  - Goodreads: `450–800ms` between items (`+350ms` when following search → book page).
  - Audible: `500–850ms` between items.
  - Amazon: `1500–2200ms` between items.
- **Timeouts**: Always pass `{ signal: AbortSignal.timeout(12000) }` on `fetch()` so a slow request never stalls the loop.

---

## 2. Goodreads Quirks

1. **AWS WAF cookie priming**:
   - Landing only on `https://www.goodreads.com/choiceawards/best-books-<YYYY>` may not issue `aws-waf-token` for `/book/show/*` or `/search`, causing `fetch()` to return `202` with empty body.
   - **Fix**: Before running any Goodreads `fetch()` batch, navigate the Goodreads tab (`navigate_page`) to any real book page (e.g., `https://www.goodreads.com/book/show/242380266`) so Chrome completes the normal page load and holds `aws-waf-token`.
2. **Goodreads Choice Awards URLs**:
   - The landing page is `/choiceawards/best-books-<YYYY>`, while category pages use `/choiceawards/readers-favorite-<slug>-<YYYY>` (NOT `/best-`).
   - Category pages list `.pollAnswer` / `.resultShown` blocks with book links (`show/(\d+)`), title/author, and `<N> votes`.
   - Note that the **Audiobook** category links to audiobook-edition Goodreads IDs rather than the main work's primary book ID.
3. **`/book/popular_by_date/<YYYY>/<M>`**:
   - Ratings are inside `<script id="__NEXT_DATA__">` → `props.pageProps.apolloState`.
   - **Pitfall**: `Book:*` entries often omit `stats`; read `averageRating` and `ratingsCount` from the referenced `Work:*` key (`v.work.__ref`), and read `details.publicationTime` (epoch ms → `YYYY-MM-DD`) and `imageUrl` from `Work:*` / `Book:*`.
4. **Search (`tr[itemtype$="Book"]`)**:
   - Search by **title only** (`q = t.split(':')[0]`) when possible; adding the author name fills Goodreads results with SuperSummary study guides.
   - When a book page is fetched directly (`/book/show/<grId>`), prefer `ld+json` `aggregateRating` first, falling back to `apolloState` `Work:*.stats`.

---

## 3. Amazon & Amazon Charts Quirks

1. **Dated URL requirement on `/charts`**:
   - Visiting `https://www.amazon.com/charts` redirects to the current week's `mostread/fiction`, while undated paths like `/charts/mostread/nonfiction` can silently serve the fiction chart!
   - **Fix**: Read the dated `<YYYY-MM-DD>` links directly from the page's navigation (`a[href*="/charts/"]`), then fetch:
     - `/charts/<YYYY-MM-DD>/mostread/fiction`
     - `/charts/<YYYY-MM-DD>/mostsold/fiction`
     - `/charts/<YYYY-MM-DD>/mostread/nonfiction`
     - `/charts/<YYYY-MM-DD>/mostsold/nonfiction`
   - Parse `.kc-rank-card` / `.kc-horizontal-rank-card` for `.kc-rank-card-rank`, `.kc-rank-card-title`, `.kc-rank-card-author`, and `.kc-wol` (`"N weeks on the list"` → `cw`). Deduplicate card titles since desktop/mobile cards both exist in DOM.
2. **Book search (`/s?k=<title>+<author>&i=stripbooks`)**:
   - Strip subtitles before `:` when searching (`it.t.split(':')[0] + ' ' + it.by`).
   - Match `div[data-component-type="s-search-result"]` where normalized title matches (`kt === kw` or prefix match when `kw.length >= 6`) and author surname appears in card text, keeping the highest rating count.

---

## 4. Matching & Special Edition Traps

- **Short titles** (`We`, `It`, `Land`, `Kin`, `Flesh`, `Roots`): Never do loose substring matching across existing titles (`"Exit Party"` contains `"It"`, `"Murderland"` contains `"Land"`). Match strictly on normalized title + author surname or `ids.gr`.
- **Diacritics, pen names, co-authors, & UK/US title variants**:
  - Normalize Unicode with `NFD`/`NFKD` and strip combining marks (`Yáng Shuāng-zǐ` → `yangshuangzi`).
  - Pen names / co-authors: e.g., Stephen King / Richard Bachman (*The Long Walk*, *The Running Man*); multi-author books (*How to Kill a Witch* listed under Zoe Venditozzi first on Goodreads, Claire Mitchell on Amazon).
  - UK-vs-US title tweaks: e.g., *The Story of a Heart* is listed as `Story of a Heart` on US Amazon/Audible.
- **Special editions to manually verify**:
  - *Harry Potter*: **Jim Dale** recordings on Audible.
  - *Dracula* (`dracula-2026`, pub 1897): **Audible Original** on Audible.
  - *Wuthering Heights* (Amazon), *East of Eden* (Amazon), and *The Diary of a Young Girl* (Audible): verify rating count is comparable to or larger than the stored count (~37k+ WH, ~32k+ EoE, ~7.7k+ Anne Frank) so cheap knockoff editions never overwrite primary listings.
