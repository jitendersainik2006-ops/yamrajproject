import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { chromium } from 'playwright';

const root=resolve('dist'),base='/yamrajproject',screenshots=resolve('artifacts/responsive');
assert.ok(existsSync(join(root,'index.html')),'Run the production build before browser verification.');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png'};
const server=createServer(async(req,res)=>{
  try{
    const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
    if(pathname!==base&&!pathname.startsWith(base+'/')){res.writeHead(404);res.end('Not found');return;}
    let rel=pathname.slice(base.length).replace(/^\/+/, '')||'index.html';if(rel.endsWith('/'))rel+='index.html';
    let file=resolve(root,rel),code=200;
    if(!file.startsWith(root+sep)&&file!==root)throw Error('Path outside build');
    try{await stat(file)}catch{file=join(root,'index.html');code=200;}
    res.writeHead(code,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(await readFile(file));
  }catch{res.writeHead(500);res.end('Local preview error');}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const address=server.address(),origin=`http://127.0.0.1:${address.port}`;
const candidates=[process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe','C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'].filter(Boolean);
const executablePath=candidates.find(existsSync);
let browser;
const errors=[],failedRequests=[],brokenImages=[],screens=[],routeResults=[];
try{
  browser=await chromium.launch(executablePath?{executablePath,headless:true,args:['--no-sandbox']}:{headless:true});
  const context=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1});
  const page=await context.newPage();
  page.on('console',message=>{if(message.type()==='error')errors.push({type:'console',text:message.text()})});
  page.on('pageerror',error=>errors.push({type:'pageerror',text:error.message}));
  page.on('requestfailed',request=>failedRequests.push({url:request.url(),error:request.failure()?.errorText||'failed'}));
  await page.goto(`${origin}${base}/`,{waitUntil:'domcontentloaded'});
  await page.locator('#app').waitFor({state:'attached'});
  await page.waitForFunction(()=>document.querySelector('#app')?.innerText?.length>40,{timeout:12000}).catch(()=>{});
  if(!(await page.locator('.brand').first().isVisible())) throw Error('Homepage header did not render: '+JSON.stringify({text:(await page.locator('#app').innerText()).slice(0,1400),errors,failedRequests}));
  assert.match(await page.title(),/YAMRAJ/);
  await page.waitForTimeout(2500);const homeCards=await page.locator('.product-card').count();if(!homeCards)throw Error('Homepage product cards missing: '+JSON.stringify({text:(await page.locator('#app').innerText()).slice(0,1400),errors,failedRequests}));assert.ok(homeCards>0,'Homepage must render product cards.');
  for(const width of [1440,1050,760,620,360]){
    await page.setViewportSize({width,height:width<=760?900:1000});
    await page.waitForTimeout(350);
    const metrics=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
    assert.ok(metrics.document<=width+1&&metrics.body<=width+1,`Horizontal overflow at ${width}px: ${JSON.stringify(metrics)}`);
    await page.evaluate(async()=>{const max=document.documentElement.scrollHeight,step=Math.max(350,innerHeight*.75);for(let y=0;y<max;y+=step){scrollTo(0,y);await new Promise(r=>setTimeout(r,75))}scrollTo(0,0);await new Promise(r=>setTimeout(r,450))});const file=join(screenshots,`yamraj-${width}.png`);await mkdir(screenshots,{recursive:true});await page.screenshot({path:file,fullPage:true,animations:'disabled'});screens.push(file);
    if(width<=760){await page.locator('.mobile-menu').click();assert.ok(await page.locator('.mobile-drawer.open').isVisible(),`Mobile drawer fails at ${width}px`);if(width===760){const detail=page.locator('.mobile-category').first(),toggle=detail.locator('.mobile-category-toggle');await toggle.dispatchEvent('click');assert.equal(await toggle.getAttribute('aria-expanded'),'true','Mobile category accordion opens at 760px');assert.equal(await detail.locator('.mobile-category-links').isVisible(),true)}await page.locator('.drawer-close').dispatchEvent('click');assert.equal(await page.locator('.mobile-drawer.open').count(),0,`Mobile drawer closes at ${width}px`)}
  }
  await page.setViewportSize({width:1440,height:1000});
  await page.evaluate(()=>scrollTo(0,0));const firstMega=page.locator('.nav-mega:visible').first();await firstMega.locator(':scope > a').hover();await firstMega.locator('.mega-panel').waitFor({state:'visible',timeout:2500});assert.ok(await firstMega.locator('.mega-panel').isVisible(),'Desktop mega menu should open on hover.');
  await page.getByRole('link',{name:/New Arrivals/i}).first().click();assert.match(new URL(page.url()).pathname,/new-arrivals$/);assert.ok(await page.locator('.fashion-listing').isVisible());routeResults.push('new-arrivals');
  await page.goto(`${origin}${base}/shop`,{waitUntil:'domcontentloaded'});await page.locator('.fashion-listing').waitFor({state:'visible'});assert.ok(await page.locator('.product-card').count()>0);routeResults.push('shop-direct-refresh');
  await page.goto(`${origin}${base}/category/sarees`,{waitUntil:'domcontentloaded'});await page.locator('.fashion-listing').waitFor({state:'visible'});assert.match(await page.locator('.page-title').innerText(),/Sarees/i);routeResults.push('category-sarees-direct-refresh');
  await page.goto(`${origin}${base}/products/fashion-0101`,{waitUntil:'domcontentloaded'});await page.locator('.detail').waitFor({state:'visible'});assert.match(await page.locator('.detail-panel h1').innerText(),/.+/);routeResults.push('product-direct-refresh');
  await page.goto(`${origin}${base}/privacy`,{waitUntil:'domcontentloaded'});await page.locator('.page-title').waitFor({state:'visible'});assert.match(await page.locator('.page-title').innerText(),/Privacy/i);routeResults.push('policy-direct-refresh');
  await page.goto(`${origin}${base}/customize`,{waitUntil:'domcontentloaded'});await page.locator('#customize-form').waitFor({state:'visible'});assert.ok(await page.locator('#custom-images').isVisible());routeResults.push('customization-form-direct-refresh');
  await page.goto(`${origin}${base}/account`,{waitUntil:'domcontentloaded'});await page.locator('.account-hub').waitFor({state:'visible'});assert.ok(await page.getByRole('link',{name:/Sign in/i}).isVisible());routeResults.push('account-preview-direct-refresh');
  await page.goto(`${origin}${base}/register`,{waitUntil:'domcontentloaded'});await page.locator('#customer-auth-form').waitFor({state:'visible'});assert.ok(await page.locator('#customer-password').isVisible());routeResults.push('registration-preview-direct-refresh');
  await page.goto(`${origin}${base}/shop`,{waitUntil:'domcontentloaded'});await page.locator('.product-card').first().waitFor();
  const firstImage=page.locator('.product-card img').first();await firstImage.scrollIntoViewIfNeeded();await page.waitForTimeout(2500);
  const imageReport=await page.locator('.product-card img').evaluateAll(images=>images.slice(0,12).map(i=>({src:i.currentSrc,loaded:i.complete&&i.naturalWidth>0,width:i.naturalWidth})));
  brokenImages.push(...imageReport.filter(i=>!i.loaded));
  assert.ok(imageReport.some(i=>i.loaded),'At least one product image must load from the current build.');
  const report={viewportWidths:[1440,1050,760,620,360],screenshots:screens.map(s=>s.replace(root,'')),routes:routeResults,productCards:await page.locator('.product-card').count(),checkedImages:imageReport,brokenImageCount:brokenImages.length,consoleErrors:errors,failedRequests};
  await writeFile(join(screenshots,'browser-report.json'),JSON.stringify(report,null,2));
  assert.deepEqual(errors,[],'Browser console or uncaught runtime errors were reported.');
  assert.equal(brokenImages.length,0,'Visible product images failed to load.');
  console.log(JSON.stringify(report,null,2));
}finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
