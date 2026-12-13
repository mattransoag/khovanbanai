$('legacy').href=GAS;
let recent74=false,seen74=read73('viewed'),rows=[],fav=false,busy=false,ready=false,stars=new Set();
try{stars=new Set(JSON.parse(localStorage.getItem('kv7')||'[]'))}catch{}
let agency78=r=>r.agency;
function facet78(r,k){return k==='agency'?agency78(r):r[k]}
const filters=['agency','type','year','field','effect'];
const pins=new Set(read73('pins')),index73=new WeakMap();
let history73=read73('history'),opened='';
function read73(key){try{const a=JSON.parse(localStorage.getItem('kv73'+key));return Array.isArray(a)?a:[]}catch{return []}}
function write73(key,v){try{localStorage.setItem('kv73'+key,JSON.stringify([...v]))}catch{}}
function date73(value){
 const m=String(value||'').trim().match(/^(\d{1,4})[.\/-](\d{1,2})[.\/-](\d{1,4})(?:\s|$)/);
 if(!m)return '';
 let [y,mo,d]=m[1].length===4?[m[1],m[2],m[3]]:[m[3],m[2],m[1]];
 const iso=[y,mo.padStart(2,'0'),d.padStart(2,'0')].join('-');
 const t=Date.parse(iso);return y.length===4&&Number.isFinite(t)&&new Date(t).toISOString().startsWith(iso)?iso:''
}
function near73(a,b){
 if(a===b)return true;
 if(a.length<4||Math.abs(a.length-b.length)>1||/\d/.test(a+b))return false;
 let i=0,j=0,d=0;
 while(i<a.length&&j<b.length){
  if(a[i]===b[j]){i++;j++;continue}
  if(++d>1)return false;
  if(a.length===b.length&&a[i]===b[j+1]&&a[i+1]===b[j]){i+=2;j+=2;continue}
  if(a.length>=b.length)i++;if(b.length>=a.length)j++
 }
 return d+a.length-i+b.length-j<=1
}
function info73(r){
 if(!index73.has(r)){
  const text=norm([r.subject,r.number,r.agency,agency78(r),agency78(r).replace(/MTTQ/g,'Mặt trận Tổ quốc'),r.field,r.type,r.date].join(' '));
  index73.set(r,{text,date:date73(r.date),tokens:text.split(/[^a-z0-9]+/).filter(Boolean)})
 }
 return index73.get(r)
}
function highlight73(el,terms){
 if(!terms.length)return;
 const raw=el.textContent,txt=norm(raw);if(txt.length!==raw.length)return;
 const parts=[];for(const term of terms){
  for(let i=txt.indexOf(term);i>=0;i=txt.indexOf(term,i+term.length))parts.push([i,i+term.length])
 }
 if(!parts.length)return;
 el.replaceChildren();let pos=0;
 for(const [i,j] of parts.sort((a,b)=>a[0]-b[0]||b[1]-a[1])){
  if(i<pos)continue;el.append(raw.slice(pos,i));node('mark',raw.slice(i,j),el);pos=j
 }
 el.append(raw.slice(pos))
}
function suggestions73(hits){
 const list=$('suggest');list.replaceChildren();
 for(const v of history73)list.append(new Option('Gần đây',v));
 const seen=new Set();
 for(const r of hits){
  const value=r.number||r.subject;
  if(!value||seen.has(value))continue;
  list.append(new Option(r.subject,value));seen.add(value);if(seen.size>=10)break
 }
}
function notify73(message){$('notice').hidden=!message;$('notice').textContent=message}
async function copy73(btn,value){
 try{await navigator.clipboard.writeText(value);const old=btn.textContent;btn.textContent='Đã sao chép';setTimeout(()=>btn.textContent=old,1800)}
 catch{prompt('Sao chép nội dung',value)}
}
function open73(){
 const id=location.hash.slice(1);
 if(!ready||!id||id===opened)return;opened=id;
 if(id==='saved'){mode(true);return}
 if(id==='search'){$('q').focus();return}
 const doc=rows.find(r=>r.id===id);
 if(doc)preview71(doc);else notify73('Văn bản không có trong danh mục công khai hiện tại.')
}
window.addEventListener('hashchange',()=>{opened='';open73()});
function render(){
 if(!ready)return;
 const from=$('fromDate').value,to=$('toDate').value,order=$('sort').value;
 const terms=norm($('q').value.trim()).split(/\s+/).filter(Boolean);
 const hits=window.filtered=rows.filter(r=>{
  if(recent74&&!seen74.includes(r.id)||fav&&!stars.has(r.id)||filters.some(k=>$(k).value&&$(k).value!==facet78(r,k)))return false;
  const i=info73(r);
  if((from||to)&&(!i.date||i.date<from||to&&i.date>to))return false;
  return terms.every(t=>i.text.includes(t)||$('fuzzy').checked&&i.tokens.some(w=>near73(t,w)))
 });
 notify73(to&&from>to?'Ngày bắt đầu phải trước hoặc trùng ngày kết thúc.':'');
 if(order==='default'||!order)hits.sort((a,b)=>Number(pins.has(b.id))-Number(pins.has(a.id)));
 if(order==='asc'||order==='desc')hits.sort((a,b)=>{
  const x=info73(a).date,y=info73(b).date;
  return x&&y?x.localeCompare(y)*(order==='asc'?1:-1):Number(!!y)-Number(!!x)
 });
 if(recent74)hits.sort((a,b)=>seen74.indexOf(a.id)-seen74.indexOf(b.id));
 suggestions73(hits);
 $('count').textContent=hits.length+' kết quả';
 stat([['Văn bản',rows.length],['Cơ quan',new Set(rows.map(agency78).filter(Boolean)).size],['Đã lưu',rows.filter(r=>stars.has(r.id)).length]]);
 const today=new Date(Date.now()+7*3600000).toISOString().slice(0,10);
 cards(hits,(r,bar)=>{
  const age=(Date.parse(today)-Date.parse(info73(r).date))/86400000;
  if(age>=0&&age<7)node('small','Mới ban hành',bar).className='new73';
  if(terms.length)for(const el of bar.parentElement.querySelectorAll('h3,p,small:not(.new73)'))highlight73(el,terms);
  button(bar,stars.has(r.id)?'★ Bỏ lưu':'☆ Lưu',()=>{
   if(stars.has(r.id))stars.delete(r.id);else stars.add(r.id);
   try{localStorage.setItem('kv7',JSON.stringify([...stars]))}catch{}render()
  });
  button(bar,pins.has(r.id)?'Bỏ ghim':'Ghim',()=>{
   if(pins.has(r.id))pins.delete(r.id);else pins.add(r.id);
   write73('pins',pins);$('sort').value='default';refresh()
  });
  button(bar,'Trích dẫn',e=>copy73(e.currentTarget,[r.agency,[r.type,r.number].filter(Boolean).join(' '),r.date,r.subject].filter(Boolean).join(', ')));
  button(bar,'Chia sẻ',e=>share74(r,e.currentTarget))
 });
}
function refresh(){page=0;render()}
function mode(saved,recent=false){recent74=recent;fav=saved;
 $('history74').className=recent?'':'light';$('erase74').hidden=!recent;
 if(window.active74)window.active74(saved?3:0);
 $('all').className=fav||recent?'light':'';$('saved').className=fav?'':'light';refresh()}
