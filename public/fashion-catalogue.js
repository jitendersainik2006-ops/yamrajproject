// Original, fictional styling concepts. Photography is editorial reference imagery.
import { qualityTier } from './quality-tier.js';
const collections = [
  {
    category: 'Designer Suits', count: 100,
    cuts: ['Anarkali Suits','Palazzo Suits','Straight-Cut Suits','Sharara Suits','Gharara Suits','Pakistani-Style Suits','Churidar Suits','Cotton Suits','Silk Suits','Embroidered Suits','Party Wear Suits','Wedding Suits','Festive Suits'],
    fabrics: ['Georgette','Cotton','Viscose','Georgette','Chiffon','Organza','Silk blend','Cotton','Silk','Chanderi','Crepe','Raw silk','Silk blend'],
    tags: ['Salwar Suits','Ethnic Wear'],
    images: ['photo-1749317776467-6dcf2bfbd26b','photo-1610030469983-98e550d6193c','photo-1597983073493-88cd35cf93b0'],
    base: 2899, occasion: 'Festive'
  },
  {
    category: 'Kurtis', count: 70,
    cuts: ['Straight Kurtis','A-Line Kurtis','Angrakha Kurtis','Yoke Kurtis','High-Low Kurtis','Tunic Kurtis','Festive Kurtis'],
    fabrics: ['Cotton','Linen','Viscose','Cotton silk','Chanderi','Cotton','Georgette'],
    tags: ['Ethnic Wear','Everyday Kurtis','Daily Wear'],
    images: ['photo-1624214390234-2849d6a888c0','photo-1749317776467-6dcf2bfbd26b','photo-1617627143750-d86bc21e42bb'],
    base: 999, occasion: 'Everyday'
  },
  {
    category: 'Sarees', count: 70,
    cuts: ['Banarasi Sarees','Chanderi Sarees','Cotton Sarees','Organza Sarees','Silk Sarees','Georgette Sarees','Linen Sarees'],
    fabrics: ['Silk','Chanderi','Cotton','Organza','Silk','Georgette','Linen'],
    tags: ['Ethnic Wear'],
    images: ['photo-1617627143750-d86bc21e42bb','photo-1749317776474-6b0afc8d76e4','photo-1610030469983-98e550d6193c'],
    base: 2399, occasion: 'Celebration'
  },
  {
    category: 'Western Dresses', count: 70,
    cuts: ['Midi Dresses','Wrap Dresses','Shirt Dresses','Slip Dresses','A-Line Dresses','Maxi Dresses','Blazer Dresses'],
    fabrics: ['Linen blend','Viscose','Cotton','Satin','Crepe','Georgette','Twill'],
    tags: ['Dresses','Western Wear'],
    images: ['photo-1703244149331-33f166b82e4c','photo-1771654805171-5c5141289116','photo-1726076574747-c0fb20b3cf37'],
    base: 1899, occasion: 'Everyday'
  },
  {
    category: 'Lehengas', count: 50,
    cuts: ['A-Line Lehengas','Panelled Lehengas','Flared Lehengas','Mermaid Lehengas','Trail Lehengas'],
    fabrics: ['Raw silk','Silk blend','Velvet','Georgette','Organza'],
    tags: ['Ethnic Wear','Wedding Wear','Bridal Wear'],
    images: ['photo-1597983073493-88cd35cf93b0','photo-1706943262582-60f570e32b0a','photo-1610030469983-98e550d6193c'],
    base: 5999, occasion: 'Wedding'
  },
  {
    category: 'Party Wear', count: 50,
    cuts: ['Sequin Dresses','Draped Dresses','Corset Dresses','Tailored Jumpsuits','Cocktail Sets'],
    fabrics: ['Crepe','Satin','Velvet','Twill','Georgette'],
    tags: ['Dresses','Jumpsuits','Occasion Wear','Western Wear'],
    images: ['photo-1756483502816-d7d3547980ad','photo-1726076574747-c0fb20b3cf37','photo-1703244149331-33f166b82e4c'],
    base: 2499, occasion: 'Party'
  },
  {
    category: 'Co-ord Sets', count: 40,
    cuts: ['Relaxed Co-ords','Tailored Co-ords','Crochet Co-ords','Pleated Co-ords','Lounge Co-ords'],
    fabrics: ['Cotton','Linen','Cotton','Viscose','Modal'],
    tags: ['Western Wear','Office Wear','Loungewear'],
    images: ['photo-1624214390234-2849d6a888c0','photo-1703244149331-33f166b82e4c','photo-1649172850684-4ccdd44127e6'],
    base: 2199, occasion: 'Everyday'
  },
  {
    category: 'Tops and Bottoms', count: 30,
    cuts: ['Blouses','Satin Tops','Tailored Trousers','Midi Skirts','Cotton Shirts','Denim Jeans'],
    fabrics: ['Viscose','Satin','Twill','Linen blend','Cotton','Denim'],
    tags: ['Western Wear'],
    images: ['photo-1624214390234-2849d6a888c0','photo-1703244149331-33f166b82e4c','photo-1726076574747-c0fb20b3cf37'],
    base: 1199, occasion: 'Office'
  },
  {
    category: 'Accessories', count: 20,
    cuts: ['Handbags','Clutches','Earrings','Necklaces','Bangles','Bracelets','Watches','Sunglasses','Belts','Hair Accessories','Heels','Flats','Sandals','Sneakers','Juttis'],
    fabrics: ['Vegan leather','Textile','Brass','Brass','Brass','Brass','Steel','Acetate','Vegan leather','Brass','Faux leather','Textile','Faux leather','Canvas','Leather'],
    tags: ['Accessories'],
    images: ['photo-1649172850684-4ccdd44127e6','photo-1756483502816-d7d3547980ad'],
    base: 699, occasion: 'Celebration'
  }
];

