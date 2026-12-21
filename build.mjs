import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { categoryGroups } from './public/catalog-data.js';
import { fashionProducts as demoProducts } from './public/fashion-catalogue.js';
import { lifestyleProducts } from './public/lifestyle-catalogue.js';

const root = process.cwd();
const output = join(root, 'dist');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(join(root, 'public'), output, { recursive: true });
await writeFile(join(output, 'catalog-preview.json'), JSON.stringify([...demoProducts, ...lifestyleProducts], null, 2));
await writeFile(join(output, 'category-groups.json'), JSON.stringify(categoryGroups, null, 2));
const basePath = (process.env.PUBLIC_BASE_PATH || '').replace(/\/$/, '');
const assetVersion = process.env.PUBLIC_ASSET_VERSION || 'dev';
const indexPath = join(output, 'index.html');
let html = await readFile(indexPath, 'utf8');
for (const asset of ['styles.css', 'runtime-config.js', 'app.js', 'favicon.svg']) {
  html = html.replaceAll(`"/${asset}"`, `"${basePath}/${asset}?v=${assetVersion}"`);
}
await writeFile(indexPath, html);
await writeFile(join(output, 'runtime-config.js'), `window.YAMRAJ_BASE_PATH=${JSON.stringify(basePath)};\nwindow.YAMRAJ_API_BASE=${JSON.stringify(process.env.YAMRAJ_API_BASE || '')};\nwindow.YAMRAJ_ASSET_VERSION=${JSON.stringify(assetVersion)};\n`);
console.log(`Static frontend built into dist/ (base path: ${basePath || '/'}).`);