$('history74').onclick=()=>mode(false,true);
$('erase74').onclick=()=>{seen74=[];write73('viewed',seen74);refresh()};
$('all').onclick=()=>mode(false);$('saved').onclick=()=>mode(true);
$('reset').onclick=()=>{$('sort').value='default';$('fuzzy').checked=false;for(const k of [...filters,'q','fromDate','toDate'])$(k).value='';mode(false)};
$('find').onsubmit=e=>{e.preventDefault();const q=$('q').value.trim();if(q){history73=[q,...history73.filter(v=>v!==q)].slice(0,5);write73('history',history73)}if(!ready)load();else refresh()};
$('q').oninput=refresh;[...filters,'fromDate','toDate','sort','fuzzy'].forEach(k=>$(k).onchange=refresh);
$('clearHistory').onclick=()=>{history73=[];write73('history',[]);suggestions73(window.filtered||[]);notify73('Đã xóa lịch sử tìm kiếm trên thiết bị này.')};
async function load(retry=true){
 if(busy)return;busy=true;$('reload').disabled=true;$('status').textContent='Đang cập nhật…';
 try{
  const pack=await request(null,'publicV1&ui=71');
  const data=Array.isArray(pack)?pack:pack.rows;
  if(pack.config)applyConfig(pack.config);
  if(!Array.isArray(data))throw Error('Chưa có API danh mục. Hãy mở kho gốc.');
  rows=data;ready=true;window.hasPublic=rows.length>0;
  agency78=typeof agencyGroups78==='function'?agencyGroups78(rows):r=>r.agency;
  for(const k of filters){const s=$(k),v=s.value;s.length=1;
   const opts=[...new Set(rows.map(r=>facet78(r,k)).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'vi'));
   if(k==='year')opts.reverse();for(const item of opts)s.add(new Option(item,item));if(opts.includes(v))s.value=v}
  $('status').textContent='Đã đồng bộ lúc '+new Date().toLocaleTimeString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'});render();open73()
 }catch(e){if(!ready)$('rows').replaceChildren();$('status').textContent=(ready?'Đang xem bản cũ. ':'')+e.message;if(retry)setTimeout(()=>load(false),8000)}
 finally{clearTimeout(window.auto);window.auto=setTimeout(tick,settings.minutes*60000);busy=false;$('reload').disabled=false}
}
$('reload').onclick=()=>load();window.addEventListener('online',()=>load());function tick(){if(!document.hidden)load(false);else window.auto=setTimeout(tick,60000)}
$('excel').onclick=()=>excel71(window.filtered||[]);
$('view').onclick=()=>{$('view').textContent=$('rows').classList.toggle('table')?'▤ Dạng thẻ':'☷ Dạng bảng'};
load();
