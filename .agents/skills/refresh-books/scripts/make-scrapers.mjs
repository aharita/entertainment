// Generates ready-to-run Chrome DevTools scripts (IIFEs) for book discovery and rating scrapes.
//
// Modes:
//   1. Discovery scrapers (Goodreads Choice, Goodreads Popular by Date, Amazon Charts):
//      node .agents/skills/refresh-books/scripts/make-scrapers.mjs --discover [--year YYYY] [--months 6,7,8,9,10,11,12] [--out-dir .cache]
//   2. Candidate/target rating scrapers (Goodreads, Amazon, Audible):
//      node .agents/skills/refresh-books/scripts/make-scrapers.mjs <items.json> [--out-dir .cache]
//      where items.json is an array of { id, t, by, grId?, q?, wantPubDate? }.
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (k, dflt) => {
  const idx = args.indexOf(k);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : dflt;
};
const outDir = opt('--out-dir', '.cache');
fs.mkdirSync(outDir, { recursive: true });

const HELPERS = `
const KEY = s => String(s || '').replace(/\\s*\\(.*\\)\\s*$/, '').replace(/,\\s*Book\\s+\\d+.*$/i, '').split(':')[0].toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
const NORM = s => String(s || '').normalize('NFKD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const LAST = by => by && NORM(String(by).replace(/,.*/, '').trim().split(/\\s+/).pop());
`.trim();

