// Illustrative regional women's clothing catalogue.
// Hierarchy: State -> Regional Collection -> Clothing Type -> Subcategory -> Design -> Colour/Fitting -> Products.
// Clothing only: footwear, jewellery, and accessories are excluded.
// Prices, stock, and regional labels are illustrative demo data, not verified suppliers or provenance.
import { qualityTier } from './quality-tier.js';
import { regionalImageMap } from './regional-image-map.js';
import { regionalLicensedMap } from './regional-licensed-map.js';

export const regionalHierarchy = [
  {
    state: 'Rajasthan',
    stateSlug: 'rajasthan',
    priority: true,
    collections: [
      {
        name: 'Kota Doria',
        slug: 'kota-doria',
        fabric: 'Kota Doria cotton-silk',
        occasion: 'Festive',
        basePrice: 2899,
        types: [
          {
            clothingType: 'Sarees',
            subcategories: ['Zari Border Kota Doria Saree', 'Handblock Kota Doria Saree', 'Buti Woven Kota Doria Saree'],
            designs: ['Jaal Floral', 'Khat Checks', 'Temple Border'],
            fittings: ['Unstitched Blouse', 'Standard 5.5m Drape']
          },
          {
            clothingType: 'Kurtis',
            subcategories: ['Straight Kota Doria Kurti', 'A-Line Kota Doria Kurti'],
            designs: ['Sanganeri Floral', 'Pin-Tuck Yoke'],
            fittings: ['Regular Fit', 'Relaxed Fit']
          }
        ]
      },
      {
        name: 'Bandhani',
        slug: 'bandhani',
        fabric: 'Georgette & Mulmul',
        occasion: 'Celebration',
        basePrice: 3299,
        types: [
          {
            clothingType: 'Sarees',
            subcategories: ['Shikari Bandhani Saree', 'Rai Bandhej Saree', 'Gota Edged Bandhani Saree'],
            designs: ['Ek-Dali Dot', 'Chaukidar Grid', 'Boond Motif'],
            fittings: ['Standard 5.5m Drape', 'Pre-Pleated Drape']
          },
          {
            clothingType: 'Lehenga',
            subcategories: ['Flared Bandhani Lehenga', 'Panelled Bandhani Lehenga'],
            designs: ['Marwari Bandhej', 'Gota Border'],
            fittings: ['Semi-Stitched', 'Tailored Waist']
          }
        ]
      },
      {
        name: 'Leheriya',
        slug: 'leheriya',
        fabric: 'Chiffon & Kota Silk',
        occasion: 'Festive',
        basePrice: 2599,
        types: [
          {
            clothingType: 'Sarees',
            subcategories: ['Mothra Leheriya Saree', 'Panchranga Leheriya Saree'],
            designs: ['Diagonal Wave', 'Gota Patti Edge'],
            fittings: ['Standard 5.5m Drape', 'Light Flow Drape']
          },
          {
            clothingType: 'Dupattas & Kurtis',
            subcategories: ['Leheriya Kurti Set', 'Leheriya Anarkali'],
            designs: ['Teej Stripe', 'Mothra Check'],
            fittings: ['Regular Fit', 'Flared Fit']
          }
        ]
      },
      {
        name: 'Kota Kurtis',
        slug: 'kota-kurtis',
        fabric: 'Kota cotton',
        occasion: 'Everyday',
        basePrice: 1799,
        types: [
          {
            clothingType: 'Kurtis',
            subcategories: ['Long Kota Kurti', 'Short Kota Kurti', 'Angrakha Kota Kurti'],
            designs: ['Doria Check', 'Lace Yoke', 'Resham Buti'],
            fittings: ['Tailored Fit', 'Relaxed Fit']
          }
        ]
      },
      {
        name: 'Rajputi Poshak',
        slug: 'rajputi-poshak',
        fabric: 'Pure Satin & Georgette',
        occasion: 'Wedding',
        basePrice: 8999,
        types: [
          {
            clothingType: 'Rajputi Poshak',
            subcategories: ['Four-Piece Poshak Set', 'Kundan-Work Poshak', 'Gota Patti Poshak'],
            designs: ['Darbari Jaal', 'Peacock Medallion', 'Kairi Border'],
            fittings: ['Custom Tailored', 'Semi-Stitched']
          }
        ]
      },
      {
        name: 'Anarkali',
        slug: 'anarkali',
        fabric: 'Chanderi & Georgette',
        occasion: 'Wedding',
        basePrice: 4599,
        types: [
          {
            clothingType: 'Anarkali',
            subcategories: ['Kalidar Anarkali', 'Floor-Length Anarkali', 'Gota Anarkali'],
            designs: ['Jaipuri Arch', 'Zari Yoke'],
            fittings: ['Flared Fit', 'Fitted Bodice']
          }
        ]
      }
    ]
  },
  {
    state: 'Punjab',
    stateSlug: 'punjab',
    priority: true,
    collections: [
      {
        name: 'Patiala Suits',
        slug: 'patiala-suits',
        fabric: 'Cotton & Silk blend',
        occasion: 'Festive',
        basePrice: 2799,
        types: [
          {
            clothingType: 'Patiala Suits',
            subcategories: ['Classic Pleated Patiala Suit', 'Semi-Patiala Suit', 'Velvet Patiala Suit'],
            designs: ['Phulkari Yoke', 'Gota Lace', 'Resham Floral'],
            fittings: ['Full Pleat Salwar', 'Tailored Kameez']
          }
        ]
      },
      {
        name: 'Punjabi Suits',
        slug: 'punjabi-suits',
        fabric: 'Crepe & Georgette',
        occasion: 'Celebration',
        basePrice: 3199,
        types: [
          {
            clothingType: 'Punjabi Suits',
            subcategories: ['Salwar Kameez Set', 'Sharara Punjabi Suit', 'Dhoti Salwar Suit'],
            designs: ['Tilla Embroidery', 'Bagh Motif', 'Mirror Border'],
            fittings: ['Regular Fit', 'Tailored Fit']
          },
          {
            clothingType: 'Anarkali',
            subcategories: ['Punjabi Anarkali Suit', 'Churidar Anarkali'],
            designs: ['Zari Neckline', 'Floral Panel'],
            fittings: ['Flared Fit', 'Slim Sleeve']
          }
        ]
      },
      {
        name: 'Phulkari',
        slug: 'phulkari',
        fabric: 'Khaddar cotton & Chiffon',
        occasion: 'Festive',
        basePrice: 2499,
        types: [
          {
            clothingType: 'Suits & Dupattas',
            subcategories: ['Bagh Phulkari Suit', 'Chope Phulkari Dupatta', 'Thirma Kurti Set'],
            designs: ['Geometric Bagh', 'Darshan Dwar', 'Suber Motif'],
            fittings: ['Relaxed Fit', 'Full Drape']
          }
        ]
      }
    ]
  },
  {
    state: 'Haryana',
    stateSlug: 'haryana',
    priority: true,
    collections: [
      {
        name: 'Ghagra Choli',
        slug: 'ghagra-choli',
        fabric: 'Handloom cotton & Silk',
        occasion: 'Festive',
        basePrice: 3499,
        types: [
          {
            clothingType: 'Ghagra Choli',
            subcategories: ['Daman & Kurta Set', 'Flared Haryanvi Ghagra', 'Chunni Ghagra Set'],
            designs: ['Rohtak Border', 'Kinar Lace', 'Thread Stripe'],
            fittings: ['Full Gather Waist', 'Relaxed Kurta']
          }
        ]
      },
      {
        name: 'Haryanvi Suits',
        slug: 'haryanvi-suits',
        fabric: 'Cotton & Chanderi',
        occasion: 'Celebration',
        basePrice: 2299,
        types: [
          {
            clothingType: 'Suits & Kurtis',
            subcategories: ['Kameez Salwar Set', 'Embroidered Cotton Kurti', 'Festive Odhni Suit'],
            designs: ['Geometric Stitch', 'Piping Collar'],
            fittings: ['Regular Fit', 'Tailored Fit']
          }
        ]
      }
    ]
  },
  {
    state: 'Gujarat',
    stateSlug: 'gujarat',
    priority: true,
    collections: [
      {
        name: 'Bandhani',
        slug: 'gujarat-bandhani',
        fabric: 'Gajji Silk',
        occasion: 'Wedding',
        basePrice: 4499,
        types: [
          {
            clothingType: 'Sarees',
            subcategories: ['Gajji Silk Bandhani Saree', 'Gharchola Bandhani Saree', 'Panetar Saree'],
            designs: ['Jamnagari Ekdali', 'Gharchola Grid', 'Lagdi Patta'],
            fittings: ['Standard 5.5m Drape', 'Unstitched Blouse']
          }
        ]
      },
      {
        name: 'Ghagra Choli',
        slug: 'gujarat-ghagra-choli',
        fabric: 'Cotton silk & Mashru',
        occasion: 'Festive',
        basePrice: 3899,
        types: [
          {
            clothingType: 'Ghagra Choli',
            subcategories: ['Navratri Chaniya Choli', 'Kutchi Mirror Ghagra Choli', 'Aabhla Chaniya Choli'],
            designs: ['Kutch Mirrorwork', 'Gamthi Embroidery', 'Rabari Panel'],
            fittings: ['Flared Kalidar', 'Tie-Back Choli']
          }
        ]
      },
      {
        name: 'Lehenga',
        slug: 'gujarat-lehenga',
        fabric: 'Raw silk & Patola weave',
        occasion: 'Wedding',
        basePrice: 6999,
        types: [
          {
            clothingType: 'Lehenga',
            subcategories: ['Patola Border Lehenga', 'Bridal Gharchola Lehenga'],
            designs: ['Navratna Motif', 'Zari Kinar'],
            fittings: ['Semi-Stitched', 'Tailored Waist']
          }
        ]
      }
    ]
  },
  {
    state: 'Uttar Pradesh',
    stateSlug: 'uttar-pradesh',
    priority: false,
    collections: [
      {
        name: 'Banarasi Silk Sarees',
        slug: 'up-sarees',
        fabric: 'Katan Silk & Organza',
        occasion: 'Wedding',
        basePrice: 5499,
        types: [
          {
            clothingType: 'Sarees',
            subcategories: ['Banarasi Katan Saree', 'Jangla Brocade Saree', 'Tanchoi Silk Saree'],
            designs: ['Kadwa Floral', 'Meenakari Pallu'],
            fittings: ['Standard 5.5m Drape', 'Unstitched Blouse']
          }
        ]
      },
      {
        name: 'Lucknowi Chikankari Anarkali',
        slug: 'up-anarkali',
        fabric: 'Mulmul & Georgette',
        occasion: 'Festive',
        basePrice: 3399,
        types: [
          {
            clothingType: 'Anarkali',
            subcategories: ['Chikankari Anarkali', 'Mukaish Anarkali'],
            designs: ['Bakhiya Shadow', 'Phanda Buti'],
            fittings: ['Flared Fit', 'Regular Fit']
          }
        ]
      }
    ]
  },
  {
    state: 'West Bengal',
    stateSlug: 'west-bengal',
    priority: false,
    collections: [
      {
        name: 'Tant & Jamdani Sarees',
        slug: 'bengal-sarees',
        fabric: 'Tant cotton & Muslin',
        occasion: 'Celebration',
        basePrice: 2699,
        types: [
          {
            clothingType: 'Sarees',
            subcategories: ['Jamdani Muslin Saree', 'Baluchari Silk Saree', 'Tant Cotton Saree'],
            designs: ['Panna Hajar', 'Temple Par'],
            fittings: ['Standard 5.5m Drape', 'Crisp Pleat Drape']
          }
        ]
      }
    ]
  },
  {
    state: 'Tamil Nadu',
    stateSlug: 'tamil-nadu',
    priority: false,
    collections: [
      {
        name: 'Kanchipuram Silk Sarees',
        slug: 'tamil-nadu-sarees',
        fabric: 'Mulberry Silk & Chettinad Cotton',
        occasion: 'Wedding',
        basePrice: 5899,
        types: [
          {
            clothingType: 'Sarees',
            subcategories: ['Kanjeevaram Zari Saree', 'Chettinad Cotton Saree', 'Korvai Border Saree'],
            designs: ['Mayil Chakram', 'Temple Korvai'],
            fittings: ['Standard 5.5m Drape', 'Unstitched Blouse']
          }
        ]
      }
    ]
  },
  {
    state: 'Maharashtra',
    stateSlug: 'maharashtra',
    priority: false,
    collections: [
      {
        name: 'Paithani & Nauvari Sarees',
        slug: 'maharashtra-sarees',
        fabric: 'Yeola Silk & Cotton',
        occasion: 'Wedding',
        basePrice: 5299,
        types: [
          {
            clothingType: 'Sarees',
            subcategories: ['Paithani Silk Saree', 'Nauvari Drape Saree'],
            designs: ['Muniya Parrot', 'Narali Border'],
            fittings: ['Standard 5.5m Drape', 'Nine-Yard Nauvari']
          }
        ]
      }
    ]
  }
];

