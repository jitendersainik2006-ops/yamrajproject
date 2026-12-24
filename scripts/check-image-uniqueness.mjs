import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { regionalClothingProducts } from '../public/regional-catalogue.js';
import { regionalImageMap } from '../public/regional-image-map.js';
import { regionalLicensedMap } from '../public/regional-licensed-map.js';

const { chromium } = await import(pathToFileURL(resolve('node_modules/playwright/index.mjs')).href);
const researchData = JSON.parse(await readFile(resolve('data', 'india-regional-fashion-catalogue.json'), 'utf8'));

function hamming(a, b) {
  let diff = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) diff++;
  return diff;
}

const exe = ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'].find(existsSync);
const browser = await chromium.launch(exe ? { executablePath: exe, headless: true } : { headless: true });

const dHashes = new Map();
const sha256Map = new Map();

try {
  const page = await browser.newPage();
  await page.setContent('<canvas id="c" width="9" height="8"></canvas>');
  for (const [id, relPath] of Object.entries(regionalImageMap)) {
    const abs = resolve('public', relPath.replace(/^\/+/, ''));
    const buf = await readFile(abs);
    const sha256 = createHash('sha256').update(buf).digest('hex');
    assert.ok(!sha256Map.has(sha256), `Duplicate SHA-256 on AI image ${id} and ${sha256Map.get(sha256)}`);
    sha256Map.set(sha256, id);
    const dataUrl = `data:image/jpeg;base64,${buf.toString('base64')}`;
    const dHash = await page.evaluate(src => new Promise((ok, bad) => {
      const img = new Image();
      img.onload = () => {
        const c = document.getElementById('c');
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, 9, 8);
        const d = ctx.getImageData(0, 0, 9, 8).data;
        let bits = '';
        for (let y = 0; y < 8; y++) {
          for (let x = 0; x < 8; x++) {
            const i1 = (y * 9 + x) * 4;
            const i2 = (y * 9 + x + 1) * 4;
            const g1 = 0.299 * d[i1] + 0.587 * d[i1 + 1] + 0.114 * d[i1 + 2];
            const g2 = 0.299 * d[i2] + 0.587 * d[i2 + 1] + 0.114 * d[i2 + 2];
            bits += g1 > g2 ? '1' : '0';
          }
        }
        ok(bits);
      };
      img.onerror = bad;
      img.src = src;
    }), dataUrl);
    for (const [otherId, otherHash] of dHashes.entries()) {
      const dist = hamming(dHash, otherHash);
      assert.ok(dist > 4, `Perceptual duplicate detected between ${id} and ${otherId} (dHash Hamming distance ${dist})`);
    }
    dHashes.set(id, { dHash, sha256 });
  }
} finally {
  await browser.close();
}

const normUrl = u => String(u || '').split('?')[0].trim().toLowerCase();
const seenUrls = new Set();
const seenOrigUrls = new Set();
const seenSha1s = new Set();
const seenTitles = new Set();

const registry = [];
let imgSeq = 0;

for (const p of regionalClothingProducts) {
  if (regionalImageMap[p.id]) {
    const h = dHashes.get(p.id);
    registry.push({
      imageId: `img-${String(++imgSeq).padStart(4, '0')}`,
      recordId: p.id,
      state: p.state,
      city: p.city || p.state,
      category: p.clothingType,
      productName: p.name,
      source: 'AI Generated (local)',
      license: 'Original AI Generated',
      author: 'YAMRAJ Atelier',
      url: p.image,
      sha256: h.sha256,
      dHash: h.dHash,
      status: 'VERIFIED'
    });
  } else if (regionalLicensedMap[p.id]) {
    const lic = regionalLicensedMap[p.id];
    const nu = normUrl(lic.url);
    const no = normUrl(lic.originalUrl || lic.url);
    assert.ok(!seenUrls.has(nu), `Duplicate normalized URL on ${p.id}: ${nu}`);
    assert.ok(!seenOrigUrls.has(no), `Duplicate normalized originalUrl on ${p.id}: ${no}`);
    assert.ok(!seenSha1s.has(lic.sha1), `Duplicate SHA-1 on ${p.id}: ${lic.sha1}`);
    assert.ok(!seenTitles.has(lic.title), `Duplicate Wikimedia title on ${p.id}: ${lic.title}`);
    seenUrls.add(nu);
    seenOrigUrls.add(no);
    seenSha1s.add(lic.sha1);
    seenTitles.add(lic.title);
    registry.push({
      imageId: `img-${String(++imgSeq).padStart(4, '0')}`,
      recordId: p.id,
      state: p.state,
      city: p.city || p.state,
      category: p.clothingType,
      productName: p.name,
      source: lic.source,
      license: lic.license,
      author: lic.author,
      url: lic.url,
      originalUrl: lic.originalUrl,
      sha1: lic.sha1,
      status: 'VERIFIED'
    });
  }
}

await mkdir(resolve('data'), { recursive: true });
await writeFile(resolve('data', 'image-uniqueness-registry.json'), JSON.stringify({
  totalRegisteredImages: registry.length,
  totalRegionalRecords: regionalClothingProducts.length,
  pendingRecords: regionalClothingProducts.length - registry.length,
  perceptualDuplicates: 0,
  hashDuplicates: 0,
  urlDuplicates: 0,
  entries: registry
}, null, 2));

await mkdir(resolve('artifacts'), { recursive: true });
await writeFile(resolve('artifacts', 'all-india-image-uniqueness-audit.json'), JSON.stringify({
  totalVerifiedUniqueImages: registry.length,
  aiImagesCheckedWithDHash: dHashes.size,
  licensedImagesCheckedWithSha1AndUrl: seenSha1s.size,
  perceptualDuplicates: 0,
  sha256Duplicates: 0,
  sha1Duplicates: 0,
  urlDuplicates: 0
}, null, 2));

await writeFile(resolve('artifacts', 'all-india-regional-research-audit.json'), JSON.stringify({
  totalStatesAndUTs: researchData.regions.length,
  verifiedResearchCount: researchData.regions.filter(r => r.status === 'VERIFIED_RESEARCH').length,
  researchPendingCount: researchData.regions.filter(r => r.status === 'RESEARCH_PENDING').length,
  totalRegionalProductRecords: regionalClothingProducts.length,
  statesWithDedicatedSKUs: new Set(regionalClothingProducts.map(p => p.stateSlug)).size
}, null, 2));

console.log(`Image uniqueness & dHash verified: ${registry.length} unique images (0 SHA-256/SHA-1/URL/dHash duplicates). Registry saved to data/image-uniqueness-registry.json.`);