if (args.includes('--discover')) {
  const year = opt('--year', String(new Date().getFullYear()));
  const months = opt('--months', '1,2,3,4,5,6,7,8,9,10,11,12').split(',').map(m => m.trim()).filter(Boolean);

  const grcJs = `// Discover all 15 Goodreads Choice ${year} categories (run on goodreads.com/choiceawards/best-books-${year})
(() => {
  const cats = [...document.querySelectorAll('a[href*="/choiceawards/readers-favorite-"]')].map(a => ({
    href: a.getAttribute('href'),
    cat: a.textContent.trim().replace(/\\s+/g, ' ')
  })).filter(x => x.href && x.href.endsWith('-${year}') && x.cat !== 'View results');
  const uniq = [], seen = new Set();
  for (const c of cats) { if (!seen.has(c.href)) { seen.add(c.href); uniq.push(c); } }
  const R = window.__rankedDiscoverGrc = { total: uniq.length, done: 0, blocked: false, out: [] };
  (async () => {
    for (const c of uniq) {
      const r = await fetch(c.href, { signal: AbortSignal.timeout(12000) });
      if (r.status === 202) { R.blocked = true; break; }
      const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
      const items = [], itemSeen = new Set();
      for (const el of doc.querySelectorAll('.pollAnswer, .resultShown')) {
        const link = el.querySelector('a.pollAnswer__bookLink, a[href*="/book/show/"]');
        if (!link) continue;
        const id = link.getAttribute('href')?.match(/show\\/(\\d+)/)?.[1] || '';
        if (!id || itemSeen.has(id)) continue;
        itemSeen.add(id);
        const title = (el.querySelector('.winningTitle, .pollAnswer__bookTitle, .bookTitle')?.textContent || el.querySelector('img')?.getAttribute('alt') || link.textContent).trim().replace(/\\s+/g, ' ');
        const author = el.querySelector('.authorName, .gcaAuthor')?.textContent?.trim() || '';
        const votesMatch = el.textContent.replace(/\\s+/g, ' ').match(/([\\d,]+)\\s*votes/i);
        items.push({ id, title, author, votes: votesMatch ? +votesMatch[1].replace(/,/g, '') : null });
      }
      R.out.push({ cat: c.cat, href: c.href, items });
      R.done++;
      await new Promise(f => setTimeout(f, 300));
    }
  })();
  return 'discovering GRC ' + uniq.length + ' categories';
})();
`;

  const grPopJs = `// Discover Goodreads Popular Releases for ${year} months [${months.join(', ')}] (run on goodreads.com after priming /book/show/<id>)
(() => {
  const PATHS = ${JSON.stringify(['/book/popular_by_date/' + year, ...months.map(m => `/book/popular_by_date/${year}/${m}`)])};
  const R = window.__rankedDiscoverPop = { total: PATHS.length, done: 0, blocked: false, out: {} };
  (async () => {
    for (const p of PATHS) {
      const r = await fetch(p, { signal: AbortSignal.timeout(12000) });
      if (r.status === 202) { R.blocked = true; break; }
      const h = await r.text();
      const nd = h.match(/<script id="__NEXT_DATA__"[^>]*>([\\s\\S]*?)<\\/script>/);
      const books = [];
      if (nd) {
        const st = JSON.parse(nd[1])?.props?.pageProps?.apolloState || {};
        for (const [k, v] of Object.entries(st)) {
          if (k.startsWith('Book:') && v.title) {
            const work = v.work?.__ref ? st[v.work.__ref] : null;
            const stats = work?.stats;
            const author = v.primaryContributorEdge?.node?.__ref ? st[v.primaryContributorEdge.node.__ref]?.name : '';
            const id = (v.webUrl || '').match(/show\\/(\\d+)/)?.[1] || v.legacyId;
            const pubTime = work?.details?.publicationTime || v.details?.publicationTime;
            const pubDate = pubTime ? new Date(pubTime).toISOString().slice(0, 10) : null;
            if (stats?.ratingsCount) books.push({ id: String(id), title: v.title, author, r: +(+stats.averageRating).toFixed(2), n: +stats.ratingsCount, pubDate });
          }
        }
      }
      books.sort((a, b) => b.n - a.n);
      R.out[p] = books.slice(0, 30);
      R.done++;
      await new Promise(f => setTimeout(f, 350));
    }
  })();
  return 'discovering GR popular ' + PATHS.length + ' pages';
})();
`;

  const amzChartsJs = `// Discover Amazon Charts Top 20 across Most Read & Most Sold (Fiction + Nonfiction) using dated URLs (run on amazon.com/charts)
(() => {
  const dateHref = [...document.querySelectorAll('a[href*="/charts/"]')].map(a => a.getAttribute('href')).find(h => /\\/charts\\/\\d{4}-\\d{2}-\\d{2}\\//.test(h || ''));
  const weekDate = dateHref?.match(/\\/charts\\/(\\d{4}-\\d{2}-\\d{2})\\//)?.[1] || null;
  const URLS = weekDate
    ? ['/charts/' + weekDate + '/mostread/fiction', '/charts/' + weekDate + '/mostsold/fiction', '/charts/' + weekDate + '/mostread/nonfiction', '/charts/' + weekDate + '/mostsold/nonfiction']
    : ['/charts'];
  const R = window.__rankedDiscoverCharts = { weekDate, total: URLS.length, done: 0, blocked: false, out: {} };
  (async () => {
    for (const u of URLS) {
      const r = await fetch(u, { signal: AbortSignal.timeout(12000) });
      const h = await r.text();
      if (/Type the characters you see in this image|validateCaptcha/i.test(h)) { R.blocked = true; break; }
      const doc = new DOMParser().parseFromString(h, 'text/html');
      const items = [], seen = new Set();
      for (const el of doc.querySelectorAll('.kc-rank-card, .kc-horizontal-rank-card')) {
        const rank = el.querySelector('.kc-rank-card-rank')?.textContent?.trim();
        const title = el.querySelector('.kc-rank-card-title')?.textContent?.trim();
        const author = el.querySelector('.kc-rank-card-author')?.textContent?.trim();
        const weeksText = el.querySelector('.kc-wol')?.textContent?.trim() || '';
        const cw = weeksText.match(/(\\d+)\\s+weeks?/i)?.[1] ? +weeksText.match(/(\\d+)\\s+weeks?/i)[1] : null;
        if (title && !seen.has(title)) { seen.add(title); items.push({ rank: rank ? +rank : null, title, author, cw, weeksText }); }
      }
      R.out[u] = items;
      R.done++;
      await new Promise(f => setTimeout(f, 800));
    }
  })();
  return 'discovering Amazon Charts week=' + (weekDate || 'current');
})();
`;

  fs.writeFileSync(path.join(outDir, 'discover-grc.js'), grcJs);
  fs.writeFileSync(path.join(outDir, 'discover-gr-popular.js'), grPopJs);
  fs.writeFileSync(path.join(outDir, 'discover-amz-charts.js'), amzChartsJs);
  console.log(`Generated discovery scripts in ${outDir}/: discover-grc.js, discover-gr-popular.js, discover-amz-charts.js`);
  process.exit(0);
}

const inputPath = args.find(a => !a.startsWith('--'));
if (!inputPath) {
  console.error('usage:\n  make-scrapers.mjs --discover [--year YYYY] [--months 6,7,8,9,10,11,12] [--out-dir .cache]\n  make-scrapers.mjs <items.json> [--out-dir .cache]');
  process.exit(1);
}

const rawItems = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
const items = rawItems.map(x => ({
  id: x.id,
  t: x.t,
  by: x.by || '',
  grId: x.grId || x.ids?.gr || null,
  q: x.q || null,
  wantPubDate: Boolean(x.wantPubDate ?? true)
}));
const itemsJson = JSON.stringify(items);

