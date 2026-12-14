'use strict';
const $=id=>document.getElementById(id);
function node(tag,text,parent){const n=document.createElement(tag);n.textContent=text??'';if(parent)parent.append(n);return n}
function button(parent,text,fn,cls='light'){const n=node('button',text,parent);n.type='button';n.className=cls;n.onclick=fn;return n}
function link(parent,text,url){if(!/^https:\/\/(drive|docs)\.google\.com\//.test(url))return;const n=node('a',text,parent);n.href=url;n.target='_blank';n.rel='noopener noreferrer'}
function stat(items){$('stats').replaceChildren();for(const [label,num] of items)node('b',num,node('div',label,$('stats')))}
const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
function matches(r){const key=norm([r.subject,r.agency,r.number,r.type,r.date,r.signer,r.fileName].join(' '));return norm($('q').value.trim()).split(/\s+/).every(w=>key.includes(w))}
let page=0;
function cards(rows,actions){
 const list=$('rows'),nav=$('pager');list.replaceChildren();nav.replaceChildren();
 const pages=Math.ceil(rows.length/settings.size);page=Math.max(0,Math.min(page,pages-1));
 if(!rows.length)node('article',rows.length===0&&typeof ready!=='undefined'&&!window.hasPublic?'Danh mục chưa có văn bản công khai. Văn bản nội bộ nằm trong phần Quản trị.':'Không có văn bản phù hợp. Hãy thử thay đổi bộ lọc.',list);
 for(const r of rows.slice(page*settings.size,(page+1)*settings.size)){
  const a=node('article','',list);
  node('small',[r.number,r.type,r.date].filter(Boolean).join('   ·   '),a);
  node('h3',r.subject||r.fileName||'Văn bản',a);node('p',[r.agency,r.field].filter(Boolean).join(' · '),a);node('span',r.effect||'Chưa xác minh',a).className='badge';
  const bar=node('div','',a);bar.className='line';
  if(!r.deleted&&/^[\w-]+$/.test(r.id))button(bar,'Xem tài liệu',()=>preview71(r),'');
  const ext=(r.fileName||'').match(/\.(pdf|docx?)$/i);
  if(ext)node('b',ext[1].toUpperCase(),bar).className='format';
  actions(r,bar);
 }
 if(pages>1){
  const turn=n=>{page+=n;cards(rows,actions);list.scrollIntoView()};
  button(nav,'← Trước',()=>turn(-1)).disabled=page===0;
  node('span',(page+1)+' / '+pages,nav);
  button(nav,'Sau →',()=>turn(1)).disabled=page+1>=pages;
 }
}
async function request(payload,endpoint='publicV1'){
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),payload?330000:18000);
 try{
  const res=await fetch(payload?GAS:GAS+'?api='+endpoint,{credentials:'omit',cache:'no-store',signal:c.signal,...(payload?{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)}:{})});
  if(!res.ok)throw Error();
  return await res.json()
 }catch{throw Error(payload?'Chưa nhận được phản hồi GAS V7. Kiểm tra lại dữ liệu trước khi thử lại.':'Chưa kết nối danh mục. Hãy dùng kho gốc hoặc thử lại.')}
 finally{clearTimeout(timer)}
}
let settings={size:12,minutes:3,stats:true};
function unit72(value){
 const name=String(value||'').trim();
 return !name||norm(name)==='mat tran to quoc viet nam'?'Mặt trận Tổ quốc Việt Nam tỉnh An Giang':name;
}
function applyConfig(c={}){
 const legacyBrand='Kho văn bản AI';
 const currentBrand='Kho văn bản CĐS MTTQ An Giang';
 const site=String(c.site||'').trim()===legacyBrand?currentBrand:c.site;
 const footer=typeof c.footer==='string'?c.footer.replaceAll(legacyBrand,currentBrand):c.footer;
 settings={...settings,...c,site,footer};
 if(site)$('site').textContent=site;
 $('footerUnit').textContent=$('unit').textContent=unit72(c.unit);
 if(c.color)document.documentElement.style.setProperty('--navy',c.color);
 for(const id of ['logo','loginlogo'])if($(id))$(id).src=c.logo||'mttq.svg';
 document.querySelector('.hero').style.backgroundImage=c.banner?'linear-gradient(90deg,#091c39ef,#0e254eb0),url("'+c.banner+'")':'';
 $('foot').textContent=[footer||'© 2026 · '+(site||currentBrand),c.contact].filter(Boolean).join('  |  ');
 $('stats').hidden=c.stats===false
}
function theme(d){document.body.classList.toggle('dark',d);$('night').textContent=d?'☀ Sáng':'☾ Tối'}
try{theme(localStorage.kvTheme==='dark')}catch{}
$('night').onclick=()=>{theme(!document.body.classList.contains('dark'));try{localStorage.kvTheme=document.body.classList.contains('dark')?'dark':'light'}catch{}};
for(const id of ['logo','loginlogo'])if($(id))$(id).onerror=()=>{$(id).onerror=null;$(id).src='mttq.svg'};
function preview71(r){
 if(typeof seen74!=='undefined'){seen74=[r.id,...seen74.filter(k=>k!==r.id)].slice(0,30);write73('viewed',seen74)}
 const url='https://drive.google.com/file/d/'+r.id,body=$('pvbody');
 $('pvtitle').textContent=r.number||'Xem tài liệu';body.replaceChildren();
 const bar=node('div','',body);bar.className='line';
 link(bar,'Mở / In ↗',url+'/view');link(bar,'Tải xuống','https://drive.google.com/uc?export=download&id='+r.id);
 const copy=button(bar,'Sao chép liên kết',async()=>{try{await navigator.clipboard.writeText(url+'/view');copy.textContent='Đã sao chép'}catch{prompt('Liên kết',url+'/view')}});
 if('speechSynthesis' in window)button(bar,'Đọc trích yếu',e=>speak74([r.type,r.number,r.agency,r.date,r.subject].filter(Boolean).join('. '),e.currentTarget));
 if(typeof seen74!=='undefined')button(bar,'Chia sẻ',e=>share74(r,e.currentTarget));
 const qr=node('div','',body);button(bar,'Mã QR',()=>{if(qr.childNodes.length)qr.replaceChildren();else qr.append(qr71(url+'/view'))});
 button(bar,'Toàn màn hình',async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await frame.requestFullscreen()}
  catch{$('preview').classList.toggle('expanded')}
 });
 const frame=node('iframe','',body);frame.title='Bản xem trước Google Drive';frame.src=url+'/preview';frame.allowFullscreen=true;
 $('preview').onclose=()=>{window.speechSynthesis?.cancel();body.replaceChildren();$('preview').classList.remove('expanded')};$('preview').showModal()
}
if('serviceWorker' in navigator && location.protocol==='https:'){
 navigator.serviceWorker.register('./sw.js').catch(()=>{});
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();$('install').hidden=false;
  $('install').onclick=async()=>{await event.prompt();$('install').hidden=true}
 });
}

