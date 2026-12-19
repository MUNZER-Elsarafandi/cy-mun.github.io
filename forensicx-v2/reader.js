'use strict';
const text=bytes=>new TextDecoder().decode(bytes);
async function digest(bytes){
 const hash=await crypto.subtle.digest('SHA-256',typeof bytes==='string'?new TextEncoder().encode(bytes):bytes);
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
}
// This reader is intentionally limited to the lab's own stored ZIPs, SQLite layout and camera profile.
function unpack(bytes){
 const view=new DataView(bytes.buffer),u16=n=>view.getUint16(n,true),u32=n=>view.getUint32(n,true),files=[];
 for(let i=0;u32(i)===0x04034b50;){
  const n=u16(i+26),start=i+30+n+u16(i+28),end=start+u32(i+18);
  if(u16(i+8)!==0||end>bytes.length)throw Error('ZIP format');
  files.push({name:text(bytes.slice(i+30,i+30+n)),data:bytes.slice(start,end)});i=end
 }
 return files
}
function sqlite(bytes){
 const v=new DataView(bytes.buffer),p=v.getUint16(16);
 if(text(bytes.slice(0,15))!=='SQLite format 3'||bytes[p]!==13)throw Error('History format');
 const count=v.getUint16(p+3),rows=[];
 for(let j=0;j<count;j++){
  let at=p+v.getUint16(p+8+j*2);
  function number(){let n=0,x;do{x=bytes[at++];n=n*128+(x&127)}while(x&128);return n}
  number();number();const end=at+number(),sizes=[];
  while(at<end)sizes.push((number()-13)/2);
  rows.push(sizes.map(n=>{const s=text(bytes.slice(at,at+n));at+=n;return s}))
 }
 return rows
}
function photo(bytes){
 const start=bytes.findIndex((b,i)=>b===69&&bytes[i+1]===120&&bytes[i+2]===105&&bytes[i+3]===102)+6,v=new DataView(bytes.buffer),le=bytes[start]===73,u16=n=>v.getUint16(start+n,le),u32=n=>v.getUint32(start+n,le);
 if(start<6)throw Error('JPEG profile');
 function tag(at,key){
  for(let i=0;i<u16(at);i++){
   const k=at+2+i*12;if(u16(k)!==key)continue;
   if(u16(k+2)===4)return u32(k+8);
   return text(bytes.slice(start+u32(k+8),start+u32(k+8)+u32(k+4)-1))
  }
 }
 const dir=u32(4),sub=tag(dir,34665);
 return {Model:tag(dir,272),DateTimeOriginal:tag(sub,36867),OffsetTimeOriginal:tag(sub,36881)}
}
const columns=[[],['ID','UTC','Actor','Zone','Action','Reference'],['ID','UTC','Source','Event','Ref','Detail'],['ID','UTC','Profile','Resource','Action','Reference']];
async function inspect(c){
 const resp=await fetch(c.code+'.zip');if(!resp.ok)throw Error('Unable to fetch case');
 const bytes=new Uint8Array(await resp.arrayBuffer());
 if(await digest(bytes)!==c.sum)throw Error('Archive mismatch');
 const files=unpack(bytes);
 const manifest=text(files[8].data);
 await Promise.all(files.map(async (f,i)=>{
  f.hash=await digest(f.data);if(i<8&&!manifest.includes(f.hash+'  '+f.name+'\n'))throw Error('Evidence mismatch');
  f.url=URL.createObjectURL(new Blob([f.data],{type:i===4?'image/jpeg':'application/octet-stream'}));
  if(i===1)f.rows=text(f.data).trim().split(/\r?\n/).slice(1).map(l=>l.split(','));
  if(i===2)f.rows=text(f.data).trim().split('\n').map(l=>Object.values(JSON.parse(l)));
  if(i===3)f.rows=sqlite(f.data);
  if(i===4)f.exif=photo(f.data);
  if(![3,4].includes(i))f.raw=text(f.data)
 }));
 const timeline=files.flatMap((f,i)=>f.rows?f.rows.map(row=>({row,i})):[]);
 const mail=files[0].raw;
 timeline.push({row:['M01',mail.match(/Date: .*? (\d\d:\d\d):/)[1],'Mail',mail.match(/Subject: (.*)/)[1]],i:0});
 timeline.sort((a,b)=>a.row[1].localeCompare(b.row[1]));
 return {files,timeline}
}
function hex(bytes,offset){
 let out='';
 for(let i=offset;i<Math.min(offset+256,bytes.length);i+=16){
  const row=Array.from(bytes.slice(i,i+16));
  out+=i.toString(16).padStart(6,'0')+'   '+row.map(v=>v.toString(16).padStart(2,'0')).join(' ').padEnd(47)+'   '+row.map(v=>v>=32&&v<=126?String.fromCharCode(v):'.').join('')+'\n'
 }
 return out
}
