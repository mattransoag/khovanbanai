'use strict';
const admin74=!!$('panel');
const paths74=[
 'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 'M12 20V4M5 11l7-7 7 7',
 'M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-5-7 5Z',
 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2'
];
function active74(n){
 Array.from($('dock').children).forEach((b,i)=>{if(i===n)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})
}
function route74(i){
 if(admin74&&working){say('Vui lòng chờ thao tác hiện tại hoàn tất.');return}
 if(admin74&&token){
  if(i===2&&reader){say('Tài khoản chỉ đọc không được tải tệp lên.');return}
  if(i===2||i===4||i===1){
   show(i===2?'Tải lên':'Kho văn bản');active74(i);
   if(i===1)$('q').focus();else $('panel').scrollIntoView();return
  }
  if((scanFiles74.length||$('files').files.length||$('pages').children.length)&&!confirm('Rời trang sẽ bỏ các tệp đang chờ. Tiếp tục?'))return;
 }
 if(i===2||i===4){
  const hash=i===2?'#upload':'#personal';
  if(!admin74){location.href='admin.html'+hash;return}
  location.hash=hash;active74(i);$('login').scrollIntoView();$('pw').focus();say(i===2?'Đăng nhập quản trị để tải tệp hoặc quét tài liệu.':'Đăng nhập để xem kho văn bản được cấp quyền.');return
 }
 if(admin74){location.href='index.html'+(i===1?'#search':i===3?'#saved':'');return}
 $('reset').click();active74(i);
 if(i===0)window.scrollTo({top:0,behavior:'smooth'});
 if(i===1){$('q').focus();$('find').scrollIntoView({block:'center'})}
 if(i===3){mode(true);$('saved').scrollIntoView({block:'center'})}
}
['Trang chủ','Tra cứu','Tải lên','Đã lưu','Cá nhân'].forEach((s,i)=>{
 const b=button($('dock'),'',()=>route74(i),'');
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');path.setAttribute('d',paths74[i]);svg.append(path);b.append(svg);node('span',s,b)
});
active74(admin74?(location.hash==='#upload'?2:4):location.hash==='#saved'?3:location.hash==='#search'?1:0);
async function share74(r,b){
 const url=new URL('index.html#'+r.id,location.href).href;
 if(navigator.share){
  try{await navigator.share({url,title:r.number||'Kho văn bản CĐS MTTQ An Giang',text:r.subject||r.number||'Văn bản'});return}
  catch(e){if(e.name==='AbortError')return}
 }
 await copy73(b,url)
}
function speak74(text,btn){
 const engine=window.speechSynthesis;
 if(engine.speaking){engine.cancel();btn.textContent='Đọc trích yếu';return}
 const speech=new SpeechSynthesisUtterance(text);
 speech.lang='vi-VN';const voice=engine.getVoices().find(v=>v.lang.startsWith('vi'));if(voice)speech.voice=voice;
 speech.onend=()=>btn.textContent='Đọc trích yếu';speech.onerror=()=>btn.textContent='Thử đọc lại';
 btn.textContent='Dừng đọc';engine.speak(speech)
}
const Rec74=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!admin74&&Rec74){
 const voice=$('voice');voice.hidden=false;let rec;
 voice.onclick=()=>{
  if(rec){rec.stop();return}
  try{
   rec=new Rec74();rec.lang='vi-VN';rec.interimResults=false;
   rec.onresult=e=>{$('q').value=e.results[0][0].transcript;refresh()};
   rec.onend=()=>{voice.textContent='Giọng nói';rec=null};
   rec.onerror=e=>notify73(e.error==='not-allowed'?'Chưa được phép dùng micrô. Anh có thể nhập từ khóa.':'Không nhận được giọng nói. Vui lòng thử lại.');
   rec.start();voice.textContent='Dừng nghe'
  }catch{rec=null;voice.textContent='Giọng nói';notify73('Thiết bị chưa hỗ trợ nhận dạng giọng nói.')}
 }
}
const dark74=matchMedia('(prefers-color-scheme: dark)');
function follow74(){try{if(!localStorage.kvTheme)theme(dark74.matches)}catch{theme(dark74.matches)}}
follow74();dark74.addEventListener?.('change',follow74);
const standalone74=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
if(!admin74&&!standalone74&&$('install').hidden){
 $('install').hidden=false;$('install').onclick=()=>$('tips').showModal()
}
$('closeTips').onclick=()=>$('tips').close();
if(admin74&&location.hash==='#upload')say('Đăng nhập quản trị để tải tệp hoặc quét tài liệu.');
if(admin74)window.addEventListener('pageshow',e=>{if(e.persisted&&token)end()});
