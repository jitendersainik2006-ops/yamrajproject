import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:net';

const dir=await mkdtemp(join(tmpdir(),'aavya-phase2-'));
const port=await new Promise((resolve,reject)=>{const s=createServer();s.once('error',reject);s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>resolve(p));});});
const child=spawn(process.execPath,['server.js'],{cwd:process.cwd(),env:{...process.env,PORT:String(port),DB_PATH:join(dir,'store.sqlite'),ADMIN_PASSWORD:'phase2-check-password',SESSION_SECRET:'phase2-check-secret'},stdio:'ignore'});
const base=`http://127.0.0.1:${port}`;
async function ready(){for(let i=0;i<100;i++){if(child.exitCode!==null)throw Error('Server stopped during startup.');try{const r=await fetch(`${base}/api/products`);if(r.ok)return;}catch{}await new Promise(r=>setTimeout(r,100));}throw Error('Server did not start.');}
try{
  await ready();
  const products=await (await fetch(`${base}/api/products`)).json();
  assert.ok(products.length>=700,'Expanded catalogue is seeded into SQLite.');
  assert.ok(products.every(p=>p.price>=1500&&p.price<=30000),'API never exposes prices outside limits.');
  const badImage=await fetch(`${base}/api/customization-requests`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:'A User',email:'user@example.com',description:'A sufficiently detailed custom design description',images:[{type:'image/png',data:'data:image/png;base64,SGVsbG8='}]})});
  assert.equal(badImage.status,400,'Spoofed reference image data is rejected.');
  const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),Buffer.from('verified-test-png')]);
  const submit=await fetch(`${base}/api/customization-requests`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:'A User',email:'user@example.com',description:'A traditional custom outfit with a particular neckline, sleeves and measurements.',options:{garment:'Kurta set',size:'Custom measurements'},images:[{type:'image/png',data:`data:image/png;base64,${png.toString('base64')}`} ]})});
  assert.equal(submit.status,201,'Valid design request is accepted.');
  const request=await submit.json();
  const protectedResponse=await fetch(`${base}/api/admin/customization-requests`);
  assert.equal(protectedResponse.status,401,'Customization review requires admin authentication.');
  const login=await fetch(`${base}/api/admin/login`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({username:'admin',password:'phase2-check-password'})});
  assert.equal(login.status,200);
  const cookie=login.headers.get('set-cookie').split(';')[0];
  const adminRequests=await fetch(`${base}/api/admin/customization-requests`,{headers:{cookie}}).then(r=>r.json());
  const stored=adminRequests.find(r=>r.id===request.id);
  assert.equal(stored.status,'New');assert.equal(stored.uploads.length,1);assert.equal(stored.options.garment,'Kurta set');
  const privateImage=await fetch(`${base}/api/admin/customization-uploads/${stored.uploads[0].id}`,{headers:{cookie}});
  assert.equal(privateImage.status,200);assert.equal(privateImage.headers.get('cache-control'),'private, no-store');
  const status=await fetch(`${base}/api/admin/customization-requests/${request.id}`,{method:'PATCH',headers:{cookie,'content-type':'application/json'},body:JSON.stringify({status:'In Review'})});
  assert.equal(status.status,200);
  const publicStatus=await fetch(`${base}/api/customization-requests/${request.id}`).then(r=>r.json());
  assert.equal(publicStatus.status,'In Review');
  const badPrice=await fetch(`${base}/api/admin/catalog-products`,{method:'POST',headers:{cookie,'content-type':'application/json'},body:JSON.stringify({name:'Too cheap',category:'Sarees',price:1499,image:'photo-test'})});
  assert.equal(badPrice.status,400,'Admin cannot save a customer product below ₹1,500.');
  const saveBrand=await fetch(`${base}/api/admin/catalog-products`,{method:'POST',headers:{cookie,'content-type':'application/json'},body:JSON.stringify({name:'Verified Atelier Sample',category:'Sarees',brand:'Aavya Atelier · Demo',price:1500,image:'photo-test',inventory:2,sizes:['One size'],demo:true})});
  assert.equal(saveBrand.status,200,'Admin can save a valid catalogue entry with its brand label.');
  const saved=await saveBrand.json();
  const product=await fetch(`${base}/api/products/${saved.id}`).then(r=>r.json());
  assert.equal(product.brand,'Aavya Atelier · Demo','Brand label persists and appears in the customer API.');
  const unauthorizedImage=await fetch(`${base}/api/admin/customization-uploads/${stored.uploads[0].id}`);
  assert.equal(unauthorizedImage.status,401,'Private upload cannot be read without admin auth.');
  console.log('Backend verified: range validation, customization request, MIME/signature checks, admin-only upload access and status updates.');
}finally{const stopped=child.exitCode!==null?Promise.resolve():new Promise(resolve=>child.once('exit',resolve));child.kill();await stopped;await rm(dir,{recursive:true,force:true});}
