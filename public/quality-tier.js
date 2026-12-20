export function qualityTier(price){
  if(price<=2500)return 'Entry premium';
  if(price<=6000)return 'Stylish premium';
  if(price<=15000)return 'Designer';
  return 'Luxury';
}
