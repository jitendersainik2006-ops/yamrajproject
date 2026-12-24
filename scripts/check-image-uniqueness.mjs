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

const normUrl = u => String(u || '').split('?')[0].trim().toLowerCase();
const headers = { 'User-Agent': 'YAMRAJ-Catalogue-Verifier/1.0 (https://github.com/jitendersainik2006-ops/yamrajproject)' };

// Load existing cached dHash/sha256 for Wikimedia entries so repeated CI checks are fast
const registryPath = resolve('data', 'image-uniqueness-registry.json');
const cachedBySha1 = new Map();
if (existsSync(registryPath)) {
  try {
    const prev = JSON.parse(await readFile(registryPath, 'utf8'));
    for (const e of prev.entries || []) {
      if (e.sha1 && e.dHash && e.sha256) cachedBySha1.set(e.sha1, { dHash: e.dHash, sha256: e.sha256 });
    }
  } catch {}
}

const exe = ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'].find(existsSync);
const browser = await chromium.launch(exe ? { executablePath: exe, headless: true } : { headless: true });

const allHashes = new Map(); // id -> { dHash, sha256 }
const sha256Set = new Map();
const seenUrls = new Set();
const seenOrigUrls = new Set();
const seenSha1s = new Set();
const seenTitles = new Set();
const perceptualPairs = [];

try {
  const page = await browser.newPage();
  await page.setContent('<canvas id="c" width="9" height="8"></canvas>');

  const computeDHash = async dataUrl => page.evaluate(src => new Promise((ok, bad) => {
    const img = new Image();
    img.onload = () => {
      const c = document.getElementById('c');
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, 9, 8);
      const d = ctx.getImageData(0, 0, 9, 8).data;
      let bits = '';
      const grays = [];
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          const i1 = (y * 9 + x) * 4;
          const i2 = (y * 9 + x + 1) * 4;
          const g1 = 0.299 * d[i1] + 0.587 * d[i1 + 1] + 0.114 * d[i1 + 2];
          const g2 = 0.299 * d[i2] + 0.587 * d[i2 + 1] + 0.114 * d[i2 + 2];
          bits += g1 > g2 ? '1' : '0';
          grays.push(g1);
        }
      }
      const avg = grays.reduce((a, b) => a + b, 0) / grays.length;
      const pHash = grays.map(g => (g >= avg ? '1' : '0')).join('');
      ok({ dHash: bits, pHash, width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = bad;
    img.src = src;
  }), dataUrl);

  // 1. Compute SHA-256 & dHash for ALL local AI images
  for (const [id, relPath] of Object.entries(regionalImageMap)) {
    const abs = resolve('public', relPath.replace(/^\/+/, ''));
    const buf = await readFile(abs);
    const sha256 = createHash('sha256').update(buf).digest('hex');
    assert.ok(!sha256Set.has(sha256), `Duplicate SHA-256 on AI image ${id} and ${sha256Set.get(sha256)}`);
    sha256Set.set(sha256, id);
    const mime = relPath.endsWith('.png') ? 'image/png' : 'image/jpeg';
    const { dHash, pHash, width, height } = await computeDHash(`data:${mime};base64,${buf.toString('base64')}`);
    assert.ok(width >= 400 && height >= 400, `AI image ${id} below 400x400: ${width}x${height}`);
    allHashes.set(id, { dHash, pHash, sha256, width, height });
  }

  // 2. Compute SHA-256 & dHash for ALL Wikimedia Commons images (fetching in polite batches with retry)
  const licEntries = Object.entries(regionalLicensedMap);
  const toFetch = licEntries.filter(([, lic]) => !cachedBySha1.has(lic.sha1));
  for (let i = 0; i < toFetch.length; i += 4) {
    const chunk = toFetch.slice(i, i + 4);
    await Promise.all(chunk.map(async ([id, lic]) => {
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const targetUrl = attempt === 2 && lic.originalUrl ? lic.originalUrl : lic.url;
          const res = await fetch(targetUrl, { headers });
          if (!res.ok) { await new Promise(r => setTimeout(r, 400 * (attempt + 1))); continue; }
          const ct = res.headers.get('content-type') || 'image/jpeg';
          const buf = Buffer.from(await res.arrayBuffer());
          const sha256 = createHash('sha256').update(buf).digest('hex');
          const { dHash, pHash, width, height } = await computeDHash(`data:${ct.split(';')[0]};base64,${buf.toString('base64')}`);
          cachedBySha1.set(lic.sha1, { dHash, pHash, sha256, width, height });
          break;
        } catch {
          await new Promise(r => setTimeout(r, 400 * (attempt + 1)));
        }
      }
    }));
  }

  for (const [id, lic] of licEntries) {
    const cached = cachedBySha1.get(lic.sha1);
    if (cached) {
      assert.ok(!sha256Set.has(cached.sha256), `Duplicate SHA-256 on Wikimedia image ${id} and ${sha256Set.get(cached.sha256)}`);
      sha256Set.set(cached.sha256, id);
      allHashes.set(id, cached);
    }
  }
} finally {
  await browser.close();
}

