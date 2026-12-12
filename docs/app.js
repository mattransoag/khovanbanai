document.querySelector('#direct').href=GAS;
const el=s=>document.querySelector(s), [type,year]=document.querySelectorAll('select'), q=el('input');
let rows=[],page=0;
el('#old').href=GAS;
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
function render(){
 const words=norm(q.value.trim()).split(/\s+/);
 const hits=rows.filter(r=>(!type.value||r.type===type.value)&&(!year.value||r.year===year.value)&&words.every(w=>r.key.includes(w)));
 el('#status').textContent=hits.length+' văn bản công khai';
 el('#list').replaceChildren();
 for(const r of hits.slice(page*12,page*12+12)){
  const card=document.createElement('article');
  const add=(tag,t)=>{const n=document.createElement(tag);n.textContent=t;card.append(n);return n};
  add('b',[r.number,r.date].filter(Boolean).join(' · '));add('h3',r.subject||r.type);add('div',r.agency);
  if(/^[\w-]+$/.test(r.id)&&r.id)add('a','Xem văn bản ↗').href='https://drive.google.com/file/d/'+r.id+'/view';
  el('#list').append(card);
 }
 el('nav').hidden=hits.length<=12; el('span').textContent=(page+1)+' / '+Math.ceil(hits.length/12);
 el('#prev').disabled=!page;el('#next').disabled=(page+1)*12>=hits.length;
}
function refresh(){page=0;render()}
el('#prev').onclick=()=>{page--;render()};el('#next').onclick=()=>{page++;render()};
el('#reset').onclick=()=>{q.value=type.value=year.value='';refresh()};
type.onchange=year.onchange=refresh;
el('form').onsubmit=e=>{e.preventDefault();refresh()};
function enable(on){document.querySelectorAll('input,select,button').forEach(b=>b.disabled=!on)}
enable(false);
fetch(GAS+'?api=publicV1',{credentials:'omit',signal:AbortSignal.timeout(18000)}).then(r=>r.json()).then(data=>{
 if(!Array.isArray(data))throw Error();
 rows=data.map(r=>({...r,key:norm([r.subject,r.number,r.type,r.agency,r.date].join(' '))}));
 for(const [select,k] of [[type,'type'],[year,'year']])for(const v of [...new Set(rows.map(r=>r[k]).filter(Boolean))].sort())select.add(new Option(v,v));
 if(rows.length){el('#gateway').hidden=true;el('#search').hidden=false}enable(true);refresh()
}).catch(()=>{el('#status').textContent='Danh mục công khai chưa kết nối. Có thể tra cứu tại kho gốc.';enable(false)});
