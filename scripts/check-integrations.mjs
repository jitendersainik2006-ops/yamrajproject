import { createHmac } from 'node:crypto';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createServer as createTcpServer } from 'node:net';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { RazorpayClient,verifyCheckoutSignature,verifyRazorpayWebhook } from '../integrations/razorpay.mjs';
import { ResendClient } from '../integrations/resend.mjs';
import { ShiprocketClient } from '../integrations/shiprocket.mjs';
const config={keyId:'test_key',keySecret:'test_secret',webhookSecret:'hook',baseUrl:'https://mock.invalid/v1'};
let calls=[];
const mock=async(url,options={})=>{calls.push({url,options});if(url.endsWith('/orders'))return new Response(JSON.stringify({id:'order_abc',amount:2500,currency:'INR'}),{status:200});if(url.endsWith('/payments/pay_abc'))return new Response(JSON.stringify({id:'pay_abc',amount:2500,currency:'INR',status:'captured'}),{status:200});if(url.includes('/refund'))return new Response(JSON.stringify({id:'re_abc',status:'processed'}),{status:200});return new Response(JSON.stringify({id:'email_mock_1'}),{status:200});};
const razor=new RazorpayClient({config,fetchImpl:mock});
assert.equal((await razor.createOrder({amountPaise:2500,receipt:'order-local-1'})).id,'order_abc');assert.equal((await razor.fetchPayment('pay_abc')).status,'captured');assert.equal((await razor.refund('pay_abc',2500,'refund-local-1')).id,'re_abc');await assert.rejects(razor.createOrder({amountPaise:0,receipt:'bad'}),/Invalid/);await assert.rejects(razor.fetchPayment('bad'),/Invalid/);
const sig=createHmac('sha256','test_secret').update('order_abc|pay_abc').digest('hex');assert.equal(verifyCheckoutSignature({orderId:'order_abc',paymentId:'pay_abc',signature:sig,keySecret:'test_secret'}),true);assert.equal(verifyCheckoutSignature({orderId:'wrong',paymentId:'pay_abc',signature:sig,keySecret:'test_secret'}),false);
const raw=Buffer.from('{"event":"payment.captured"}'),hook=createHmac('sha256','hook').update(raw).digest('hex');assert.equal(verifyRazorpayWebhook(raw,hook,'hook'),true);assert.equal(verifyRazorpayWebhook(raw,hook,'bad'),false);
let emailCall;const resend=new ResendClient({apiKey:'test',from:'YAMRAJ <test@example.test>',fetchImpl:async(url,options)=>{emailCall={url,options};return new Response(JSON.stringify({id:'email_mock_1'}),{status:200});}});await resend.send({to:'user@example.test',subject:'Order',html:'<p>Order</p>',idempotencyKey:'order:1:created'});assert.equal(emailCall.options.headers['Idempotency-Key'],'order:1:created');
let shipCalls=0;const ship=new ShiprocketClient({email:'test',password:'test',baseUrl:'https://mock.invalid',fetchImpl:async(url,options)=>{shipCalls++;if(url.endsWith('/auth/login'))return new Response(JSON.stringify({token:'mock-token'}));if(url.includes('serviceability'))return new Response(JSON.stringify({data:[]}));if(url.includes('/orders/create'))return new Response(JSON.stringify({shipment_id:7,awb_code:'123456'}));if(url.includes('/track/'))return new Response(JSON.stringify({tracking_data:{}}));return new Response(JSON.stringify({status:'cancelled'}));}});assert.deepEqual((await ship.serviceability({pickupPostcode:'302001',deliveryPostcode:'160001',weight:1})).data,[]);assert.equal((await ship.createShipment({order_items:[{}]})).awb_code,'123456');await ship.tracking('123456');await ship.cancel(7);assert.equal(shipCalls,5);assert.throws(()=>ship.serviceability({pickupPostcode:'bad',deliveryPostcode:'160001',weight:1}),/Valid/); assert.throws(()=>ship.serviceability({pickupPostcode:'302001',deliveryPostcode:'160001',weight:0}),/Valid/); assert.throws(()=>ship.serviceability({pickupPostcode:'302001',deliveryPostcode:'160001',weight:-1}),/Valid/); assert.throws(()=>ship.serviceability({pickupPostcode:'302001',deliveryPostcode:'160001',weight:'1'}),/Valid/); assert.throws(()=>ship.serviceability({pickupPostcode:'30200',deliveryPostcode:'160001',weight:1}),/Valid/); assert.throws(()=>ship.serviceability({deliveryPostcode:'160001',weight:1}),/Valid/); assert.throws(()=>ship.serviceability(null),/Valid/);
const srSig=createHmac('sha256','ship-secret').update(raw).digest('hex');assert.equal(ship.verifyWebhook(raw,srSig,'ship-secret'),true);assert.equal(ship.verifyWebhook(raw,'00','ship-secret'),false);
const failed=new RazorpayClient({config,fetchImpl:async()=>new Response('{}',{status:503})});await assert.rejects(failed.fetchPayment('pay_abc'),/503/);const unavailable=new ResendClient({apiKey:'x',from:'a',fetchImpl:async()=>new Response('{}',{status:429})});await assert.rejects(unavailable.send({to:'a',subject:'b',html:'c',idempotencyKey:'d'}),/429/);
console.log('Provider mocked tests passed: Razorpay order/payment/refund, signatures and provider failure; Resend send/idempotency/provider failure; Shiprocket auth reuse, serviceability, shipment, AWB tracking, cancellation, validation and webhook HMAC. No live calls.');

