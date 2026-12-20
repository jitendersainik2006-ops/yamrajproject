import assert from 'node:assert/strict';
import { fashionProducts, fashionCategories, suitSubcategories, discoveryBrands } from '../public/fashion-catalogue.js';

const expected = [100,70,70,70,50,50,40,30,20];
assert.equal(fashionProducts.length, 500);
assert.equal(new Set(fashionProducts.map(p => p.id)).size, 500);
assert.equal(new Set(fashionProducts.map(p => p.name)).size, 500);
assert.deepEqual(fashionCategories.map(c => fashionProducts.filter(p => p.category === c).length), expected);
assert.equal(suitSubcategories.length, 13);
assert.equal(discoveryBrands.length, 7);
for (const p of fashionProducts) {
  for (const key of ['id','name','category','subcategory','brand','description','fabric','occasion','badge'])
    assert.ok(typeof p[key] === 'string' && p[key].length, p.id + ' missing ' + key);
  assert.ok(p.price > 0 && p.inventory >= 0 && p.demo, p.id);
  assert.ok(p.sizes.length && p.colors.length && p.images.length >= 2, p.id);
  assert.ok(p.images.every(id => /^photo-[a-z0-9-]+$/.test(id)), p.id);
}
console.log('Fashion catalogue verified: 500 unique styles across 9 categories.');
