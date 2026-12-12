// QR Model 2, version 5-L, byte mode, mask 0. No document URL leaves the browser.
function matrix71(text){
 const bytes=[...new TextEncoder().encode(text)],bits=[];
 if(bytes.length>106)throw Error('Liên kết quá dài');
 function put(v,n){for(let i=n-1;i>=0;i--)bits.push(v>>i&1)}
 put(4,4);put(bytes.length,8);bytes.forEach(b=>put(b,8));put(0,4);
 const data=[];while(bits.length)data.push(parseInt(bits.splice(0,8).join(''),2));
 for(let k=0;data.length<108;k++)data.push(k%2?17:236);
 function mul(a,b){let c=0;for(;b;b>>=1){if(b&1)c^=a;a=(a<<1)^((a&128)?285:0)}return c}
 let g=[1],x=1;
 for(let i=0;i<26;i++){g.push(0);for(let j=g.length-1;j>0;j--)g[j]^=mul(g[j-1],x);x=mul(x,2)}
 const work=data.concat(Array(26).fill(0));
 for(let i=0;i<108;i++){const v=work[i];g.forEach((a,j)=>work[i+j]^=mul(v,a))}
 data.concat(work.slice(108)).forEach(v=>put(v,8));
 const n=37,m=Array.from({length:n},()=>Array(n).fill(null));
 for(let i=0;i<n;i++)m[6][i]=m[i][6]=1-i%2;
 for(const [y,x] of [[3,3],[3,33],[33,3],[30,30]]){
  const r=y===30?2:4;for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
   const d=Math.max(Math.abs(i),Math.abs(j));
   if(m[y+i]&&x+j>=0&&x+j<n)m[y+i][x+j]=+(r===2?d!==1:d!==4&&d!==2)
  }
 }
 const fmt=i=>(0x77c4>>i)&1;
 for(let i=0;i<15;i++){
  if(i<8)m[i<6?i:i+1][8]=fmt(i);else m[8][i===8?7:14-i]=fmt(i);
  if(i<8)m[8][36-i]=fmt(i);else m[22+i][8]=fmt(i)
 }
 m[29][8]=1;let k=0,up=true;
 for(let j=36;j>0;j-=2){if(j===6)j--;for(let t=0;t<n;t++){const y=up?36-t:t;for(let a=j;a>j-2;a--)if(m[y][a]===null)m[y][a]=(bits[k++]||0)^+((y+a)%2===0)}up=!up}
 return m
}
function qr71(text){
 const m=matrix71(text),c=document.createElement('canvas');c.width=c.height=225;
 const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,225,225);ctx.fillStyle='black';
 m.forEach((r,y)=>r.forEach((v,x)=>{if(v)ctx.fillRect(20+x*5,20+y*5,5,5)}));return c
}
function zip71(files){
 const enc=new TextEncoder(),le=(n,l=2)=>Array.from({length:l},(_,i)=>n>>>(8*i)&255),u=n=>le(n,4);
 let offset=0;const chunks=[],dir=[];
 for(const [path,content] of Object.entries(files)){
  const name=enc.encode(path),bytes=enc.encode(content);let crc=-1;
  for(const b of bytes){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  const head=[20,0,0,0,0,0,0,0,33,0,...u(~crc),...u(bytes.length),...u(bytes.length),...le(name.length),0,0];
  const local=new Uint8Array([80,75,3,4,...head,...name]);chunks.push(local,bytes);
  dir.push(80,75,1,2,20,0,...head,...Array(10).fill(0),...u(offset),...name);offset+=local.length+bytes.length
 }
 const count=le(Object.keys(files).length);
 return new Blob([...chunks,new Uint8Array(dir),new Uint8Array([80,75,5,6,0,0,0,0,...count,...count,...u(dir.length),...u(offset),0,0])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
function excel71(rows){
 if(!rows.length)return alert('Chưa có văn bản để xuất.');
 const ns='http://schemas.openxmlformats.org/',ss=ns+'spreadsheetml/2006/main',rel=ns+'officeDocument/2006/relationships',mime='application/vnd.openxmlformats-officedocument.spreadsheetml.';
 const refs=(type,target)=>'<Relationships xmlns="'+ns+'package/2006/relationships"><Relationship Id="rId1" Type="'+rel+'/'+type+'" Target="'+target+'"/></Relationships>';
 const xml=s=>String(s??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const lines=[['Số ký hiệu','Ngày','Cơ quan','Loại','Trích yếu','Lĩnh vực','Hiệu lực','Liên kết'],...rows.map(r=>[r.number,r.date,r.agency,r.type,r.subject,r.field,r.effect,'https://drive.google.com/file/d/'+r.id+'/view'])];
 const blob=zip71({'[Content_Types].xml':'<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="'+mime+'sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="'+mime+'worksheet+xml"/></Types>',
 '_rels/.rels':refs('officeDocument','xl/workbook.xml'),'xl/_rels/workbook.xml.rels':refs('worksheet','worksheets/sheet1.xml'),
 'xl/workbook.xml':'<workbook xmlns="'+ss+'" xmlns:r="'+rel+'"><sheets><sheet name="Danh mục" sheetId="1" r:id="rId1"/></sheets></workbook>',
 'xl/worksheets/sheet1.xml':'<worksheet xmlns="'+ss+'"><cols>'+[22,16,32,20,65,24,22,60].map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols><sheetData>'+lines.map(r=>'<row>'+r.map(v=>'<c t="inlineStr"><is><t>'+xml(v)+'</t></is></c>').join('')+'</row>').join('')+'</sheetData></worksheet>'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Danh_muc_van_ban.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
