import http from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { randomBytes, scryptSync, timingSafeEqual, createHmac } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const root = process.cwd();
const publicDir = join(root, 'public');
const dataDir = join(root, 'data');
await mkdir(dataDir, { recursive: true });
const db = new DatabaseSync(process.env.DB_PATH || join(dataDir, 'store.sqlite'));
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS products(id TEXT PRIMARY KEY,name TEXT NOT NULL,category TEXT NOT NULL,price INTEGER NOT NULL,compare_price INTEGER,description TEXT NOT NULL,image TEXT NOT NULL,images TEXT NOT NULL,sizes TEXT NOT NULL,inventory INTEGER NOT NULL DEFAULT 0,badge TEXT DEFAULT '',created_at TEXT DEFAULT CURRENT_TIMESTAMP,active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,customer TEXT NOT NULL,email TEXT NOT NULL,phone TEXT NOT NULL,address TEXT NOT NULL,city TEXT NOT NULL,postal TEXT NOT NULL,items TEXT NOT NULL,total INTEGER NOT NULL,status TEXT DEFAULT 'Processing',created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS subscribers(email TEXT PRIMARY KEY,created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS contact_messages(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,email TEXT NOT NULL,message TEXT NOT NULL,created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS admins(username TEXT PRIMARY KEY,password_hash TEXT NOT NULL,salt TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,username TEXT NOT NULL,expires INTEGER NOT NULL);`);

const seed = [
 ['aanya-crimson','Aanya Crimson Raw Silk Lehenga','Occasionwear',4999,12999,'A striking crimson silk silhouette, finished with antique gold inspired embroidery and a softly draped dupatta.','photo-1610030469983-98e550d6193c','XS,S,M,L,XL',18,'BESTSELLER'],
 ['noor-ivory','Noor Ivory Chikankari Set','Kurta sets',2499,6499,'An ivory kurta set with delicate all-over stitchwork, made for celebrations that linger.','photo-1583391733956-6c78276477e5','XS,S,M,L,XL',24,'ARTISANAL'],
 ['meera-blue','Meera Blue Silk Saree','Sarees',3899,8999,'A luminous blue drape with intricate gold accents and a fluid, timeless fall.','photo-1610030469668-8e9f641a8d87','One size',12,'PURE SILK'],
 ['sitara-emerald','Sitara Emerald Anarkali','Occasionwear',3299,7999,'A rich emerald floor-length silhouette with a graceful flare and considered detailing.','photo-1597983073493-88cd35cf93b0','XS,S,M,L,XL',9,'LIMITED'],
 ['gulabi-rose','Gulabi Rose Organza Saree','Sarees',2199,5499,'Airy rose organza with a delicate embroidered edge for an understated occasion look.','photo-1617627143750-d86bc21e42bb','One size',16,'NEW ARRIVAL'],
 ['zoya-mustard','Zoya Mustard Sharara Set','Kurta sets',2799,6999,'A joyful mustard set with a softly flared sharara and expressive handcrafted detail.','photo-1617627143750-d86bc21e42bb','XS,S,M,L,XL',14,'HANDCRAFTED']
];
if (db.prepare('SELECT COUNT(*) n FROM products').get().n === 0) {
 const add = db.prepare('INSERT INTO products(id,name,category,price,compare_price,description,image,images,sizes,inventory,badge) VALUES(?,?,?,?,?,?,?,?,?,?,?)');
 for (let i=0;i<seed.length;i++) { const [id,name,category,price,compare,description,image,sizes,inventory,badge]=seed[i]; add.run(id,name,category,price,compare,description,image,JSON.stringify([image,seed[(i+1)%seed.length][6]]),JSON.stringify(sizes.split(',')),inventory,badge); }
}

const json = (res, code, body, headers={}) => {res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers});res.end(JSON.stringify(body));};
const parseBody = req => new Promise((resolve,reject)=>{let b='';req.on('data',c=>{b+=c;if(b.length>1e6)reject(Error('Request too large'));});req.on('end',()=>{try{resolve(JSON.parse(b||'{}'));}catch{reject(Error('Invalid JSON'));}});});
const productShape = p => ({...p,price:Number(p.price),compare_price:Number(p.compare_price||0),inventory:Number(p.inventory),images:JSON.parse(p.images||'[]'),sizes:JSON.parse(p.sizes||'[]'),active:Boolean(p.active)});
const products = () => db.prepare('SELECT * FROM products WHERE active=1 ORDER BY created_at DESC').all().map(productShape);
const secret = process.env.SESSION_SECRET || randomBytes(32).toString('hex');
function admin(req){const token=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('atelier_session='))?.split('=')[1];if(!token)return false;const hash=createHmac('sha256',secret).update(token).digest('hex');const s=db.prepare('SELECT username,expires FROM sessions WHERE token=?').get(hash);return s&&s.expires>Date.now()?s:false;}
function authRequired(req,res){if(!admin(req)){json(res,401,{error:'Admin sign in required'});return false;}return true;}
const sendIndex = async res=>{res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(await readFile(join(publicDir,'index.html')));};

const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');const path=decodeURIComponent(url.pathname);
  if(path.startsWith('/api/')){
   if(req.method==='GET'&&path==='/api/products'){let list=products();const q=(url.searchParams.get('q')||'').toLowerCase(),cat=url.searchParams.get('category');if(q)list=list.filter(p=>(p.name+' '+p.category+' '+p.description).toLowerCase().includes(q));if(cat&&cat!=='All')list=list.filter(p=>p.category===cat);json(res,200,list);return;}
   if(req.method==='GET'&&path.startsWith('/api/products/')){const p=db.prepare('SELECT * FROM products WHERE id=? AND active=1').get(path.split('/').at(-1));p?json(res,200,productShape(p)):json(res,404,{error:'Product not found'});return;}
   if(req.method==='POST'&&path==='/api/newsletter'){const b=await parseBody(req);if(!/^\S+@\S+\.\S+$/.test(b.email||'')){json(res,400,{error:'Enter a valid email address'});return;}db.prepare('INSERT OR IGNORE INTO subscribers(email) VALUES(?)').run(b.email.toLowerCase());json(res,200,{message:'You’re on the list. Thank you.'});return;}
   if(req.method==='POST'&&path==='/api/contact'){const b=await parseBody(req);if(!b.name||!b.email||!b.message){json(res,400,{error:'Please complete every field.'});return;}db.prepare('INSERT INTO contact_messages(name,email,message) VALUES(?,?,?)').run(String(b.name).slice(0,160),String(b.email).slice(0,240),String(b.message).slice(0,5000));json(res,200,{message:'Thank you. Your note has been recorded.'});return;}
   if(req.method==='POST'&&path==='/api/orders'){const b=await parseBody(req);if(!b.customer||!b.email||!b.phone||!b.address||!b.city||!b.postal||!Array.isArray(b.items)||!b.items.length){json(res,400,{error:'Please complete your contact, address and cart details.'});return;}let total=0;const lines=[],reserved=new Map();for(const line of b.items){const p=db.prepare('SELECT * FROM products WHERE id=? AND active=1').get(line.id);const qty=Math.min(10,Math.max(1,Number(line.quantity)||1));if(!p){json(res,409,{error:'A product in your bag is no longer available.'});return;}reserved.set(p.id,(reserved.get(p.id)||0)+qty);if(p.inventory<reserved.get(p.id)){json(res,409,{error:`${p.name} is out of stock in the requested quantity.`});return;}total+=p.price*qty;lines.push({id:p.id,name:p.name,price:p.price,quantity:qty,size:String(line.size||p.sizes.split(',')[0]||'One size')});}const id='AA-'+randomBytes(4).toString('hex').toUpperCase();const insert=db.prepare('INSERT INTO orders(id,customer,email,phone,address,city,postal,items,total) VALUES(?,?,?,?,?,?,?,?,?)');const update=db.prepare('UPDATE products SET inventory=inventory-? WHERE id=?');db.exec('BEGIN IMMEDIATE');try{insert.run(id,b.customer,b.email,b.phone,b.address,b.city,b.postal,JSON.stringify(lines),total);for(const [productId,qty] of reserved)update.run(qty,productId);db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}json(res,201,{id,total,message:'Order received. Payment is due on delivery.'});return;}
   if(req.method==='POST'&&path==='/api/admin/login'){const b=await parseBody(req);const row=db.prepare('SELECT * FROM admins WHERE username=?').get(b.username||'admin');if(!row||!process.env.ADMIN_PASSWORD){json(res,401,{error:'Admin credentials are not configured. Set ADMIN_PASSWORD and restart the server.'});return;}const candidate=scryptSync(String(b.password||''),row.salt,64);if(!timingSafeEqual(candidate,Buffer.from(row.password_hash,'hex'))){json(res,401,{error:'Invalid username or password'});return;}const token=randomBytes(32).toString('hex'),hash=createHmac('sha256',secret).update(token).digest('hex');db.prepare('INSERT INTO sessions(token,username,expires) VALUES(?,?,?)').run(hash,row.username,Date.now()+8*60*60*1000);json(res,200,{message:'Signed in'},{'Set-Cookie':`atelier_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800${process.env.NODE_ENV==='production'?'; Secure':''}`});return;}
   if(req.method==='POST'&&path==='/api/admin/logout'){const t=(req.headers.cookie||'').split(';').find(x=>x.trim().startsWith('atelier_session='))?.trim().split('=')[1];if(t)db.prepare('DELETE FROM sessions WHERE token=?').run(createHmac('sha256',secret).update(t).digest('hex'));json(res,200,{message:'Signed out'},{'Set-Cookie':'atelier_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'});return;}
   if(path.startsWith('/api/admin/')){if(!authRequired(req,res))return;
    if(req.method==='GET'&&path==='/api/admin/session'){json(res,200,{authenticated:true});return;}
    if(req.method==='GET'&&path==='/api/admin/overview'){const sales=db.prepare("SELECT COALESCE(SUM(total),0) total,COUNT(*) count FROM orders WHERE status!='Cancelled'").get();const items=db.prepare('SELECT COUNT(*) n FROM products WHERE active=1').get().n;const orders=db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all().map(o=>({...o,items:JSON.parse(o.items)}));json(res,200,{sales:Number(sales.total),orderCount:sales.count,productCount:items,lowStock:db.prepare('SELECT COUNT(*) n FROM products WHERE active=1 AND inventory<5').get().n,orders,products:db.prepare('SELECT * FROM products ORDER BY created_at DESC').all().map(productShape),customers:db.prepare('SELECT email,customer,COUNT(*) orders,COALESCE(SUM(total),0) spent FROM orders GROUP BY email ORDER BY spent DESC').all()});return;}
    if(req.method==='POST'&&path==='/api/admin/products'){const b=await parseBody(req);if(!b.name||!b.category||!Number(b.price)||!b.image){json(res,400,{error:'Name, category, price and image are required.'});return;}const id=b.id||`${b.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')}-${randomBytes(3).toString('hex')}`;const values=[id,b.name,b.category,Number(b.price),Number(b.compare_price)||null,b.description||'',b.image,JSON.stringify(b.images?.length?b.images:[b.image]),JSON.stringify(b.sizes||['One size']),Number(b.inventory)||0,b.badge||''];db.prepare(`INSERT INTO products(id,name,category,price,compare_price,description,image,images,sizes,inventory,badge) VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,category=excluded.category,price=excluded.price,compare_price=excluded.compare_price,description=excluded.description,image=excluded.image,images=excluded.images,sizes=excluded.sizes,inventory=excluded.inventory,badge=excluded.badge,active=1`).run(...values);json(res,200,{message:'Product saved',id});return;}
    const del=path.match(/^\/api\/admin\/products\/([^/]+)$/);if(req.method==='DELETE'&&del){db.prepare('UPDATE products SET active=0 WHERE id=?').run(del[1]);json(res,200,{message:'Product archived'});return;}
    const status=path.match(/^\/api\/admin\/orders\/([^/]+)$/);if(req.method==='PATCH'&&status){const b=await parseBody(req);if(!['Processing','Shipped','Delivered','Cancelled'].includes(b.status)){json(res,400,{error:'Invalid order status'});return;}db.prepare('UPDATE orders SET status=? WHERE id=?').run(b.status,status[1]);json(res,200,{message:'Order updated'});return;}
   }
   json(res,404,{error:'API endpoint not found'});return;
  }
  const safe=normalize(path).replace(/^([.][.][/\\])+/, '').replace(/^[/\\]+/,'');const file=join(publicDir,safe||'index.html');if(!file.startsWith(publicDir)){json(res,403,{error:'Forbidden'});return;}try{const data=await readFile(file);const types={'.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});res.end(data);}catch{await sendIndex(res);}
 }catch(e){console.error(e);json(res,500,{error:e.message||'Unexpected server error'});}
});

if(process.env.ADMIN_PASSWORD){const salt=randomBytes(16).toString('hex'),hash=scryptSync(process.env.ADMIN_PASSWORD,salt,64).toString('hex');db.prepare('INSERT INTO admins(username,password_hash,salt) VALUES(?,?,?) ON CONFLICT(username) DO UPDATE SET password_hash=excluded.password_hash,salt=excluded.salt').run('admin',hash,salt);}
const port=Number(process.env.PORT)||3000;server.listen(port,()=>console.log(`Aavya Atelier running at http://localhost:${port}${process.env.ADMIN_PASSWORD?' (admin enabled)':' (admin disabled: set ADMIN_PASSWORD)'}`));
