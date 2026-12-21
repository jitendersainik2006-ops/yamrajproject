import { qualityTier } from './quality-tier.js';

const catalogSpecs = [
  ['Punjabi Patiala Suits','Regional Indian','Traditional'],['Phulkari','Regional Indian','Traditional'],['Punjabi Juttis','Regional Indian','Footwear'],['Haryanvi Traditional','Regional Indian','Traditional'],['Rajasthani Poshak','Regional Indian','Traditional'],['Bandhani','Regional Indian','Traditional'],['Gota Patti','Regional Indian','Traditional'],['Ghagra Choli','Regional Indian','Traditional'],['Gujarati Traditional','Regional Indian','Traditional'],['Bengali Sarees','Regional Indian','Traditional'],['South Indian Sarees','Regional Indian','Traditional'],['Maharashtrian Traditional','Regional Indian','Traditional'],['Kashmiri Fashion','Regional Indian','Traditional'],['Regional Indian','Regional Indian','Traditional'],
  ['Earrings','Jewellery','Accessories'],['Necklaces','Jewellery','Accessories'],['Bangles and Choodiyan','Jewellery','Accessories'],['Bracelets','Jewellery','Accessories'],['Rings','Jewellery','Accessories'],['Anklets','Jewellery','Accessories'],['Bridal Jewellery','Jewellery','Bridal'],['Silver Jewellery','Jewellery','Accessories'],['Gold-Plated Jewellery','Jewellery','Accessories'],['Premium Artificial Jewellery','Jewellery','Accessories'],
  ['Gowns','Occasion Wear','Fashion'],['Office Wear','Daily Wear','Fashion'],['Nightwear','Daily Wear','Fashion'],['Handbags','Accessories','Accessories'],['Watches','Accessories','Accessories'],['Sunglasses','Accessories','Accessories']
];
const imagery = ['photo-1515562141207-7a88fb7ce338','photo-1535632066927-ab7c9ab60908','photo-1548036328-c9fa89d128fa','photo-1511499767150-a48a237f0083','photo-1610030469983-98e550d6193c','photo-1617627143750-d86bc21e42bb','photo-1597983073493-88cd35cf93b0','photo-1703244149331-33f166b82e4c'];
export const lifestyleProducts = catalogSpecs.flatMap(([subcategory,category,kind], c) => Array.from({length:4},(_,i)=>{
  const serial=c*4+i+1;
  const price=Math.min(30000,Math.max(1500,1750+c*271+i*530));
  const image=imagery[(c+i)%imagery.length];
  const colors=[['Ivory','Rose'],['Sage','Champagne'],['Indigo','Gold'],['Terracotta','Cream']][i];
  return {id:`lifestyle-${String(serial).padStart(3,'0')}`,name:`${['Aarohi','Saanjh','Meher','Noor'][i]} ${subcategory} ${['Edit','Collection','Selection','Studio'][i]}`,category,subcategory,brand:'YAMRAJ · Demo',kind,description:`Illustrative ${subcategory.toLowerCase()} concept from the YAMRAJ demo catalogue. Product imagery and stock are sample data, not verified retail inventory.`,price,quality:qualityTier(price),compare_price:i%2?Math.min(30000,price+900):0,image,images:[image,imagery[(c+i+2)%imagery.length]],sizes:['One size'],colors,fabric:kind==='Jewellery'?'Brass':'Curated material',occasion:kind,rating:0,inventory:i===3&&c%5===0?0:2+i,badge:'DEMO CONCEPT',demo:true,tags:[subcategory,category,kind]};
}));
