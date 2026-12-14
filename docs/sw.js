const cacheKey='khovanbanai-shell-76';
const assets=['index.html','mobile.js?v=75','mobile.css?v=74','style.css?v=74','local.js?v=74','config.js','common.js?v=81','app.js?v=78','mttq.svg','dongson.svg','app.webmanifest','icon192.png','icon512.png'];
const allowed=new Set(assets.map(x=>new URL(x,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheKey).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(Promise.all([caches.delete('khovanbanai-shell-73'),caches.delete('khovanbanai-shell-74'),caches.delete('khovanbanai-shell-75'),self.clients.claim()])));
self.addEventListener('fetch',e=>{
 const r=e.request,url=new URL(r.url);
 if(r.method!=='GET'||url.origin!==location.origin)return;
 const home=url.pathname===new URL('index.html',self.registration.scope).pathname||url.pathname===new URL(self.registration.scope).pathname;
 if(!home&&!allowed.has(url.href))return;
 const key=home?new URL('index.html',self.registration.scope).href:url.href;
 e.respondWith(caches.open(cacheKey).then(async cache=>{
  try{const resp=await fetch(r);if(resp.ok&&!resp.redirected)await cache.put(key,resp.clone());return resp}
  catch{return (await cache.match(key))||Response.error()}
 }))
});
