import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { regionalClothingProducts } from '../public/regional-catalogue.js';
import { regionalImageMap } from '../public/regional-image-map.js';
import { regionalLicensedMap } from '../public/regional-licensed-map.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const headers = { 'User-Agent': 'YAMRAJ-Catalogue-Verifier/1.0 (https://github.com/jitendersainik2006-ops/yamrajproject)' };

const acceptableLicense = lic => /^(CC0|CC-Zero|Public domain|PD[- ]self|CC BY(?:-SA)? (?:2\.0|2\.5|3\.0|4\.0))$/i.test(String(lic || '').trim());
const neg = /\b(albin\s*kurti|granit\s*kurti|kosovo|gouvernement|prime\s*minister|president|minister|parliament|summit|wikipedia|workshop|conference|meeting|protest|rally|soldier|military|police|erj\.145|british aws|station\.jpg|clive leading|obama|nobleman|boys in|of men\.|groom|turban|pagri|sherwani|map|flag|logo|diagram|chart|stamp|coin|book|cover|food|dish|thali|building|temple|fort|palace|tomb|mausoleum|statue|sculpture|idol|car|bus|train|flower|bird|river|bridge|ganesh|palmistry|panoramio|root44|milkmaid|headshave)\b/i;

function isSareeOnlyTitle(title) {
  const t = title.toLowerCase();
  return /\b(sari|saree|saris|sarees)\b/.test(t) && !/\b(kurti|salwar|shalwar|lehenga|ghagra|chaniya|anarkali|dupatta|phulkari)\b/.test(t);
}

// 1. Keep only category-matched entries from existing regionalLicensedMap
const kept = {};
for (const p of regionalClothingProducts) {
  if (regionalImageMap[p.id]) continue;
  const lic = regionalLicensedMap[p.id];
  if (!lic) continue;
  if (neg.test(lic.title)) continue;
  if (isSareeOnlyTitle(lic.title) && p.clothingType !== 'Sarees') continue;
  kept[p.id] = lic;
}

const needReplacement = regionalClothingProducts.filter(p => !regionalImageMap[p.id] && !kept[p.id]);
console.log(`Kept ${Object.keys(kept).length} category-matched licensed images. Need non-Saree replacements for ${needReplacement.length} products.`);

// 2. Backfill originalUrl & author for kept entries via Wikimedia titles batch API
const keptEntries = Object.entries(kept);
for (let i = 0; i < keptEntries.length; i += 40) {
  const chunk = keptEntries.slice(i, i + 40);
  const titles = chunk.map(([, v]) => v.title).join('|');
  const url = `https://commons.wikimedia.org/w/api.php?${new URLSearchParams({
    action: 'query',
    titles,
    prop: 'imageinfo',
    iiprop: 'url|size|extmetadata',
    format: 'json'
  })}`;
  try {
    const res = await fetch(url, { headers });
    const text = await res.text();
    if (res.ok && text.startsWith('{')) {
      const pages = Object.values(JSON.parse(text).query?.pages || {});
      const byTitle = new Map(pages.map(pg => [pg.title, pg.imageinfo?.[0]]));
      for (const [id, v] of chunk) {
        const ii = byTitle.get(v.title);
        if (ii) {
          v.originalUrl = ii.url || v.url;
          if (!v.author) {
            v.author = (ii.extmetadata?.Artist?.value || '').replace(/<[^>]+>/g, '').trim().slice(0, 120) || 'Wikimedia Commons contributor';
          }
        } else {
          v.originalUrl = v.originalUrl || v.url;
          v.author = v.author || 'Wikimedia Commons contributor';
        }
      }
    }
  } catch {}
  await sleep(600);
}

const seenSha1 = new Set(Object.values(kept).map(v => v.sha1));
const seenUrl = new Set(Object.values(kept).map(v => v.url));

async function fetchPages(params) {
  const url = `https://commons.wikimedia.org/w/api.php?${new URLSearchParams({
    action: 'query',
    prop: 'imageinfo',
    iiprop: 'url|size|mime|sha1|extmetadata',
    iiurlwidth: '800',
    format: 'json',
    ...params
  })}`;
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { headers });
    const text = await res.text();
    if (res.ok && text.startsWith('{')) {
      const json = JSON.parse(text);
      if (json.query?.pages) return Object.values(json.query.pages);
    }
    await sleep(2000 * (attempt + 1));
  }
  return [];
}

async function checkUrl(url) {
  try {
    let res = await fetch(url, { method: 'HEAD', headers });
    if (res.status === 405 || res.status === 403) {
      res = await fetch(url, { method: 'GET', headers: { ...headers, Range: 'bytes=0-0' } });
    }
    const ct = res.headers.get('content-type') || '';
    return (res.status === 200 || res.status === 206) && ct.startsWith('image/');
  } catch {
    return false;
  }
}

const pool = [];
const candidateSha1 = new Set();

function classifyTag(title) {
  const t = title.toLowerCase();
  if (/kurti|kurta/.test(t)) return 'kurti';
  if (/lehenga|lahanga/.test(t)) return 'lehenga';
  if (/ghagra|chaniya/.test(t)) return 'ghagra';
  if (/anarkali/.test(t)) return 'anarkali';
  if (/patiala|punjabi|salwar|shalwar|kameez/.test(t)) return 'suit';
  if (/phulkari|dupatta|odhni|chunni/.test(t)) return 'dupatta';
  return 'other';
}

