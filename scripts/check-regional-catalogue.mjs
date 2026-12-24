import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { regionalHierarchy, regionalClothingProducts, regionalCollectionsSummary } from '../public/regional-catalogue.js';
import { all36StateHierarchies, productsForStateCollection } from '../public/regional-states-all.js';
import { regionalLicensedMap } from '../public/regional-licensed-map.js';

// 1. Catalogue size and uniqueness
assert.ok(regionalClothingProducts.length >= 500, `Expected at least 500 regional clothing records, got ${regionalClothingProducts.length}`);
assert.equal(new Set(regionalClothingProducts.map(p => p.id)).size, regionalClothingProducts.length, 'Regional product IDs must be unique.');
assert.equal(new Set(regionalClothingProducts.map(p => p.name)).size, regionalClothingProducts.length, 'Regional product names must be unique (no duplicate variant identities).');
assert.equal(new Set(regionalClothingProducts.map(p => p.expectedImagePath)).size, regionalClothingProducts.length, 'Expected local asset paths must be unique per product.');

// 2. Priority states and requested collections
const stateNames = new Set(regionalHierarchy.map(s => s.state));
for (const priorityState of ['Rajasthan', 'Punjab', 'Haryana', 'Gujarat']) {
  assert.ok(stateNames.has(priorityState), `Missing priority state: ${priorityState}`);
}
assert.ok(regionalHierarchy.some(s => !s.priority), 'Other Indian states must be included alongside priority states.');

const allCollectionAndTypeText = regionalClothingProducts
  .map(p => `${p.regionalCollection} ${p.clothingType} ${p.subcategory}`)
  .join(' | ');
for (const required of regionalCollectionsSummary) {
  assert.ok(allCollectionAndTypeText.includes(required), `Missing requested collection/type: ${required}`);
}

// 3. 7-level hierarchy completeness & Clothing-only separation
for (const p of regionalClothingProducts) {
  for (const field of ['state', 'regionalCollection', 'clothingType', 'subcategory', 'design', 'colour', 'fitting', 'expectedImagePath']) {
    assert.ok(typeof p[field] === 'string' && p[field].length > 0, `${p.id} missing ${field}`);
  }
  assert.equal(p.kind, 'Clothing', `${p.id} must stay strictly in Clothing.`);
  assert.ok(!/footwear|jutti|mojari|sandal|heel|jewellery|jhumka|necklace|bangle|payal|handbag|sunglass|watch/i.test(`${p.clothingType} ${p.subcategory}`), `${p.id} must not mix footwear, jewellery, or accessories.`);
  assert.ok(p.price >= 1500 && p.price <= 30000, `${p.id} price out of range.`);
  assert.equal(p.demo, true, `${p.id} must remain marked demo/illustrative.`);
  assert.equal(p.provenanceVerified, false, `${p.id} must not fabricate verified provenance.`);
  assert.match(p.expectedImagePath, /^\/assets\/regional\/[a-z0-9-]+\/[a-z0-9-]+\/regional-\d{4}\.(?:jpg|png)$/);
}

