import { createHmac, timingSafeEqual } from 'node:crypto';

const hex = value => /^[a-f0-9]{64}$/i.test(value || '');
function equalHex(expected, actual) {
  if (!hex(expected) || !hex(actual)) return false;
  const a=Buffer.from(expected,'hex'), b=Buffer.from(actual,'hex');
  return a.length===b.length && timingSafeEqual(a,b);
}
export function razorpayConfig(env=process.env) {
  return { keyId:env.RAZORPAY_KEY_ID||'',keySecret:env.RAZORPAY_KEY_SECRET||'',webhookSecret:env.RAZORPAY_WEBHOOK_SECRET||'',baseUrl:env.RAZORPAY_BASE_URL||'https://api.razorpay.com/v1' };
}
export function verifyCheckoutSignature({orderId,paymentId,signature,keySecret}) {
  if (![orderId,paymentId,keySecret].every(v=>typeof v==='string'&&v.length>0)) return false;
  return equalHex(createHmac('sha256',keySecret).update(`${orderId}|${paymentId}`).digest('hex'),signature);
}
export function verifyRazorpayWebhook(rawBody,signature,secret) {
  if (!Buffer.isBuffer(rawBody) || !secret) return false;
  return equalHex(createHmac('sha256',secret).update(rawBody).digest('hex'),signature);
}
export class RazorpayClient {
  constructor({config=razorpayConfig(),fetchImpl=fetch}={}) { this.config=config; this.fetch=fetchImpl; }
  get configured(){return Boolean(this.config.keyId&&this.config.keySecret);}
  async request(path,options={}) {
    if(!this.configured) throw new Error('Razorpay credentials are not configured.');
    const response=await this.fetch(`${this.config.baseUrl}${path}`,{...options,headers:{authorization:`Basic ${Buffer.from(`${this.config.keyId}:${this.config.keySecret}`).toString('base64')}`,'content-type':'application/json',...options.headers}});
    if(!response.ok) throw new Error(`Razorpay request failed (${response.status}).`);
    return response.json();
  }
  async createOrder({amountPaise,currency='INR',receipt,notes={}}) {
    if(!Number.isSafeInteger(amountPaise)||amountPaise<100||amountPaise>100000000||currency!=='INR') throw new Error('Invalid server-calculated payment amount or currency.');
    if(!/^[A-Za-z0-9_-]{1,40}$/.test(receipt||'')) throw new Error('Invalid payment receipt.');
    const result=await this.request('/orders',{method:'POST',body:JSON.stringify({amount:amountPaise,currency,receipt,notes})});
    if(result.amount!==amountPaise||result.currency!==currency||typeof result.id!=='string'||!result.id.startsWith('order_')) throw new Error('Razorpay returned an invalid order response.');
    return result;
  }
  async fetchPayment(id) {
    if(typeof id!=='string'||!/^pay_[A-Za-z0-9]+$/.test(id)) throw new Error('Invalid Razorpay payment ID.');
    const payment=await this.request(`/payments/${encodeURIComponent(id)}`);
    if(payment.id!==id||!Number.isSafeInteger(payment.amount)||typeof payment.currency!=='string') throw new Error('Razorpay returned an invalid payment response.');
    return payment;
  }
  async refund(paymentId,amountPaise,receipt) {
    if(typeof paymentId!=='string'||!/^pay_[A-Za-z0-9]+$/.test(paymentId)||!Number.isSafeInteger(amountPaise)||amountPaise<100) throw new Error('Invalid refund request.');
    return this.request(`/payments/${encodeURIComponent(paymentId)}/refund`,{method:'POST',body:JSON.stringify({amount:amountPaise,receipt})});
  }
}
