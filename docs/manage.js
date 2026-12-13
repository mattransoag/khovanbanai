const effects=['Chưa xác minh','Còn hiệu lực','Hết hiệu lực','Hết hiệu lực một phần','Được sửa đổi, bổ sung','Được thay thế'];
function updateCount(){
 const n=selected.size,kind=$('action').value;
 $('picked').textContent=n+' đã chọn';
 $('apply').disabled=!n||!kind;
 $('apply').textContent=kind==='publish'?'Công khai '+n+' văn bản':'Thực hiện';
}
$('action').onchange=updateCount;
function filteredAdmin(){return rows.filter(r=>r.deleted===(tab==='Thùng rác')&&matches(r)&&(!$('scope').value||r.published===($('scope').value==='yes')))}
function dashboard(live){
 const agencyLabel=typeof agencyGroups78==='function'?agencyGroups78(live):r=>r.agency;
 const d=$('dashboard');d.replaceChildren();if(tab!=='Tổng quan')return;
 node('h2','Tổng quan kho',d);
 const missing=live.filter(r=>!r.number||!r.date||!r.subject||!r.agency).length;
 const unchecked=live.filter(r=>!r.effect||r.effect==='Chưa xác minh').length;
 node('p',missing+' văn bản thiếu thông tin chính · '+unchecked+' văn bản chưa xác minh hiệu lực',d).className='warning73';
 if(!reader){
  const health=node('div','',d);health.className='line';
  const check=button(health,'Kiểm tra dịch vụ',async()=>{
   check.disabled=true;
   try{
    const h=await api('health');
    check.textContent='Sheets '+(h.sheet?'✓':'✗')+' · Drive '+(h.drive?'✓':'✗')+' · Gemini '+(h.geminiKey?'đã đặt khóa':'thiếu khóa');
   }catch(e){check.textContent='Thử lại';say(e.message)}finally{check.disabled=false}
  });
  node('small','Thử phản hồi Gemini trong Cấu hình',health);
 }
 for(const [key,label] of [['agency','Cơ quan ban hành'],['year','Năm ban hành']]){
  const counts=new Map();
  for(const r of live){const v=(key==='agency'?agencyLabel(r):r[key])||'Chưa xác định';counts.set(v,(counts.get(v)||0)+1)}
  node('h3',label,d);
  for(const [name,n] of [...counts].sort((a,b)=>b[1]-a[1]).slice(0,6)){
   node('p',name+' · '+n,d);const bar=node('meter','',d);bar.max=live.length;bar.value=n
  }
 }
 node('h3','Văn bản gần đây',d);if(!live.length)node('p','Chưa có văn bản.',d);
 for(const r of live.slice(0,5))button(node('p','',d),[r.number,r.subject].filter(Boolean).join(' · '),()=>preview71(r))
}
$('choose').onclick=()=>{for(const r of filteredAdmin())selected.add(r.id);render()};
$('clear').onclick=()=>{selected.clear();render()};
function choose71(title,options){
 return new Promise(resolve=>{
  const dialog=node('dialog','',document.body);node('h3',title,dialog);
  const select=node('select','',dialog);for(const [val,label] of options)select.add(new Option(label,val));
  let result=null;button(dialog,'Chọn',()=>{result=select.value;dialog.close()},'');button(dialog,'Hủy',()=>dialog.close());
  dialog.onclose=()=>{dialog.remove();resolve(result)};dialog.showModal()
 })
}
$('apply').onclick=()=>run(async()=>{
 const kind=$('action').value,items=filteredAdmin().filter(r=>selected.has(r.id)),n=items.length,out=$('results');out.replaceChildren();
 const cancel=()=>say('Đã hủy.');
 if(!kind)throw Error('Hãy chọn tác vụ.');
 if(!n)throw Error('Hãy chọn văn bản trước.');
 if(kind==='export'){excel71(items);return say('Đã xuất Excel.')}
 if(kind==='download'){
  if(n>10)throw Error('Chọn tối đa 10 tệp mỗi lần.');
  if(!confirm('Yêu cầu tải '+n+' tệp từ Drive? Trình duyệt có thể yêu cầu cho phép tải nhiều tệp.'))return cancel();
  for(const r of items){const a=node('a',r.number||r.id,node('p','',out));a.href='https://drive.google.com/uc?export=download&id='+encodeURIComponent(r.id);a.target='_blank';a.rel='noopener';a.click()}
  return say('Nếu trình duyệt chặn, dùng các liên kết bên dưới.')
 }
 if(!pro)throw Error('Cần cập nhật GAS V7.1 để sử dụng tác vụ này.');
 if(['ai','check','text'].includes(kind)){
  if(n>(kind==='ai'?1:10))throw Error(kind==='ai'?'Chọn một văn bản để hỏi AI.':'Chọn tối đa 10 văn bản một lượt.');
  const query=kind==='text'?prompt('Từ khóa cần tìm trong nội dung tệp (Drive API)'):'';
  const question=kind==='ai'?prompt('Câu hỏi về tệp đã chọn','Tóm tắt nội dung, nhiệm vụ và thời hạn'):'';
  if(kind==='text'&&!query||kind==='ai'&&(!question||!confirm('Gửi tài liệu này và câu hỏi đến Gemini? Chỉ tiếp tục với dữ liệu được phép.')))return cancel();
  const answers=await api('inspect',{kind,question,query,ids:items.map(r=>r.id)});
  answers.forEach((a,i)=>{node('b',items[i].number||items[i].subject,out);node('p',a,out)});return say('Đã xử lý. Đối chiếu kết quả với bản gốc.')
 }
 let value='',folder='',label=$('action').selectedOptions[0].textContent;
 if(kind==='effect'){value=await choose71('Hiệu lực đã kiểm chứng',effects.map(v=>[v,v]));if(!value)return cancel();label+=' • '+value}
 if(kind==='move'){
  const folders=(await api('folders')).folders;
  if(!folders.length)throw Error('Chưa có thư mục đích.');
  folder=await choose71('Thư mục đích',folders.map(r=>[r.id,r.name]));if(!folder)return cancel();
  label+=' • '+folders.find(r=>r.id===folder).name+' (quyền kế thừa có thể thay đổi)'
 }
 if(kind!=='publish'&&!confirm(label+' cho '+n+' văn bản đã chọn?'))return cancel();
 let done=0;
 try{
  for(let i=0;i<n;i+=50){
   const batch=items.slice(i,i+50).map(({id,rev})=>({id,rev}));
   done+=await api('batch',{items:batch,kind,value,folder});say('Đã xử lý '+done+'/'+n)
  }
 }catch(e){throw Error(e.message+' Đã xác nhận '+done+'/'+n+'. Hãy đồng bộ lại trước khi tiếp tục.')}
 await load('Đã xử lý '+done+'/'+n+' văn bản.')
});
async function preferences(){
 const d=$('prefs');d.replaceChildren();
 if(!pro){node('p','Cập nhật Code.gs V7.1 để mở trung tâm cấu hình. Các chức năng V7.0 vẫn dùng được.',d);return say('GAS đang ở V7.0.')}
 const cfg=await api('settings');cfg.unit=unit72(cfg.unit);const f=node('form','',d);
 const group=t=>node('h3',t,f);
 function field(key,label,type='text'){
  const i=node('input','',node('label',label+' ',f));i.type=type;i.name=key;
  if(type==='checkbox')i.checked=!!cfg[key];else if(type!=='password')i.value=cfg[key]||'';
  if(type==='number'){i.min=1;i.max=key==='session'?120:60;i.required=true}
  if(type==='password')i.autocomplete='new-password'
 }
 group('Nhận diện và hiển thị');
 field('site','Tên hệ thống');field('unit','Đơn vị');field('logo','Logo HTTPS (để trống dùng MTTQ)','url');field('banner','Ảnh nền HTTPS','url');field('color','Màu chủ đạo','color');field('size','Số mục mỗi trang','number');field('footer','Chân trang');field('contact','Liên hệ');field('stats','Hiện thống kê','checkbox');field('rename','Tự đặt tên tệp','checkbox');
 group('Đồng bộ và trí tuệ nhân tạo');
 field('minutes','Đồng bộ sau mỗi (phút)','number');field('session','Thời gian phiên mới (phút)','number');field('model','Mô hình Gemini');field('key','Khóa API mới (trống để giữ nguyên)','password');field('ai','Cho phép Gemini','checkbox');
 node('p','Lượt gọi từ V7.1 • '+cfg.calls+'  |  Lỗi • '+cfg.errors,f);
 const line=node('div','',f);line.className='line';node('button','Lưu cấu hình',line);
 f.onsubmit=e=>{e.preventDefault();run(async()=>{
  const config=Object.fromEntries(new FormData(f));for(const k of ['ai','rename','stats'])config[k]=f.elements[k].checked;
  const next=await api('config',{config});f.elements.key.value='';applyConfig(next);$('ai').disabled=!next.ai;if(!next.ai)$('ai').checked=false;
  say('Đã lưu cấu hình. Tải lại trang tra cứu để xem.')
 })};
 button(line,'Thử Gemini',()=>run(async()=>say('Gemini • '+await api('testAI'))));
 node('h3','Kết nối, tài khoản và sao lưu',d);node('p','Địa chỉ GAS được cố định trong docs/config.js trên GitHub.',d);
 const bar=node('div','',d);bar.className='line';
 const action=(label,fn)=>button(bar,label,()=>run(fn));
 action('Sheets và Drive',async()=>{
  const v=await form('Liên kết lưu trữ',cfg,[['sheet','Google Sheets'],['folder','Thư mục Drive']]);
  if(!v||!confirm('Chuyển nguồn dữ liệu và khởi tạo cấu trúc trên nguồn mới? Không di chuyển dữ liệu cũ.'))return say('Đã hủy.');
  await api('links',v);Object.assign(cfg,v);await load('Đã chuyển nguồn dữ liệu.')
 });
 action('Đổi mật khẩu',async()=>{
  const v=await form('Đổi mật khẩu',{},[['old','Mật khẩu hiện tại'],['pass','Mật khẩu mới (tối thiểu 12 ký tự)'],['confirm','Nhập lại']]);
  if(!v)return say('Đã hủy.');if(v.pass!==v.confirm)throw Error('Mật khẩu không khớp.');
  await api('password',v);$('logout').click()
 });
 action(cfg.backup?'Tắt sao lưu tuần':'Bật sao lưu tuần',async()=>{
  if(!confirm('Thay đổi lịch sao lưu bảng tính vào Chủ nhật, khoảng 3 giờ sáng giờ Việt Nam? Bản sao lưu trong Drive cho đến khi tự dọn.'))return say('Đã hủy.');
  await api('schedule',{enable:!cfg.backup});await preferences()
 });
 action('Cấp / đặt lại quyền đọc',async()=>{
  const v=await form('Tài khoản chỉ đọc',{},[['user','Tên đăng nhập (3–45 ký tự)'],['pass','Mật khẩu (từ 12 ký tự)'],['unit','Cơ quan ban hành chính xác (trống = toàn kho)',true]]);
  if(!v||!confirm('Cấp hoặc đặt lại quyền đọc cho '+v.user+' • '+(v.unit||'Tất cả văn bản nội bộ')+'?'))return say('Đã hủy.');
  await api('account',v);await preferences()
 });
 const users=await api('accounts');for(const u of users)button(node('p',u.name+' · '+(u.unit||'Toàn kho')+' ',d),'Thu hồi',()=>run(async()=>{if(!confirm('Thu hồi '+u.name+'?'))return say('Đã hủy.');await api('account',{user:u.name,remove:true});await preferences()}));
 say('Cấu hình hiện tại'+(cfg.gasVersion?' • GAS '+cfg.gasVersion:' • GAS chưa báo phiên bản'))
}
const versionPromise=request(null,'version7').then(c=>{if(c.config){applyConfig(c.config);$('ai').disabled=!c.config.ai}return c}).catch(()=>null);