const colourPalettes = [
  { name: 'Crimson', slug: 'crimson' },
  { name: 'Saffron', slug: 'saffron' },
  { name: 'Emerald', slug: 'emerald' },
  { name: 'Ivory', slug: 'ivory' },
  { name: 'Rani Pink', slug: 'rani-pink' },
  { name: 'Peacock Blue', slug: 'peacock-blue' }
];

const clothingSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const sareeSizes = ['One size'];

const collectionCityMap = {
  'kota-doria': { city: 'Kota', citySlug: 'kota', district: 'Kota' },
  'kota-kurtis': { city: 'Kota', citySlug: 'kota', district: 'Kota' },
  'bandhani': { city: 'Jodhpur', citySlug: 'jodhpur', district: 'Jodhpur' },
  'leheriya': { city: 'Jaipur', citySlug: 'jaipur', district: 'Jaipur' },
  'rajputi-poshak': { city: 'Jaipur', citySlug: 'jaipur', district: 'Jaipur' },
  'anarkali': { city: 'Jaipur', citySlug: 'jaipur', district: 'Jaipur' },
  'patiala-suits': { city: 'Patiala', citySlug: 'patiala', district: 'Patiala' },
  'punjabi-suits': { city: 'Ludhiana', citySlug: 'ludhiana', district: 'Ludhiana' },
  'phulkari': { city: 'Amritsar', citySlug: 'amritsar', district: 'Amritsar' },
  'ghagra-choli': { city: 'Rohtak', citySlug: 'rohtak', district: 'Rohtak' },
  'haryanvi-suits': { city: 'Hisar', citySlug: 'hisar', district: 'Hisar' },
  'gujarat-bandhani': { city: 'Jamnagar', citySlug: 'jamnagar', district: 'Jamnagar' },
  'gujarat-ghagra-choli': { city: 'Bhuj', citySlug: 'bhuj', district: 'Kutch' },
  'gujarat-lehenga': { city: 'Patan', citySlug: 'patan', district: 'Patan' },
  'up-sarees': { city: 'Varanasi', citySlug: 'varanasi', district: 'Varanasi' },
  'up-anarkali': { city: 'Lucknow', citySlug: 'lucknow', district: 'Lucknow' },
  'bengal-sarees': { city: 'Shantipur', citySlug: 'shantipur', district: 'Nadia' },
  'tamil-nadu-sarees': { city: 'Kanchipuram', citySlug: 'kanchipuram', district: 'Kanchipuram' },
  'maharashtra-sarees': { city: 'Yeola', citySlug: 'yeola', district: 'Nashik' }
};

