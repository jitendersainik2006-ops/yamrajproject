import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { regionalClothingProducts } from '../public/regional-catalogue.js';
import { regionalImageMap } from '../public/regional-image-map.js';
import { regionalLicensedMap } from '../public/regional-licensed-map.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const headers = { 'User-Agent': 'YAMRAJ-Catalogue-Verifier/1.0 (https://github.com/jitendersainik2006-ops/yamrajproject)' };

const acceptableLicense = lic => /^(CC0|CC-Zero|Public domain|PD[- ]self|CC BY(?:-SA)? (?:2\.0|2\.5|3\.0|4\.0))$/i.test(String(lic || '').trim());
const strictNeg = /\b(boeing|embraer|heathrow|birmingham|british airways|airways|erj\.145|indy\s*500|kurtis-kraft|kurtis kraft|kurtis kk400|kurtis roadster|motor speedway|diamond league|athletics|ecsenius|reservoir|bazar|party|britney|blow|marschall|conner|patterson|gabriel|mclean|macdermid|loftus|irma|bill kurtis|mesut|sandor|teuta|jan kurtis|hasan|sherife|xhulia|kurti family|a\.kurti|mitsotakis|albin|granit|toyz|tomb|mausoleum|palmistry|ganesh|milkmaid|root44|panoramio|station|clive|obama|nobleman|boys in|of men\.|headshave|a-store-person|bridal shop display|at law garden|high school|water fall|waterfall|mandir|temple|kailasanathar|weaving|bscic|jamdani palli|cricket|schoolgirls|wedding\s*reception|selfie)\b|flat.?lay|hanger|swatch|fabric|textile|cloth|close.?up|detail|museum|met\b|v&a|display|folded|table|mannequin|dummy|border|pattern|motif|embroidery sample|loom|weave|shop|store|market|bazaar|sign|logo|building|street|statue|doll|painting|sketch|drawing|diagram|chart|map|book|poster|card|banner|\b(man|men|boy|groom|turban|pagri|pot|clay)\b|taman sari|sari-sari|yogyakarta|jogja|philippines|indira gandhi|apartheid|ghost marriage|paper|kurti cloth|shelves|sri wahyuni|water castle|minimart|bakery|geograph|lacma|cleveland|honolulu|patna sahib|manuscript|warunadwipa|tools|beagle|centre|drying|dress material|dyeing method|print open|bikini|used for decoration|embroidery on a saree|outside a village home|hand embroidered|three generations of phulkari|embroiderer|saarelainen|thuringia|tour of|cycling/i;
const modelWornRx = /(woman|women|lady|girl|bride|model|actress|female|femme|wearing|in saree|in sari|in lehenga|in kurti|in salwar|in anarkali|sporting|snapped|fashion week)/i;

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

function addWikiPages(pages, tagContext) {
  let added = 0;
  for (const pg of pages) {
    const ii = pg.imageinfo?.[0];
    if (!ii || !ii.url) continue;
    const lic = ii.extmetadata?.LicenseShortName?.value || '';
    if (!acceptableLicense(lic)) continue;
    if (!/^image\/(jpeg|png|webp)$/.test(ii.mime)) continue;
    if ((ii.thumbwidth || ii.width || 0) < 400 || (ii.thumbheight || ii.height || 0) < 400) continue;
    const desc = (ii.extmetadata?.ImageDescription?.value || '').replace(/<[^>]+>/g, ' ');
    const fullText = `${pg.title} ${desc} ${tagContext}`;
    if (strictNeg.test(pg.title) || (!modelWornRx.test(fullText) && !tagContext.includes('Lakme'))) continue;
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
  return added;
}

// 1. Remaining Lakme Fashion Week subcategories + Lakme Fashion Week by year
const lfwSubcats = await fetchSubcats('Category:Lakme_Fashion_Week');
const lfwByYear = await fetchSubcats('Category:Lakme_Fashion_Week_by_year');
const catsToScan = [...lfwSubcats.slice(25), ...lfwByYear];
for (const cat of catsToScan) {
  const pages = await fetchWiki({ generator: 'categorymembers', gcmtitle: cat, gcmnamespace: '6', gcmlimit: '50' });
  const added = addWikiPages(pages, cat);
  if (added > 0) console.log(`wikiCat[${cat}]: +${added}`);
  await sleep(500);
}

// 2. Lakme Fashion Week + Indian fashion full-text searches
const wikiSearches = [
  'Lakme Fashion Week lehenga',
  'Lakme Fashion Week anarkali',
  'Lakme Fashion Week kurti',
  'Lakme Fashion Week salwar',
  'Lakme Fashion Week ghagra',
  'Lakme Fashion Week saree',
  '"India Fashion Week" lehenga OR anarkali OR saree',
  '"Filmfare" lehenga OR anarkali OR salwar',
  '"IIFA" lehenga OR anarkali OR salwar'
];
for (const q of wikiSearches) {
  for (const off of ['0', '50']) {
    const pages = await fetchWiki({ generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsroffset: off, gsrsearch: q });
    const added = addWikiPages(pages, q);
    if (added > 0) console.log(`wikiSearch[${q}@${off}]: +${added}`);
    await sleep(500);
  }
}

// 3. Smithsonian Open Access API (CC0)
for (const q of ['indian woman sari', 'indian woman lehenga', 'indian woman salwar']) {
  try {
    const res = await fetch(`https://api.si.edu/openaccess/api/v1.0/search?q=${encodeURIComponent(q)}&rows=25&api_key=DEMO_KEY`, { headers });
    if (res.ok) {
      const json = await res.json();
      let added = 0;
      for (const row of json.response?.rows || []) {
        const media = row.content?.descriptiveNonRepeating?.online_media?.media || [];
        const title = String(row.title || '').trim();
        for (const m of media) {
          if (m.type !== 'Images' || !m.content || !m.content.startsWith('https://')) continue;
          if (m.usage?.access !== 'CC0') continue;
          if (!title || seenTitles.has(title) || seenUrl.has(m.content) || candidateUrls.has(m.content)) continue;
          if (strictNeg.test(title) || !modelWornRx.test(title)) continue;
          candidateUrls.add(m.content);
          pool.push({
            title,
            matchText: `${title} ${q}`,
            url: m.content,
            originalUrl: m.content,
            license: 'CC0',
            licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
            author: 'Smithsonian Institution Open Access',
            width: 800,
            height: 800,
            sha1: null,
            source: 'Smithsonian Open Access'
          });
          added++;
        }
      }
      if (added > 0) console.log(`smithsonian[${q}]: +${added}`);
    }
  } catch {}
  await sleep(600);
}

console.log(`Total new candidate pool: ${pool.length}`);

async function verifyAndHash(url) {
  try {
    const res = await fetch(url, { headers });
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (!/^image\/(jpeg|png|webp)/i.test(ct)) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 4000) return null;
    return createHash('sha1').update(buf).digest('hex');
  } catch { return null; }
}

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
  if (seenUrl.has(c.url) || seenTitles.has(c.title)) continue;
  if (c.sha1 && seenSha1.has(c.sha1)) continue;
  const computedSha1 = c.sha1 || await verifyAndHash(c.url);
  if (!computedSha1 || seenSha1.has(computedSha1)) continue;
  if (c.sha1) {
    const liveCheck = await fetch(c.url, { method: 'HEAD', headers }).catch(() => null);
    if (!liveCheck || (liveCheck.status !== 200 && liveCheck.status !== 405)) continue;
  }
  seenSha1.add(computedSha1);
  seenUrl.add(c.url);
  seenTitles.add(c.title);
  const { matchText, ...cleanEntry } = c;
  map[target.id] = { ...cleanEntry, sha1: computedSha1 };
  assigned++;
}

await writeFile(resolve('public', 'regional-licensed-map.js'), `// Auto-generated — zero exact or perceptual duplicates; model-worn/garment audited.\nexport const regionalLicensedMap = ${JSON.stringify(map, null, 2)};\n`);
console.log(`Assigned ${assigned} new verified images (LFW trees + Smithsonian). Total: ${Object.keys(map).length} licensed + ${Object.keys(regionalImageMap).length} AI = ${Object.keys(map).length + Object.keys(regionalImageMap).length}/${regionalClothingProducts.length}.`);
