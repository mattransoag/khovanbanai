$('legacy').href=GAS;
let rows=[],fav=false,busy=false,ready=false,stars=new Set();
try{stars=new Set(JSON.parse(localStorage.getItem('kv7')||'[]'))}catch{}
const filters=['agency','type','year'];
function render(){
 if(!ready)return;
 const hits=rows.filter(r=>(!fav||stars.has(r.id))&&filters.every(k=>!$(k).value||$(k).value===r[k])&&matches(r));
 $('count').textContent=hits.length+' kết quả';
 stat([['Văn bản',rows.length],['Cơ quan',new Set(rows.map(r=>r.agency).filter(Boolean)).size],['Đã lưu',rows.filter(r=>stars.has(r.id)).length]]);
 cards(hits,(r,bar)=>button(bar,stars.has(r.id)?'★ Bỏ lưu':'☆ Lưu',()=>{
  if(stars.has(r.id))stars.delete(r.id);else stars.add(r.id);
  try{localStorage.setItem('kv7',JSON.stringify([...stars]))}catch{}render()
 }));
}
function refresh(){page=0;render()}
function mode(saved){fav=saved;$('all').className=fav?'light':'';$('saved').className=fav?'':'light';refresh()}
$('all').onclick=()=>mode(false);$('saved').onclick=()=>mode(true);
$('reset').onclick=()=>{for(const k of [...filters,'q'])$(k).value='';mode(false)};
$('find').onsubmit=e=>{e.preventDefault();if(!ready)load();else refresh()};
$('q').oninput=refresh;filters.forEach(k=>$(k).onchange=refresh);
async function load(retry=true){
 if(busy)return;busy=true;$('reload').disabled=true;$('status').textContent='Đang cập nhật…';
 try{
  const data=await request();if(!Array.isArray(data))throw Error('Chưa có API danh mục. Hãy mở kho gốc.');
  rows=data;ready=true;
  for(const k of filters){const s=$(k),v=s.value;s.length=1;
   const opts=[...new Set(rows.map(r=>r[k]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'vi'));
   if(k==='year')opts.reverse();for(const item of opts)s.add(new Option(item,item));if(opts.includes(v))s.value=v}
  $('status').textContent='Đã đồng bộ lúc '+new Date().toLocaleTimeString('vi-VN');render()
 }catch(e){$('status').textContent=(ready?'Đang xem bản cũ. ':'')+e.message;if(retry)setTimeout(()=>load(false),8000)}
 finally{busy=false;$('reload').disabled=false}
}
$('reload').onclick=()=>load();window.addEventListener('online',()=>load());setInterval(()=>{if(!document.hidden)load(false)},180000);load();
