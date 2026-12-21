export async function renderCustomizationAdmin(el,api,htmlSafe){
  const requests=await api('/api/admin/customization-requests');
  el.innerHTML=`<h2 class="admin-panel-title">Customize your own · requests</h2><p class="fine">Private customer descriptions and image references are visible only to an authenticated admin.</p>${requests.length?requests.map(r=>`<article class="custom-request"><div><span class="kicker">${htmlSafe(r.id)} · ${new Date(r.created_at).toLocaleString()}</span><h3>${htmlSafe(r.name)} · ${htmlSafe(r.email)}</h3><p>${htmlSafe(r.description)}</p><dl>${Object.entries(r.options).map(([k,v])=>`<div><dt>${htmlSafe(k)}</dt><dd>${htmlSafe(v)}</dd></div>`).join('')}</dl>${r.uploads.length?`<div class="custom-admin-images">${r.uploads.map((f,i)=>`<a href="${window.YAMRAJ_API_BASE||window.YAMRAJ_BASE_PATH||''}/api/admin/customization-uploads/${f.id}" target="_blank" rel="noopener"><img loading="lazy" src="${window.YAMRAJ_API_BASE||window.YAMRAJ_BASE_PATH||''}/api/admin/customization-uploads/${f.id}" alt="Customer reference ${i+1}"></a>`).join('')}</div>`:''}</div><label>Status<select data-custom-status="${r.id}">${['New','In Review','Quoted','Accepted','Declined','Completed'].map(s=>`<option ${s===r.status?'selected':''}>${s}</option>`).join('')}</select></label></article>`).join(''):'<p>No customization requests have been submitted.</p>'}`;
  el.querySelectorAll('[data-custom-status]').forEach(select=>select.onchange=async()=>{try{await api(`/api/admin/customization-requests/${select.dataset.customStatus}`,{method:'PATCH',body:JSON.stringify({status:select.value})})}catch(error){select.value='New';window.alert(error.message)}});
}
export function installCustomizationAdmin(api,htmlSafe){
  const observer=new MutationObserver(()=>{
    const nav=document.querySelector('.admin-tabs');
    if(!nav||nav.querySelector('[data-tab="customizations"]'))return;
    const button=document.createElement('button');button.type='button';button.dataset.tab='customizations';button.textContent='Custom requests';
    button.onclick=async()=>{nav.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===button));try{await renderCustomizationAdmin(document.querySelector('#admin-content'),api,htmlSafe)}catch(error){document.querySelector('#admin-content').innerHTML=`<p class="fine">${htmlSafe(error.message)}</p>`}};
    nav.append(button);
  });
  observer.observe(document.body,{childList:true,subtree:true});
}
