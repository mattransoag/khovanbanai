'use strict';
$('legacy').href=GAS+'?page=admin';
let fast77=false,reader=false,pro=false;const selected=new Set();
let token='',rows=[],tab='Kho văn bản',timer,working=false;
const say=s=>$('status').textContent=s;
function end(){
 resetScan74();clearTimeout(timer);selected.clear();$('action').value='';$('preview').close();token='';rows=[];page=0;tab='Kho văn bản';
 $('login').hidden=false;$('panel').hidden=$('logout').hidden=true;
 $('editor').close();$('files').value=$('q').value=$('pw').value='';$('ai').checked=false;
 for(const k of ['dashboard','prefs','results','rows','fields','progress','out','stats','pager'])$(k).replaceChildren();
 say('Phiên đã kết thúc. Vui lòng đăng nhập lại.')
}
async function api(action,body={},signal){
 const session=token;
 const res=signal?await uploadRequest({v:7,token,action,...body},signal):await request({v:7,token,action,...body});
 if(session!==token)throw Error('Phiên đã thay đổi.');
 if(res.error){if(res.error.includes('Phiên Admin'))end();throw Error(res.error)}
 if(!('data' in res))throw Error('Cần cập nhật GAS V7.0.');
 return res.data
}
async function run(fn){
 if(working)return;working=true;say('Đang xử lý…');
 try{await fn()}catch(e){say(e.message)}finally{working=false}
}
$('login').onsubmit=e=>{e.preventDefault();run(async()=>{
 const check=await versionPromise||await request(null,'version7').catch(()=>null);
 if(check?.version!==7){$('pw').value='';throw Error('Chưa kết nối được GAS V7. Mật khẩu chưa được gửi. Dùng Quản trị GAS trong lúc chờ cập nhật.')}
 fast77=check.minor>=7;pro=check.minor>=1;
 const user=$('user').value.trim().toLowerCase();
 if(!pro&&user!=='admin')throw Error('Cần cập nhật GAS V7.1 để dùng tài khoản đọc.');
 const password=$('pw').value;$('pw').value='';
 const a=await api('login',{password,user});if(!a.token)throw Error('Không thể đăng nhập.');
 reader=!!a.reader;token=a.token;timer=setTimeout(end,Math.min(120,a.expiresMinutes||30)*60000);
 $('login').hidden=true;$('panel').hidden=$('logout').hidden=false;
 for(const b of $('tabs').children)b.hidden=reader&&!['Kho văn bản','↻ Đồng bộ','Tổng quan'].includes(b.textContent);
 show(location.hash==='#upload'&&!reader?'Tải lên':location.hash==='#personal'||reader?'Kho văn bản':'Tổng quan',true);await load(pro?'Đã đồng bộ danh mục.':'GAS 7.0 đang hoạt động. Cập nhật GAS 7.1 để dùng đủ tính năng.')
})};
$('logout').onclick=()=>{request({v:7,token,action:'logout'}).catch(()=>{});end()};
async function load(msg='Đã đồng bộ danh mục.'){
 rows=await api('list');selected.clear();$('action').value='';render();say(msg)
}
function show(name,initial=false){
 if(working&&!initial)return;
 selected.clear();$('action').value='';$('results').replaceChildren();$('scope').value='';tab=name;page=0;$('q').value='';$('upload').hidden=tab!=='Tải lên';$('tools').hidden=tab!=='Hệ thống';
 if(window.active74)window.active74(name==='Tải lên'?2:4);
 $('documents').hidden=!['Kho văn bản','Thùng rác'].includes(tab);
 $('dashboard').hidden=tab!=='Tổng quan';$('prefs').hidden=tab!=='Cấu hình';
 $('ops').hidden=reader||tab!=='Kho văn bản';
 if(tab==='Cấu hình')run(preferences);
 
 for(const b of $('tabs').children)b.className=b.textContent===tab?'':'light';
 render()
}
for(const label of ['Tổng quan','Kho văn bản','Tải lên','Thùng rác','Hệ thống','Cấu hình'])button($('tabs'),label,()=>show(label));
button($('tabs'),'↻ Đồng bộ',()=>run(()=>load()));
function render(){
 const live=rows.filter(r=>!r.deleted);
 stat([['Trong kho',live.length],['Công khai',live.filter(r=>r.published).length],['Thùng rác',rows.length-live.length]]);
 dashboard(live);updateCount();
 cards(filteredAdmin(),(r,bar)=>{
  if(reader)return;
  if(!r.deleted){
   const chk=node('input','',node('label','Chọn ',bar));chk.type='checkbox';chk.checked=selected.has(r.id);
   chk.onchange=()=>{if(chk.checked)selected.add(r.id);else selected.delete(r.id);updateCount()}
  }
  if(!r.deleted){
   node('small',r.published?'CÔNG KHAI':'NỘI BỘ',bar);
   button(bar,'Chỉnh sửa',()=>run(async()=>{
    const data=await form('Sửa danh mục chính',r,[['agency','Cơ quan'],['type','Loại văn bản',true],['subject','Trích yếu'],['number','Số ký hiệu']],true);
    if(!data){say('Đã hủy.');return}
    await api('edit',{...data,id:r.id,rev:r.rev});await load('Đã lưu danh mục chính.')
   }))
  }
  const verb=r.deleted?'Khôi phục':'Chuyển vào thùng rác';
  button(bar,verb,()=>run(async()=>{
   if(!confirm(verb+' cả tệp Drive và mục trong danh mục? '+(r.number||r.subject))){say('Đã hủy.');return}
   await api(r.deleted?'restore':'delete',{id:r.id});await load(r.deleted?'Đã khôi phục ở chế độ nội bộ.':'Đã chuyển vào thùng rác.')
  }))
 })
}
$('scope').onchange=$('q').oninput=()=>{selected.clear();$('action').value='';page=0;render()};
function form(title,values,fields,pub=false,notice=""){
 return new Promise(resolve=>{
  $('title').textContent=title;$('fields').replaceChildren();
  if(notice)node('p',notice,$('fields')).setAttribute('role','status');
  for(const [key,label,optional] of fields){
   const input=node('input','',node('label',label,$('fields')));input.name=key;if(['old','pass','confirm'].includes(key)){input.type='password';input.autocomplete='new-password'}input.required=!optional;input.value=values[key]||'';input.maxLength=3000
  }
  if(pub){const box=node('input','',node('label','Công khai thông tin và liên kết trên Internet khi lưu ',$('fields')));box.type='checkbox';box.name='published';box.checked=values.published}
  let result=null;
  $('edit').onsubmit=e=>{e.preventDefault();result=Object.fromEntries(new FormData($('edit')));if(pub)result.published=!!result.published;$('editor').close()};
  $('editor').onclose=()=>{resolve(result);$('fields').replaceChildren()};
  $('cancel').onclick=()=>$('editor').close();$('editor').showModal()
 })
}
$('drop').ondragover=e=>e.preventDefault();
$('drop').ondrop=e=>{e.preventDefault();$('files').files=e.dataTransfer.files};
async function uploadRequest(payload,signal){
 let res;
 try{res=await fetch(GAS,{credentials:'omit',cache:'no-store',method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),signal})}
 catch{throw Error('Mất kết nối với Google Apps Script.')}
 if(!res.ok)throw Error('Máy chủ trả về HTTP '+res.status+'.');
 try{return await res.json()}catch{throw Error('Phản hồi không hợp lệ. Kiểm tra triển khai GAS.')}
}
function encode(file){return new Promise((ok,fail)=>{const f=new FileReader();f.onabort=()=>fail(Error('Đã dừng đọc tệp.'));f.onload=()=>ok(f.result.split(',')[1]);f.onerror=()=>fail(Error('Lỗi đọc tệp.'));f.readAsDataURL(file)})}
$('start').insertAdjacentHTML('afterend','<button type="button" id="manualUpload" class="light">Nhập thông tin và tải không dùng Gemini</button>');
$('manualUpload').onclick=()=>{if(!working){$('ai').checked=false;$('start').click()}};
$('start').onclick=()=>run(async()=>{
 const files=[...scanFiles74,...$('files').files],ai=$('ai').checked;
 if(!files.length)throw Error('Hãy chọn tệp trước.');
 const controls=['start','manualUpload','files','ai'].map($);
 controls.forEach(el=>el.disabled=true);
 try{
 $('progress').replaceChildren();let saved=0;
 const meter=node('progress','',$('progress'));meter.max=files.length;meter.value=0;
 const status=node('b','0 / '+files.length,$('progress'));
 const session=token;
 let cursor=0,review=Promise.resolve(),reload=false;
 function reviewOne(open){
  const answer=review.then(()=>session===token?open():null);
  review=answer.catch(()=>null);return answer
 }
 async function worker(){
  while(cursor<files.length&&token===session){
   const f=files[cursor++];
   await processFile(f)
  }
 }
 async function processFile(f){
  const started=Date.now();
  if(!token)return;
  const item=node('p',f.name+' • Đang đọc tệp…',$('progress'));
  async function send(action,data){
   if(session!==token)throw Error('Phiên đã thay đổi.');
   const start=Date.now(), c=new AbortController();
   const stop=button($('progress'),'Dừng chờ • '+f.name,()=>c.abort());
   const tick=()=>{item.textContent=f.name+' • '+(action==='upload'?'Đang gửi và chờ phân loại':'Đang gửi để lưu vào kho')+' • '+Math.floor((Date.now()-start)/1000)+' giây'};
   tick();const interval=setInterval(tick,1000),limit=setTimeout(()=>c.abort(),330000);
   try{return await api(action,data,c.signal)}
   catch(e){throw Error((c.signal.aborted?'Đã dừng chờ.':e.message)+' Đồng bộ và kiểm tra kho trước khi gửi lại để tránh trùng tệp.')}
   finally{clearInterval(interval);clearTimeout(limit);stop.remove()}
  }
  try{
   if(!/\.(pdf|docx?)$/i.test(f.name)||!f.size||f.size>10485760)throw Error('Tệp trống, sai định dạng hoặc quá 10 MB.');
   const file={name:f.name,mimeType:f.type,base64:await encode(f)};
   if(session!==token)return;
   let result=ai?await send('upload',{file}):{needsReview:true};
   const reason=ai&&result.needsReview?(result.aiReason||result.metadata?.aiError||'Gemini chưa điền đủ thông tin. Hãy kiểm tra nhật ký.'):'';
   const trace=typeof result.aiTrace==='string'?result.aiTrace:'';
   if(result.needsReview){
    item.textContent=f.name+" • Chờ nhập thông tin";const meta=await reviewOne(()=>form(f.name,result.metadata||{},[['coQuanBanHanh','Cơ quan'],['tenLoaiVanBan','Loại',true],['soKyHieu','Số ký hiệu'],['ngayBanHanh','Ngày ban hành (dd/mm/yyyy)'],['trichYeu','Trích yếu'],['nguoiKy','Người ký',true]],false,reason));
    if(!meta){item.textContent=f.name+' • Đã bỏ qua'+(reason?' • '+reason:'');return}
    result=await send('manual',{file,meta})
   }
   if(result.ok){
    saved++;
    if(result.added?.id&&result.added.rev){
     rows=[result.added,...rows.filter(r=>r.id!==result.added.id)];
    }else reload=true;
    const idx=scanFiles74.indexOf(f);if(idx>=0){scanFiles74.splice(idx,1);queue74()}}
   item.textContent=f.name+' • '+(result.ok?'Đã lưu'+(result.manual?' thủ công':trace?' • '+trace:''):result.message||'Chưa lưu')
   if(result.ok){
    const detail=result.timing?' • AI '+(result.timing.ai/1000).toFixed(1)+' s • Chờ ghi và lưu '+(result.timing.save/1000).toFixed(1)+' s':'';
    item.textContent+=detail+' • Tổng '+((Date.now()-started)/1000).toFixed(1)+' s';
   }
  }catch(e){item.textContent=f.name+' • '+e.message}finally{meter.value++;status.textContent=meter.value+' / '+files.length+' tệp đã xử lý'}
 }
 await Promise.all(Array.from({length:ai&&fast77&&files.length>1?2:1},worker));
 if(token!==session)return;
 if(saved||files.length>1)$('files').value='';
 $('ai').checked=false;
 const msg='Đã lưu '+saved+'/'+files.length+' tệp.';
 if(token){say(msg);if(saved&&reload)await load(msg);else if(saved){selected.clear();$('action').value='';render()}}
 }finally{controls.forEach(el=>el.disabled=false)}
});
const output=text=>node('p',text,$('out'));
for(const action of ['health','backup','logs','folders','folder'])$(action).onclick=()=>run(async()=>{
 $('out').replaceChildren();
 if(action==='backup'&&!confirm('Tạo bản sao toàn bộ bảng tính trong Drive? Bản sao không gồm tệp đính kèm.')){say('Đã hủy.');return}
 const name=action==='folder'?prompt('Tên thư mục mới trong kho')?.trim():'';
 if(action==='folder'&&!name){say('Đã hủy.');return}
 const d=await api(action,{name});
 if(action==='health')output('Sheets '+(d.sheet?'✓':'✗')+' · Drive '+(d.drive?'✓':'✗')+' · Khóa Gemini '+(d.geminiKey?'đã đặt':'chưa đặt'));
 if(action==='backup')link($('out'),'Mở bản sao bảng tính ↗',d);
 if(action==='logs'){if(!d.length)output('Chưa có nhật ký.');for(const row of d)output(row.join(' · '))}
 if(action==='folders')for(const dir of [d.root,...d.folders]){link(output(''),dir.name,dir.url);for(const child of dir.children||[])link(output('↳ '),child.name,child.url)}
 if(action==='folder')output(d.created?'Đã tạo thư mục.':'Thư mục đã tồn tại.');
 say('Đã hoàn tất.')
});