const designs = [
  ['Gulnar','Rose','floral embroidery'], ['Neel','Indigo','woven checks'],
  ['Saanjh','Champagne','tonal pleats'], ['Meher','Ivory','fine piping'],
  ['Ruh','Emerald','botanical motifs'], ['Sitara','Midnight','metallic accents'],
  ['Aaranya','Terracotta','block print'], ['Noor','Crimson','border detailing'],
  ['Ira','Lilac','subtle stripes'], ['Zoya','Mustard','mirror accents']
];
const labels = ['Aavya Studio','Aavya Occasion','Aavya Everyday'];
const fitSizes = ['XS','S','M','L','XL','XXL'];
const accessoryPhotos = [
  'photo-1548036328-c9fa89d128fa','photo-1548036328-c9fa89d128fa',
  'photo-1535632066927-ab7c9ab60908','photo-1515562141207-7a88fb7ce338',
  'photo-1515562141207-7a88fb7ce338','photo-1535632066927-ab7c9ab60908',
  'photo-1523275335684-37898b6baf30','photo-1511499767150-a48a237f0083',
  'photo-1548036328-c9fa89d128fa','photo-1535632066927-ab7c9ab60908',
  'photo-1543163521-1bf539c55dd2','photo-1514989940723-e8e51635b782',
  'photo-1543163521-1bf539c55dd2','photo-1542291026-7eec264c27ff','photo-1514989940723-e8e51635b782'
];
let serial = 0;
export const fashionProducts = collections.flatMap((group, groupIndex) =>
  Array.from({ length: group.count }, (_, index) => {
    const cutIndex = index % group.cuts.length;
    const designIndex = Math.floor(index / group.cuts.length);
    const [name, color, detail] = designs[designIndex];
    const subcategory = group.cuts[cutIndex];
    const fabric = group.fabrics[cutIndex];
    const price = Math.max(1500, Math.min(30000, group.base + cutIndex * 130 + designIndex * 170));
    const id = 'fashion-' + String(++serial).padStart(4, '0');
    const image = group.category === 'Accessories' ? accessoryPhotos[cutIndex] :
      group.images[(cutIndex + designIndex) % group.images.length];
    const alternate = group.category === 'Accessories' ?
      [...accessoryPhotos.slice(cutIndex + 1), ...accessoryPhotos.slice(0, cutIndex + 1)].find(photo => photo !== image) :
      group.images[(cutIndex + designIndex + 1) % group.images.length];
    const specificTags = group.category === 'Designer Suits'
      ? ['Designer Suits', ...(subcategory.includes('Anarkali') ? ['Anarkali'] : []),
          ...(subcategory.includes('Wedding') ? ['Wedding Wear','Occasion Wear'] : []),
          ...(subcategory.includes('Party') ? ['Party Wear','Occasion Wear'] : []),
          ...(subcategory.includes('Festive') ? ['Festive Wear','Occasion Wear'] : [])]
      : group.category === 'Accessories' && cutIndex >= 10 ? ['Footwear']
      : group.category === 'Tops and Bottoms'
        ? [['Tops'],['Tops'],['Trousers'],['Skirts'],['Shirts'],['Jeans']][cutIndex]
      : [];
    const isNew = index % 4 === 0;
    const bestseller = index % 5 === 0;
    const trending = index % 3 === 0;
    return {
      id, name: [name, color, subcategory.replace(/s$/, '')].join(' '),
      category: group.category, subcategory, brand: labels[(groupIndex + cutIndex + designIndex) % labels.length],
      description: 'A fictional ' + subcategory.toLowerCase() + ' styling concept in ' +
        fabric.toLowerCase() + ' with ' + detail + '. Editorial imagery is illustrative and does not depict a sellable item.',
      price, quality:qualityTier(price), compare_price: index % 3 === 0 ? Math.round(price * 1.25) : 0,
      image, images: [image, alternate],
      sizes: group.category === 'Accessories' ? cutIndex >= 10 ? ['36','37','38','39','40'] : ['One size'] : fitSizes.slice(0, 5 + index % 2),
      colors: [color, 'Ivory', 'Midnight'].filter((value, i, all) => all.indexOf(value) === i),
      fabric, occasion: group.occasion, inventory: index % 19 === 0 ? 0 : 3 + index % 12,
      badge: isNew ? 'DEMO NEW' : bestseller ? 'DEMO BESTSELLER' : 'DEMO STYLE',
      isNew, bestseller, trending, demo: true,
      tags: [...group.tags, ...specificTags, subcategory]
    };
  })
);
export const fashionCategories = collections.map(group => group.category);
export const suitSubcategories = collections[0].cuts;
export const discoveryBrands = ['Biba','W','Libas','Aurelia','Fabindia','AND','Global Desi'];
export const demoBrands = labels;
