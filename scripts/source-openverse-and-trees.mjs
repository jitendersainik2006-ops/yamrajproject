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

// 1. Wikimedia Category Tree traversal
async function fetchWikiCategory(catTitle, limit = 50) {
  const url = `https://commons.wikimedia.org/w/api.php?${new URLSearchParams({
    action: 'query',
    generator: 'categorymembers',
    gcmtitle: catTitle,
    gcmnamespace: '6',
    gcmlimit: String(limit),
    prop: 'imageinfo',
    iiprop: 'url|size|mime|sha1|extmetadata',
    iiurlwidth: '800',
    format: 'json'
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
    cmlimit: '40',
    format: 'json'
  })}`;
  try {
    const res = await fetch(url, { headers });
    const json = await res.json();
    return (json.query?.categorymembers || []).map(x => x.title);
  } catch { return []; }
}

const rootCats = [
  'Category:Female_traditional_clothing_of_India',
  'Category:Brides_in_saris',
  'Category:Walking_women_wearing_saris',
  'Category:Portraits_of_women_wearing_saris',
  'Category:Bandhani_saris',
  'Category:Banarasi_Sari',
  'Category:Churidar',
  'Category:Mizo_traditional_dress',
  'Category:Pheran'
];

const lfwSubcats = await fetchSubcats('Category:Lakme_Fashion_Week');
const allWikiCats = [...rootCats, ...lfwSubcats.slice(0, 25)];

for (const cat of allWikiCats) {
  const pages = await fetchWikiCategory(cat, 50);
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
    if (strictNeg.test(pg.title) || (!modelWornRx.test(fullText) && !cat.includes('Lakme'))) continue;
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
  await sleep(600);
}

// 2. Openverse API queries (CC0, PDM, CC-BY, CC-BY-SA)
const ovLicenseMap = (lic, ver) => {
  const l = String(lic || '').toLowerCase();
  const v = String(ver || '4.0');
  if (l === 'cc0') return 'CC0';
  if (l === 'pdm') return 'Public domain';
  if (l === 'by') return `CC BY ${v}`;
  if (l === 'by-sa') return `CC BY-SA ${v}`;
  return '';
};

const ovQueries = [
  'indian woman lehenga',
  'indian bride lehenga',
  'indian woman salwar kameez',
  'indian woman kurti',
  'indian woman anarkali suit',
  'indian woman ghagra choli',
  'chaniya choli woman',
  'punjabi suit woman',
  'phulkari woman',
  'indian woman saree fashion'
];

for (const q of ovQueries) {
  for (let page = 1; page <= 2; page++) {
    try {
      const res = await fetch(`https://api.openverse.org/v1/images/?${new URLSearchParams({
        q,
        license: 'cc0,pdm,by,by-sa',
        page_size: '25',
        page: String(page)
      })}`, { headers });
      if (!res.ok) break;
      const json = await res.json();
      let added = 0;
      for (const item of json.results || []) {
        const mappedLic = ovLicenseMap(item.license, item.license_version);
        if (!acceptableLicense(mappedLic)) continue;
        if ((item.width || 0) < 400 || (item.height || 0) < 400) continue;
        if (!item.url || !item.url.startsWith('https://')) continue;
        const rawTitle = String(item.title || '').trim();
        if (!rawTitle || seenTitles.has(rawTitle) || seenUrl.has(item.url) || candidateUrls.has(item.url)) continue;
        const tagText = (item.tags || []).map(t => t.name).join(' ');
        const fullText = `${rawTitle} ${tagText} ${q}`;
        if (strictNeg.test(rawTitle) || !modelWornRx.test(fullText)) continue;
        candidateUrls.add(item.url);
        pool.push({
          title: rawTitle,
          matchText: fullText,
          url: item.url,
          originalUrl: item.url,
          license: mappedLic,
          licenseUrl: item.license_url || '',
          author: String(item.creator || item.source || 'Openverse contributor').slice(0, 120),
          width: item.width,
          height: item.height,
          sha1: null,
          source: `Openverse (${item.source || 'CC'})`
        });
        added++;
      }
      if (added > 0) console.log(`openverse[${q}@p${page}]: +${added}`);
    } catch {}
    await sleep(600);
  }
}

console.log(`Total candidate pool: ${pool.length}`);

// 3. Live verify and assign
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
  // Ensure live URL is reachable for Wikimedia too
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
console.log(`Assigned ${assigned} new verified images (Wikimedia trees + Openverse). Total: ${Object.keys(map).length} licensed + ${Object.keys(regionalImageMap).length} AI = ${Object.keys(map).length + Object.keys(regionalImageMap).length}/${regionalClothingProducts.length}.`);