const grJs = `// Goodreads scraper for ${items.length} items (prime tab on /book/show/<id> first; read-only)
(() => {
  const ITEMS = ${itemsJson};
  ${HELPERS}
  const parseBook = (h, url) => {
    let rating = null, count = null, pubDate = null, coverUrl = null;
    const grId = url.match(/show\\/(\\d+)/)?.[1] || null;
    const ldM = h.match(/<script type="application\\/ld\\+json">([\\s\\S]*?)<\\/script>/);
    if (ldM) {
      try {
        const ld = JSON.parse(ldM[1].replace(/\\/\\* <!\\[CDATA\\[ \\*\\/|\\/\\* \\]\\]> \\*\\//g, ''));
        if (ld?.aggregateRating) { rating = +(+ld.aggregateRating.ratingValue).toFixed(2); count = +ld.aggregateRating.ratingCount; }
        if (ld?.image) coverUrl = ld.image;
      } catch {}
    }
    const ndM = h.match(/<script id="__NEXT_DATA__"[^>]*>([\\s\\S]*?)<\\/script>/);
    if (ndM) {
      try {
        const st = JSON.parse(ndM[1])?.props?.pageProps?.apolloState || {};
        for (const [k, v] of Object.entries(st)) {
          if (k.startsWith('Work:') && v.stats && !count) { rating = +(+v.stats.averageRating).toFixed(2); count = +v.stats.ratingsCount; }
          if ((k.startsWith('Work:') || k.startsWith('Book:')) && v.details?.publicationTime && !pubDate) {
            const d = new Date(v.details.publicationTime);
            if (!isNaN(d)) pubDate = d.toISOString().slice(0, 10);
          }
          if (k.startsWith('Book:') && v.imageUrl && !coverUrl) coverUrl = v.imageUrl;
        }
      } catch {}
    }
    if (!coverUrl) { const og = h.match(/<meta property="og:image" content="([^"]+)"/); if (og) coverUrl = og[1]; }
    return { grId, rating, count, pubDate, coverUrl };
  };
  const R = window.__rankedJob = { site: 'gr', total: ITEMS.length, done: 0, blocked: false, out: {}, errors: [] };
  (async () => {
    for (const it of ITEMS) {
      if (window.__rankedJob !== R) break;
      try {
        let parsed = null;
        if (it.grId) {
          const r = await fetch('/book/show/' + it.grId, { signal: AbortSignal.timeout(12000) });
          if (r.status === 202) { R.blocked = true; R.errors.push({ id: it.id, status: 202 }); break; }
          if (r.ok) parsed = parseBook(await r.text(), r.url);
        }
        if (!parsed || !parsed.count) {
          const sr = await fetch('/search?q=' + encodeURIComponent(it.q || it.t.split(':')[0]), { signal: AbortSignal.timeout(12000) });
          if (sr.status === 202) { R.blocked = true; R.errors.push({ id: it.id, status: 202 }); break; }
          if (sr.ok) {
            const doc = new DOMParser().parseFromString(await sr.text(), 'text/html');
            const last = LAST(it.by);
            let best = null;
            for (const tr of doc.querySelectorAll('tr[itemtype$="Book"]')) {
              const a = tr.querySelector('a.bookTitle'), m = tr.textContent.replace(/\\s+/g, ' ').match(/([\\d.]+) avg rating — ([\\d,]+) ratings?/);
              if (!a || !m) continue;
              const kt = KEY(a.textContent.trim()), kw = KEY(it.t);
              const titleOk = kt === kw || (kw.length >= 6 && (kt.startsWith(kw) || kw.startsWith(kt)));
              const authOk = !last || NORM(tr.querySelector('a.authorName')?.textContent || '').includes(last);
              if (!titleOk || !authOk) continue;
              const n = +m[2].replace(/,/g, '');
              const gid = a.getAttribute('href')?.match(/show\\/(\\d+)/)?.[1];
              if (!best || n > best.n) best = { n, r: +m[1], gid };
            }
            if (best) {
              if (it.wantPubDate && best.gid) {
                await new Promise(f => setTimeout(f, 350));
                const r2 = await fetch('/book/show/' + best.gid, { signal: AbortSignal.timeout(12000) });
                if (r2.status === 202) { R.blocked = true; R.errors.push({ id: it.id, status: 202 }); break; }
                if (r2.ok) parsed = parseBook(await r2.text(), r2.url);
              }
              if (!parsed?.count) parsed = { grId: best.gid, rating: best.r, count: best.n, pubDate: null, coverUrl: null };
            }
          }
        }
        R.out[it.id] = parsed;
      } catch (e) {
        R.errors.push({ id: it.id, err: String(e) });
        R.out[it.id] = null;
      }
      R.done++;
      await new Promise(f => setTimeout(f, 450 + Math.random() * 350));
    }
  })();
  return 'started gr ' + ITEMS.length;
})();
`;

