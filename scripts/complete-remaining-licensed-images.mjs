import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { regionalClothingProducts } from '../public/regional-catalogue.js';
import { regionalImageMap } from '../public/regional-image-map.js';
import { regionalLicensedMap } from '../public/regional-licensed-map.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const headers = { 'User-Agent': 'YAMRAJ-Catalogue-Verifier/1.0 (https://github.com/jitendersainik2006-ops/yamrajproject)' };

const acceptableLicense = lic => /^(CC0|CC-Zero|Public domain|PD[- ]self|CC BY(?:-SA)? (?:2\.0|2\.5|3\.0|4\.0))$/i.test(String(lic || '').trim());
const irrelevantTitle = title => /\b(map|flag|logo|diagram|chart|stamp|coin|temple|fort|palace|statue|sculpture|painting|sketch|drawing|poster|book|cover|signature|handwriting|food|dish|thali|building|street|market|shop|sign|car|bus|train|flower|bird|river|bridge|station|actor|cricket|politician|flag|coat of arms)\b/i.test(title);

const missingProducts = regionalClothingProducts.filter(p => !regionalImageMap[p.id] && !regionalLicensedMap[p.id]);
console.log(`Missing products to fill: ${missingProducts.length}`);

const seenSha1 = new Set(Object.values(regionalLicensedMap).map(v => v.sha1));
const seenUrl = new Set(Object.values(regionalLicensedMap).map(v => v.url));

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

const candidates = [];
const candidateSha1 = new Set();

function collect(pages, tag) {
  let added = 0;
  for (const p of pages) {
    const ii = p.imageinfo?.[0];
    if (!ii || !ii.url) continue;
    const lic = ii.extmetadata?.LicenseShortName?.value || '';
    if (!acceptableLicense(lic)) continue;
    if (!/^image\/(jpeg|png|webp)$/.test(ii.mime)) continue;
    if ((ii.thumbwidth || ii.width || 0) < 400 || (ii.thumbheight || ii.height || 0) < 400) continue;
    if (irrelevantTitle(p.title)) continue;
    if (seenSha1.has(ii.sha1) || candidateSha1.has(ii.sha1)) continue;
    const chosenUrl = ii.thumburl || ii.url;
    if (seenUrl.has(chosenUrl)) continue;
    candidateSha1.add(ii.sha1);
    candidates.push({
      title: p.title,
      url: chosenUrl,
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

const queries = [
  ['saree', 'sari', [0, 50, 100, 150, 200]],
  ['saree', 'saree', [200, 250]],
  ['dupatta', 'dupatta', [0, 50]],
  ['choli', 'choli', [0, 50]],
  ['salwar-kameez', 'salwar', [0, 50]],
  ['kurti', 'indian kurta woman', [0, 50]],
  ['silk-saree', 'handloom sari', [0, 50]],
  ['saree', 'bengali sari', [0]],
  ['saree', 'maharashtrian sari', [0]],
  ['saree', 'gujarati sari', [0]],
  ['saree', 'tamil sari', [0]],
  ['lehenga', 'indian bridal dress', [0, 50]]
];

for (const [tag, q, offsets] of queries) {
  if (candidates.length >= 220) break;
  for (const offset of offsets) {
    if (candidates.length >= 220) break;
    const pages = await fetchPages({ generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsroffset: String(offset), gsrsearch: q });
    const added = collect(pages, tag);
    console.log(`search[${q}@${offset}]: ${pages.length} -> +${added} (candidates ${candidates.length})`);
    await sleep(1600);
  }
}

const verifiedNew = [];
for (let i = 0; i < candidates.length && verifiedNew.length < missingProducts.length; i += 15) {
  const chunk = candidates.slice(i, i + 15);
  const res = await Promise.all(chunk.map(async c => {
    if (await checkUrl(c.url)) return c;
    if (c.originalUrl !== c.url && !seenUrl.has(c.originalUrl) && await checkUrl(c.originalUrl)) {
      return { ...c, url: c.originalUrl };
    }
    return null;
  }));
  for (const item of res) {
    if (item && !seenSha1.has(item.sha1) && !seenUrl.has(item.url) && verifiedNew.length < missingProducts.length) {
      seenSha1.add(item.sha1);
      seenUrl.add(item.url);
      verifiedNew.push(item);
    }
  }
}

console.log(`Verified ${verifiedNew.length} new unique licensed images for ${missingProducts.length} remaining products.`);

const updatedMap = { ...regionalLicensedMap };
for (let i = 0; i < Math.min(missingProducts.length, verifiedNew.length); i++) {
  const p = missingProducts[i];
  const picked = verifiedNew[i];
  updatedMap[p.id] = {
    url: picked.url,
    license: picked.license,
    licenseUrl: picked.licenseUrl,
    author: picked.author,
    title: picked.title,
    width: picked.width,
    height: picked.height,
    sha1: picked.sha1,
    source: 'Wikimedia Commons'
  };
}

const out = `// Auto-generated by scripts/verify-and-assign-licensed-images.mjs — verified Wikimedia Commons URLs only.\nexport const regionalLicensedMap = ${JSON.stringify(updatedMap, null, 2)};\n`;
await writeFile(resolve('public', 'regional-licensed-map.js'), out);
console.log(`Updated public/regional-licensed-map.js: ${Object.keys(updatedMap).length} licensed + ${Object.keys(regionalImageMap).length} AI = ${Object.keys(updatedMap).length + Object.keys(regionalImageMap).length}/608.`);
