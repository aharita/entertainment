// Fetches book covers from Open Library (falling back to Goodreads coverUrl)
// and crops/converts them to 112x168 WebP in covers/ using headless Chrome canvas.
//
// Usage:
//   node .agents/skills/refresh-books/scripts/fetch-covers.mjs <candidates.json> [gr-scrape.json] [--out-map path]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

function findChrome() {
  const candidates = [
    process.env.CHROME_BIN,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium'
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  for (const bin of ['google-chrome', 'chromium', 'chromium-browser']) {
    try {
      const p = execFileSync('which', [bin], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
      if (p) return p;
    } catch {}
  }
  console.error('ERROR: Chrome binary not found. Set CHROME_BIN env var to your Chrome/Chromium executable.');
  process.exit(1);
}

const CHROME = findChrome();
const args = process.argv.slice(2);
const positional = [];
let outMap = '.cache/cover-map.json';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out-map' && args[i + 1]) { outMap = args[++i]; }
  else positional.push(args[i]);
}
if (!positional[0]) {
  console.error('usage: node .agents/skills/refresh-books/scripts/fetch-covers.mjs <candidates.json> [gr-scrape.json] [--out-map path]');
  process.exit(1);
}

const candidates = JSON.parse(fs.readFileSync(positional[0], 'utf8'));
const grData = positional[1] && fs.existsSync(positional[1])
  ? JSON.parse(fs.readFileSync(positional[1], 'utf8'))
  : {};
const existingCovers = new Set(fs.readdirSync('covers'));
const rawDir = '.cache/covers-raw';
fs.mkdirSync(rawDir, { recursive: true });
fs.mkdirSync(path.dirname(outMap), { recursive: true });

const maxNb = Math.max(
  0,
  ...[...existingCovers].filter(f => /^nb\d+\.webp$/.test(f)).map(f => +f.match(/\d+/)[0])
);
let nextNb = maxNb + 1;

async function fetchJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'RankedBooksBot/1.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function downloadUrl(url, destPath) {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) return false;
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 2000) return false;
  fs.writeFileSync(destPath, buf);
  return true;
}

async function downloadOL(coverId, destPath) {
  for (const sz of ['L', 'M']) {
    if (await downloadUrl(`https://covers.openlibrary.org/b/id/${coverId}-${sz}.jpg?default=false`, destPath)) return sz;
  }
  return null;
}

const map = {};
const misses = [];

for (const c of candidates) {
  const authorLast = (c.by || '').split(/\s+/).pop().replace(/[^a-zA-Z]/g, '');
  let picked = null;

  for (const u of [
    `https://openlibrary.org/search.json?title=${encodeURIComponent(c.t.split(':')[0])}&author=${encodeURIComponent(authorLast)}&limit=8`,
    `https://openlibrary.org/search.json?q=${encodeURIComponent(c.t.split(':')[0] + ' ' + authorLast)}&limit=8`
  ]) {
    if (picked) break;
    try {
      const data = await fetchJson(u);
      for (const doc of data.docs || []) {
        if (!doc.cover_i) continue;
        const fname = `b${doc.cover_i}.webp`;
        if (existingCovers.has(fname)) continue;
        const rawPath = path.join(rawDir, `${c.id}-${doc.cover_i}.jpg`);
        if (await downloadOL(doc.cover_i, rawPath)) {
          picked = { src: 'ol', imgName: `b${doc.cover_i}`, srcFile: rawPath };
          existingCovers.add(fname);
          break;
        }
      }
    } catch {}
  }

  if (!picked && grData[c.id]?.coverUrl) {
    const rawPath = path.join(rawDir, `${c.id}-gr.jpg`);
    try {
      if (await downloadUrl(grData[c.id].coverUrl, rawPath)) {
        const imgName = `nb${nextNb++}`;
        picked = { src: 'gr', imgName, srcFile: rawPath };
        existingCovers.add(`${imgName}.webp`);
      }
    } catch {}
  }

  if (picked) map[c.id] = picked;
  else misses.push(c.id);
}

fs.writeFileSync(outMap, JSON.stringify({ map, misses, nextNb }, null, 2));
console.log(`Downloaded ${Object.keys(map).length}/${candidates.length} raw covers (OL: ${Object.values(map).filter(x => x.src === 'ol').length}, GR: ${Object.values(map).filter(x => x.src === 'gr').length}); misses: ${misses.length}`, misses);

const entries = Object.entries(map);
const batchSize = 20;
let converted = 0;
for (let i = 0; i < entries.length; i += batchSize) {
  const batch = entries.slice(i, i + batchSize);
  const items = batch.map(([, info]) => ({
    imgName: info.imgName,
    dataUrl: `data:image/jpeg;base64,${fs.readFileSync(info.srcFile).toString('base64')}`
  }));
  const html = `<!doctype html><body><pre id="out"></pre><script>
const ITEMS = ${JSON.stringify(items)};
(async () => {
  const res = {};
  for (const it of ITEMS) {
    await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = 112; c.height = 168;
        const ctx = c.getContext('2d');
        const tw = 112, th = 168, tr = tw / th;
        const ir = img.width / img.height;
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (ir > tr) { sw = img.height * tr; sx = (img.width - sw) / 2; }
        else { sh = img.width / tr; sy = (img.height - sh) / 2; }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, tw, th);
        res[it.imgName] = c.toDataURL('image/webp', 0.82);
        resolve();
      };
      img.onerror = () => resolve();
      img.src = it.dataUrl;
    });
  }
  document.getElementById('out').textContent = JSON.stringify(res);
})();
</script></body>`;
  const tmpHtml = '.cache/tmp-fetch-covers.html';
  fs.writeFileSync(tmpHtml, html);
  const dom = execFileSync(CHROME, ['--headless', '--disable-gpu', '--virtual-time-budget=10000', '--dump-dom', 'file://' + path.resolve(tmpHtml)], { maxBuffer: 50 * 1024 * 1024 }).toString();
  const m = dom.match(/<pre id="out">([\s\S]*?)<\/pre>/);
  if (m) {
    const out = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
    for (const [imgName, dataUrl] of Object.entries(out)) {
      const b64 = dataUrl.replace(/^data:image\/webp;base64,/, '');
      fs.writeFileSync(path.join('covers', imgName + '.webp'), Buffer.from(b64, 'base64'));
      converted++;
    }
  }
}
console.log(`Converted ${converted}/${entries.length} WebP covers in covers/`);
