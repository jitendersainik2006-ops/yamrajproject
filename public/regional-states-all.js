// Authentic regional women's clothing collections for all 28 Indian States & 8 Union Territories.
// Regional inspiration is clearly labeled; no unverified manufacturing provenance is claimed.
import { regionalHierarchy, regionalClothingProducts } from './regional-catalogue.js';

const extraStates = [
  { state: 'Andhra Pradesh', stateSlug: 'andhra-pradesh', type: 'State', collections: [
    { name: 'Kalamkari & Mangalgiri', slug: 'kalamkari-mangalgiri', types: [{ clothingType: 'Sarees', subcategories: ['Mangalgiri Nizam Border Saree', 'Srikalahasti Kalamkari Saree'], designs: ['Temple Check', 'Mythological Vine'], fittings: ['Standard 5.5m Drape', 'Unstitched Blouse'] }] },
    { name: 'Uppada & Dharmavaram Silk', slug: 'uppada-dharmavaram', types: [{ clothingType: 'Sarees', subcategories: ['Uppada Jamdani Saree', 'Dharmavaram Bridal Saree'], designs: ['Zari Buti', 'Peacock Pallu'], fittings: ['Standard 5.5m Drape'] }] }
  ], matchFilter: p => p.clothingType === 'Sarees' },
  { state: 'Arunachal Pradesh', stateSlug: 'arunachal-pradesh', type: 'State', collections: [
    { name: 'Apatani & Monpa Inspired Weaves', slug: 'apatani-monpa', types: [{ clothingType: 'Kurtis & Wraps', subcategories: ['Geometric Border Kurti', 'Handloom Wrap Skirt Set'], designs: ['Diamond Weave', 'Mountain Stripe'], fittings: ['Regular Fit', 'Relaxed Fit'] }] }
  ], matchFilter: p => /kurti|suit|ghagra/i.test(p.clothingType) },
  { state: 'Assam', stateSlug: 'assam', type: 'State', collections: [
    { name: 'Mekhela Chador (Muga & Eri)', slug: 'mekhela-chador', types: [{ clothingType: 'Sarees & Drapes', subcategories: ['Muga Silk Festive Drape', 'Eri Silk Two-Piece Drape'], designs: ['Kazi Floral', 'Miri Diamond'], fittings: ['Two-Piece Drape', 'Standard Drape'] }] },
    { name: 'Sualkuchi Pat Silk', slug: 'sualkuchi-pat', types: [{ clothingType: 'Sarees', subcategories: ['Pat Silk Bridal Drape'], designs: ['Kingkhap Lion Motif', 'Buta Border'], fittings: ['Standard Drape'] }] }
  ], matchFilter: p => p.clothingType === 'Sarees' },
  { state: 'Bihar', stateSlug: 'bihar', type: 'State', collections: [
    { name: 'Bhagalpuri Tussar & Madhubani', slug: 'bhagalpuri-madhubani', types: [{ clothingType: 'Sarees', subcategories: ['Bhagalpuri Tussar Silk Saree', 'Madhubani Hand-Painted Saree'], designs: ['Mithila Lotus', 'Zari Tussar Border'], fittings: ['Standard 5.5m Drape'] }] },
    { name: 'Suits & Kurtis', slug: 'bihar-kurtis', types: [{ clothingType: 'Kurtis', subcategories: ['Tussar Straight Kurti'], designs: ['Kachni Linework'], fittings: ['Regular Fit'] }] }
  ], matchFilter: p => /saree|kurti/i.test(p.clothingType) },
  { state: 'Chhattisgarh', stateSlug: 'chhattisgarh', type: 'State', collections: [
    { name: 'Kosa Silk & Bastar Weaves', slug: 'kosa-bastar', types: [{ clothingType: 'Sarees', subcategories: ['Champa Kosa Silk Saree', 'Bastar Tribal Border Saree'], designs: ['Temple Kumbh', 'Natural Tussar Check'], fittings: ['Standard 5.5m Drape'] }] }
  ], matchFilter: p => p.clothingType === 'Sarees' },
  { state: 'Goa', stateSlug: 'goa', type: 'State', collections: [
    { name: 'Kunbi & Coastal Drapes', slug: 'kunbi-drapes', types: [{ clothingType: 'Sarees', subcategories: ['Kunbi Checked Cotton Saree', 'Festive Nine-Yard Drape'], designs: ['Red-White Check', 'Konkan Border'], fittings: ['Standard Drape', 'Traditional Drape'] }] }
  ], matchFilter: p => p.clothingType === 'Sarees' },
  { state: 'Himachal Pradesh', stateSlug: 'himachal-pradesh', type: 'State', collections: [
    { name: 'Kullu & Chamba Inspired Suits', slug: 'kullu-chamba', types: [{ clothingType: 'Suits & Kurtis', subcategories: ['Kullu Border Wool-Blend Kurti', 'Chamba Rumal Inspired Suit'], designs: ['Kinnauri Geometric', 'Floral Medallion'], fittings: ['Regular Fit', 'Tailored Fit'] }] }
  ], matchFilter: p => /suit|kurti|anarkali/i.test(p.clothingType) },
  { state: 'Jharkhand', stateSlug: 'jharkhand', type: 'State', collections: [
    { name: 'Kuchai Tussar Silk', slug: 'kuchai-tussar', types: [{ clothingType: 'Sarees', subcategories: ['Kuchai Organic Tussar Saree', 'Santhal Border Saree'], designs: ['Sohrai Motif', 'Earthy Temple'], fittings: ['Standard 5.5m Drape'] }] }
  ], matchFilter: p => p.clothingType === 'Sarees' },
  { state: 'Karnataka', stateSlug: 'karnataka', type: 'State', collections: [
    { name: 'Mysore Silk & Ilkal', slug: 'mysore-ilkal', types: [{ clothingType: 'Sarees', subcategories: ['Mysore Crepe Silk Saree', 'Ilkal Kasuti Border Saree'], designs: ['Kasuti Gopura', 'Gold Zari Kasab'], fittings: ['Standard 5.5m Drape'] }] },
    { name: 'Molakalmuru Silk', slug: 'molakalmuru', types: [{ clothingType: 'Sarees', subcategories: ['Molakalmuru Temple Saree'], designs: ['Rudraksha Border'], fittings: ['Standard 5.5m Drape'] }] }
  ], matchFilter: p => p.clothingType === 'Sarees' },
  { state: 'Kerala', stateSlug: 'kerala', type: 'State', collections: [
    { name: 'Kasavu & Balaramapuram', slug: 'kasavu-balaramapuram', types: [{ clothingType: 'Sarees', subcategories: ['Kasavu Zari Border Saree', 'Mundum Neriyathum Set'], designs: ['Kara Gold Border', 'Mural Painted Pallu'], fittings: ['Standard 5.5m Drape', 'Two-Piece Set'] }] }
  ], matchFilter: p => p.clothingType === 'Sarees' },
  { state: 'Madhya Pradesh', stateSlug: 'madhya-pradesh', type: 'State', collections: [
    { name: 'Chanderi & Maheshwari', slug: 'chanderi-maheshwari', types: [{ clothingType: 'Sarees', subcategories: ['Chanderi Silk-Cotton Saree', 'Maheshwari Narmada Border Saree'], designs: ['Asharfi Coin', 'Leher Border'], fittings: ['Standard 5.5m Drape'] }, { clothingType: 'Kurtis & Suits', subcategories: ['Chanderi Anarkali Suit', 'Bagh Print Cotton Kurti'], designs: ['Dabu Floral', 'Zari Buti'], fittings: ['Regular Fit', 'Flared Fit'] }] }
  ], matchFilter: p => /saree|kurti|anarkali|suit/i.test(p.clothingType) },
  { state: 'Manipur', stateSlug: 'manipur', type: 'State', collections: [
    { name: 'Phanek & Innaphi Inspired', slug: 'phanek-innaphi', types: [{ clothingType: 'Drapes & Skirts', subcategories: ['Moirang Phee Border Wrap', 'Mayek Naibi Striped Set'], designs: ['Moirang Temple', 'Lashingphee Stripe'], fittings: ['Wrap Fit', 'Tailored Blouse'] }] }
  ], matchFilter: p => /saree|ghagra|lehenga/i.test(p.clothingType) },
  { state: 'Meghalaya', stateSlug: 'meghalaya', type: 'State', collections: [
    { name: 'Jainsem & Ryndia Eri Silk', slug: 'jainsem-ryndia', types: [{ clothingType: 'Drapes & Kurtis', subcategories: ['Ryndia Silk Two-Piece Drape', 'Jainsem Inspired Tunic'], designs: ['Khasi Border', 'Natural Eri Weave'], fittings: ['Draped Fit', 'Regular Fit'] }] }
  ], matchFilter: p => /saree|kurti/i.test(p.clothingType) },
  { state: 'Mizoram', stateSlug: 'mizoram', type: 'State', collections: [
    { name: 'Puanchei Inspired Ensembles', slug: 'puanchei-inspired', types: [{ clothingType: 'Skirts & Blouses', subcategories: ['Puanchei Festive Wrap Skirt', 'Kawrchei Embroidered Top'], designs: ['Kawkpuizikzial', 'Disul Diamond'], fittings: ['Wrap Fit', 'Tailored Fit'] }] }
  ], matchFilter: p => /ghagra|lehenga|kurti/i.test(p.clothingType) },
  { state: 'Nagaland', stateSlug: 'nagaland', type: 'State', collections: [
    { name: 'Naga Handloom Inspired Tunics', slug: 'naga-handloom', types: [{ clothingType: 'Kurtis & Wraps', subcategories: ['Naga Motif Long Kurti', 'Woven Mekhela Wrap'], designs: ['Spear & Diamond', 'Tribal Stripe'], fittings: ['Regular Fit', 'Relaxed Fit'] }] }
  ], matchFilter: p => /kurti|ghagra/i.test(p.clothingType) },
  { state: 'Odisha', stateSlug: 'odisha', type: 'State', collections: [
    { name: 'Sambalpuri Ikat & Bomkai', slug: 'sambalpuri-bomkai', types: [{ clothingType: 'Sarees', subcategories: ['Sambalpuri Bandha Saree', 'Bomkai Temple Border Saree', 'Pasapalli Check Saree'], designs: ['Shankha Chakra', 'Rudraksha Pasapalli'], fittings: ['Standard 5.5m Drape'] }] }
  ], matchFilter: p => p.clothingType === 'Sarees' },
  { state: 'Sikkim', stateSlug: 'sikkim', type: 'State', collections: [
    { name: 'Bakhu & Lepcha Weave Inspired', slug: 'bakhu-lepcha', types: [{ clothingType: 'Dresses & Kurtis', subcategories: ['Bakhu Inspired Sleeveless Dress', 'Lepcha Stripe Tunic'], designs: ['Brocade Trim', 'Mountain Stripe'], fittings: ['Belted Fit', 'Regular Fit'] }] }
  ], matchFilter: p => /kurti|anarkali|suit/i.test(p.clothingType) },
  { state: 'Telangana', stateSlug: 'telangana', type: 'State', collections: [
    { name: 'Pochampally Ikat & Gadwal', slug: 'pochampally-gadwal', types: [{ clothingType: 'Sarees', subcategories: ['Pochampally Double Ikat Saree', 'Gadwal Zari Kuttu Saree'], designs: ['Navratna Ikat', 'Temple Kuttu'], fittings: ['Standard 5.5m Drape'] }] }
  ], matchFilter: p => p.clothingType === 'Sarees' },
  { state: 'Tripura', stateSlug: 'tripura', type: 'State', collections: [
    { name: 'Rignai & Pachra Inspired', slug: 'rignai-pachra', types: [{ clothingType: 'Drapes & Skirts', subcategories: ['Rignai Handloom Wrap', 'Risa Inspired Stole & Kurti'], designs: ['Khamchang Motif', 'Geometric Stripe'], fittings: ['Wrap Fit', 'Regular Fit'] }] }
  ], matchFilter: p => /saree|kurti|ghagra/i.test(p.clothingType) },
  { state: 'Uttarakhand', stateSlug: 'uttarakhand', type: 'State', collections: [
    { name: 'Pichora & Aipan Inspired', slug: 'pichora-aipan', types: [{ clothingType: 'Suits & Dupattas', subcategories: ['Pichora Festive Odhni Set', 'Aipan Border Cotton Kurti'], designs: ['Kumaoni Swastik Dot', 'Garhwali Floral'], fittings: ['Regular Fit', 'Full Drape'] }] }
  ], matchFilter: p => /suit|kurti|dupatta/i.test(p.clothingType) },
  // 8 Union Territories
  { state: 'Andaman and Nicobar Islands', stateSlug: 'andaman-and-nicobar-islands', type: 'UT', collections: [
    { name: 'Island Breeze Cotton Edit', slug: 'island-cotton', types: [{ clothingType: 'Kurtis & Sarees', subcategories: ['Handloom Mulmul Kurti', 'Lightweight Cotton Saree'], designs: ['Coastal Block', 'Minimal Border'], fittings: ['Relaxed Fit', 'Standard Drape'] }] }
  ], matchFilter: p => /kurti|saree/i.test(p.clothingType) },
  { state: 'Chandigarh', stateSlug: 'chandigarh', type: 'UT', collections: [
    { name: 'Patiala & Phulkari Heritage', slug: 'chandigarh-phulkari', types: [{ clothingType: 'Patiala Suits', subcategories: ['Modern Pleated Patiala Suit', 'Phulkari Dupatta Suit'], designs: ['Bagh Floral', 'Gota Trim'], fittings: ['Tailored Kameez', 'Full Pleat'] }] }
  ], matchFilter: p => /patiala|punjabi|phulkari|suit/i.test(`${p.regionalCollection} ${p.clothingType}`) },
  { state: 'Dadra and Nagar Haveli and Daman and Diu', stateSlug: 'dadra-and-nagar-haveli-and-daman-and-diu', type: 'UT', collections: [
    { name: 'Coastal Gujarati & Daman Edit', slug: 'daman-gujarati', types: [{ clothingType: 'Sarees & Chaniya Choli', subcategories: ['Bandhani Coastal Saree', 'Festive Chaniya Choli'], designs: ['Ekdali Dot', 'Mirror Border'], fittings: ['Standard Drape', 'Flared Fit'] }] }
  ], matchFilter: p => /bandhani|ghagra|saree/i.test(`${p.regionalCollection} ${p.clothingType}`) },
  { state: 'Delhi (NCT)', stateSlug: 'delhi', type: 'UT', collections: [
    { name: 'Shahjahanabad Zardozi & Anarkali', slug: 'delhi-anarkali', types: [{ clothingType: 'Anarkali & Lehenga', subcategories: ['Old Delhi Zardozi Anarkali', 'Bridal Velvet Lehenga'], designs: ['Mughal Arch', 'Dabka Floral'], fittings: ['Floor-Length', 'Fitted Bodice'] }] }
  ], matchFilter: p => /anarkali|lehenga/i.test(p.clothingType) },
  { state: 'Jammu and Kashmir', stateSlug: 'jammu-and-kashmir', type: 'UT', collections: [
    { name: 'Kashmiri Aari & Sozni Suits', slug: 'kashmiri-sozni', types: [{ clothingType: 'Suits & Kurtis', subcategories: ['Pheran-Inspired Embroidered Kurti', 'Aari Work Salwar Suit'], designs: ['Chinar Leaf', 'Badam Paisley'], fittings: ['Relaxed Pheran Fit', 'Regular Fit'] }] }
  ], matchFilter: p => /suit|kurti|anarkali/i.test(p.clothingType) },
  { state: 'Ladakh', stateSlug: 'ladakh', type: 'UT', collections: [
    { name: 'Ladakhi Goncha Inspired Edit', slug: 'ladakhi-goncha', types: [{ clothingType: 'Kurtis & Wraps', subcategories: ['High-Collar Festive Tunic', 'Sash-Belted Wool Blend Set'], designs: ['Tibetan Cloud Trim', 'Brocade Yoke'], fittings: ['Belted Fit', 'Layered Fit'] }] }
  ], matchFilter: p => /kurti|suit/i.test(p.clothingType) },
  { state: 'Lakshadweep', stateSlug: 'lakshadweep', type: 'UT', collections: [
    { name: 'Coastal Mulmul & Kasavu Edit', slug: 'lakshadweep-coastal', types: [{ clothingType: 'Sarees & Kurtis', subcategories: ['Airy Cotton Mulmul Kurti', 'Gold-Border Coastal Saree'], designs: ['Minimal Zari', 'Breathable Weave'], fittings: ['Relaxed Fit', 'Standard Drape'] }] }
  ], matchFilter: p => /kurti|saree/i.test(p.clothingType) },
  { state: 'Puducherry', stateSlug: 'puducherry', type: 'UT', collections: [
    { name: 'Coromandel Handloom & Pastel Sarees', slug: 'puducherry-coromandel', types: [{ clothingType: 'Sarees', subcategories: ['Pastel Kora Cotton Saree', 'Chettinad Inspired Saree'], designs: ['Subtle Temple Border', 'Woven Check'], fittings: ['Standard 5.5m Drape'] }] }
  ], matchFilter: p => p.clothingType === 'Sarees' }
];