let regionalSerial = 0;
const generatedProducts = [];

function pushProduct({ state, stateSlug, city, citySlug, district, colName, colSlug, fabric, occasion, basePrice, clothingType, subcategory, design, fitting, colour, multiFitting = false }) {
  regionalSerial += 1;
  const id = `regional-${String(regionalSerial).padStart(4, '0')}`;
  const slugPart = `${stateSlug}-${colSlug}-${id}`;
  const priceOffset = (regionalSerial % 14) * 350;
  const price = Math.max(1500, Math.min(30000, basePrice + priceOffset));
  const isSaree = clothingType === 'Sarees';
  const aiImage = regionalImageMap[id] || null;
  const licensed = !aiImage ? (regionalLicensedMap[id] || null) : null;
  const expectedImagePath = aiImage || `/assets/regional/${stateSlug}/${colSlug}/${id}.jpg`;
  const hasGeneratedImage = Boolean(aiImage);
  const resolvedImage = aiImage || (licensed ? licensed.url : null);
  const fullImage = aiImage || (licensed ? (licensed.originalUrl || licensed.url) : null);
  const displayName = multiFitting ? `${colour.name} ${design} ${subcategory} — ${fitting}` : `${colour.name} ${design} ${subcategory}`;
  const slugifyLocal = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  generatedProducts.push({
    id,
    variantGroupId: `${stateSlug}:${colSlug}:${slugifyLocal(clothingType)}:${slugifyLocal(subcategory)}:${slugifyLocal(design)}:${colour.slug}`,
    name: displayName,
    category: clothingType,
    subcategory,
    kind: 'Clothing',
    brand: 'YAMRAJ · Regional Concept',
    state,
    stateSlug,
    city,
    citySlug,
    district,
    regionalCollection: colName,
    collectionSlug: colSlug,
    clothingType,
    design,
    fitting,
    colour: colour.name,
    colors: [colour.name],
    sizes: isSaree ? sareeSizes : clothingSizes,
    fabric,
    care: isSaree || /silk|poshak|lehenga/i.test(`${fabric} ${clothingType}`)
      ? 'Specialist dry clean recommended; store folded in breathable muslin away from direct light.'
      : 'Gentle hand wash or specialist dry clean; steam press on low.',
    occasion,
    price,
    quality: qualityTier(price),
    compare_price: 0,
    inventory: 0,
    rating: 0,
    badge: 'REGIONAL CONCEPT',
    demo: true,
    provenanceVerified: false,
    expectedImagePath,
    image: resolvedImage,
    fullImage,
    images: resolvedImage ? [resolvedImage] : [],
    fullImages: fullImage ? [fullImage] : [],
    imageGenerated: hasGeneratedImage,
    imageSource: aiImage ? 'AI Generated (local)' : licensed ? `${licensed.source} (${licensed.license})` : 'Pending',
    imageLicense: aiImage ? 'Original AI Generated' : licensed ? licensed.license : '',
    imageAttribution: licensed ? licensed.author : '',
    description: `Illustrative ${state} (${city}) ${colName} ${subcategory.toLowerCase()} concept featuring ${design.toLowerCase()} in ${colour.name.toLowerCase()} (${fitting.toLowerCase()}). Regional styling reference only; not verified supplier stock or certified provenance.`,
    tags: [state, city, district, colName, clothingType, subcategory, design, colour.name, fitting, 'Regional Clothing'],
    slugKey: slugPart
  });
}

