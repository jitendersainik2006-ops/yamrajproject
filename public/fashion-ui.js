import { fashionCategories, discoveryBrands, demoBrands } from './fashion-catalogue.js';
import { regionalHierarchy, regionalClothingProducts } from './regional-catalogue.js';
import { all36StateHierarchies, productsForStateCollection } from './regional-states-all.js';
import { trendingSlider } from './trending-slider.js';
import { fashionVideosPage } from './fashion-videos.js';

const stateDirectory = [
  ['andhra-pradesh','Andhra Pradesh','AP'],['arunachal-pradesh','Arunachal Pradesh','AR'],['assam','Assam','AS'],['bihar','Bihar','BR'],
  ['chhattisgarh','Chhattisgarh','CG'],['goa','Goa','GA'],['gujarat','Gujarat','GJ'],['haryana','Haryana','HR'],['himachal-pradesh','Himachal Pradesh','HP'],
  ['jharkhand','Jharkhand','JH'],['karnataka','Karnataka','KA'],['kerala','Kerala','KL'],['madhya-pradesh','Madhya Pradesh','MP'],['maharashtra','Maharashtra','MH'],
  ['manipur','Manipur','MN'],['meghalaya','Meghalaya','ML'],['mizoram','Mizoram','MZ'],['nagaland','Nagaland','NL'],['odisha','Odisha','OD'],['punjab','Punjab','PB'],
  ['rajasthan','Rajasthan','RJ'],['sikkim','Sikkim','SK'],['tamil-nadu','Tamil Nadu','TN'],['telangana','Telangana','TS'],['tripura','Tripura','TR'],
  ['uttar-pradesh','Uttar Pradesh','UP'],['uttarakhand','Uttarakhand','UK'],['west-bengal','West Bengal','WB'],
  ['andaman-and-nicobar-islands','Andaman and Nicobar Islands','AN','UT'],['chandigarh','Chandigarh','CH','UT'],
  ['dadra-and-nagar-haveli-and-daman-and-diu','Dadra and Nagar Haveli and Daman and Diu','DN','UT'],['delhi','Delhi (NCT)','DL','UT'],
  ['jammu-and-kashmir','Jammu and Kashmir','JK','UT'],['ladakh','Ladakh','LA','UT'],['lakshadweep','Lakshadweep','LD','UT'],['puducherry','Puducherry','PY','UT']
].map(([slug,name,mark,type='State'])=>({slug,name,mark,type}));
const stateCities = {
  'andhra-pradesh': ['Visakhapatnam','Vijayawada','Tirupati'],
  'arunachal-pradesh': ['Itanagar'], assam: ['Guwahati','Dibrugarh'], bihar: ['Patna','Gaya'],
  chhattisgarh: ['Raipur','Bilaspur'], goa: ['Panaji','Margao'], gujarat: ['Ahmedabad','Surat','Vadodara'],
  rajasthan: ['Jaipur','Udaipur','Jodhpur','Bikaner','Jaisalmer','Kota','Ajmer','Pushkar'],
  punjab: ['Amritsar','Ludhiana','Patiala','Jalandhar','Bathinda'],
  haryana: ['Rohtak','Hisar','Gurugram','Karnal','Kurukshetra','Panipat'],
  'himachal-pradesh': ['Shimla','Dharamshala'], jharkhand: ['Ranchi','Jamshedpur'], karnataka: ['Bengaluru','Mysuru'],
  kerala: ['Thiruvananthapuram','Kochi','Kozhikode'], 'madhya-pradesh': ['Bhopal','Indore','Jabalpur'],
  maharashtra: ['Mumbai','Pune','Nagpur'], manipur: ['Imphal'], meghalaya: ['Shillong'], mizoram: ['Aizawl'],
  nagaland: ['Kohima','Dimapur'], odisha: ['Bhubaneswar','Cuttack'], sikkim: ['Gangtok'],
  'tamil-nadu': ['Chennai','Coimbatore','Madurai'], telangana: ['Hyderabad','Warangal'], tripura: ['Agartala'],
  'uttar-pradesh': ['Lucknow','Varanasi','Kanpur'], uttarakhand: ['Dehradun','Gairsain'], 'west-bengal': ['Kolkata','Darjeeling'],
  'andaman-and-nicobar-islands': ['Sri Vijaya Puram'], chandigarh: ['Chandigarh'],
  'dadra-and-nagar-haveli-and-daman-and-diu': ['Silvassa','Daman','Diu'], delhi: ['New Delhi'],
  'jammu-and-kashmir': ['Srinagar','Jammu'], ladakh: ['Leh','Kargil'], lakshadweep: ['Kavaratti'], puducherry: ['Puducherry']
};
const stateCategories = {
  rajasthan: ['Sarees','Rajasthani Poshak','Ghagra Choli','Bandhani','Lehengas','Kurtis','Suits','Salwar Kameez','Dupattas','Chunni','Traditional Jewellery'],
  punjab: ['Punjabi Suits','Patiala Suits','Phulkari Dupattas','Punjabi Salwar','Punjabi Traditional Dresses','Kurtis','Sarees','Lehengas'],
  haryana: ['Traditional Haryanvi Dresses','Ghagra and Chunni','Suits','Salwar','Kurtis','Sarees','Traditional Jewellery']
};
const generalCityCategories = ['Sarees','Kurtis','Salwar Kameez','Lehengas','Dupattas','Western Dresses','Tops','Bottoms','Co-ord Sets','Bridal Wear','Party Wear','Daily Wear','Office Wear','Festival Wear'];

