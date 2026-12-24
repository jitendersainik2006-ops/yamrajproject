export class ResendClient {
  constructor({apiKey=process.env.RESEND_API_KEY,from=process.env.EMAIL_FROM,baseUrl=process.env.RESEND_BASE_URL||'https://api.resend.com',fetchImpl=fetch}={}){this.apiKey=apiKey||'';this.from=from||'';this.baseUrl=String(baseUrl||'https://api.resend.com').replace(/\/+$/,'');this.fetch=fetchImpl;}
  get configured(){return Boolean(this.apiKey&&this.from);}
  async send({to,subject,html,idempotencyKey}){
    if(!this.configured)throw new Error('Resend credentials and verified sender are not configured.');
    if(!to||!subject||!html||!idempotencyKey)throw new Error('Email fields and idempotency key are required.');
    const r=await this.fetch(`${this.baseUrl}/emails`,{method:'POST',headers:{authorization:`Bearer ${this.apiKey}`,'content-type':'application/json','Idempotency-Key':idempotencyKey},body:JSON.stringify({from:this.from,to,subject,html})});
    if(!r.ok)throw new Error(`Email provider request failed (${r.status}).`);const data=await r.json();if(typeof data.id!=='string')throw new Error('Email provider response did not contain a message ID.');return {id:data.id};
  }
}
