import { fashionCategories, suitSubcategories, discoveryBrands, demoBrands } from './fashion-catalogue.js';
import { trendingSlider } from './trending-slider.js';
import { fashionVideosPage } from './fashion-videos.js';

export function createFashionUI({ shell, productGrid, getCatalog, url, image, bind, reveal, slug }) {
  const visibleProducts = () => getCatalog().filter(p => !p.legacy);
  const link = (route, label, cls = 'text-link') =>
    `<a class="${cls}" href="${url(route)}" data-go="${route}">${label}</a>`;
  const photos = ['photo-1749317776467-6dcf2bfbd26b','photo-1624214390234-2849d6a888c0',
    'photo-1617627143750-d86bc21e42bb','photo-1703244149331-33f166b82e4c',
    'photo-1597983073493-88cd35cf93b0','photo-1756483502816-d7d3547980ad',
    'photo-1649172850684-4ccdd44127e6','photo-1726076574747-c0fb20b3cf37','photo-1610030469983-98e550d6193c'];
  const card = (route, title, photo, caption = 'Explore collection') => `
    <a class="fashion-tile" href="${url(route)}" data-go="${route}">
      <img loading="lazy" src="${image(photo, 720)}" alt="" width="720" height="900">
      <span><b>${title}</b><small>${caption} ↗</small></span>
    </a>`;
  const section = (eyebrow, title, route, products) => `
    <section class="section fashion-section"><div class="section-head"><div><span class="kicker">${eyebrow}</span>
    <h2>${title}</h2><p>Explore our illustrative demo catalogue.</p></div>${link(route, 'VIEW ALL ↗')}</div>
    ${productGrid(products.slice(0, 4))}</section>`;
  function home() {
    const products = visibleProducts();
    const routes = ['/designer-suits','/category/kurtis','/category/sarees','/category/western-dresses',
      '/category/lehengas','/category/party-wear','/category/co-ord-sets','/category/tops-and-bottoms','/category/accessories'];
    shell(`<main>${trendingSlider(url, image)}
      <div class="promise-bar"><span>✳ CONSIDERED STYLE</span><span>✳ DEMO CATALOGUE</span><span>✳ MADE FOR EVERY MOMENT</span></div>
      <section class="section fashion-section"><div class="section-head"><div><span class="kicker">THE WARDROBE EDIT</span>
      <h2>Shop by category.</h2><p>Explore nine fashion collections.</p></div>${link('/shop', 'SHOP ALL ↗')}</div>
      <div class="fashion-tiles">${fashionCategories.map((c, i) => card(routes[i], c, photos[i])).join('')}</div></section>
      <section class="section fashion-section champagne-section"><div class="section-head"><div><span class="kicker">THE SUIT EDIT</span>
      <h2>Designer suits.</h2><p>From everyday cotton to wedding and festive styles.</p></div>${link('/designer-suits', 'EXPLORE SUITS ↗')}</div>
      <div class="suit-chips">${suitSubcategories.map(c => link('/designer-suits/' + slug(c), c + ' ↗', 'collection-chip')).join('')}</div>
      ${productGrid(products.filter(p => p.category === 'Designer Suits' && p.inventory > 0).slice(0, 4))}</section>
      <section class="section fashion-section"><div class="section-head"><div><span class="kicker">BRAND DISCOVERY</span>
      <h2>Explore the names.</h2><p>Discover fashion brands. Verified brand inventory is coming later.</p></div></div>
      <div class="brand-tiles">${discoveryBrands.map(b => link('/brands/' + slug(b), b + ' ↗', 'brand-tile')).join('')}</div></section>
      <div class="brand-tiles demo-brand-links">${demoBrands.map(b => link('/brands/' + slug(b), b + ' · Aavya demo ↗', 'brand-tile')).join('')}</div>
      <section class="section atelier-services"><article><span class="kicker">YOUR DESIGN, YOUR DETAILS</span><h2>Customize your own.</h2><p>Bring your measurements, material preferences and references to the atelier.</p>${link('/customize','START A DESIGN REQUEST ↗','btn')}</article><article><span class="kicker">THE STYLE JOURNAL</span><h2>See the details move.</h2><p>Licensed editorial clips for traditional, bridal and jewellery inspiration.</p>${link('/fashion-videos','WATCH STYLE VIDEOS ↗','btn btn-light')}</article></section>
      ${section('FRESH FROM THE ATELIER', 'New arrivals.', '/new-arrivals', products.filter(p => p.isNew && p.inventory > 0).slice(0, 4))}
      <section class="occasion-band"><div><span class="kicker">THE CELEBRATION EDIT</span><h2>Wedding and festive styles.</h2>
      ${link('/category/wedding-wear', 'EXPLORE THE EDIT ↗', 'btn btn-light')}</div>
      <img loading="lazy" src="${image(photos[4], 1200)}" alt="Editorial wedding fashion reference"></section>
      ${section('AFTER DARK', 'Party wear.', '/category/party-wear', products.filter(p => p.category === 'Party Wear' && p.inventory > 0))}
      ${section('THE ETHNIC EDIT', 'Premium ethnic wear.', '/category-group/ethnic-wear', products.filter(p => ['Sarees','Lehengas','Kurtis'].includes(p.category) && p.inventory > 0))}
      ${section('THE MOST LOVED', 'Bestselling fashion.', '/best-sellers', products.filter(p => p.bestseller && p.inventory > 0))}
      <section class="section atelier-note"><span class="kicker">CUSTOMER FAVOURITES</span>
      <blockquote>“Style should feel like a return to yourself.”</blockquote>
      <p>Our editorial point of view. Verified customer reviews will appear when available.</p>
      ${link('/trending', 'EXPLORE TRENDING ↗')}</section>
    </main>`);
  }

  function listing(title, subtitle, base, initialCategory = 'All', initialSub = 'All', mode = 'all') {
    let limit = 24;
    const fields = { q:'', brand:'All', category:initialCategory, subcategory:initialSub, quality:'All', size:'All',
      color:'All', fabric:'All', occasion:'All', min:0, max:50000, discount:false, available:false,
      isNew:mode === 'new', bestseller:mode === 'best', trending:mode === 'trending', sort:'featured' };
    const values = key => [...new Set(base.flatMap(p => Array.isArray(p[key]) ? p[key] : [p[key]]).filter(Boolean))].sort();
    const select = (key, label, options) => `<label>${label}<select name="${key}">
      <option value="All">All</option>${options.map(v => `<option value="${v}" ${fields[key] === v ? 'selected' : ''}>${v}</option>`).join('')}
      </select></label>`;
    const checks = [['discount','On sale'],['available','In stock'],['isNew','New arrivals'],['bestseller','Best sellers'],['trending','Trending']];
    shell(`<main class="page-wrap fashion-listing"><span class="kicker">AAVYA ATELIER · DEMO CATALOGUE</span>
      <h1 class="page-title">${title}</h1><p>${subtitle}</p><p class="catalog-range">Curated price range · ₹1,500–₹30,000</p>
      <form class="filters fashion-filters" id="fashion-filters">
        <label>Search<input name="q" placeholder="Search styles"></label>
        ${select('brand','Demo collection label',values('brand').length ? values('brand') : demoBrands)}
        ${select('category','Category',values('category'))}
        ${select('subcategory','Subcategory',values('subcategory'))}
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
      let out = base.filter(p => p.price >= 1500 && p.price <= 30000 && (p.name + ' ' + (p.subcategory || '') + ' ' + p.category + ' ' + (p.brand || '') + ' ' + (p.fabric || '')).toLowerCase().includes(fields.q.toLowerCase()) &&
        ['brand','category','subcategory','quality','fabric','occasion'].every(k => fields[k] === 'All' || fields[k] === p[k]) &&
        (fields.size === 'All' || (p.sizes || []).includes(fields.size)) &&
        (fields.color === 'All' || (p.colors || []).includes(fields.color)) &&
        p.price >= fields.min && p.price <= fields.max &&
        (!fields.discount || p.compare_price > p.price) && (!fields.available || p.inventory > 0) &&
        (!fields.isNew || p.isNew) && (!fields.bestseller || p.bestseller) && (!fields.trending || p.trending));
      if (fields.sort === 'price-asc') out.sort((a,b) => a.price - b.price);
      if (fields.sort === 'price-desc') out.sort((a,b) => b.price - a.price);
      if (fields.sort === 'name') out.sort((a,b) => a.name.localeCompare(b.name));
      document.querySelector('#fashion-count').textContent = out.length + ' styles · showing ' + Math.min(limit, out.length);
      results.innerHTML = productGrid(out.slice(0, limit));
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
    if (path === '/designer-suits' || path.startsWith('/designer-suits/')) {
      const cut = suitSubcategories.find(s => slug(s) === path.split('/')[2]);
      if (path !== '/designer-suits' && !cut) return false;
      const base = all.filter(p => p.category === 'Designer Suits');
      listing(cut || 'Designer suits', 'Explore the suit edit and filter by cut, fabric or occasion.', base, 'Designer Suits', cut || 'All');
      return true;
    }
    if (path.startsWith('/brands/')) {
      const catalogueBrand=all.map(p=>p.brand).find(b=>b&&slug(b)===path.split('/')[2]);
      if(catalogueBrand){listing(catalogueBrand,'Aavya Atelier demo label · illustrative catalogue concepts.',all.filter(p=>p.brand===catalogueBrand));return true;}
      const brand = discoveryBrands.find(b => slug(b) === path.split('/')[2]);
      if (!brand) return false;
      shell(`<main class="page-wrap brand-discovery"><span class="kicker">BRAND DISCOVERY</span>
        <h1 class="page-title">${brand}</h1><p>This discovery page introduces the brand name. Verified ${brand} inventory and imagery are not available here.</p>
        <div class="brand-notice"><b>Independent demo styles</b><p>The styles below belong to the fictional Aavya demo collection and are not ${brand} products.</p>
        ${link('/designer-suits', 'EXPLORE AAVYA SUITS ↗', 'btn')}</div>
        ${productGrid(all.filter(p => p.category === 'Designer Suits' && p.inventory > 0).slice(0,4))}
        <div class="brand-tiles">${discoveryBrands.map(b => link('/brands/' + slug(b), b + ' ↗', 'brand-tile')).join('')}</div></main>`);
      return true;
    }
    const match = path.match(/^\/category\/([^/]+)$/);
    if (match) {
      const key = match[1];
      const virtual = { 'new-arrivals':'/new-arrivals', 'best-sellers':'/best-sellers',
        'trending-now':'/trending', 'premium-collection':'/premium' };
      if (virtual[key]) { location.replace(url(virtual[key])); return true; }
      if (key === 'under-499' || key === 'under-999' || key === 'summer-collection' || key === 'winter-collection') {
        const limit = key === 'under-499' ? 499 : key === 'under-999' ? 999 : Infinity;
        const season = key === 'summer-collection' ? ['Cotton','Linen','Linen blend','Chiffon'] :
          key === 'winter-collection' ? ['Silk','Raw silk','Velvet','Twill'] : null;
        listing(key.replaceAll('-', ' '), 'Explore this illustrative edit.',
          all.filter(p => p.price <= limit && (!season || season.includes(p.fabric))));
        return true;
      }
      const direct = fashionCategories.find(c => slug(c) === key);
      const tag = all.flatMap(p => [...(p.tags || []), p.subcategory || '']).find(t => slug(t) === key);
      const special = { 'wedding-wear': 'Wedding Wear', 'party-wear':'Party Wear' };
      const label = direct || tag || special[key] ||
        getCatalog().filter(p => p.legacy).map(p => p.category).find(c => slug(c) === key);
      if (label) {
        let base = all.filter(p => p.category === label || p.subcategory === label || (p.tags || []).includes(label));
        if (!base.length) base = getCatalog().filter(p => p.legacy && p.category === label);
        listing(label, 'Explore this illustrative fashion collection.', base); return true;
      }
    }
    const group = path.match(/^\/category-group\/([^/]+)$/);
    if (group) {
      if (group[1] === 'collections') {
        shell(`<main class="page-wrap"><span class="kicker">THE ATELIER EDITS</span><h1 class="page-title">Collections</h1>
          <div class="suit-chips">${[['/new-arrivals','New arrivals'],['/best-sellers','Best sellers'],
            ['/trending','Trending'],['/designer-suits','Designer suits'],['/category/wedding-wear','Wedding wear'],
            ['/category/summer-collection','Summer collection'],['/category/winter-collection','Winter collection']]
            .map(([route,label]) => link(route, label + ' ↗', 'collection-chip')).join('')}</div></main>`);
        return true;
      }
      const labels = ['Ethnic Wear','Western Wear','Occasion Wear','Daily Wear','Accessories','Footwear'];
      const label = labels.find(c => slug(c) === group[1]);
      if (label) {
        const base = all.filter(p => p.category === label || (p.tags || []).includes(label));
        listing(label, 'Explore this curated demo collection.', base); return true;
      }
    }
    return false;
  }
  return { route };
}
