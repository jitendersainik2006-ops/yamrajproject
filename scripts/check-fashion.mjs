import assert from 'node:assert/strict';
import { fashionProducts, fashionCategories, salwarSubcategories, discoveryBrands } from '../public/fashion-catalogue.js';
import { lifestyleProducts } from '../public/lifestyle-catalogue.js';
import { demoProducts, categoryGroups, categoryNames } from '../public/catalog-data.js';
import { findStockAlternative } from '../public/stock-match.js';
import { qualityTier } from '../public/quality-tier.js';

const expected = [100,70,70,70,50,50,40,30,20];
assert.equal(fashionProducts.length, 500);
assert.equal(new Set(fashionProducts.map(p => p.id)).size, 500);
assert.equal(new Set(fashionProducts.map(p => p.name)).size, 500);
assert.deepEqual(fashionCategories.map(c => fashionProducts.filter(p => p.category === c).length), expected);
assert.equal(salwarSubcategories.length, 13);
assert.equal(discoveryBrands.length, 7);
assert.equal(new Set(categoryNames).size,categoryNames.length,'Navigation category names should be unique.');
const groupedCategoryNames=categoryGroups.flatMap(group=>group.items);assert.equal(new Set(groupedCategoryNames).size,groupedCategoryNames.length,'Category labels should appear only once across navigation groups.');assert.equal(groupedCategoryNames.length,categoryNames.length,'Every category route should appear in a navigation group.');
for(const name of ['Sarees','Banarasi Sarees','Bandhani Sarees','Printed Sarees','Designer Sarees','Cotton Sarees','Silk Sarees','Punjabi Suits','Patiala Suits','Salwar Kameez','Anarkali Suits','Kurtis','Straight Kurtis','A-Line Kurtis','Long Kurtis','Short Kurtis','Ghagra Choli','Lehengas','Gharara','Sharara','Dupattas','Chunni','Blouses','Western Dresses','Tops','Bottoms','Co-ord Sets','Bridal Wear','Party Wear','Daily Wear','Office Wear','Festival Wear','Rajasthani Fashion','Haryanvi Fashion','Gujarati Fashion','Haldi','Mehndi','Sangeet','Jhumkas','Stud Earrings','Necklaces','Traditional Haar','Jewellery Sets','Mangalsutra','Maang Tikka','Matha Patti','Nath','Nose Rings','Rings','Bangles','Choodiyan','Kangan','Bracelets','Payal','Anklets','Bichhiya','Sindoor','Sunglasses','Spectacles','Watches','Handbags','Clutches','Wallets','Hair Clips','Hair Bands','Punjabi Jutti','Rajasthani Mojari','Mojaris','Sandals','Heels','Flats','Women’s Shoes'])assert.ok(categoryNames.includes(name),`Missing requested women’s category: ${name}`);
assert.ok(categoryGroups.every(group=>group.items.every(item=>categoryNames.includes(item))));
for (const p of fashionProducts) {
  for (const key of ['id','name','category','subcategory','brand','description','fabric','occasion','badge'])
    assert.ok(typeof p[key] === 'string' && p[key].length, p.id + ' missing ' + key);
  assert.ok(p.price >= 1500 && p.price <= 30000 && p.inventory >= 0 && p.demo, p.id);
  assert.ok(p.sizes.length && p.colors.length && p.images.length >= 2, p.id);
  assert.ok(p.images.every(id => /^photo-[a-z0-9-]+$/.test(id)), p.id);
}
const all=[...fashionProducts,...lifestyleProducts,...demoProducts];
const distinctImageIds=new Set(all.flatMap(p=>p.images||[p.image]));
assert.ok(distinctImageIds.size<fashionProducts.length,'The synthetic catalogue must not be mistaken for individually photographed products.');
assert.equal(lifestyleProducts.length,120);
assert.ok(all.every(p=>!(/^(Beauty|Kitchen and Dining|Home and Lifestyle)$/.test(p.category))),'The storefront catalogue stays within women’s fashion, accessories, footwear and jewellery.');
assert.ok(all.every(p=>!/\b(menswear|men’s fashion|men’s wear)\b/i.test(p.category+' '+p.subcategory)),'No menswear department exists.');
assert.equal(new Set(all.map(p=>p.id)).size,all.length);
assert.ok(all.every(p=>p.price>=1500&&p.price<=30000),'Every demo product must satisfy the price range.');
assert.deepEqual([qualityTier(1500),qualityTier(2500),qualityTier(2501),qualityTier(6000),qualityTier(6001),qualityTier(15000),qualityTier(15001)],['Entry premium','Entry premium','Stylish premium','Stylish premium','Designer','Designer','Luxury']);
const out={id:'sold',category:'Sarees',subcategory:'Silk Sarees',fabric:'Silk',occasion:'Wedding',colors:['Rose'],brand:'Studio',price:5000,inventory:0};
const similar={...out,id:'available',price:5300,inventory:3};
assert.equal(findStockAlternative(out,[out,similar])?.id,'available');
assert.equal(findStockAlternative(out,[out,{...similar,id:'invalid-price',price:31000}]),null);
assert.equal(findStockAlternative(out,[out,{...similar,id:'wrong-category',category:'Cookware',subcategory:'Cookware',fabric:'Steel',occasion:'Kitchen',colors:['Black'],price:5000}]),null);
console.log(`Catalogue verified: ${fashionProducts.length} generated fashion concepts, ${lifestyleProducts.length} generated lifestyle concepts and ${demoProducts.length} base concepts. Only ${distinctImageIds.size} image IDs are reused; these are demo records, not verified unique product photographs. Price range and stock matching pass.`);
