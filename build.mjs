import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { categoryGroups, categoryNames } from './public/catalog-data.js';
import { fashionProducts as demoProducts } from './public/fashion-catalogue.js';
import { lifestyleProducts } from './public/lifestyle-catalogue.js';
import { regionalClothingProducts, regionalHierarchy } from './public/regional-catalogue.js';
import { all36StateHierarchies } from './public/regional-states-all.js';

const root = process.cwd();
const output = join(root, 'dist');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(join(root, 'public'), output, { recursive: true });
await writeFile(join(output, 'catalog-preview.json'), JSON.stringify([...demoProducts, ...lifestyleProducts, ...regionalClothingProducts], null, 2));
await writeFile(join(output, 'category-groups.json'), JSON.stringify(categoryGroups, null, 2));
const basePath = (process.env.PUBLIC_BASE_PATH || '').replace(/\/$/, '');
const siteUrl = new URL(process.env.PUBLIC_SITE_ORIGIN || 'https://jitendersainik2006-ops.github.io');
if (siteUrl.protocol !== 'https:' || siteUrl.pathname !== '/' || siteUrl.search || siteUrl.hash || siteUrl.username || siteUrl.password)
  throw new Error('PUBLIC_SITE_ORIGIN must be an HTTPS origin without a path or credentials.');
const siteOrigin = siteUrl.origin;
const assetVersion = process.env.PUBLIC_ASSET_VERSION || 'dev';
const indexPath = join(output, 'index.html');
let html = await readFile(indexPath, 'utf8');
for (const asset of ['styles.css', 'runtime-config.js', 'app.js', 'favicon.svg']) {
  html = html.replaceAll(`"/${asset}"`, `"${basePath}/${asset}?v=${assetVersion}"`);
}
await writeFile(indexPath, html);
await writeFile(join(output, 'runtime-config.js'), `window.YAMRAJ_BASE_PATH=${JSON.stringify(basePath)};\nwindow.YAMRAJ_API_BASE=${JSON.stringify(process.env.YAMRAJ_API_BASE || '')};\nwindow.YAMRAJ_ASSET_VERSION=${JSON.stringify(assetVersion)};\n`);
const routeSlug = value => value.toLowerCase().replace(/₹/g, 'under-').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const publicRoutes = [
  '/', '/shop', '/collections', '/new-arrivals', '/best-sellers', '/about', '/contact', '/states', '/regional-catalogue', '/privacy', '/shipping', '/returns',
  ...all36StateHierarchies.flatMap(s => [`/states/${s.stateSlug}`, ...s.collections.map(c => `/states/${s.stateSlug}/collections/${c.slug}`)]),
  ...categoryGroups.map(group => `/category-group/${routeSlug(group.name)}`),
  ...categoryNames.map(name => `/category/${routeSlug(name)}`)
];
const sitemap = [...new Set(publicRoutes)].map(route => `  <url><loc>${siteOrigin}${basePath}${route}</loc></url>`).join('\n');
await writeFile(join(output, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap}\n</urlset>\n`);
await writeFile(join(output, 'robots.txt'), `User-agent: *\nAllow: ${basePath || ''}/\nDisallow: ${basePath}/admin\nDisallow: ${basePath}/account\nSitemap: ${siteOrigin}${basePath}/sitemap.xml\n`);
const notFoundPath = join(output, '404.html');
try {
  const notFoundHtml = await readFile(notFoundPath, 'utf8');
  await writeFile(notFoundPath, notFoundHtml.replace("const base = '__YAMRAJ_BASE_PATH__';", `const base = ${JSON.stringify(basePath)};`));
} catch {}
console.log(`Static frontend built into dist/ (base path: ${basePath || '/'}).`);
