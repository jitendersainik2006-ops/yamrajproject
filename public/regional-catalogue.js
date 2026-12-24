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
        fabric: 'Gajji Silk & Modal',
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
        name: 'Sarees',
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
        name: 'Anarkali',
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
        name: 'Sarees',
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
        name: 'Sarees',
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
        name: 'Sarees',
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

let regionalSerial = 0;
const generatedProducts = [];

for (const stateEntry of regionalHierarchy) {
  for (const col of stateEntry.collections) {
    for (const typeEntry of col.types) {
      for (const subcategory of typeEntry.subcategories) {
        for (const design of col.types.find(t => t.clothingType === typeEntry.clothingType).designs) {
          for (const fitting of typeEntry.fittings) {
            // Pair each design + fitting with 2 distinct colours to create > 500 rich, distinct records
            const colourStart = regionalSerial % colourPalettes.length;
            const pair = [
              colourPalettes[colourStart],
              colourPalettes[(colourStart + 2) % colourPalettes.length]
            ];
            for (const colour of pair) {
              regionalSerial += 1;
              const id = `regional-${String(regionalSerial).padStart(4, '0')}`;
              const slugPart = `${stateEntry.stateSlug}-${col.slug}-${id}`;
              const priceOffset = (regionalSerial % 14) * 350;
              const price = Math.max(1500, Math.min(30000, col.basePrice + priceOffset));
              const isSaree = typeEntry.clothingType === 'Sarees';
              const aiImage = regionalImageMap[id] || null;
              const licensed = !aiImage ? (regionalLicensedMap[id] || null) : null;
              const expectedImagePath = aiImage || `/assets/regional/${stateEntry.stateSlug}/${col.slug}/${id}.jpg`;
              const hasGeneratedImage = Boolean(aiImage);
              const resolvedImage = aiImage || (licensed ? licensed.url : null);
              const fullImage = aiImage || (licensed ? (licensed.originalUrl || licensed.url) : null);
              generatedProducts.push({
                id,
                name: `${colour.name} ${design} ${subcategory}`,
                category: typeEntry.clothingType,
                subcategory,
                kind: 'Clothing',
                brand: 'YAMRAJ · Regional Concept',
                state: stateEntry.state,
                stateSlug: stateEntry.stateSlug,
                regionalCollection: col.name,
                collectionSlug: col.slug,
                clothingType: typeEntry.clothingType,
                design,
                fitting,
                colour: colour.name,
                colors: [colour.name],
                sizes: isSaree ? sareeSizes : clothingSizes,
                fabric: col.fabric,
                occasion: col.occasion,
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
                description: `Illustrative ${stateEntry.state} ${col.name} ${subcategory.toLowerCase()} concept featuring ${design.toLowerCase()} in ${colour.name.toLowerCase()} (${fitting.toLowerCase()}). Regional styling reference only; not verified supplier stock or certified provenance.`,
                tags: [
                  stateEntry.state,
                  col.name,
                  typeEntry.clothingType,
                  subcategory,
                  design,
                  colour.name,
                  fitting,
                  'Regional Clothing'
                ],
                slugKey: slugPart
              });
            }
          }
        }
      }
    }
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
