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
 const pages=Math.ceil(rows.length/12);page=Math.max(0,Math.min(page,pages-1));
 if(!rows.length)node('p','Chưa có văn bản phù hợp.',list);
 for(const r of rows.slice(page*12,page*12+12)){
  const a=node('article','',list);
  node('small',[r.number,r.type,r.date].filter(Boolean).join('   ·   '),a);
  node('h3',r.subject||r.fileName||'Văn bản',a);node('p',r.agency,a);
  const bar=node('div','',a);bar.className='line';
  if(!r.deleted&&/^[\w-]+$/.test(r.id))link(bar,'Xem tệp ↗','https://drive.google.com/file/d/'+r.id+'/view');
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