// End-to-end HTTP integration test against server.js in isolated temp SQLite with mock upstream provider server
const upstream = createServer(async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  if (req.url.endsWith('/v1/orders')) return res.end(JSON.stringify({ id: 'order_rzp_live_1', amount: 250000, currency: 'INR' }));
  if (req.url.includes('/refund')) return res.end(JSON.stringify({ id: 'rfnd_rzp_1', status: 'processed' }));
  if (req.url.endsWith('/emails')) return res.end(JSON.stringify({ id: 'email_resend_1' }));
  if (req.url.endsWith('/auth/login')) return res.end(JSON.stringify({ token: 'sr_tok_1' }));
  if (req.url.includes('/orders/create')) return res.end(JSON.stringify({ shipment_id: 991, awb_code: 'AWB991' }));
  res.writeHead(404);
  res.end(JSON.stringify({ error: 'Not found' }));
});
await new Promise(ok => upstream.listen(0, '127.0.0.1', ok));
const upUrl = `http://127.0.0.1:${upstream.address().port}`;
const temp = await mkdtemp(join(tmpdir(), 'yamraj-int-'));
const port = await new Promise((ok, bad) => { const s = createTcpServer(); s.once('error', bad); s.listen(0, '127.0.0.1', () => { const n = s.address().port; s.close(() => ok(n)); }); });
const srv = spawn(process.execPath, ['server.js'], {
  cwd: process.cwd(),
  env: {
    ...process.env,
    PORT: String(port),
    NODE_ENV: 'test',
    DB_PATH: join(temp, 'int.sqlite'),
    ADMIN_PASSWORD: 'integration-test-admin-pw',
    SESSION_SECRET: 'integration-test-session-secret',
    RAZORPAY_KEY_ID: 'rzp_test_key',
    RAZORPAY_KEY_SECRET: 'rzp_test_secret',
    RAZORPAY_WEBHOOK_SECRET: 'rzp_hook_secret',
    RAZORPAY_BASE_URL: `${upUrl}/v1`,
    RESEND_API_KEY: 're_test_key',
    RESEND_FROM: 'YAMRAJ <test@example.test>',
    RESEND_BASE_URL: upUrl,
    SHIPROCKET_EMAIL: 'ship@example.test',
    SHIPROCKET_PASSWORD: 'ship_password',
    SHIPROCKET_WEBHOOK_SECRET: 'sr_hook_secret',
    SHIPROCKET_BASE_URL: upUrl
  },
  stdio: 'ignore'
});
const base = `http://127.0.0.1:${port}`;
try {
  for (let i = 0; i < 80; i++) { try { if ((await fetch(`${base}/api/health`)).ok) break; } catch {} await new Promise(r => setTimeout(r, 100)); }
  const st = await fetch(`${base}/api/integrations/status`).then(r => r.json());
  assert.deepEqual(st, { razorpayConfigured: true, resendConfigured: true, shiprocketConfigured: true });

  const adminRes = await fetch(`${base}/api/admin/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin', password: 'integration-test-admin-pw' }) });
  assert.equal(adminRes.status, 200);
  const cookie = adminRes.headers.get('set-cookie').split(';')[0];

  const outboxCreate = await fetch(`${base}/api/admin/outbox`, { method: 'POST', headers: { cookie, 'Content-Type': 'application/json' }, body: JSON.stringify({ to: 'buyer@example.test', subject: 'Order Confirmed', html: '<p>Confirmed</p>', idempotency_key: 'int-test-1' }) });
  assert.equal(outboxCreate.status, 201);
  const outboxProc = await fetch(`${base}/api/admin/outbox/process`, { method: 'POST', headers: { cookie } }).then(r => r.json());
  assert.equal(outboxProc.sent, 1);

  // Retry & recovery test: force upstream 500 on first attempt, then recover on retry
  let failOnce = true;
  const retryUpstream = createServer((req, res) => {
    if (failOnce) { failOnce = false; res.writeHead(500); return res.end('{}'); }
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ id: 'email_retry_ok' }));
  });
  await new Promise(ok => retryUpstream.listen(0, '127.0.0.1', ok));
  const retryClient = new ResendClient({ apiKey: 're_test', from: 'YAMRAJ <test@example.test>', baseUrl: `http://127.0.0.1:${retryUpstream.address().port}` });
  await assert.rejects(retryClient.send({ to: 'retry@example.test', subject: 'Retry', html: '<p>Retry</p>', idempotencyKey: 'retry-1' }), /500/);
  const recovered = await retryClient.send({ to: 'retry@example.test', subject: 'Retry', html: '<p>Retry</p>', idempotencyKey: 'retry-1' });
  assert.equal(recovered.id, 'email_retry_ok');
  await new Promise(ok => retryUpstream.close(ok));

  const hookBody = Buffer.from('{"event":"payment.captured","payload":{"payment":{"entity":{"id":"pay_live_1"}}}}');
  const hookSig = createHmac('sha256', 'rzp_hook_secret').update(hookBody).digest('hex');
  assert.equal((await fetch(`${base}/api/webhooks/razorpay`, { method: 'POST', headers: { 'x-razorpay-signature': hookSig }, body: hookBody })).status, 200);
  // Idempotent duplicate webhook event replay returns 200 without crashing
  assert.equal((await fetch(`${base}/api/webhooks/razorpay`, { method: 'POST', headers: { 'x-razorpay-signature': hookSig }, body: hookBody })).status, 200);
  assert.equal((await fetch(`${base}/api/webhooks/razorpay`, { method: 'POST', headers: { 'x-razorpay-signature': 'bad' }, body: hookBody })).status, 401);

  const srBody = Buffer.from('{"awb":"AWB991","current_status":"Delivered"}');
  const srSig = createHmac('sha256', 'sr_hook_secret').update(srBody).digest('hex');
  assert.equal((await fetch(`${base}/api/webhooks/shiprocket`, { method: 'POST', headers: { 'x-shiprocket-signature': srSig }, body: srBody })).status, 200);
  assert.equal((await fetch(`${base}/api/webhooks/shiprocket`, { method: 'POST', headers: { 'x-shiprocket-signature': 'bad' }, body: srBody })).status, 401);

  // Full Razorpay order -> verify -> refund and Shiprocket shipment creation against isolated order
  const createdProd = await fetch(`${base}/api/admin/catalog-products`, { method: 'POST', headers: { cookie, 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Integration Test Saree', category: 'Sarees', price: 2500, image: '/favicon.svg', sizes: ['M'], inventory: 5, demo: false }) }).then(r => r.json());
  await fetch(`${base}/api/admin/variant-inventory`, { method: 'PUT', headers: { cookie, 'Content-Type': 'application/json' }, body: JSON.stringify({ variants: [{ product_id: createdProd.id, size: 'M', stock: 5 }] }) });
  const ordRes = await fetch(`${base}/api/orders`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ customer: 'Integration Buyer', email: 'int@example.test', phone: '9876543210', address: '10 Test Road', city: 'Jaipur', postal: '302001', items: [{ id: createdProd.id, size: 'M', quantity: 1 }], submission_key: '11111111-1111-4111-8111-111111111111' }) });
  assert.equal(ordRes.status, 201);
  const ord = await ordRes.json();

  const rzpOrder = await fetch(`${base}/api/payments/razorpay/order`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ order_id: ord.id }) }).then(r => r.json());
  assert.equal(rzpOrder.razorpay_order_id, 'order_rzp_live_1');
  const paySig = createHmac('sha256', 'rzp_test_secret').update(`${rzpOrder.razorpay_order_id}|pay_rzptest1`).digest('hex');
  const rzpVerify = await fetch(`${base}/api/payments/razorpay/verify`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ razorpay_order_id: rzpOrder.razorpay_order_id, razorpay_payment_id: 'pay_rzptest1', razorpay_signature: paySig }) }).then(r => r.json());
  assert.equal(rzpVerify.verified, true);
  const rzpRefund = await fetch(`${base}/api/admin/payments/razorpay/refund`, { method: 'POST', headers: { cookie, 'Content-Type': 'application/json' }, body: JSON.stringify({ payment_id: 'pay_rzptest1' }) }).then(r => r.json());
  assert.equal(rzpRefund.refund_id, 'rfnd_rzp_1');

  const shipCreate = await fetch(`${base}/api/admin/shipments`, { method: 'POST', headers: { cookie, 'Content-Type': 'application/json' }, body: JSON.stringify({ order_id: ord.id }) }).then(r => r.json());
  assert.equal(shipCreate.awb_code, 'AWB991');

  const trackRes = await fetch(`${base}/api/orders/${ord.id}/tracking`, { headers: { cookie } }).then(r => r.json());
  assert.equal(trackRes.shipment.awb_code, 'AWB991');
  assert.equal((await fetch(`${base}/api/orders/${ord.id}/tracking`)).status, 403);

  // Guard: cannot pay or ship a Cancelled order
  await fetch(`${base}/api/admin/orders/${ord.id}`, { method: 'PATCH', headers: { cookie, 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'Cancelled' }) });
  assert.equal((await fetch(`${base}/api/payments/razorpay/order`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ order_id: ord.id }) })).status, 409);
  assert.equal((await fetch(`${base}/api/admin/shipments`, { method: 'POST', headers: { cookie, 'Content-Type': 'application/json' }, body: JSON.stringify({ order_id: ord.id }) })).status, 409);

  console.log('End-to-end server.js integration tests passed: status, SQLite outbox enqueue+process, Razorpay order/verify/refund, Shiprocket shipment, and webhook HMAC verification.');
} finally {
  const stopped = srv.exitCode !== null ? Promise.resolve() : new Promise(r => srv.once('exit', r));
  srv.kill();
  await stopped;
  await new Promise(ok => upstream.close(ok));
  await rm(temp, { recursive: true, force: true });
}

