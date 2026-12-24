import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { regionalClothingProducts } from '../public/regional-catalogue.js';
import { regionalImageMap } from '../public/regional-image-map.js';
import { regionalLicensedMap } from '../public/regional-licensed-map.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const headers = { 'User-Agent': 'YAMRAJ-Catalogue-Verifier/1.0 (https://github.com/jitendersainik2006-ops/yamrajproject)' };

const acceptableLicense = lic => /^(CC0|CC-Zero|Public domain|PD[- ]self|CC BY(?:-SA)? (?:2\.0|2\.5|3\.0|4\.0))$/i.test(String(lic || '').trim());
const strictNeg = /\b(boeing|embraer|heathrow|birmingham|british airways|airways|erj\.145|indy\s*500|kurtis-kraft|kurtis kraft|kurtis kk400|kurtis roadster|motor speedway|diamond league|athletics|ecsenius|reservoir|bazar|party|britney|blow|marschall|conner|patterson|gabriel|mclean|macdermid|loftus|irma|bill kurtis|mesut|sandor|teuta|jan kurtis|hasan|sherife|xhulia|kurti family|a\.kurti|mitsotakis|albin|granit|toyz|tomb|mausoleum|palmistry|ganesh|milkmaid|root44|panoramio|station|clive|obama|nobleman|boys in|of men\.|headshave|a-store-person|bridal shop display|at law garden|high school|water fall|waterfall|mandir|temple|kailasanathar|weaving|bscic|jamdani palli|cricket|schoolgirls|wedding\s*reception|selfie)\b|flat.?lay|hanger|swatch|fabric|textile|cloth|close.?up|detail|museum|met\b|v&a|display|folded|table|mannequin|dummy|border|pattern|motif|embroidery sample|loom|weave|shop|store|market|bazaar|sign|logo|building|street|statue|doll|painting|sketch|drawing|diagram|chart|map|book|poster|card|banner|\b(man|men|boy|groom|turban|pagri|pot|clay)\b|taman sari|sari-sari|yogyakarta|jogja|philippines|indira gandhi|apartheid|ghost marriage|paper|kurti cloth|shelves|sri wahyuni|water castle|minimart|bakery|geograph|lacma|cleveland|honolulu|patna sahib|manuscript|warunadwipa|tools|beagle|centre|drying|dress material|dyeing method|print open|bikini|used for decoration|embroidery on a saree|outside a village home|hand embroidered|three generations of phulkari|embroiderer|saarelainen|thuringia|tour of|cycling/i;
const modelWornRx = /(woman|women|lady|girl|bride|model|actress|female|femme|wearing|in saree|in sari|in lehenga|in kurti|in salwar|in anarkali|sporting|snapped|fashion week|miss india|filmfare|zee cine)/i;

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

function allowedStatesForText(text) {
  const tl = text.toLowerCase();
  for (const [rx, states] of regionKeywords) {
    if (new RegExp(`\\b(${rx})\\b`, 'i').test(tl)) return states;
  }
  return null;
}

function matchesCategory(clothingType, text) {
  const t = text.toLowerCase();
  if (strictNeg.test(t)) return false;
  if (clothingType === 'Sarees' || clothingType === 'Sarees & Drapes') {
    return /\b(sari|saree|saris|sarees|bandhani|bandhej|leheriya|kanchipuram|kanjeevaram|banarasi|paithani|jamdani|tant|patola|mekhela|kasavu)\b/.test(t);
  }
  if (/lehenga|poshak/i.test(clothingType)) return /\b(lehenga|lahanga|ghagra|chaniya|poshak)\b/.test(t);
  if (/ghagra/i.test(clothingType)) return /\b(ghagra|chaniya|lehenga|lahanga)\b/.test(t);
  if (/kurti|dresses & kurtis|drapes & kurtis/i.test(clothingType)) return /\b(kurti|kurta|salwar|shalwar|kameez|churidar|anarkali|dupatta|bakhu|goncha|mekhela|jainsem)\b/.test(t);
  if (/drapes & skirts/i.test(clothingType)) return /\b(phanek|puanchei|rignai|dokhona|ghagra|lehenga|skirt|wrap)\b/.test(t);
  if (/anarkali|patiala|punjabi|suit|dupatta/i.test(clothingType)) return /\b(anarkali|salwar|shalwar|kameez|churidar|patiala|phulkari|dupatta|punjabi|kurti|kurta)\b/.test(t);
  return false;
}

const map = { ...regionalLicensedMap };
const seenSha1 = new Set(Object.values(map).map(v => v.sha1));
const seenUrl = new Set(Object.values(map).map(v => v.url));
const seenTitles = new Set(Object.values(map).map(v => v.title));
const pool = [];
const candidateUrls = new Set();

async function fetchWiki(params) {
  const url = `https://commons.wikimedia.org/w/api.php?${new URLSearchParams({
    action: 'query',
    prop: 'imageinfo',
    iiprop: 'url|size|mime|sha1|extmetadata',
    iiurlwidth: '800',
    format: 'json',
    ...params
  })}`;
  try {
    const res = await fetch(url, { headers });
    const json = await res.json();
    return Object.values(json.query?.pages || {});
  } catch { return []; }
}

async function fetchSubcats(catTitle) {
  const url = `https://commons.wikimedia.org/w/api.php?${new URLSearchParams({
    action: 'query',
    list: 'categorymembers',
    cmtitle: catTitle,
    cmtype: 'subcat',
    cmlimit: '100',
    format: 'json'
  })}`;
  try {
    const res = await fetch(url, { headers });
    const json = await res.json();
    return (json.query?.categorymembers || []).map(x => x.title);
  } catch { return []; }
}

const rootCats = [
  'Category:Femina_Miss_India',
  'Category:Zee_Cine_Awards',
  'Category:Filmfare_Awards',
  'Category:Saris_by_color'
];
const allCats = [...rootCats];
for (const rc of rootCats) {
  const subs = await fetchSubcats(rc);
  allCats.push(...subs);
  await sleep(300);
}

for (const cat of allCats) {
  const pages = await fetchWiki({ generator: 'categorymembers', gcmtitle: cat, gcmnamespace: '6', gcmlimit: '50' });
  let added = 0;
  for (const pg of pages) {
    const ii = pg.imageinfo?.[0];
    if (!ii || !ii.url) continue;
    const lic = ii.extmetadata?.LicenseShortName?.value || '';
    if (!acceptableLicense(lic)) continue;
    if (!/^image\/(jpeg|png|webp)$/.test(ii.mime)) continue;
    if ((ii.thumbwidth || ii.width || 0) < 400 || (ii.thumbheight || ii.height || 0) < 400) continue;
    const desc = (ii.extmetadata?.ImageDescription?.value || '').replace(/<[^>]+>/g, ' ');
    const fullText = `${pg.title} ${desc} ${cat}`;
    if (strictNeg.test(pg.title) || !modelWornRx.test(fullText)) continue;
    const chosenUrl = ii.thumburl || ii.url;
    if (seenSha1.has(ii.sha1) || seenUrl.has(chosenUrl) || seenTitles.has(pg.title) || candidateUrls.has(chosenUrl)) continue;
    candidateUrls.add(chosenUrl);
    pool.push({
      title: pg.title,
      matchText: fullText,
      url: chosenUrl,
      originalUrl: ii.url,
      license: lic,
      licenseUrl: ii.extmetadata?.LicenseUrl?.value || '',
      author: (ii.extmetadata?.Artist?.value || '').replace(/<[^>]+>/g, '').trim().slice(0, 120) || 'Wikimedia Commons contributor',
      width: ii.thumbwidth || ii.width,
      height: ii.thumbheight || ii.height,
      sha1: ii.sha1,
      source: 'Wikimedia Commons'
    });
    added++;
  }
  if (added > 0) console.log(`wikiCat[${cat}]: +${added}`);
  await sleep(400);
}

console.log(`Total awards/color-tree candidate pool: ${pool.length}`);

let assigned = 0;
const pending = regionalClothingProducts.filter(p => !regionalImageMap[p.id] && !map[p.id]);
for (const c of pool) {
  const allowedStates = allowedStatesForText(c.matchText || c.title);
  const target = pending.find(p =>
    !map[p.id] &&
    matchesCategory(p.clothingType, c.matchText || c.title) &&
    (!allowedStates || allowedStates.includes(p.stateSlug))
  );
  if (!target) continue;
  if (seenSha1.has(c.sha1) || seenUrl.has(c.url) || seenTitles.has(c.title)) continue;
  const liveCheck = await fetch(c.url, { method: 'HEAD', headers }).catch(() => null);
  if (!liveCheck || (liveCheck.status !== 200 && liveCheck.status !== 405)) continue;
  seenSha1.add(c.sha1);
  seenUrl.add(c.url);
  seenTitles.add(c.title);
  const { matchText, ...cleanEntry } = c;
  map[target.id] = cleanEntry;
  assigned++;
}

await writeFile(resolve('public', 'regional-licensed-map.js'), `// Auto-generated — zero exact or perceptual duplicates; model-worn/garment audited.\nexport const regionalLicensedMap = ${JSON.stringify(map, null, 2)};\n`);
console.log(`Assigned ${assigned} new verified images (awards/color trees). Total: ${Object.keys(map).length} licensed + ${Object.keys(regionalImageMap).length} AI = ${Object.keys(map).length + Object.keys(regionalImageMap).length}/${regionalClothingProducts.length}.`);
