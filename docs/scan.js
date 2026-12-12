'use strict';
// A4 pages with JPEG streams, offsets measured in bytes.
function pdf74(pages){
 const enc=new TextEncoder(),chunks=[],offsets=[0];let total=0;
 function add(value){const bytes=typeof value==='string'?enc.encode(value):value;chunks.push(bytes);total+=bytes.length}
 function obj(id,body){offsets[id]=total;add(id+' 0 obj\n'+body)}
 add('%PDF-1.4\n%âãÏÓ\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
 obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>\nendobj\n');
 pages.forEach(({w,h,jpg},i)=>{
  const id=3+i*3,W=w>h?842:595,H=w>h?595:842,scale=Math.min((W-24)/w,(H-24)/h);
  const a=(w*scale).toFixed(2),b=(h*scale).toFixed(2);
  const draw='q\n'+a+' 0 0 '+b+' '+((W-a)/2).toFixed(2)+' '+((H-b)/2).toFixed(2)+' cm\n/Photo Do\nQ\n';
  obj(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /XObject << /Photo '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>\nendobj\n');
  obj(id+1,'<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.byteLength+' >>\nstream\n');
  add(jpg);add('\nendstream\nendobj\n');
  obj(id+2,'<< /Length '+enc.encode(draw).length+' >>\nstream\n'+draw+'endstream\nendobj\n')
 });
 const xref=total;
 add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 for(const n of offsets.slice(1))add(String(n).padStart(10,'0')+' 00000 n \n');
 add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
 return new Blob(chunks,{type:'application/pdf'})
}
function scanner74(){
 let pages=[],epoch=0,pdf=null;
 const tell=s=>$('scanStatus').textContent=s;
 function draw(){
  if(pdf)URL.revokeObjectURL(pdf);pdf=null;$('pdfLink').hidden=true;
  $('pages').replaceChildren();$('makePdf').disabled=!pages.length;
  pages.forEach((p,i)=>{
   const box=node('div','',$('pages')),img=node('img','',box);img.src=p.url;img.alt='Trang '+(i+1);
   button(box,'Xóa trang '+(i+1),()=>{URL.revokeObjectURL(p.url);pages.splice(i,1);draw()})
  });tell(pages.length?pages.length+' trang · Kiểm tra thứ tự trước khi tạo PDF.':'Chưa chọn ảnh.')
 }
 window.clearScanner74=()=>{epoch++;for(const p of pages)URL.revokeObjectURL(p.url);pages=[];draw();$('pdfLink').removeAttribute('href');$('pdfName').value='';$('camera').disabled=$('photos').disabled=false};
 async function receive(e){
  const files=[...e.target.files];e.target.value='';const job=epoch;
  $('camera').disabled=$('photos').disabled=true;$('makePdf').disabled=true;
  let failed=0;
  for(const f of files){
   if(job!==epoch)return;
   const url=URL.createObjectURL(f);const canvas=document.createElement('canvas');
   try{
    if(pages.length>=24){failed++;continue}
    tell('Đang xử lý ảnh trên thiết bị…');
    const img=new Image();img.src=url;await img.decode();
    const scale=Math.min(1,2100/Math.max(img.naturalWidth,img.naturalHeight));
    const w=canvas.width=Math.round(img.naturalWidth*scale),h=canvas.height=Math.round(img.naturalHeight*scale);
    const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(img,0,0,w,h);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.84));
    const jpg=new Uint8Array(await blob.arrayBuffer());if(job!==epoch)return;
    if(pages.reduce((sum,p)=>sum+p.jpg.length,0)+jpg.length>10380000){failed++;continue}
    pages.push({w,h,jpg,url:URL.createObjectURL(blob)})
   }catch{failed++}finally{canvas.width=canvas.height=1;URL.revokeObjectURL(url)}
  }
  if(job!==epoch)return;
  $('camera').disabled=$('photos').disabled=false;draw();
  if(failed)tell(failed+' ảnh chưa được thêm. Dùng JPEG/PNG, tối đa 24 trang và dưới 10 MB.')
 }
 $('camera').onchange=$('photos').onchange=receive;
 $('makePdf').onclick=()=>{
  if(!pages.length||working)return;
  const blob=pdf74(pages);
  if(blob.size>10485760)return tell('PDF quá 10 MB. Hãy giảm số trang.');
  const name=($('pdfName').value.trim().replace(/\.pdf$/i,'').replace(/[\\/:*?"<>|]/g,'-')||'Van-ban-'+new Date().toISOString().slice(0,10))+'.pdf';
  if(pdf)URL.revokeObjectURL(pdf);pdf=URL.createObjectURL(blob);
  const a=$('pdfLink');a.href=pdf;a.download=name;a.hidden=false;
  if(scanFiles74.some(f=>f.name===name))return tell('Tên này đã có trong hàng đợi. Hãy bỏ bản cũ hoặc đổi tên.');
  scanFiles74.push(new File([blob],name,{type:'application/pdf'}));queue74();
  tell('PDF đã sẵn sàng. Bấm Bắt đầu tải để gửi vào kho.');for(const p of pages)URL.revokeObjectURL(p.url);pages=[];$('pages').replaceChildren();$('makePdf').disabled=true;$('pdfName').value=''
 }
}
const scanFiles74=[];
function queue74(){
 $('queue').replaceChildren();
 scanFiles74.forEach((f,i)=>{const row=node('p',f.name+' · '+(f.size/1048576).toFixed(2)+' MB ',$('queue'));button(row,'Bỏ khỏi hàng đợi',()=>{if(working)return;scanFiles74.splice(i,1);queue74()})})
}
function resetScan74(){scanFiles74.length=0;queue74();window.clearScanner74()}
scanner74();