// Group display variants only. Original agency stays intact for edits and access control.
function agencyGroups78(records){
 const labels=new Map(), keys=new Map();
 const committee='Ban Chỉ đạo tỉnh về phát triển khoa học, công nghệ, đổi mới sáng tạo và chuyển đổi số';
 const province=committee+' tỉnh An Giang';
 function identify(raw){
  const name=String(raw||'').normalize('NFC').replace(/\s+/g,' ').trim();
  let key=name.toLowerCase().replace(/uỷ/g,"ủy").replace(/[–—‑−]/g,'-').replace(/\s*-\s*/g,' - ').replace(/\s*,\s*/g,', ');
  key=key.replace(/\bubnd\b/g,'ủy ban nhân dân').replace(/\bub(?=\s+(?:mttq|mặt trận))/g,'ủy ban')
   .replace(/\bubmttq(vn)?\b/g,(_,vn)=>'ủy ban mttq'+(vn?' việt nam':''))
   .replace(/mặt trận tổ quốc/g,'mttq').replace(/mttq\s*vn\b/g,'mttq việt nam')
   .replace(/ủy ban (?:tw|tư) mttq/g,'ủy ban trung ương mttq')
   .replace(/\bbtt\b/g,'ban thường trực');
  if(key===('Tỉnh ủy An Giang - '+committee).toLowerCase())return province.toLowerCase();
  const tail=key.match(/^(ủy ban (?:trung ương )?mttq .+?)(?: - |, | )ban thường trực$/);
  if(tail)key='ban thường trực '+tail[1];
  return key.replace(/^ban thường trực(?: - |, )(?=ủy ban )/,'ban thường trực ');
 }
 const standard=[province,'Ủy ban nhân dân tỉnh An Giang','Ủy ban MTTQ Việt Nam tỉnh An Giang','Ban Thường trực Ủy ban MTTQ Việt Nam tỉnh An Giang','Ban Thường trực Ủy ban Trung ương MTTQ Việt Nam','Ủy ban Trung ương MTTQ Việt Nam','Ban Chỉ đạo chuyển đổi số Ủy ban MTTQ Việt Nam tỉnh An Giang'];
 const preferred=new Map(standard.map(n=>[identify(n),n]));
 for(const r of records){
  const raw=r.agency;
  if(keys.has(raw))continue;
  const key=identify(raw),name=String(raw||'').normalize('NFC').trim().replace(/\s+/g,' ');
  keys.set(raw,key);
  const old=labels.get(key);
  if(!old||old===old.toUpperCase()&&name!==name.toUpperCase())labels.set(key,preferred.get(key)||name)
 }
 return r=>labels.get(keys.get(r.agency))||''
}