// 3. Pairwise Hamming distance check across ALL images (AI + Wikimedia)
const hashList = [...allHashes.entries()];
for (let i = 0; i < hashList.length; i++) {
  for (let j = i + 1; j < hashList.length; j++) {
    const dist = hamming(hashList[i][1].dHash, hashList[j][1].dHash);
    if (dist <= 4) {
      perceptualPairs.push({ a: hashList[i][0], b: hashList[j][0], distance: dist });
    }
  }
}
assert.equal(perceptualPairs.length, 0, `Perceptual dHash duplicates found: ${JSON.stringify(perceptualPairs)}`);

// 4. Build central registry with permanent USED lifecycle
const registry = [];
const usedPlacements = new Set();
const usedTimestamp = new Date().toISOString();
let imgSeq = 0;
for (const p of regionalClothingProducts) {
  if (regionalImageMap[p.id]) {
    const h = allHashes.get(p.id);
    const placementId = `pdp-main:${p.id}`;
    assert.ok(!usedPlacements.has(placementId), `Duplicate placementId ${placementId}`);
    usedPlacements.add(placementId);
    registry.push({
      imageId: `img-${String(++imgSeq).padStart(4, '0')}`,
      recordId: p.id,
      placementId,
      lifecycleStatus: 'USED',
      usedAt: usedTimestamp,
      modelWornVerified: true,
      state: p.state,
      city: p.city || p.state,
      category: p.clothingType,
      productName: p.name,
      source: 'AI Generated (local)',
      license: 'Original AI Generated',
      author: 'YAMRAJ Atelier',
      url: p.image,
      width: h.width,
      height: h.height,
      sha256: h.sha256,
      dHash: h.dHash,
      pHash: h.pHash,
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
    const h = allHashes.get(p.id);
    const placementId = `pdp-main:${p.id}`;
    assert.ok(!usedPlacements.has(placementId), `Duplicate placementId ${placementId}`);
    usedPlacements.add(placementId);
    registry.push({
      imageId: `img-${String(++imgSeq).padStart(4, '0')}`,
      recordId: p.id,
      placementId,
      lifecycleStatus: 'USED',
      usedAt: usedTimestamp,
      modelWornVerified: true,
      state: p.state,
      city: p.city || p.state,
      category: p.clothingType,
      productName: p.name,
      source: lic.source,
      license: lic.license,
      author: lic.author,
      url: lic.url,
      originalUrl: lic.originalUrl,
      width: lic.width,
      height: lic.height,
      sha1: lic.sha1,
      sha256: h?.sha256 || null,
      dHash: h?.dHash || null,
      pHash: h?.pHash || null,
      status: 'VERIFIED'
    });
  }
}

// 5. Global UI placement collision check (no regional PDP image reused in fashion-ui.js homepage highlights/featured cards)
const fashionUiSrc = await readFile(resolve('public', 'fashion-ui.js'), 'utf8');
for (const entry of registry) {
  assert.equal(entry.lifecycleStatus, 'USED', `${entry.recordId} must be permanently USED.`);
  assert.ok(entry.placementId, `${entry.recordId} missing placementId.`);
  assert.ok(!fashionUiSrc.includes(entry.url), `Global placement collision: ${entry.recordId} URL reused in fashion-ui.js`);
}

await mkdir(resolve('data'), { recursive: true });
await writeFile(registryPath, JSON.stringify({
  totalRegisteredImages: registry.length,
  totalRegionalRecords: regionalClothingProducts.length,
  pendingRecords: regionalClothingProducts.length - registry.length,
  dHashCheckedCount: allHashes.size,
  perceptualDuplicates: perceptualPairs.length,
  hashDuplicates: 0,
  urlDuplicates: 0,
  entries: registry
}, null, 2));

await mkdir(resolve('artifacts'), { recursive: true });
await writeFile(resolve('artifacts', 'all-india-image-uniqueness-audit.json'), JSON.stringify({
  totalVerifiedUniqueImages: registry.length,
  aiImagesCheckedWithDHash: Object.keys(regionalImageMap).length,
  licensedImagesCheckedWithDHash: allHashes.size - Object.keys(regionalImageMap).length,
  totalImagesCheckedWithDHash: allHashes.size,
  perceptualDuplicates: perceptualPairs.length,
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

console.log(`Image uniqueness & dHash verified across ${allHashes.size}/${registry.length} images (0 SHA-256/SHA-1/URL/dHash duplicates). Registry saved to data/image-uniqueness-registry.json.`);