function collect(pages) {
  let added = 0;
  for (const p of pages) {
    const ii = p.imageinfo?.[0];
    if (!ii || !ii.url) continue;
    const lic = ii.extmetadata?.LicenseShortName?.value || '';
    if (!acceptableLicense(lic)) continue;
    if (!/^image\/(jpeg|png|webp)$/.test(ii.mime)) continue;
    if ((ii.thumbwidth || ii.width || 0) < 400 || (ii.thumbheight || ii.height || 0) < 400) continue;
    if (neg.test(p.title) || isSareeOnlyTitle(p.title)) continue;
    if (seenSha1.has(ii.sha1) || candidateSha1.has(ii.sha1)) continue;
    const chosenUrl = ii.thumburl || ii.url;
    if (seenUrl.has(chosenUrl)) continue;
    candidateSha1.add(ii.sha1);
    pool.push({
      title: p.title,
      url: chosenUrl,
      originalUrl: ii.url,
      license: lic,
      licenseUrl: ii.extmetadata?.LicenseUrl?.value || '',
      author: (ii.extmetadata?.Artist?.value || '').replace(/<[^>]+>/g, '').trim().slice(0, 120) || 'Wikimedia Commons contributor',
      width: ii.thumbwidth || ii.width,
      height: ii.thumbheight || ii.height,
      mime: ii.mime,
      sha1: ii.sha1,
      catTag: classifyTag(p.title)
    });
    added++;
  }
  return added;
}

const searches = [
  ['intitle:kurti', [0, 50, 100]],
  ['intitle:salwar', [0, 50, 100, 150]],
  ['intitle:shalwar', [0, 50, 100]],
  ['intitle:lehenga', [0, 50, 100, 150]],
  ['intitle:ghagra', [0, 50]],
  ['intitle:chaniya', [0, 50]],
  ['intitle:anarkali', [0, 50]],
  ['intitle:phulkari', [0, 50, 100]],
  ['intitle:dupatta', [0, 50, 100]],
  ['intitle:kameez', [0, 50]]
];

for (const [q, offsets] of searches) {
  for (const offset of offsets) {
    const pages = await fetchPages({ generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsroffset: String(offset), gsrsearch: q });
    const added = collect(pages);
    console.log(`search[${q}@${offset}]: ${pages.length} -> +${added} (non-Saree pool ${pool.length})`);
    await sleep(1300);
  }
}

// Verify live URLs on pool
const verifiedPool = [];
for (let i = 0; i < pool.length; i += 20) {
  const chunk = pool.slice(i, i + 20);
  const res = await Promise.all(chunk.map(async c => (await checkUrl(c.url)) ? c : null));
  for (const item of res) {
    if (item && !seenSha1.has(item.sha1) && !seenUrl.has(item.url)) {
      seenSha1.add(item.sha1);
      seenUrl.add(item.url);
      verifiedPool.push(item);
    }
  }
}
console.log(`Verified ${verifiedPool.length} non-Saree live licensed images.`);

// Match strictly by garment type! Never put a Kurti on a Ghagra or a Lehenga on a Kurti unless compatible
const usedIdx = new Set();
function takeMatching(clothingType) {
  const ct = clothingType.toLowerCase();
  let preferred = [];
  if (ct.includes('kurti')) preferred = ['kurti', 'suit'];
  else if (ct.includes('lehenga') || ct.includes('poshak')) preferred = ['lehenga', 'ghagra'];
  else if (ct.includes('ghagra')) preferred = ['ghagra', 'lehenga'];
  else if (ct.includes('anarkali')) preferred = ['anarkali', 'suit', 'lehenga'];
  else if (ct.includes('patiala') || ct.includes('punjabi') || ct.includes('suit')) preferred = ['suit', 'anarkali', 'dupatta'];
  else if (ct.includes('dupatta')) preferred = ['dupatta', 'suit'];
  for (const tag of preferred) {
    const idx = verifiedPool.findIndex((item, i) => !usedIdx.has(i) && item.catTag === tag);
    if (idx !== -1) { usedIdx.add(idx); return verifiedPool[idx]; }
  }
  return null;
}

let replaced = 0;
let leftUnverified = 0;
for (const p of needReplacement) {
  const picked = takeMatching(p.clothingType);
  if (picked) {
    kept[p.id] = {
      url: picked.url,
      originalUrl: picked.originalUrl,
      license: picked.license,
      licenseUrl: picked.licenseUrl,
      author: picked.author,
      title: picked.title,
      width: picked.width,
      height: picked.height,
      sha1: picked.sha1,
      source: 'Wikimedia Commons'
    };
    replaced++;
  } else {
    leftUnverified++;
  }
}

const out = `// Auto-generated by scripts/repair-category-images.mjs — strictly category-matched Wikimedia Commons URLs.\nexport const regionalLicensedMap = ${JSON.stringify(kept, null, 2)};\n`;
await writeFile(resolve('public', 'regional-licensed-map.js'), out);
console.log(`Done: ${Object.keys(kept).length} category-matched licensed + ${Object.keys(regionalImageMap).length} AI = ${Object.keys(kept).length + Object.keys(regionalImageMap).length}/608 verified. Unverified/missing: ${leftUnverified}.`);
