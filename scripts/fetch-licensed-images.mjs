import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const headers = { 'User-Agent': 'YAMRAJ-Catalogue-Verifier/1.0 (https://github.com/jitendersainik2006-ops/yamrajproject)' };

const acceptableLicense = lic => /^(CC0|CC-Zero|Public domain|PD[- ]self|CC BY(?:-SA)? (?:2\.0|2\.5|3\.0|4\.0))$/i.test(String(lic || '').trim());
const irrelevantTitle = title => /\b(map|flag|logo|diagram|chart|stamp|coin|temple|fort|palace|statue|sculpture|painting|sketch|drawing|poster|book|cover|signature|handwriting|food|dish|thali|building|street|market|shop|sign|car|bus|train|flower|bird|river|bridge|train|station|actor|cricket|politician)\b/i.test(title);

const poolPath = resolve('scripts', 'licensed-image-pool.json');
const pool = new Map();
if (existsSync(poolPath)) {
  for (const item of JSON.parse(await readFile(poolPath, 'utf8'))) pool.set(item.sha1, item);
}
console.log(`Starting with ${pool.size} existing licensed images.`);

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
    await sleep(2500 * (attempt + 1));
  }
  return [];
}

function collect(pages, tag) {
  let added = 0;
  for (const p of pages) {
    const ii = p.imageinfo?.[0];
    if (!ii || !ii.url) continue;
    const lic = ii.extmetadata?.LicenseShortName?.value || '';
    if (!acceptableLicense(lic)) continue;
    if (!/^image\/(jpeg|png|webp)$/.test(ii.mime)) continue;
    if ((ii.width || 0) < 400 || (ii.height || 0) < 400) continue;
    if (irrelevantTitle(p.title)) continue;
    if (pool.has(ii.sha1)) continue;
    pool.set(ii.sha1, {
      title: p.title,
      url: ii.thumburl || ii.url,
      originalUrl: ii.url,
      license: lic,
      licenseUrl: ii.extmetadata?.LicenseUrl?.value || '',
      author: (ii.extmetadata?.Artist?.value || '').replace(/<[^>]+>/g, '').trim().slice(0, 120),
      width: ii.thumbwidth || ii.width,
      height: ii.thumbheight || ii.height,
      mime: ii.mime,
      sha1: ii.sha1,
      tag
    });
    added++;
  }
  return added;
}

const paginatedQueries = [
  ['saree', 'saree', [0, 50, 100, 150]],
  ['saree', 'Indian sari', [0, 50, 100]],
  ['lehenga', 'lehenga', [50, 100]],
  ['salwar-kameez', 'salwar kameez', [0, 50]],
  ['kurti', 'kurti', [0, 50]],
  ['chikankari', 'chikankari', [0, 50]],
  ['anarkali', 'anarkali', [0]],
  ['kanjeevaram-saree', 'kanjeevaram', [0, 50]],
  ['silk-saree', 'silk saree', [0, 50]],
  ['bandhani', 'bandhani', [0, 50]]
];

for (const [tag, q, offsets] of paginatedQueries) {
  if (pool.size >= 620) break;
  for (const offset of offsets) {
    if (pool.size >= 620) break;
    const pages = await fetchPages({ generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsroffset: String(offset), gsrsearch: q });
    const added = collect(pages, tag);
    console.log(`search[${q}@${offset}]: ${pages.length} -> +${added} (total ${pool.size})`);
    await sleep(1800);
  }
}

const items = [...pool.values()];
await writeFile(poolPath, JSON.stringify(items, null, 2));
console.log(`Saved ${items.length} unique licensed images to scripts/licensed-image-pool.json`);
