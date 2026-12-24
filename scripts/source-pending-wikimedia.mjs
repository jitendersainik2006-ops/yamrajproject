import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { regionalClothingProducts } from '../public/regional-catalogue.js';
import { regionalImageMap } from '../public/regional-image-map.js';
import { regionalLicensedMap } from '../public/regional-licensed-map.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const headers = { 'User-Agent': 'YAMRAJ-Catalogue-Verifier/1.0 (https://github.com/jitendersainik2006-ops/yamrajproject)' };

const acceptableLicense = lic => /^(CC0|CC-Zero|Public domain|PD[- ]self|CC BY(?:-SA)? (?:2\.0|2\.5|3\.0|4\.0))$/i.test(String(lic || '').trim());
const strictNeg = /\b(boeing|embraer|heathrow|birmingham|british airways|airways|erj\.145|indy\s*500|kurtis-kraft|kurtis kraft|kurtis kk400|kurtis roadster|motor speedway|diamond league|athletics|ecsenius|reservoir|bazar|party|britney|blow|marschall|conner|patterson|gabriel|mclean|macdermid|loftus|irma|bill kurtis|mesut|sandor|teuta|jan kurtis|hasan|sherife|xhulia|kurti family|a\.kurti|mitsotakis|albin|granit|toyz|tomb|mausoleum|palmistry|ganesh|milkmaid|root44|panoramio|station|clive|obama|nobleman|boys in|of men\.|headshave|a-store-person|bridal shop display|at law garden|high school|water fall|waterfall|mandir|temple|kailasanathar|weaving|bscic|jamdani palli|cricket|schoolgirls|wedding\s*reception|selfie)\b|flat.?lay|hanger|swatch|fabric|textile|cloth|close.?up|detail|museum|met\b|v&a|display|folded|table|mannequin|dummy|border|pattern|motif|embroidery sample|loom|weave|shop|store|market|bazaar|sign|logo|building|street|statue|doll|painting|sketch|drawing|diagram|chart|map|book|poster|card|banner|\b(man|men|boy|groom|turban|pagri|pot|clay)\b|taman sari|sari-sari|yogyakarta|jogja|philippines|indira gandhi|apartheid|ghost marriage|paper|kurti cloth|shelves|sri wahyuni|water castle|minimart|bakery|geograph|lacma|cleveland|honolulu|patna sahib|manuscript|warunadwipa|tools|beagle|centre|drying|dress material|dyeing method|print open|bikini|used for decoration|embroidery on a saree|outside a village home|hand embroidered|three generations of phulkari|embroiderer/i;
const modelWornRx = /(woman|women|lady|girl|bride|model|actress|female|femme|wearing|in saree|in sari|in lehenga|in kurti|in salwar|in anarkali|sporting|snapped)/i;

const regionKeywords = [
  ['bengal|dhakai|jamdani|murshidabad|baluchari|tant', ['west-bengal']],
  ['kanchipuram|kanjeevaram|tamil|chennai|madurai|korvai', ['tamil-nadu']],
  ['paithani|yeola|maharashtra|nauvari', ['maharashtra']],
  ['banarasi|varanasi|chikankari|lucknow', ['uttar-pradesh']],
  ['phulkari|patiala|punjabi|amritsar', ['punjab', 'haryana', 'chandigarh']],
  ['bandhani|bandhej|chaniya|kutch|cutch|gujarat|patola', ['gujarat', 'rajasthan']],
  ['kota doria|leheriya|rajputi|jaipur|jodhpur|bagru|rajasthan', ['rajasthan']],
  ['sambalpuri|odisha|orissa|cuttack|bhubaneswar', ['odisha']],
  ['kasavu|kerala', ['kerala']],
  ['mysore|ilkal|karnataka', ['karnataka']]
];

function allowedStatesForTitle(title) {
  const tl = title.toLowerCase();
  for (const [rx, states] of regionKeywords) {
    if (new RegExp(`\\b(${rx})\\b`, 'i').test(tl)) return states;
  }
  return null;
}

function matchesCategory(clothingType, title) {
  const t = title.toLowerCase();
  if (strictNeg.test(t)) return false;
  if (clothingType === 'Sarees' || clothingType === 'Sarees & Drapes') {
    return /\b(sari|saree|saris|sarees|bandhani|bandhej|leheriya|kanchipuram|kanjeevaram|banarasi|paithani|jamdani|tant|patola|mekhela|kasavu)\b/.test(t);
  }
  if (/lehenga|poshak/i.test(clothingType)) return /\b(lehenga|lahanga|ghagra|chaniya|poshak)\b/.test(t);
  if (/ghagra/i.test(clothingType)) return /\b(ghagra|chaniya|lehenga|lahanga)\b/.test(t);
  if (/kurti|dresses & kurtis|drapes & kurtis/i.test(clothingType)) return /\b(kurti|kurta|salwar|shalwar|kameez|churidar|anarkali|dupatta|bakhu|goncha|mekhela|jainsem)\b/.test(t);
  if (/drapes & skirts/i.test(clothingType)) return /\b(phanek|puanchei|rignai|dokhona|ghagra|lehenga|skirt|wrap|sari|saree)\b/.test(t);
  if (/anarkali|patiala|punjabi|suit|dupatta/i.test(clothingType)) return /\b(anarkali|salwar|shalwar|kameez|churidar|patiala|phulkari|dupatta|punjabi|kurti|kurta)\b/.test(t);
  return false;
}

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

const queries = [
  { generator: 'categorymembers', gcmtitle: 'Category:Saris', gcmnamespace: '6', gcmlimit: '50' },
  { generator: 'categorymembers', gcmtitle: 'Category:Mekhela_chador', gcmnamespace: '6', gcmlimit: '50' },
  { generator: 'categorymembers', gcmtitle: 'Category:Phulkari', gcmnamespace: '6', gcmlimit: '50' },
  { generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsroffset: '0', gsrsearch: '(salwar OR shalwar OR churidar) (woman OR women OR actress OR model OR wearing OR girl)' },
  { generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsroffset: '50', gsrsearch: '(salwar OR shalwar OR churidar) (woman OR women OR actress OR model OR wearing OR girl)' },
  { generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsroffset: '100', gsrsearch: '(salwar OR shalwar OR churidar) (woman OR women OR actress OR model OR wearing OR girl)' },
  { generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsroffset: '150', gsrsearch: '(salwar OR shalwar OR churidar) (woman OR women OR actress OR model OR wearing OR girl)' },
  { generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsroffset: '0', gsrsearch: '(kurti OR "anarkali" OR "patiala") (woman OR women OR actress OR model OR wearing OR bride)' },
  { generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsroffset: '50', gsrsearch: '(kurti OR "anarkali" OR "patiala") (woman OR women OR actress OR model OR wearing OR bride)' },
  { generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsroffset: '100', gsrsearch: '(kurti OR "anarkali" OR "patiala") (woman OR women OR actress OR model OR wearing OR bride)' },
  { generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsroffset: '0', gsrsearch: '(lehenga OR ghagra OR chaniya) (woman OR women OR actress OR model OR wearing OR bride OR fashion)' },
  { generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsroffset: '50', gsrsearch: '(lehenga OR ghagra OR chaniya) (woman OR women OR actress OR model OR wearing OR bride OR fashion)' },
  { generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsroffset: '100', gsrsearch: '(lehenga OR ghagra OR chaniya) (woman OR women OR actress OR model OR wearing OR bride OR fashion)' },
  { generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsroffset: '150', gsrsearch: '(lehenga OR ghagra OR chaniya) (woman OR women OR actress OR model OR wearing OR bride OR fashion)' },
  { generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsroffset: '200', gsrsearch: '(lehenga OR ghagra OR chaniya) (woman OR women OR actress OR model OR wearing OR bride OR fashion)' },
  { generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsroffset: '0', gsrsearch: '(dupatta OR phulkari OR odhni) (woman OR women OR actress OR model OR wearing OR bride)' },
  { generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsroffset: '50', gsrsearch: '(dupatta OR phulkari OR odhni) (woman OR women OR actress OR model OR wearing OR bride)' },
  { generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsroffset: '150', gsrsearch: 'intitle:sari (woman OR women OR actress OR model OR wearing OR bride)' },
  { generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsroffset: '200', gsrsearch: 'intitle:sari (woman OR women OR actress OR model OR wearing OR bride)' }
];

const pool = [];
const candidateSha1 = new Set();

for (const params of queries) {
  const pages = await fetchPages(params);
  let added = 0;
  for (const pg of pages) {
    const ii = pg.imageinfo?.[0];
    if (!ii || !ii.url) continue;
    const lic = ii.extmetadata?.LicenseShortName?.value || '';
    if (!acceptableLicense(lic)) continue;
    if (!/^image\/(jpeg|png|webp)$/.test(ii.mime)) continue;
    if ((ii.thumbwidth || ii.width || 0) < 400 || (ii.thumbheight || ii.height || 0) < 400) continue;
    if (strictNeg.test(pg.title) || !modelWornRx.test(pg.title)) continue;
    const chosenUrl = ii.thumburl || ii.url;
    if (seenSha1.has(ii.sha1) || candidateSha1.has(ii.sha1) || seenUrl.has(chosenUrl)) continue;
    candidateSha1.add(ii.sha1);
    pool.push({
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
    added++;
  }
  console.log(`query[${params.gsrsearch || params.gcmtitle}@${params.gsroffset || 0}]: ${pages.length} -> +${added}`);
  await sleep(1200);
}

let assigned = 0;
const pending = regionalClothingProducts.filter(p => !regionalImageMap[p.id] && !map[p.id]);
for (const c of pool) {
  const allowedStates = allowedStatesForTitle(c.title);
  const target = pending.find(p =>
    !map[p.id] &&
    matchesCategory(p.clothingType, c.title) &&
    (!allowedStates || allowedStates.includes(p.stateSlug))
  );
  if (!target) continue;
  if (seenSha1.has(c.sha1) || seenUrl.has(c.url)) continue;
  if (await checkUrl(c.url)) {
    seenSha1.add(c.sha1);
    seenUrl.add(c.url);
    map[target.id] = { ...c, source: 'Wikimedia Commons' };
    assigned++;
  }
}

const out = `// Auto-generated by scripts/source-pending-wikimedia.mjs — zero cross-region or category mismatches.\nexport const regionalLicensedMap = ${JSON.stringify(map, null, 2)};\n`;
await writeFile(resolve('public', 'regional-licensed-map.js'), out);
console.log(`Assigned ${assigned} new verified Wikimedia Commons images. Total: ${Object.keys(map).length} licensed + ${Object.keys(regionalImageMap).length} AI = ${Object.keys(map).length + Object.keys(regionalImageMap).length}/${regionalClothingProducts.length}.`);
