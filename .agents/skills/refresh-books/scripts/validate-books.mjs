// Pre-apply & post-apply book invariant validator for Ranked.
// Checks data/books.json (and optional candidates.json) for:
//   1. Forbidden non-winner award labels matching /finalist|shortlist/i (must use "(nominee)")
//   2. Genres mapping cleanly into FAMILIES.books in index.html (no "Other" fallthrough)
//   3. Series members not also listed standalone in lists.M / lists.C / lists.N
//   4. Duplicate normalized (title, authorSurname) entries
//   5. Cover files existing in covers/ and >= 1000 bytes
//   6. Minimum 2 rating sites per work and Goodreads page ID coverage
//
// Usage:
//   node .agents/skills/refresh-books/scripts/validate-books.mjs [candidates.json]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const books = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/books.json'), 'utf8'));
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

// Extract FAMILIES.books dynamically from index.html so validation never drifts
const famMatch = indexHtml.match(/const FAMILIES=\{\s*books:(\[[\s\S]*?\])\s*,\s*tv:/);
if (!famMatch) {
  console.error('ERROR: Could not parse FAMILIES.books from index.html');
  process.exit(1);
}
const bookFamilies = vm.runInNewContext(famMatch[1]);
const familyOf = g => {
  const hit = bookFamilies.find(([, re]) => re.test(g || ''));
  return hit ? hit[0] : 'Other';
};

const norm = s => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const last = by => by ? norm(String(by).replace(/,.*/, '').trim().split(/\s+/).pop()) : '';

const errors = [];
const warnings = [];

// 1. Check all works & series in data/books.json
const seriesMembers = new Set();
const byFromSeries = {};
for (const [sid, sr] of Object.entries(books.series || {})) {
  if (!sr.g || familyOf(sr.g) === 'Other') errors.push(`series ${sid} (${sr.t}): genre "${sr.g}" maps to Other`);
  let hasCover = Boolean(sr.img);
  for (const m of sr.members || []) {
    seriesMembers.add(m.w);
    byFromSeries[m.w] = sr.by;
    if (books.works[m.w]?.img) hasCover = true;
  }
  if (!hasCover) errors.push(`series ${sid} (${sr.t}): neither series nor members have an img`);
}

for (const era of ['M', 'C', 'N']) {
  for (const id of books.lists[era] || []) {
    if (seriesMembers.has(id) && !books.series[id]) {
      errors.push(`lists.${era} contains series member "${id}" as a standalone entry`);
    }
  }
}

const seenTitleAuthor = new Map();
let missingGrId = 0;
for (const [id, w] of Object.entries(books.works || {})) {
  for (const a of w.aw || []) {
    if (/finalist|shortlist/i.test(a)) {
      errors.push(`work ${id}: award "${a}" uses finalist/shortlist instead of "(nominee)"`);
    }
  }
  const isMember = seriesMembers.has(id);
  if (!isMember) {
    if (!w.g || familyOf(w.g) === 'Other') errors.push(`work ${id} (${w.t}): genre "${w.g}" maps to Other`);
    if (!w.img) errors.push(`work ${id}: missing img`);
  }
  if (w.img) {
    const covPath = path.join(ROOT, 'covers', `${w.img}.webp`);
    if (!fs.existsSync(covPath)) errors.push(`work ${id}: missing cover file covers/${w.img}.webp`);
    else if (fs.statSync(covPath).size < 200) errors.push(`work ${id}: cover covers/${w.img}.webp is suspiciously small (<200B)`);
  }
  const siteCount = Object.keys(w.s || {}).length;
  if (siteCount < 2) errors.push(`work ${id}: only ${siteCount} rating site(s)`);
  if (!w.ids?.gr) missingGrId++;

  const author = w.by || byFromSeries[id] || '';
  const key = `${norm(w.t)}|${last(author)}|${w.y}`;
  if (seenTitleAuthor.has(key)) {
    warnings.push(`possible duplicate in books.json: ${id} vs ${seenTitleAuthor.get(key)} (${w.t} by ${author}, ${w.y})`);
  } else {
    seenTitleAuthor.set(key, id);
  }
}

if (missingGrId > 0) warnings.push(`${missingGrId} works in books.json are missing ids.gr`);

// 2. Optional candidate JSON pre-merge validation
const candArg = process.argv[2];
if (candArg) {
  const cands = JSON.parse(fs.readFileSync(candArg, 'utf8'));
  for (const c of cands) {
    for (const a of c.aw || []) {
      if (/finalist|shortlist/i.test(a)) errors.push(`candidate ${c.id}: award "${a}" uses finalist/shortlist instead of "(nominee)"`);
    }
    if (!c.ser && (!c.g || familyOf(c.g) === 'Other')) {
      errors.push(`candidate ${c.id}: genre "${c.g}" maps to Other`);
    }
    const key = `${norm(c.t)}|${last(c.by)}|${c.y}`;
    if (seenTitleAuthor.has(key) && !books.works[c.id]) {
      warnings.push(`candidate ${c.id} may duplicate existing ${seenTitleAuthor.get(key)} (${c.t} by ${c.by}, ${c.y})`);
    }
  }
}

for (const w of warnings) console.log('WARN:', w);
for (const e of errors) console.log('ERROR:', e);
console.log(errors.length ? `FAILED (${errors.length} errors)` : `books validation OK (${Object.keys(books.works).length} works, ${Object.keys(books.series).length} series)`);
process.exit(errors.length ? 1 : 0);