function buildSyncedExtraState(s) {
  const prods = regionalClothingProducts.filter(p => p.stateSlug === s.stateSlug);
  if (!prods.length) return { ...s, priority: false, hasDedicatedProducts: false };
  const colMap = new Map();
  for (const p of prods) {
    if (!colMap.has(p.collectionSlug)) colMap.set(p.collectionSlug, { name: p.regionalCollection, slug: p.collectionSlug, typesMap: new Map() });
    const col = colMap.get(p.collectionSlug);
    if (!col.typesMap.has(p.clothingType)) col.typesMap.set(p.clothingType, { clothingType: p.clothingType, subcategories: new Set(), designs: new Set(), fittings: new Set() });
    const t = col.typesMap.get(p.clothingType);
    t.subcategories.add(p.subcategory);
    t.designs.add(p.design);
    t.fittings.add(p.fitting);
  }
  const collections = [...colMap.values()].map(c => ({
    name: c.name,
    slug: c.slug,
    types: [...c.typesMap.values()].map(t => ({
      clothingType: t.clothingType,
      subcategories: [...t.subcategories],
      designs: [...t.designs],
      fittings: [...t.fittings]
    }))
  }));
  return { ...s, collections, priority: false, hasDedicatedProducts: true };
}

export const all36StateHierarchies = [
  ...regionalHierarchy.map(s => ({ ...s, type: 'State', hasDedicatedProducts: true })),
  ...extraStates.map(buildSyncedExtraState)
];

export function productsForStateCollection(stateSlug, collectionSlug, typeSlug = null, subSlug = null, designSlug = null, citySlug = null) {
  const slugify = v => String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const stateNode = all36StateHierarchies.find(s => s.stateSlug === stateSlug);
  if (!stateNode) return [];
  return regionalClothingProducts.filter(p =>
    p.stateSlug === stateSlug &&
    (!citySlug || p.citySlug === citySlug) &&
    (!collectionSlug || p.collectionSlug === collectionSlug) &&
    (!typeSlug || slugify(p.clothingType) === typeSlug) &&
    (!subSlug || slugify(p.subcategory) === subSlug) &&
    (!designSlug || slugify(p.design) === designSlug)
  );
}