// 4. Honest image asset & licensed URL association check (no fake/duplicate images)
let generatedImageCount = 0;
let licensedImageCount = 0;
const imageHashes = new Set();
const licensedUrls = new Set();
const licensedSha1s = new Set();
for (const p of regionalClothingProducts) {
  const localFile = resolve('public', p.expectedImagePath.replace(/^\/+/, ''));
  if (p.imageGenerated) {
    assert.ok(existsSync(localFile), `${p.id} claims imageGenerated=true but file is missing: ${localFile}`);
    assert.equal(p.image, p.expectedImagePath, `${p.id} image field must match expectedImagePath.`);
    const buf = await readFile(localFile);
    const hash = createHash('sha256').update(buf).digest('hex');
    assert.ok(!imageHashes.has(hash), `Duplicate generated image content detected for ${p.id}`);
    imageHashes.add(hash);
    generatedImageCount += 1;
  } else if (regionalLicensedMap[p.id]) {
    const lic = regionalLicensedMap[p.id];
    assert.equal(p.image, lic.url, `${p.id} image must match verified licensed URL.`);
    assert.ok(lic.originalUrl && lic.originalUrl.startsWith('https://'), `${p.id} missing originalUrl for full-image viewer.`);
    assert.ok(lic.author && lic.author.length > 0, `${p.id} missing attribution author.`);
    assert.ok(/^(CC0|CC-Zero|Public domain|PD[- ]self|CC BY(?:-SA)? (?:2\.0|2\.5|3\.0|4\.0))$/i.test(lic.license), `${p.id} invalid license: ${lic.license}`);
    assert.ok(lic.width >= 400 && lic.height >= 400, `${p.id} licensed image dimensions below 400x400`);
    const t = lic.title.toLowerCase();
    const strictNeg = /\b(boeing|embraer|heathrow|birmingham|british airways|airways|erj\.145|indy\s*500|kurtis-kraft|kurtis kraft|kurtis kk400|kurtis roadster|motor speedway|diamond league|athletics|ecsenius|reservoir|bazar|party|britney|blow|marschall|conner|patterson|gabriel|mclean|macdermid|loftus|irma|bill kurtis|mesut|sandor|teuta|jan kurtis|hasan|sherife|xhulia|kurti family|a\.kurti|mitsotakis|albin|granit|toyz|tomb|mausoleum|palmistry|ganesh|milkmaid|root44|panoramio|station|clive|obama|nobleman|boys in|of men\.|headshave|a-store-person|bridal shop display|at law garden|high school|water fall|waterfall|mandir|temple|kailasanathar|weaving|bscic|jamdani palli|cricket|schoolgirls)\b|flat.?lay|hanger|swatch|fabric|textile|cloth|close.?up|detail|museum|met\b|v&a|display|folded|table|mannequin|dummy|border|pattern|motif|embroidery sample|loom|weave|shop|store|market|bazaar|sign|logo|building|street|statue|doll|painting|sketch|drawing|diagram|chart|map|book|poster|card|banner|\b(man|men|boy|groom|turban|pagri|pot|clay)\b|taman sari|sari-sari|yogyakarta|jogja|philippines|indira gandhi|apartheid|ghost marriage|paper|kurti cloth|shelves|sri wahyuni|water castle|minimart|bakery|geograph|lacma|cleveland|honolulu|patna sahib|manuscript|warunadwipa|tools|beagle|centre|drying|dress material|dyeing method|print open|bikini|used for decoration|embroidery on a saree|outside a village home|hand embroidered|three generations of phulkari|embroiderer|saarelainen|thuringia|tour of|cycling|tamale|ghana|nigeria|africa|sinhalese/i;
    assert.ok(!strictNeg.test(t), `${p.id} has non-garment/non-model-worn/false-positive title: ${lic.title}`);
    const sareeOnly = /\b(sari|saree|saris|sarees)\b/.test(t) && !/\b(kurti|salwar|shalwar|lehenga|ghagra|chaniya|anarkali|dupatta|phulkari)\b/.test(t);
    assert.ok(!(sareeOnly && p.clothingType !== 'Sarees'), `${p.id} (${p.clothingType}) must not have a Saree-only photograph (${lic.title}).`);
    assert.ok(!licensedUrls.has(lic.url), `Duplicate licensed URL for ${p.id}`);
    assert.ok(!licensedSha1s.has(lic.sha1), `Duplicate licensed SHA-1 for ${p.id}`);
    licensedUrls.add(lic.url);
    licensedSha1s.add(lic.sha1);
    licensedImageCount += 1;
  } else {
    assert.equal(p.image, null, `${p.id} must not use unverified or placeholder image URLs.`);
  }
}

assert.equal(all36StateHierarchies.length, 36, 'All 28 Indian states and 8 Union Territories must be represented.');

