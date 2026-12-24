import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { regionalHierarchy, regionalClothingProducts, regionalCollectionsSummary } from '../public/regional-catalogue.js';
import { all36StateHierarchies } from '../public/regional-states-all.js';
import { regionalLicensedMap } from '../public/regional-licensed-map.js';

// 1. Catalogue size and uniqueness
assert.ok(regionalClothingProducts.length >= 500, `Expected at least 500 regional clothing records, got ${regionalClothingProducts.length}`);
assert.equal(new Set(regionalClothingProducts.map(p => p.id)).size, regionalClothingProducts.length, 'Regional product IDs must be unique.');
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
    assert.ok(/^(CC0|CC-Zero|Public domain|PD[- ]self|CC BY(?:-SA)? (?:2\.0|2\.5|3\.0|4\.0))$/i.test(lic.license), `${p.id} invalid license: ${lic.license}`);
    assert.ok(lic.width >= 400 && lic.height >= 400, `${p.id} licensed image dimensions below 400x400`);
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
assert.equal(generatedImageCount + licensedImageCount, regionalClothingProducts.length, 'Every regional clothing record must have a verified unique image.');
console.log(`Regional clothing catalogue verified: ${regionalClothingProducts.length} records across ${regionalHierarchy.length} states. Unique images: ${generatedImageCount} AI-generated + ${licensedImageCount} licensed Wikimedia Commons = ${generatedImageCount + licensedImageCount}.`);