for (const stateEntry of regionalHierarchy) {
  for (const col of stateEntry.collections) {
    const loc = collectionCityMap[col.slug] || { city: stateEntry.state, citySlug: stateEntry.stateSlug, district: stateEntry.state };
    for (const typeEntry of col.types) {
      for (const subcategory of typeEntry.subcategories) {
        for (const design of col.types.find(t => t.clothingType === typeEntry.clothingType).designs) {
          for (const fitting of typeEntry.fittings) {
            const colourStart = regionalSerial % colourPalettes.length;
            const pair = [
              colourPalettes[colourStart],
              colourPalettes[(colourStart + 2) % colourPalettes.length]
            ];
            for (const colour of pair) {
              pushProduct({
                state: stateEntry.state,
                stateSlug: stateEntry.stateSlug,
                city: loc.city,
                citySlug: loc.citySlug,
                district: loc.district,
                colName: col.name,
                colSlug: col.slug,
                fabric: col.fabric,
                occasion: col.occasion,
                basePrice: col.basePrice,
                clothingType: typeEntry.clothingType,
                subcategory,
                design,
                fitting,
                colour,
                multiFitting: typeEntry.fittings.length > 1
              });
            }
          }
        }
      }
    }
  }
}

// Dedicated research-backed regional concepts for the remaining 25 researched States & UTs
// (Andaman & Nicobar, Dadra & Nagar Haveli and Daman & Diu, and Lakshadweep remain RESEARCH PENDING with 0 SKUs)
const researchedExtraSKUs = [
  ['Andhra Pradesh','andhra-pradesh','Mangalagiri','mangalagiri','Guntur','Kalamkari & Mangalgiri','kalamkari-mangalgiri','Mercerised cotton','Festive',2899,'Sarees','Mangalagiri Nizam Border Saree','Temple Check','Standard 5.5m Drape'],
  ['Andhra Pradesh','andhra-pradesh','Uppada','uppada','Kakinada','Uppada & Dharmavaram Silk','uppada-dharmavaram','Silk-cotton','Wedding',4999,'Sarees','Uppada Jamdani Saree','Zari Buti','Standard 5.5m Drape'],
  ['Arunachal Pradesh','arunachal-pradesh','Itanagar','itanagar','Papum Pare','Apatani & Adi Gale Weaves','apatani-monpa','Loin-loom cotton','Festive',2799,'Drapes & Kurtis','Adi Gale Geometric Wrap','Diamond Weave','Wrap Fit'],
  ['Assam','assam','Sualkuchi','sualkuchi','Kamrup','Muga & Pat Silk Mekhela Chador','mekhela-chador','Golden Muga silk','Wedding',6999,'Sarees & Drapes','Muga Silk Mekhela Chador','Kazi Floral','Two-Piece Drape'],
  ['Assam','assam','Kokrajhar','kokrajhar','Kokrajhar','Bodo Dokhona','bodo-dokhona','Handloom cotton','Festive',2699,'Drapes & Skirts','Bodo Dokhona Traditional Wrap','Agor Diamond','Wrap Fit'],
  ['Bihar','bihar','Bhagalpur','bhagalpur','Bhagalpur','Bhagalpuri Tussar & Madhubani','bhagalpuri-madhubani','Tussar silk','Celebration',3499,'Sarees','Bhagalpuri Tussar Silk Saree','Mithila Lotus','Standard 5.5m Drape'],
  ['Chhattisgarh','chhattisgarh','Champa','champa','Janjgir-Champa','Champa Kosa Silk','kosa-bastar','Kosa tussar silk','Festive',3999,'Sarees','Champa Kosa Silk Saree','Temple Kumbh','Standard 5.5m Drape'],
  ['Goa','goa','Panaji','panaji','North Goa','Goan Kunbi Saree','kunbi-drapes','Handloom cotton','Festive',2399,'Sarees','Kunbi Checked Cotton Saree','Red-White Check','Traditional Drape'],
  ['Himachal Pradesh','himachal-pradesh','Kullu','kullu','Kullu','Kullu Geometric & Chamba Suits','kullu-chamba','Wool-cotton blend','Festive',2999,'Suits & Kurtis','Kullu Border Kurti Set','Kinnauri Geometric','Regular Fit'],
  ['Jharkhand','jharkhand','Ranchi','ranchi','Ranchi','Kuchai Organic Tussar','kuchai-tussar','Kuchai tussar silk','Celebration',3399,'Sarees','Kuchai Organic Tussar Saree','Sohrai Motif','Standard 5.5m Drape'],
  ['Karnataka','karnataka','Mysuru','mysuru','Mysuru','Mysore Silk & Ilkal','mysore-ilkal','Crepe mulberry silk','Wedding',5999,'Sarees','Mysore Crepe Silk Saree','Gold Zari Kasab','Standard 5.5m Drape'],
  ['Karnataka','karnataka','Ilkal','ilkal','Bagalkot','Ilkal & Kasuti Embroidery','ilkal-kasuti','Cotton-silk warp','Festive',3299,'Sarees','Ilkal Kasuti Border Saree','Tope Teni Temple','Standard 5.5m Drape'],
  ['Kerala','kerala','Balaramapuram','balaramapuram','Thiruvananthapuram','Kasavu Saree & Mundum Neriyathum','kasavu-balaramapuram','Unbleached cotton & zari','Festive',2599,'Sarees','Kasavu Zari Border Saree','Kara Gold Border','Standard 5.5m Drape'],
  ['Madhya Pradesh','madhya-pradesh','Chanderi','chanderi','Ashoknagar','Chanderi Silk-Cotton','chanderi-maheshwari','Chanderi silk-cotton','Celebration',3799,'Sarees','Chanderi Silk-Cotton Saree','Asharfi Coin','Standard 5.5m Drape'],
  ['Madhya Pradesh','madhya-pradesh','Maheshwar','maheshwar','Khargone','Maheshwari Narmada Border','maheshwari-sarees','Mercerised cotton-silk','Everyday',2699,'Sarees','Maheshwari Narmada Border Saree','Bugdi Leher','Standard 5.5m Drape'],
  ['Manipur','manipur','Imphal','imphal','Imphal West','Moirang Phee, Phanek & Innaphi','phanek-innaphi','Handloom cotton-silk','Festive',3199,'Drapes & Skirts','Moirang Phee Phanek Wrap','Moirang Temple','Wrap Fit'],
  ['Meghalaya','meghalaya','Shillong','shillong','East Khasi Hills','Jainsem & Ryndia Eri Silk','jainsem-ryndia','Ryndia eri silk','Celebration',3599,'Drapes & Kurtis','Ryndia Silk Jainsem Drape','Khasi Border','Draped Fit'],
  ['Mizoram','mizoram','Aizawl','aizawl','Aizawl','Puanchei & Pawndum','puanchei-inspired','Handloom cotton','Festive',2999,'Drapes & Skirts','Puanchei Festive Wrap','Kawkpuizikzial','Wrap Fit'],
  ['Nagaland','nagaland','Kohima','kohima','Kohima','Naga Mekhela & Woven Tunics','naga-handloom','Loin-loom cotton','Festive',2899,'Drapes & Kurtis','Naga Motif Woven Tunic','Diamond & Spear','Regular Fit'],
  ['Odisha','odisha','Sambalpur','sambalpur','Sambalpur','Sambalpuri Bandha (Ikat)','sambalpuri-bomkai','Cotton & tussar ikat','Celebration',3699,'Sarees','Sambalpuri Bandha Saree','Shankha Chakra','Standard 5.5m Drape'],
  ['Odisha','odisha','Berhampur','berhampur','Ganjam','Bomkai & Khandua Silk','bomkai-khandua','Tussar silk','Wedding',4499,'Sarees','Bomkai Temple Border Saree','Kumbha Spire','Standard 5.5m Drape'],
  ['Sikkim','sikkim','Gangtok','gangtok','Gangtok','Bhutia Bakhu (Kho) & Pangden','bakhu-lepcha','Silk brocade & wool','Festive',3899,'Dresses & Kurtis','Bhutia Bakhu Ensemble','Brocade Trim','Belted Fit'],
  ['Telangana','telangana','Pochampally','pochampally','Yadadri Bhuvanagiri','Pochampally Ikat','pochampally-gadwal','Silk & cotton ikat','Celebration',3999,'Sarees','Pochampally Double Ikat Saree','Navratna Ikat','Standard 5.5m Drape'],
  ['Telangana','telangana','Gadwal','gadwal','Jogulamba Gadwal','Gadwal Kuppadam Saree','gadwal-silk','Cotton with silk kuttu','Wedding',4799,'Sarees','Gadwal Kuppadam Saree','Temple Kuttu','Standard 5.5m Drape'],
  ['Tripura','tripura','Agartala','agartala','West Tripura','Rignai & Risa Handloom','rignai-pachra','Handloom cotton','Festive',2599,'Drapes & Skirts','Rignai Handloom Wrap','Khamchang Motif','Wrap Fit'],
  ['Uttarakhand','uttarakhand','Almora','almora','Almora','Kumaoni Pichhaura / Pichhora','pichora-aipan','Voile & cotton','Festive',2199,'Dupattas','Kumaoni Pichhaura Odhni','Swastik Polka','Full Drape'],
  ['Jammu and Kashmir','jammu-and-kashmir','Srinagar','srinagar','Srinagar','Kashmiri Sozni & Aari Suits / Pheran','kashmiri-sozni','Wool-silk & cotton','Festive',4299,'Suits & Kurtis','Kashmiri Aari Work Suit','Chinar Leaf','Relaxed Pheran Fit'],
  ['Ladakh','ladakh','Leh','leh','Leh','Ladakhi Goncha & Bok','ladakhi-goncha','Nambu wool & brocade','Festive',4499,'Dresses & Kurtis','Ladakhi Goncha Robe','Brocade Collar','Belted Fit'],
  ['Delhi (NCT)','delhi','New Delhi','new-delhi','Central Delhi','Shahjahanabad Zardozi & Anarkali','delhi-anarkali','Silk & georgette','Wedding',5999,'Anarkali','Old Delhi Zardozi Anarkali','Mughal Arch','Floor-Length'],
  ['Chandigarh','chandigarh','Chandigarh','chandigarh','Chandigarh','Punjabi Phulkari & Patiala Heritage','chandigarh-phulkari','Cotton & chiffon','Festive',2899,'Patiala Suits','Modern Pleated Patiala Suit','Bagh Floral','Tailored Kameez'],
  ['Puducherry','puducherry','Puducherry','puducherry','Puducherry','Coromandel Handloom Cotton Sarees','puducherry-coromandel','Fine handloom cotton','Everyday',2299,'Sarees','Coromandel Pastel Cotton Saree','Subtle Temple','Standard 5.5m Drape'],
  ['Andaman and Nicobar Islands','andaman-and-nicobar-islands','Sri Vijaya Puram','sri-vijaya-puram','South Andaman','Nicobarese Papoi & Island Cotton Drapes','island-cotton','Woven fiber & lightweight cotton','Everyday',2499,'Drapes & Skirts','Nicobarese Papoi Wrap Skirt','Natural Motif','Wrap Fit'],
  ['Dadra and Nagar Haveli and Daman and Diu','dadra-and-nagar-haveli-and-daman-and-diu','Silvassa','silvassa','Dadra & Nagar Haveli','Lugden & Padar / Daman Cutwork Embroidery','daman-gujarati','Handloom cotton & fine muslin','Festive',2799,'Drapes & Skirts','Lugden & Padar Traditional Wrap','Daman Cutwork','Traditional Drape'],
  ['Lakshadweep','lakshadweep','Kavaratti','kavaratti','Lakshadweep','Kachi, Embroidered Jacket & Thattam','lakshadweep-coastal','Cotton & silk','Festive',2999,'Drapes & Skirts','Kachi Wrap & Embroidered Jacket','Coastal Border','Traditional Drape']
];

for (const [state, stateSlug, city, citySlug, district, colName, colSlug, fabric, occasion, basePrice, clothingType, subcategory, design, fitting] of researchedExtraSKUs) {
  const c1 = colourPalettes[regionalSerial % colourPalettes.length];
  const c2 = colourPalettes[(regionalSerial + 3) % colourPalettes.length];
  for (const colour of [c1, c2]) {
    pushProduct({ state, stateSlug, city, citySlug, district, colName, colSlug, fabric, occasion, basePrice, clothingType, subcategory, design, fitting, colour });
  }
}

export const regionalClothingProducts = generatedProducts;

export const regionalCollectionsSummary = [
  'Kota Doria',
  'Bandhani',
  'Leheriya',
  'Sarees',
  'Kota Kurtis',
  'Anarkali',
  'Patiala Suits',
  'Punjabi Suits',
  'Ghagra Choli',
  'Rajputi Poshak',
  'Lehenga'
];
