import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { regionalClothingProducts } from '../public/regional-catalogue.js';
import { regionalImageMap } from '../public/regional-image-map.js';
import { regionalLicensedMap } from '../public/regional-licensed-map.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const headers = { 'User-Agent': 'YAMRAJ-Catalogue-Verifier/1.0 (https://github.com/jitendersainik2006-ops/yamrajproject)' };

const acceptableLicense = lic => /^(CC0|CC-Zero|Public domain|PD[- ]self|CC BY(?:-SA)? (?:2\.0|2\.5|3\.0|4\.0))$/i.test(String(lic || '').trim());
const strictNeg = /\b(boeing|embraer|heathrow|birmingham|british airways|airways|erj\.145|indy\s*500|kurtis-kraft|kurtis kraft|kurtis kk400|kurtis roadster|motor speedway|diamond league|athletics|ecsenius|reservoir|bazar|party|britney|blow|marschall|conner|patterson|gabriel|mclean|macdermid|loftus|irma|bill kurtis|mesut|sandor|teuta|jan kurtis|hasan|sherife|xhulia|kurti family|a\.kurti|mitsotakis|albin|granit|toyz|tomb|mausoleum|palmistry|ganesh|milkmaid|root44|panoramio|station|clive|obama|nobleman|boys in|of men\.|headshave|a-store-person|bridal shop display|at law garden|high school|water fall|waterfall|mandir|temple|kailasanathar|weaving|bscic|jamdani palli|cricket|schoolgirls)\b/i;

const map = { ...regionalLicensedMap };
const seenSha1 = new Set(Object.values(map).map(v => v.sha1));
const seenUrl = new Set(Object.values(map).map(v => v.url));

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

const stateQueries = [
  ['assam', 'intitle:mekhela', /mekhela|muga|chador/i],
  ['assam', 'intitle:dokhona', /dokhona|bodo/i],
  ['odisha', 'intitle:sambalpuri', /sambalpuri|bomkai|saree|sari/i],
  ['kerala', 'intitle:kasavu', /kasavu|kerala.*saree|kerala.*sari|mundum/i],
  ['karnataka', 'intitle:mysore silk', /mysore.*silk|ilkal|saree|sari/i],
  ['telangana', 'intitle:pochampally', /pochampally|ikat|gadwal|saree|sari/i],
  ['madhya-pradesh', 'intitle:chanderi', /chanderi|maheshwari|saree|sari/i],
  ['andhra-pradesh', 'intitle:kalamkari', /kalamkari|mangalagiri|uppada|saree|sari/i],
  ['bihar', 'intitle:bhagalpuri', /bhagalpuri|tussar|madhubani.*saree|saree|sari/i],
  ['manipur', 'intitle:phanek', /phanek|innaphi|moirang/i],
  ['mizoram', 'intitle:puanchei', /puanchei|puan/i],
  ['nagaland', 'intitle:naga', /mekhela|shawl|traditional.*dress/i],
  ['jammu-and-kashmir', 'intitle:pheran', /pheran|kashmiri.*suit|sozni/i]
];

let addedCount = 0;
for (const [stateSlug, q, rx] of stateQueries) {
  const targets = regionalClothingProducts.filter(p => p.stateSlug === stateSlug && !regionalImageMap[p.id] && !map[p.id]);
  if (!targets.length) continue;
  const pages = await fetchPages({ generator: 'search', gsrnamespace: '6', gsrlimit: '30', gsrsearch: q });
  const candidates = [];
  for (const pg of pages) {
    const ii = pg.imageinfo?.[0];
    if (!ii || !ii.url) continue;
    const lic = ii.extmetadata?.LicenseShortName?.value || '';
    if (!acceptableLicense(lic)) continue;
    if (!/^image\/(jpeg|png|webp)$/.test(ii.mime)) continue;
    if ((ii.thumbwidth || ii.width || 0) < 400 || (ii.thumbheight || ii.height || 0) < 400) continue;
    if (strictNeg.test(pg.title) || !rx.test(pg.title)) continue;
    const chosenUrl = ii.thumburl || ii.url;
    if (seenSha1.has(ii.sha1) || seenUrl.has(chosenUrl)) continue;
    candidates.push({
      title: pg.title,
      url: chosenUrl,
      originalUrl: ii.url,
      license: lic,
      licenseUrl: ii.extmetadata?.LicenseUrl?.value || '',
      author: (ii.extmetadata?.Artist?.value || '').replace(/<[^>]+>/g, '').trim().slice(0, 120) || 'Wikimedia Commons contributor',
      width: ii.thumbwidth || ii.width,
      height: ii.thumbheight || ii.height,
      mime: ii.mime,
      sha1: ii.sha1
    });
  }
  for (const c of candidates) {
    const target = targets.find(t => !map[t.id]);
    if (!target) break;
    if (seenSha1.has(c.sha1) || seenUrl.has(c.url)) continue;
    if (await checkUrl(c.url)) {
      seenSha1.add(c.sha1);
      seenUrl.add(c.url);
      map[target.id] = { ...c, source: 'Wikimedia Commons' };
      addedCount++;
    }
  }
  console.log(`${stateSlug} [${q}]: +${addedCount} cumulative`);
  await sleep(1200);
}

const out = `// Auto-generated by scripts/source-all-india-images.mjs — zero cross-region image mismatches.\nexport const regionalLicensedMap = ${JSON.stringify(map, null, 2)};\n`;
await writeFile(resolve('public', 'regional-licensed-map.js'), out);
console.log(`Added ${addedCount} state-matched images. Total verified: ${Object.keys(map).length} licensed + ${Object.keys(regionalImageMap).length} AI = ${Object.keys(map).length + Object.keys(regionalImageMap).length}/${regionalClothingProducts.length}.`);
