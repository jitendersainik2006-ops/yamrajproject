export function findStockAlternative(original, catalog) {
  const tokens = p => new Set([p.category,p.subcategory,p.fabric,p.occasion,...(p.colors||[]),...(p.tags||[])].filter(Boolean).map(x=>String(x).toLowerCase()));
  const wanted=tokens(original);
  return catalog.filter(p=>p.id!==original.id&&p.demo!==true&&p.inventory>0&&p.price>=1500&&p.price<=30000)
    .map(p=>{const candidate=tokens(p);let score=p.category===original.category?5:0;for(const x of wanted)if(candidate.has(x))score+=1;if(p.brand===original.brand)score+=2;const ratio=p.price/original.price;if(ratio>=.7&&ratio<=1.3)score+=2;else if(ratio>=.5&&ratio<=1.6)score+=1;return {p,score}})
    .filter(x=>x.score>=6).sort((a,b)=>b.score-a.score||Math.abs(a.p.price-original.price)-Math.abs(b.p.price-original.price))[0]?.p||null;
}
