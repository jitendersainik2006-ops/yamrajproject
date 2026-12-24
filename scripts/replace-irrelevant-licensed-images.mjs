import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { regionalClothingProducts } from '../public/regional-catalogue.js';
import { regionalImageMap } from '../public/regional-image-map.js';
import { regionalLicensedMap } from '../public/regional-licensed-map.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const headers = { 'User-Agent': 'YAMRAJ-Catalogue-Verifier/1.0 (https://github.com/jitendersainik2006-ops/yamrajproject)' };

const pos = /\b(sari|saree|saris|sarees|lehenga|lahanga|ghagra|chaniya|salwar|shalwar|kameez|anarkali|kurti|kurta|dupatta|phulkari|bandhani|bandhej|leheriya|poshak|paithani|kanjeevaram|kanchipuram|banarasi|varanasi.*silk|jamdani|chikankari|choli|odhni|mekhela|kasavu|nauvari|patola|tant|chanderi|kota.*doria|punjabi.*suit|punjabi.*dress|rajasthani.*dress|gujarati.*dress|haryanvi|bridal|bride|wedding.*dress|traditional.*dress|traditional.*attire|traditional.*costume|silk.*weave|handloom)\b/i;
const neg = /\b(albin\s*kurti|granit\s*kurti|kosovo|gouvernement|prime\s*minister|president|minister|parliament|summit|wikipedia|workshop|conference|meeting|protest|rally|soldier|military|police|erj\.145|british aws|station\.jpg|clive leading|obama|nobleman|boys in|of men\.|groom|turban|pagri|sherwani|map|flag|logo|diagram|chart|stamp|coin|book|cover|food|dish|thali|building|temple|fort|palace|tomb|mausoleum|statue|sculpture|idol|car|bus|train|flower|bird|river|bridge|ganesh|palmistry|panoramio|root44|milkmaid|headshave)\b/i;
const acceptableLicense = lic => /^(CC0|CC-Zero|Public domain|PD[- ]self|CC BY(?:-SA)? (?:2\.0|2\.5|3\.0|4\.0))$/i.test(String(lic || '').trim());

// 1. Keep only verified, garment-relevant entries
const keptMap = {};
for (const [id, v] of Object.entries(regionalLicensedMap)) {
  if (!neg.test(v.title) && pos.test(v.title)) {
    keptMap[id] = v;
  }
}
const missingProducts = regionalClothingProducts.filter(p => !regionalImageMap[p.id] && !keptMap[p.id]);
console.log(`Kept ${Object.keys(keptMap).length} relevant licensed images. Replacing ${missingProducts.length} irrelevant/ambiguous entries.`);

const seenSha1 = new Set(Object.values(keptMap).map(v => v.sha1));
const seenUrl = new Set(Object.values(keptMap).map(v => v.url));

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
    await sleep(2200 * (attempt + 1));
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
    if (neg.test(p.title) || !pos.test(p.title)) continue;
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
  ['saree', 'intitle:saree', [0, 50, 100, 150, 200, 250]],
  ['saree', 'intitle:sari', [0, 50, 100, 150, 200]],
  ['lehenga', 'intitle:lehenga', [0, 50, 100]],
  ['salwar-kameez', 'intitle:salwar', [0, 50, 100]],
  ['kurti', 'intitle:kurti', [0, 50]],
  ['dupatta', 'intitle:dupatta', [0, 50]],
  ['phulkari', 'intitle:phulkari', [0, 50]],
  ['bandhani', 'intitle:bandhani', [0, 50]],
  ['jamdani-saree', 'intitle:jamdani', [0, 50]],
  ['paithani-saree', 'intitle:paithani', [0]],
  ['banarasi-saree', 'intitle:banarasi', [0, 50]],
  ['kanjeevaram-saree', 'intitle:kanchipuram', [0, 50]],
  ['chikankari', 'intitle:chikankari', [0, 50]],
  ['ghagra-choli', 'intitle:chaniya', [0]],
  ['anarkali', 'intitle:anarkali', [0]]
];

for (const [tag, q, offsets] of queries) {
  if (candidates.length >= missingProducts.length + 80) break;
  for (const offset of offsets) {
    if (candidates.length >= missingProducts.length + 80) break;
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

console.log(`Verified ${verifiedNew.length}/${missingProducts.length} clean garment-relevant replacements.`);

for (let i = 0; i < Math.min(missingProducts.length, verifiedNew.length); i++) {
  const p = missingProducts[i];
  const picked = verifiedNew[i];
  keptMap[p.id] = {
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

const out = `// Auto-generated by scripts/replace-irrelevant-licensed-images.mjs — verified garment-relevant Wikimedia Commons URLs only.\nexport const regionalLicensedMap = ${JSON.stringify(keptMap, null, 2)};\n`;
await writeFile(resolve('public', 'regional-licensed-map.js'), out);
console.log(`Final map: ${Object.keys(keptMap).length} licensed + ${Object.keys(regionalImageMap).length} AI = ${Object.keys(keptMap).length + Object.keys(regionalImageMap).length}/608.`);