export function createFashionUI({ shell, productGrid, getCatalog, url, image, bind, reveal, slug, getSearchQuery = () => '' }) {
  const visibleProducts = () => getCatalog().filter(p => !p.legacy);
  const link = (route, label, cls = 'text-link') =>
    `<a class="${cls}" href="${url(route)}" data-go="${route}">${label}</a>`;
  const photos = ['photo-1749317776467-6dcf2bfbd26b','photo-1624214390234-2849d6a888c0',
    'photo-1617627143750-d86bc21e42bb','photo-1703244149331-33f166b82e4c',
    'photo-1597983073493-88cd35cf93b0','photo-1756483502816-d7d3547980ad',
    'photo-1649172850684-4ccdd44127e6','photo-1726076574747-c0fb20b3cf37','photo-1610030469983-98e550d6193c'];
  const visualCard = (route, eyebrow, title, imgSrc, countText) => `
    <a class="region-visual-card" href="${url(route)}" data-go="${route}">
      <div class="region-visual-media">${imgSrc ? `<img loading="lazy" src="${image(imgSrc, 640)}" alt="${title}">` : `<div class="regional-image-pending"><span>IMAGE PENDING</span><small>${eyebrow}</small></div>`}</div>
      <div class="region-visual-copy"><span class="kicker">${eyebrow}</span><strong>${title}</strong><span>${countText} ↗</span></div>
    </a>`;
  const slicePhoto = (stSlug, colSlug, typeSlug = null, subSlug = null, designSlug = null) => {
    const items = productsForStateCollection(stSlug, colSlug, typeSlug, subSlug, designSlug);
    return items.find(p => p.image)?.image || null;
  };
  const card = (route, title, photo, caption = 'Explore collection') => `
    <a class="fashion-tile" href="${url(route)}" data-go="${route}">
      <img loading="lazy" src="${image(photo, 720)}" alt="" width="720" height="900">
      <span><b>${title}</b><small>${caption} ↗</small></span>
    </a>`;
  const getSavedState = () => {
    try { return localStorage.getItem('yamraj_selected_state') || 'rajasthan'; } catch { return 'rajasthan'; }
  };
  const setSavedState = s => { try { localStorage.setItem('yamraj_selected_state', s); } catch {} };
  const pickImg = (fn, fallbackIdx = 0) => (regionalClothingProducts.find(p => p.image && fn(p))?.image) || photos[fallbackIdx % photos.length];
  const circularHighlightsBar = stateSlug => {
    const stateNode = all36StateHierarchies.find(s => s.stateSlug === stateSlug) || all36StateHierarchies[0];
    const stateItems = stateNode.collections.map(c => ({
      label: c.name,
      route: `/states/${stateNode.stateSlug}/collections/${c.slug}`,
      img: slicePhoto(stateNode.stateSlug, c.slug) || pickImg(p => p.collectionSlug === c.slug || /saree/i.test(p.clothingType))
    }));
    const statePreferredImg = fn => (
      regionalClothingProducts.find(p => p.image && p.stateSlug === stateNode.stateSlug && fn(p)) ||
      regionalClothingProducts.find(p => p.image && fn(p))
    )?.image || photos[0];
    const rajasthanGhagraRoute = stateNode.stateSlug === 'rajasthan' ? '/states/rajasthan/collections/bandhani/lehenga' : '/category/ghagra-choli';
    const coreCategories = [
      { label: 'Saree', route: stateNode.stateSlug === 'rajasthan' ? '/states/rajasthan/collections/kota-doria/sarees' : '/category/sarees', img: statePreferredImg(p => p.clothingType === 'Sarees') },
      { label: 'Kurti', route: stateNode.stateSlug === 'rajasthan' ? '/states/rajasthan/collections/kota-kurtis' : '/category/kurtis', img: statePreferredImg(p => /kurti/i.test(p.clothingType)) },
      { label: 'Suit', route: stateNode.stateSlug === 'punjab' ? '/states/punjab/collections/punjabi-suits' : '/category/salwar-suits', img: statePreferredImg(p => /suit/i.test(p.clothingType)) },
      { label: 'Ghagra Chunni', route: rajasthanGhagraRoute, img: statePreferredImg(p => /ghagra/i.test(p.clothingType)) },
      { label: 'Salwar', route: stateNode.stateSlug === 'punjab' ? '/states/punjab/collections/patiala-suits' : '/category/punjabi-suits', img: statePreferredImg(p => /patiala|punjabi/i.test(p.clothingType)) },
      { label: 'Dupatta', route: stateNode.stateSlug === 'punjab' ? '/states/punjab/collections/phulkari' : '/category/dupattas', img: statePreferredImg(p => /dupatta/i.test(p.clothingType)) }
    ];
    const separateCategories = [
      { label: 'Jewellery', route: '/category-group/jewellery', img: 'photo-1515562141207-7a88fb7ce338', separate: true },
      { label: 'Jhumkas', route: '/category/jhumkas', img: 'photo-1535632066927-ab7c9ab60908', separate: true },
      { label: 'Bangles', route: '/category/bangles-and-choodiyan', img: 'photo-1611591437281-460bfbe1220a', separate: true },
      { label: 'Choodiyan', route: '/category/choodiyan', img: 'photo-1599643478518-a784e5dc4c8f', separate: true },
      { label: 'Kangan', route: '/category/kangan', img: 'photo-1602173574767-37ac01994b2a', separate: true },
      { label: 'Payal', route: '/category/payal', img: 'photo-1573408301185-9146fe634ad0', separate: true },
      { label: 'Jutti', route: '/category/punjabi-jutti', img: 'photo-1543163521-1bf539c55dd2', separate: true },
      { label: 'Handbags', route: '/category/handbags', img: 'photo-1584917865442-de89df76afd3', separate: true },
      { label: 'Chashma', route: '/category/women-s-sunglasses', img: 'photo-1511499767150-a48a237f0083', separate: true }
    ];
    const seen = new Set();
    const items = [...stateItems, ...coreCategories, ...separateCategories].filter(item => {
      const k = item.label.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    const currentPath = location.pathname;
    return `<section class="story-highlights-wrap" aria-label="Circular category highlights">
      <div class="story-highlights-head"><span class="kicker">${stateNode.state.toUpperCase()} HIGHLIGHTS · CLOTHING & SEPARATE ACCESSORIES</span><a class="text-link" href="${url('/regional-catalogue')}" data-go="/regional-catalogue">ALL 36 STATES & UTS ↗</a></div>
      <div class="story-highlights" role="list">${items.map(item => `
        <a class="story-circle ${currentPath.endsWith(item.route) ? 'active' : ''} ${item.separate ? 'story-separate' : ''}" role="listitem" href="${url(item.route)}" data-go="${item.route}">
          <span class="story-ring"><img src="${image(item.img, 240)}" alt="${item.label}" loading="lazy" width="76" height="76"></span>
          <span class="story-label">${item.label}</span>
        </a>`).join('')}
      </div></section>`;
  };
  const section = (eyebrow, title, route, products) => `
    <section class="section fashion-section home-product-section ${title === 'New arrivals.' ? 'home-new-arrivals' : title === 'Bestselling fashion.' ? 'home-best-sellers' : 'home-extra-products'}"><div class="section-head"><div><span class="kicker">${eyebrow}</span>
    <h2>${title}</h2><p>Explore our illustrative demo catalogue.</p></div>${link(route, 'VIEW ALL ↗')}</div>
    ${productGrid(products.slice(0, 4))}</section>`;
  function home() {
    const products = visibleProducts();
    const activeStateSlug = getSavedState();
    const activeState = all36StateHierarchies.find(s => s.stateSlug === activeStateSlug) || all36StateHierarchies[0];
    const stateProducts = productsForStateCollection(activeState.stateSlug, null).slice(0, 4);
    const featuredCollections = [
      { title: 'Kota Doria', sub: 'Rajasthan', route: '/states/rajasthan/collections/kota-doria', img: pickImg(p => p.collectionSlug === 'kota-doria', 0) },
      { title: 'Bandhani', sub: 'Rajasthan & Gujarat', route: '/states/rajasthan/collections/bandhani', img: pickImg(p => p.collectionSlug === 'bandhani', 1) },
      { title: 'Leheriya', sub: 'Rajasthan', route: '/states/rajasthan/collections/leheriya', img: pickImg(p => p.collectionSlug === 'leheriya', 2) },
      { title: 'Rajputi Poshak', sub: 'Rajasthan', route: '/states/rajasthan/collections/rajputi-poshak', img: pickImg(p => p.collectionSlug === 'rajputi-poshak', 3) },
      { title: 'Patiala Suits', sub: 'Punjab', route: '/states/punjab/collections/patiala-suits', img: pickImg(p => p.collectionSlug === 'patiala-suits', 4) },
      { title: 'Ghagra Choli', sub: 'Haryana & Gujarat', route: '/states/gujarat/collections/gujarat-ghagra-choli', img: pickImg(p => p.collectionSlug === 'gujarat-ghagra-choli', 5) },
      { title: 'Lehenga', sub: 'Bridal & Festive', route: '/states/gujarat/collections/gujarat-lehenga', img: pickImg(p => p.collectionSlug === 'gujarat-lehenga', 6) },
      { title: 'Heritage Sarees', sub: 'Pan-India', route: '/states/uttar-pradesh/collections/up-sarees', img: pickImg(p => p.collectionSlug === 'up-sarees', 7) }
    ];
    const routes = ['/category/salwar-suits','/category/kurtis','/category/sarees','/category/western-dresses',
      '/category/lehengas','/category/party-wear','/category/co-ord-sets','/category/tops-and-bottoms','/category/accessories'];
    shell(`<main>
      <section class="state-location-bar" aria-label="State and Union Territory selector">
        <div class="state-location-inner">
          <label for="home-state-select"><span class="kicker">SHOP BY STATE / UT</span>
            <select id="home-state-select">${all36StateHierarchies.map(s => `<option value="${s.stateSlug}" ${s.stateSlug === activeState.stateSlug ? 'selected' : ''}>${s.state}${s.priority ? ' ★' : ''}</option>`).join('')}</select>
          </label>
          <div class="state-quick-pills">${['rajasthan','punjab','haryana','gujarat'].map(sl => {
            const st = all36StateHierarchies.find(x => x.stateSlug === sl);
            return `<button type="button" class="collection-chip ${activeState.stateSlug === sl ? 'active' : ''}" data-select-state="${sl}">${st.state}</button>`;
          }).join('')}${link(`/states/${activeState.stateSlug}`, `Explore ${activeState.state} ↗`, 'text-link')}</div>
        </div>
      </section>
      ${circularHighlightsBar(activeState.stateSlug)}
      ${trendingSlider(url, image)}
      <div class="promise-bar"><span>✳ 36 STATES & UTS</span><span>✳ ${regionalClothingProducts.length} REGIONAL CONCEPTS</span><span>✳ CLOTHING SEPARATE FROM ACCESSORIES</span></div>
      <section class="section fashion-section"><div class="section-head"><div><span class="kicker">FEATURED REGIONAL COLLECTIONS</span><h2>Heritage weaves & silhouettes.</h2><p>Regional inspiration only; verified provenance requires supplier confirmation.</p></div>${link('/regional-catalogue', 'BROWSE ALL COLLECTIONS ↗')}</div>
      <div class="fashion-tiles">${featuredCollections.map(c => card(c.route, c.title, c.img, c.sub)).join('')}</div></section>
      <section class="section fashion-section"><div class="section-head"><div><span class="kicker">${activeState.state.toUpperCase()} · STATE EDIT</span><h2>Famous clothing of ${activeState.state}.</h2><p>${activeState.collections.map(c => c.name).join(' · ')}</p></div>${link(`/states/${activeState.stateSlug}`, `VIEW ${activeState.state.toUpperCase()} ↗`)}</div>
      ${productGrid(stateProducts)}</section>
      <section class="section fashion-section home-category-section"><div class="section-head"><div><span class="kicker">THE WARDROBE EDIT</span>
      <h2>Shop by category.</h2><p>Explore nine fashion collections.</p></div><div class="discovery-actions">${link('/states', 'SHOP BY STATE ↗', 'collection-chip')}${link('/shop', 'SHOP ALL ↗')}</div></div>
      <div class="fashion-tiles">${fashionCategories.map((c, i) => card(routes[i], c, photos[i])).join('')}</div></section>
      <section class="section fashion-section brand-discovery-section"><div class="section-head"><div><span class="kicker">BRAND DISCOVERY</span>
      <h2>Explore the names.</h2><p>Discover fashion brands. Verified brand inventory is coming later.</p></div></div>
      <div class="brand-tiles">${discoveryBrands.map(b => link('/brands/' + slug(b), b + ' ↗', 'brand-tile')).join('')}</div></section>
      <div class="brand-tiles demo-brand-links">${demoBrands.map(b => link('/brands/' + slug(b), b + ' · YAMRAJ demo ↗', 'brand-tile')).join('')}</div>
      <section class="section atelier-services home-services"><article><span class="kicker">YOUR DESIGN, YOUR DETAILS</span><h2>Customize your own.</h2><p>Bring your measurements, material preferences and references to the atelier.</p>${link('/customize','START A DESIGN REQUEST ↗','btn')}</article><article><span class="kicker">THE STYLE JOURNAL</span><h2>See the details move.</h2><p>Licensed editorial clips for traditional, bridal and jewellery inspiration.</p>${link('/fashion-videos','WATCH STYLE VIDEOS ↗','btn btn-light')}</article></section>
      ${section('FRESH FROM THE ATELIER', 'New arrivals.', '/new-arrivals', products.filter(p => p.isNew && p.inventory > 0).slice(0, 4))}
      <section class="occasion-band home-occasion-band"><div><span class="kicker">THE CELEBRATION EDIT</span><h2>Wedding and festive styles.</h2>
      ${link('/category/wedding-wear', 'EXPLORE THE EDIT ↗', 'btn btn-light')}</div>
      <img loading="lazy" src="${image(photos[4], 1200)}" alt="Editorial wedding fashion reference"></section>
      ${section('AFTER DARK', 'Party wear.', '/category/party-wear', products.filter(p => p.category === 'Party Wear' && p.inventory > 0))}
      ${section('THE ETHNIC EDIT', 'Premium ethnic wear.', '/category-group/ethnic-wear', products.filter(p => ['Sarees','Lehengas','Kurtis'].includes(p.category) && p.inventory > 0))}
      ${section('THE MOST LOVED', 'Bestselling fashion.', '/best-sellers', products.filter(p => p.bestseller && p.inventory > 0))}
      <section class="section atelier-note home-editor-note"><span class="kicker">CUSTOMER FAVOURITES</span>
      <blockquote>“Style should feel like a return to yourself.”</blockquote>
      <p>Our editorial point of view. Verified customer reviews will appear when available.</p>
      ${link('/trending', 'EXPLORE TRENDING ↗')}</section>
    </main>`);
    document.querySelector('#home-state-select')?.addEventListener('change', e => { setSavedState(e.target.value); home(); });
    document.querySelectorAll('[data-select-state]').forEach(btn => btn.addEventListener('click', () => { setSavedState(btn.dataset.selectState); home(); }));
  }

  function listing(title, subtitle, base, initialCategory = 'All', initialSub = 'All', mode = 'all') {
    let limit = 24;
    const fields = { q:getSearchQuery(), brand:'All', state:'All', category:initialCategory, subcategory:initialSub, design:'All', fitting:'All', quality:'All', size:'All',
      color:'All', fabric:'All', occasion:'All', min:0, max:50000, discount:false, available:false,
      isNew:mode === 'new', bestseller:mode === 'best', trending:mode === 'trending', sort:'featured' };
    const values = key => [...new Set(base.flatMap(p => Array.isArray(p[key]) ? p[key] : [p[key]]).filter(Boolean))].sort();
    const select = (key, label, options) => `<label>${label}<select name="${key}">
      <option value="All">All</option>${options.map(v => `<option value="${v}" ${fields[key] === v ? 'selected' : ''}>${v}</option>`).join('')}
      </select></label>`;
    const checks = [['discount','On sale'],['available','In stock'],['isNew','New arrivals'],['bestseller','Best sellers'],['trending','Trending']];
    shell(`<main class="page-wrap fashion-listing"><span class="kicker">YAMRAJ ATELIER · DEMO CATALOGUE</span>
      <h1 class="page-title">${title}</h1><p>${subtitle}</p><p class="catalog-range">Curated price range · ₹1,500–₹30,000</p>
      <form class="filters fashion-filters" id="fashion-filters">
        <label>Search<input name="q" placeholder="Search styles"></label>
        ${select('brand','Demo collection label',values('brand').length ? values('brand') : demoBrands)}
        ${select('category','Category',values('category'))}
        ${select('subcategory','Subcategory',values('subcategory'))}
        ${values('state').length ? select('state','State',values('state')) : ''}
        ${values('design').length ? select('design','Design',values('design')) : ''}
        ${values('fitting').length ? select('fitting','Fit',values('fitting')) : ''}
        ${select('quality','Price tier',values('quality'))}
        <label>Min ₹<input name="min" type="number" min="1500" max="30000" placeholder="1,500"></label>
        <label>Max ₹<input name="max" type="number" min="1500" max="30000" placeholder="30,000"></label>
        ${select('size','Size',values('sizes'))}${select('color','Color',values('colors'))}
        ${select('fabric','Fabric',values('fabric'))}${select('occasion','Occasion',values('occasion'))}
        <label>Sort<select name="sort"><option value="featured">Featured</option><option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option><option value="name">Name</option></select></label>
        ${checks.map(([key,label]) => `<label class="check-filter"><input type="checkbox" name="${key}" ${fields[key] ? 'checked' : ''}>${label}</label>`).join('')}
        <button type="reset" class="collection-chip">Reset filters</button>
      </form><p class="fine" id="fashion-count" aria-live="polite"></p>
      <div id="fashion-results"></div><button type="button" class="btn load-more" id="fashion-more">Show more styles</button></main>`);
    const form = document.querySelector('#fashion-filters');
    form.elements.q.value = getSearchQuery();
    const results = document.querySelector('#fashion-results');
    const more = document.querySelector('#fashion-more');
    const sync = () => {
      const data = new FormData(form);
      for (const key of Object.keys(fields)) {
        if (checks.some(([k]) => k === key)) fields[key] = data.has(key);
        else if (key === 'min') fields[key] = Number(data.get(key)) || 0;
        else if (key === 'max') fields[key] = data.get(key) === '' ? 50000 : Number(data.get(key));
        else fields[key] = String(data.get(key) ?? '');
      }
    };
    const update = () => {
      let out = base.filter(p => p.price >= 1500 && p.price <= 30000 && [p.name,p.subcategory,p.category,p.brand,p.fabric,p.occasion,p.state,p.design,p.fitting,...(p.colors||[]),...(p.tags||[])].filter(Boolean).join(' ').toLocaleLowerCase().includes(fields.q.toLocaleLowerCase()) &&
        ['brand','state','category','subcategory','design','fitting','quality','fabric','occasion'].every(k => fields[k] === 'All' || fields[k] === p[k]) &&
        (fields.size === 'All' || (p.sizes || []).includes(fields.size)) &&
        (fields.color === 'All' || (p.colors || []).includes(fields.color)) &&
        p.price >= fields.min && p.price <= fields.max &&
        (!fields.discount || (p.demo !== true && p.compare_price > p.price)) && (!fields.available || p.inventory > 0) &&
        (!fields.isNew || p.isNew) && (!fields.bestseller || p.bestseller) && (!fields.trending || p.trending));
      if (fields.sort === 'price-asc') out.sort((a,b) => a.price - b.price);
      if (fields.sort === 'price-desc') out.sort((a,b) => b.price - a.price);
      if (fields.sort === 'name') out.sort((a,b) => a.name.localeCompare(b.name));
      document.querySelector('#fashion-count').textContent = out.length + ' styles · showing ' + Math.min(limit, out.length);
      results.innerHTML = out.length ? productGrid(out.slice(0, limit)) : '<div class="empty"><h2>No sample items in this selection.</h2><p>This category or filter has no catalogue records right now. No stock or product has been invented for it.</p></div>';
      more.hidden = out.length <= limit;
      bind(results); reveal();
    };
    form.addEventListener('submit', e => e.preventDefault());
    form.addEventListener('input', () => { sync(); limit = 24; update(); });
    form.addEventListener('reset', () => setTimeout(() => { sync(); limit = 24; update(); }, 0));
    more.onclick = () => { limit += 24; update(); };
    update();
  }

  function route(path) {
    const all = visibleProducts();
    if (path === '/') { home(); return true; }
    if (path === '/states') {
      const priorityStates = regionalHierarchy.filter(s => s.priority);
      const otherStates = regionalHierarchy.filter(s => !s.priority);
      shell(`<main class="page-wrap state-directory"><span class="kicker">SHOP BY REGION</span><h1 class="page-title">Choose a state or union territory.</h1><p>Explore the regional women's clothing hierarchy (State → Regional Collection → Clothing Type → Subcategory → Design → Colour/Fitting → Products) or continue to city directories. Footwear, jewellery, and accessories remain separate.</p><div class="discovery-actions" style="margin:14px 0 22px">${link('/regional-catalogue', 'BROWSE REGIONAL CLOTHING HIERARCHY ↗', 'collection-chip')}</div><div class="region-empty"><b>Regional Women's Clothing Collections (${regionalClothingProducts.length} illustrative concepts)</b><p>Priority states: ${priorityStates.map(s => link(`/states/${s.stateSlug}`, s.state, 'text-link')).join(' · ')}. Other states: ${otherStates.map(s => link(`/states/${s.stateSlug}`, s.state, 'text-link')).join(' · ')}.</p></div><div class="region-grid">${stateDirectory.map(state=>`<a class="region-card" href="${url(`/states/${state.slug}`)}" data-go="/states/${state.slug}"><span class="region-card-visual" aria-hidden="true"><b>${state.mark}</b><small>REGIONAL IMAGE PENDING</small></span><span class="region-card-copy"><small>${state.type.toUpperCase()}</small><strong>${state.name}</strong><span>Explore collection ↗</span></span></a>`).join('')}</div></main>`);
      return true;
    }
    if (path === '/regional-catalogue') {
      shell(`<main class="page-wrap regional-selection">${circularHighlightsBar(getSavedState())}<span class="kicker">ALL 36 INDIAN STATES & UNION TERRITORIES</span><h1 class="page-title">State → Regional Collection → Clothing</h1><p>Browse ${regionalClothingProducts.length} illustrative regional women's clothing concepts across all 28 States and 8 Union Territories. Clothing only — footwear, jewellery, and accessories are excluded. Regional styles are illustrative references unless supplier provenance is confirmed.</p><div class="region-city-grid">${all36StateHierarchies.map(s => `<a class="region-city-card" href="${url(`/states/${s.stateSlug}`)}" data-go="/states/${s.stateSlug}"><span class="kicker">${s.priority ? 'PRIORITY STATE' : s.type.toUpperCase()}</span><strong>${s.state}</strong><span>${s.collections.map(c => c.name).join(', ')} ↗</span></a>`).join('')}</div></main>`);
      return true;
    }
    const regionalFlow = path.match(/^\/states\/([^/]+)\/collections\/([^/]+)(?:\/([^/]+))?(?:\/([^/]+))?(?:\/([^/]+))?$/);
    if (regionalFlow) {
      const [, stSlug, colSlug, typeSlug, subSlug, designSlug] = regionalFlow;
      const stateNode = all36StateHierarchies.find(s => s.stateSlug === stSlug);
      const colNode = stateNode?.collections.find(c => c.slug === colSlug);
      if (!stateNode || !colNode) return false;
      const crumbs = [
        link('/states', 'States', 'text-link'),
        link(`/states/${stSlug}`, stateNode.state, 'text-link'),
        link(`/states/${stSlug}/collections/${colSlug}`, colNode.name, 'text-link')
      ];
      if (!typeSlug) {
        const items = productsForStateCollection(stSlug, colSlug);
        shell(`<main class="page-wrap regional-selection"><div class="breadcrumb">${crumbs.join(' / ')}</div><span class="kicker">${stateNode.state.toUpperCase()} · REGIONAL COLLECTION</span><h1 class="page-title">${colNode.name}</h1><p>Choose a clothing category in ${colNode.name} (${items.length} illustrative concepts). ${stateNode.hasDedicatedProducts ? '' : 'Regional inspiration edit; dedicated local SKUs are pending.'}</p><div class="region-visual-grid">${colNode.types.map(t => visualCard(`/states/${stSlug}/collections/${colSlug}/${slug(t.clothingType)}`, colNode.name, t.clothingType, slicePhoto(stSlug, colSlug, slug(t.clothingType)), `${t.subcategories.length} subcategories`)).join('')}</div>${link(`/states/${stSlug}`, `← Back to ${stateNode.state}`, 'text-link')}</main>`);
        return true;
      }
      const typeNode = colNode.types.find(t => slug(t.clothingType) === typeSlug);
      if (!typeNode) return false;
      if (slug(typeNode.clothingType) !== slug(colNode.name)) {
        crumbs.push(link(`/states/${stSlug}/collections/${colSlug}/${typeSlug}`, typeNode.clothingType, 'text-link'));
      }
      if (!subSlug) {
        shell(`<main class="page-wrap regional-selection"><div class="breadcrumb">${crumbs.join(' / ')}</div><span class="kicker">${colNode.name.toUpperCase()} · CLOTHING CATEGORY</span><h1 class="page-title">${typeNode.clothingType}</h1><p>Select a subcategory to explore designs.</p><div class="region-visual-grid">${typeNode.subcategories.map(sub => visualCard(`/states/${stSlug}/collections/${colSlug}/${typeSlug}/${slug(sub)}`, typeNode.clothingType, sub, slicePhoto(stSlug, colSlug, typeSlug, slug(sub)), `${typeNode.designs.length} designs`)).join('')}</div>${link(`/states/${stSlug}/collections/${colSlug}`, `← Back to ${colNode.name}`, 'text-link')}</main>`);
        return true;
      }
      const subName = typeNode.subcategories.find(s => slug(s) === subSlug);
      if (!subName) return false;
      crumbs.push(link(`/states/${stSlug}/collections/${colSlug}/${typeSlug}/${subSlug}`, subName, 'text-link'));
      if (!designSlug) {
        shell(`<main class="page-wrap regional-selection"><div class="breadcrumb">${crumbs.join(' / ')}</div><span class="kicker">${subName.toUpperCase()} · DESIGN</span><h1 class="page-title">Choose a design</h1><p>Select a design to view colour, fitting, and size variations.</p><div class="region-visual-grid">${typeNode.designs.map(d => visualCard(`/states/${stSlug}/collections/${colSlug}/${typeSlug}/${subSlug}/${slug(d)}`, subName, d, slicePhoto(stSlug, colSlug, typeSlug, subSlug, slug(d)), `Fittings: ${typeNode.fittings.join(', ')}`)).join('')}</div>${link(`/states/${stSlug}/collections/${colSlug}/${typeSlug}`, `← Back to ${typeNode.clothingType}`, 'text-link')}</main>`);
        return true;
      }
      const designName = typeNode.designs.find(d => slug(d) === designSlug);
      if (!designName) return false;
      const matching = productsForStateCollection(stSlug, colSlug, typeSlug, subSlug, designSlug);
      listing(`${designName} · ${subName}`, `${stateNode.state} → ${colNode.name} → ${typeNode.clothingType} → ${subName} → ${designName} · Choose colour or fitting below.`, matching);
      const mainEl = document.querySelector('#app main.fashion-listing');
      if (mainEl) {
        const backBar = document.createElement('div');
        backBar.className = 'regional-hierarchy-nav';
        backBar.innerHTML = `<div class="breadcrumb">${crumbs.join(' / ')} / <span>${designName}</span></div>` +
          link(`/states/${stSlug}/collections/${colSlug}/${typeSlug}/${subSlug}`, `← Back to ${subName}`, 'text-link');
        mainEl.prepend(backBar);
      }
      return true;
    }
    const regionalCategory = path.match(/^\/states\/([^/]+)\/([^/]+)\/category\/([^/]+)$/);
    if (regionalCategory) {
      const state = stateDirectory.find(item=>item.slug===regionalCategory[1]);
      const city = stateCities[state?.slug]?.find(item=>slug(item)===regionalCategory[2]);
      const category = (stateCategories[state?.slug]||generalCityCategories).find(item=>slug(item)===regionalCategory[3]);
      if (!state || !city || !category) return false;
      const regionalProducts = all.filter(p => (p.regionVerified===true||p.region_verified===true||p.region_verified===1) &&
        slug(p.regionState||p.region_state||'')===state.slug && slug(p.regionCity||p.region_city||'')===regionalCategory[2] &&
        [p.category,p.subcategory,...(p.tags||[])].some(value=>slug(value||'')===slug(category)));
      listing(`${city} · ${category}`, 'Only products with explicit state, city and regional-verification metadata appear here. No city-verified sample items are currently available.', regionalProducts);
      return true;
    }
    const cityRoute = path.match(/^\/states\/([^/]+)\/([^/]+)$/);
    if (cityRoute) {
      const state = stateDirectory.find(item=>item.slug===cityRoute[1]);
      const city = stateCities[state?.slug]?.find(item=>slug(item)===cityRoute[2]);
      if (!state || !city) return false;
      const stateSpecific = Object.hasOwn(stateCategories,state.slug);
      const categories = stateCategories[state.slug]||generalCityCategories;
      const cityProducts = productsForStateCollection(state.slug, null, null, null, null, cityRoute[2]);
      const cityCollections = [...new Map(cityProducts.map(p => [p.collectionSlug, p])).values()];
      const cityVisualSection = cityCollections.length ? `<section style="margin:22px 0"><span class="kicker">${city.toUpperCase()} · VERIFIED REGIONAL COLLECTIONS</span><div class="region-visual-grid">${cityCollections.map(p => visualCard(`/states/${state.slug}/collections/${p.collectionSlug}`, `${city} · ${p.state}`, p.regionalCollection, slicePhoto(state.slug, p.collectionSlug, null, null, null, cityRoute[2]), `${cityProducts.filter(x => x.collectionSlug === p.collectionSlug).length} styles`)).join('')}</div></section>` : `<div class="region-empty"><b>Regional product data pending</b><p>There are no products with verified state and city metadata for ${city}. Sample catalogue styles remain separate.</p></div>`;
      shell(`<main class="page-wrap regional-selection"><span class="kicker">${state.name.toUpperCase()} · CITY DIRECTORY</span><h1 class="page-title">${city}</h1><p>${stateSpecific?'Explore the requested regional clothing categories.':'Choose a general clothing category; this is a location directory and does not make regional style claims.'} Products appear only after their state and city metadata is verified.</p>${cityVisualSection}<div class="region-category-grid">${categories.map(category=>link(`/states/${state.slug}/${cityRoute[2]}/category/${slug(category)}`,category+' ↗','collection-chip')).join('')}</div>${link(`/states/${state.slug}`,'← Back to '+state.name,'text-link')}</main>`);
      return true;
    }
    const stateRoute = path.match(/^\/states\/([^/]+)$/);
    if (stateRoute) {
      const state = stateDirectory.find(item=>item.slug===stateRoute[1]);
      if (!state) return false;
      setSavedState(state.slug);
      const cities = stateCities[state.slug]||[];
      const regionalNode = all36StateHierarchies.find(s => s.stateSlug === state.slug);
      const regionalSection = regionalNode ? `<section style="margin-top:20px"><span class="kicker">REGIONAL CLOTHING COLLECTIONS</span><h2>${regionalNode.state} Women's Clothing</h2><p>Follow the hierarchy: ${regionalNode.state} → Regional Collection → Clothing Category → Subcategory → Design → Colour/Fitting → Products. ${regionalNode.hasDedicatedProducts ? '' : 'Regional inspiration edit; manufacturing provenance not claimed.'}</p><div class="region-visual-grid">${regionalNode.collections.map(c => visualCard(`/states/${state.slug}/collections/${c.slug}`, regionalNode.state, c.name, slicePhoto(state.slug, c.slug), `${c.types.length} categories`)).join('')}</div></section>` : '';
      shell(`<main class="page-wrap regional-selection">${circularHighlightsBar(state.slug)}<span class="kicker">STATE-WISE COLLECTION</span><h1 class="page-title">${state.name}</h1>${regionalSection}<section style="margin-top:28px"><span class="kicker">CITY DIRECTORY</span><p>City-level product assignments require verified regional records.</p>${cities.length?`<div class="region-city-grid">${cities.map(city=>`<a class="region-city-card" href="${url(`/states/${state.slug}/${slug(city)}`)}" data-go="/states/${state.slug}/${slug(city)}"><span class="kicker">${state.name}</span><strong>${city}</strong><span>Choose clothing category ↗</span></a>`).join('')}</div>`:`<div class="region-empty"><b>No city collections verified yet</b><p>This directory entry is available, but regional products and suitable imagery have not been verified for it.</p></div>`}</section>${link('/states','← All states and union territories','text-link')}</main>`);
      return true;
    }
    if (path === '/fashion-videos') { fashionVideosPage({shell,url,image}); return true; }
    if (path === '/shop') { listing('Shop all', 'A considered wardrobe of illustrative demo styles.', all); return true; }
    if (path === '/premium') {
      listing('Premium collection', 'Explore the higher priced pieces in the illustrative demo edit.',
        all.filter(p => p.price >= 5000));
      return true;
    }
    const modes = { '/new-arrivals':['New arrivals','new'], '/best-sellers':['Best sellers','best'], '/trending':['Trending now','trending'] };
    if (modes[path]) {
      const [title, mode] = modes[path];
      listing(title, 'Explore the current demo edit.', all, 'All', 'All', mode); return true;
    }
    if (path.startsWith('/brands/')) {
      const catalogueBrand=all.map(p=>p.brand).find(b=>b&&slug(b)===path.split('/')[2]);
      if(catalogueBrand){listing(catalogueBrand,'YAMRAJ demo label · illustrative catalogue concepts.',all.filter(p=>p.brand===catalogueBrand));return true;}
      const brand = discoveryBrands.find(b => slug(b) === path.split('/')[2]);
      if (!brand) return false;
      shell(`<main class="page-wrap brand-discovery"><span class="kicker">BRAND DISCOVERY</span>
        <h1 class="page-title">${brand}</h1><p>This discovery page introduces the brand name. Verified ${brand} inventory and imagery are not available here.</p>
        <div class="brand-notice"><b>Independent demo styles</b><p>The styles below belong to the fictional YAMRAJ demo collection and are not ${brand} products.</p></div>
        <div class="brand-tiles">${discoveryBrands.map(b => link('/brands/' + slug(b), b + ' ↗', 'brand-tile')).join('')}</div></main>`);
      return true;
    }
    const match = path.match(/^\/category\/([^/]+)$/);
    if (match) {
      const key = match[1];
      const virtual = { 'new-arrivals':'/new-arrivals', 'best-sellers':'/best-sellers',
        'trending-now':'/trending', 'premium-collection':'/premium' };
      if (virtual[key]) { history.replaceState({}, '', url(virtual[key])); window.dispatchEvent(new PopStateEvent('popstate')); return true; }
      if (key === 'under-499' || key === 'under-999' || key === 'summer-collection' || key === 'winter-collection') {
        const limit = key === 'under-499' ? 499 : key === 'under-999' ? 999 : Infinity;
        const season = key === 'summer-collection' ? ['Cotton','Linen','Linen blend','Chiffon'] :
          key === 'winter-collection' ? ['Silk','Raw silk','Velvet','Twill'] : null;
        listing(key.replaceAll('-', ' '), 'Explore this illustrative edit.',
          all.filter(p => p.price <= limit && (!season || season.includes(p.fabric))));
        return true;
      }
      const aliases = {
        'suits':['Salwar Suits'], 'salwar-kameez':['Salwar Suits'], 'suit-sets':['Salwar Suits'],
        'anarkali-suits':['Anarkali'], 'daily-wear':['Daily Wear','Everyday Kurtis'],
        'bangles-and-choodiyan':['Bangles and Choodiyan'], 'choodiyan':['Bangles and Choodiyan'],
        'other-womens-fashion-accessories':['Accessories'],
        'punjabi-suits':['Punjabi Patiala Suits'], 'patiala-suits':['Punjabi Patiala Suits'],
        'festival-wear':['Festive Wear'], 'reception':['Reception Wear'], 'haldi':['Wedding Wear','Festive Wear'],
        'mehndi':['Wedding Wear','Festive Wear'], 'sangeet':['Wedding Wear','Party Wear'], 'family-functions':['Wedding Wear','Festive Wear','Party Wear'],
        'women-s-sunglasses':['Sunglasses'], 'punjabi-jutti':['Punjabi Juttis'],
        'anklets-payal':['Anklets'], 'payal':['Anklets'], 'womens-shoes':['Heels','Flats','Sandals','Sneakers','Juttis'],
        'rajasthani-fashion':['Rajasthani Poshak','Bandhani','Gota Patti','Ghagra Choli'],
        'haryanvi-fashion':['Haryanvi Traditional'], 'punjabi-fashion':['Punjabi Patiala Suits','Phulkari'],
        'gujarati-fashion':['Gujarati Traditional','Bandhani','Ghagra Choli'], 'south-indian-fashion':['South Indian Sarees'],
        'bengali-fashion':['Bengali Sarees'], 'maharashtrian-fashion':['Maharashtrian Traditional'],
        'other-indian-regional-fashion':['Kashmiri Fashion','Regional Indian'],
        'designer-sarees':['Sarees'], 'western-dresses':['Western Dresses'],
        'tops-and-bottoms':['Tops and Bottoms'], 'bottoms':['Trousers','Skirts','Jeans'], 'chunni':['Dupattas'],
        'bandhani-sarees':[], 'printed-sarees':[], 'rajasthani-sarees':[], 'traditional-skirts':[], 'wallets':[],
        'jhumkas':[], 'jhumka':[], 'stud-earrings':[], 'traditional-haar':[], 'jewellery-sets':[], 'jewelry-sets':[],
        'mangalsutra':[], 'maang-tikka':[], 'matha-patti':[], 'nose-rings':[], 'nath':[], 'toe-rings':[], 'sindoor':[],
        'bichhiya':[], 'kangan':[], 'spectacles':[], 'hair-clips':[], 'hair-bands':[], 'rajasthani-mojari':[], 'mojaris':[]
      };
      const direct = fashionCategories.find(c => slug(c) === key);
      const tag = all.flatMap(p => [...(p.tags || []), p.subcategory || '']).find(t => slug(t) === key);
      const special = { 'wedding-wear': 'Wedding Wear', 'party-wear':'Party Wear' };
      const labels = aliases[key] || [direct || tag || special[key]].filter(Boolean);
      const label = direct || tag || special[key] ||
        getCatalog().filter(p => p.legacy).map(p => p.category).find(c => slug(c) === key);
      const fabricFilter = key === 'cotton-sarees' ? p => /cotton/i.test(`${p.fabric || ''} ${p.subcategory || ''}`) :
        key === 'silk-sarees' ? p => /silk/i.test(`${p.fabric || ''} ${p.subcategory || ''}`) :
        key === 'bandhani-sarees' ? p => p.category === 'Sarees' && /bandhani/i.test(`${p.name} ${p.subcategory||''} ${(p.tags||[]).join(' ')}`) :
        key === 'printed-sarees' ? p => p.category === 'Sarees' && /print/i.test(`${p.name} ${p.subcategory||''} ${(p.tags||[]).join(' ')}`) : null;
      if (label || Object.hasOwn(aliases,key)) {
        const base = all.filter(p => (fabricFilter ? (p.category === 'Sarees' && fabricFilter(p)) : labels.some(name => p.category === name || p.subcategory === name || (p.tags || []).includes(name))));
        listing(label || key.replaceAll('-',' '), 'Explore this illustrative fashion collection.', base); return true;
      }
    }
    const group = path.match(/^\/category-group\/([^/]+)$/);
    if (group) {
      if (group[1] === 'collections') {
        shell(`<main class="page-wrap"><span class="kicker">THE ATELIER EDITS</span><h1 class="page-title">Collections</h1>
          <div class="suit-chips">${[['/new-arrivals','New arrivals'],['/best-sellers','Best sellers'],
            ['/trending','Trending'],['/category/salwar-suits','Salwar suits'],['/category/wedding-wear','Wedding wear'],
            ['/category/summer-collection','Summer collection'],['/category/winter-collection','Winter collection']]
            .map(([route,label]) => link(route, label + ' ↗', 'collection-chip')).join('')}</div></main>`);
        return true;
      }
      const labels = ['Ethnic Wear','Western Wear','Occasion Wear','Daily Wear','Accessories','Footwear','Regional Indian','Jewellery','Regional Collections'];
      const label = labels.find(c => slug(c) === group[1]);
      if (label) {
        const base = label === 'Regional Collections' ? all.filter(p => p.category === 'Regional Indian') : all.filter(p => p.category === label || (p.tags || []).includes(label));
        listing(label, 'Explore this curated demo collection.', base); return true;
      }
    }
    return false;
  }
  return { route };
}