const amzJs = `// Amazon Books scraper for ${items.length} items (run on amazon.com; read-only)
(() => {
  const ITEMS = ${itemsJson};
  ${HELPERS}
  const R = window.__rankedJob = { site: 'amz', total: ITEMS.length, done: 0, blocked: false, out: {}, errors: [] };
  (async () => {
    for (const it of ITEMS) {
      if (window.__rankedJob !== R) break;
      try {
        const q = (it.t.split(':')[0] + ' ' + it.by).trim();
        const r = await fetch('/s?k=' + encodeURIComponent(q) + '&i=stripbooks', { signal: AbortSignal.timeout(12000) });
        if (!r.ok) { R.errors.push({ id: it.id, status: r.status }); R.out[it.id] = null; R.done++; continue; }
        const h = await r.text();
        if (/Type the characters you see in this image|validateCaptcha/i.test(h)) { R.blocked = true; break; }
        const doc = new DOMParser().parseFromString(h, 'text/html');
        const last = LAST(it.by);
        let best = null;
        for (const el of doc.querySelectorAll('div[data-component-type="s-search-result"]')) {
          const a = el.querySelector('h2'), v = el.querySelector('.a-icon-alt')?.textContent.match(/([\\d.]+) out of 5/), n = el.querySelector('[aria-label$=" ratings"], [aria-label$=" rating"]')?.getAttribute('aria-label')?.match(/^([\\d,]+)/);
          if (!a || !v || !n) continue;
          const kt = KEY(a.textContent.trim()), kw = KEY(it.t);
          const titleOk = kt === kw || (kw.length >= 6 && (kt.startsWith(kw) || kw.startsWith(kt)));
          const authOk = !last || NORM(el.textContent).includes(last);
          if (!titleOk || !authOk) continue;
          const c = +n[1].replace(/,/g, '');
          if (!best || c > best[1]) best = [+v[1], c];
        }
        R.out[it.id] = best;
      } catch (e) {
        R.errors.push({ id: it.id, err: String(e) });
        R.out[it.id] = null;
      }
      R.done++;
      await new Promise(f => setTimeout(f, 1500 + Math.random() * 700));
    }
  })();
  return 'started amz ' + ITEMS.length;
})();
`;

const audJs = `// Audible scraper for ${items.length} items (run on audible.com; read-only)
(() => {
  const ITEMS = ${itemsJson};
  ${HELPERS}
  const R = window.__rankedJob = { site: 'aud', total: ITEMS.length, done: 0, blocked: false, out: {}, errors: [] };
  (async () => {
    for (const it of ITEMS) {
      if (window.__rankedJob !== R) break;
      try {
        const q = (it.t.split(':')[0] + ' ' + it.by).trim();
        const r = await fetch('/search?keywords=' + encodeURIComponent(q), { signal: AbortSignal.timeout(12000) });
        if (!r.ok) { R.errors.push({ id: it.id, status: r.status }); R.out[it.id] = null; R.done++; continue; }
        const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
        const last = LAST(it.by);
        let best = null;
        for (const li of doc.querySelectorAll('li.productListItem')) {
          const a = li.querySelector('h3 a'), m = li.querySelector('.ratingsLabel')?.textContent.replace(/\\s+/g, ' ').match(/([\\d.]+) ([\\d,]+) ratings?/);
          if (!a || !m) continue;
          const kt = KEY(a.textContent.trim()), kw = KEY(it.t);
          const titleOk = kt === kw || (kw.length >= 6 && (kt.startsWith(kw) || kw.startsWith(kt)));
          const authOk = !last || NORM(li.querySelector('.authorLabel')?.textContent || '').includes(last);
          if (!titleOk || !authOk) continue;
          const c = +m[2].replace(/,/g, '');
          if (!best || c > best[1]) best = [+m[1], c];
        }
        R.out[it.id] = best;
      } catch (e) {
        R.errors.push({ id: it.id, err: String(e) });
        R.out[it.id] = null;
      }
      R.done++;
      await new Promise(f => setTimeout(f, 500 + Math.random() * 350));
    }
  })();
  return 'started aud ' + ITEMS.length;
})();
`;

fs.writeFileSync(path.join(outDir, 'scrape-gr.js'), grJs);
fs.writeFileSync(path.join(outDir, 'scrape-amz.js'), amzJs);
fs.writeFileSync(path.join(outDir, 'scrape-aud.js'), audJs);
console.log(`Generated rating scrapers for ${items.length} items in ${outDir}/: scrape-gr.js, scrape-amz.js, scrape-aud.js`);