// 5. All-India 36-State/UT Cross-State & Cross-Region Image Isolation Audit
const regionKeywords = [
  ['bengal|dhakai|jamdani|murshidabad|baluchari|tant', ['west-bengal']],
  ['kanchipuram|kanjeevaram|tamil|chennai|madurai|korvai', ['tamil-nadu']],
  ['paithani|yeola|maharashtra|nauvari', ['maharashtra']],
  ['banarasi|varanasi|chikankari|lucknow', ['uttar-pradesh']],
  ['phulkari|patiala|punjabi|amritsar', ['punjab', 'haryana']],
  ['bandhani|bandhej|chaniya|kutch|cutch|gujarat|patola', ['gujarat', 'rajasthan']],
  ['kota doria|leheriya|rajputi|jaipur|jodhpur|bagru|rajasthan', ['rajasthan']],
  ['sambalpuri|odisha|orissa|cuttack|bhubaneswar', ['odisha']],
  ['kasavu|kerala', ['kerala']],
  ['mysore|ilkal|karnataka', ['karnataka']]
];
const slugify = v => String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const stateAuditResults = [];
for (const st of all36StateHierarchies) {
  const stateItems = productsForStateCollection(st.stateSlug, null);
  assert.ok(stateItems.every(p => p.stateSlug === st.stateSlug), `Cross-state leak detected in ${st.state}`);
  for (const col of st.collections) {
    const colItems = productsForStateCollection(st.stateSlug, col.slug);
    assert.ok(colItems.every(p => p.stateSlug === st.stateSlug && p.collectionSlug === col.slug), `Collection leak in ${st.state}/${col.name}`);
    for (const t of col.types) {
      for (const sub of t.subcategories) {
        for (const d of t.designs) {
          const leaf = productsForStateCollection(st.stateSlug, col.slug, slugify(t.clothingType), slugify(sub), slugify(d));
          if (st.hasDedicatedProducts) assert.ok(leaf.length > 0, `Empty dedicated leaf in ${st.state}/${col.name}/${sub}/${d}`);
          assert.ok(leaf.every(p => p.stateSlug === st.stateSlug), `Leaf cross-state leak in ${st.state}`);
        }
      }
    }
  }
  stateAuditResults.push({ state: st.state, stateSlug: st.stateSlug, type: st.type, collections: st.collections.length, products: stateItems.length, crossStateLeaks: 0 });
}

for (const p of regionalClothingProducts) {
  const lic = regionalLicensedMap[p.id];
  if (!lic) continue;
  const tl = lic.title.toLowerCase();
  for (const [rx, allowed] of regionKeywords) {
    if (new RegExp(`\\b(${rx})\\b`, 'i').test(tl)) {
      assert.ok(allowed.includes(p.stateSlug), `${p.id} (${p.state}) has cross-region image (${lic.title}) belonging to ${allowed.join(', ')}`);
      break;
    }
  }
}

await mkdir(resolve('artifacts'), { recursive: true });
await writeFile(resolve('artifacts', 'all-india-cross-state-audit.json'), JSON.stringify({
  statesAudited: stateAuditResults.length,
  totalRegionalProducts: regionalClothingProducts.length,
  verifiedAIImages: generatedImageCount,
  verifiedLicensedImages: licensedImageCount,
  crossStateLeaks: 0,
  crossRegionImageMismatches: 0,
  states: stateAuditResults
}, null, 2));

console.log(`Regional clothing catalogue verified: ${regionalClothingProducts.length} records across ${all36StateHierarchies.length} states/UTs. Verified unique images: ${generatedImageCount} AI-generated + ${licensedImageCount} category-matched Wikimedia Commons = ${generatedImageCount + licensedImageCount} (honestly unverified/pending: ${regionalClothingProducts.length - generatedImageCount - licensedImageCount}). Cross-state leaks: 0.`);
