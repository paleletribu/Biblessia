// Google finto: esegue script/Biblioteca.gs in Node
const vm=require('vm'),fs=require('fs'),crypto=require('crypto');let zlibId=0;
module.exports=function(cfg){
 const it=a=>{let i=0;return{hasNext:()=>i<a.length,next:()=>a[i++]}};const all={};
 function Folder(name,par){const o={id:'F'+(++zlibId),name,files:[],dirs:[],par};all[o.id]=o;Object.assign(o,{getId:()=>o.id,getName:()=>name,getFiles:()=>it(o.files.filter(f=>!f.tr)),getFolders:()=>it(o.dirs),getFoldersByName:n=>it(o.dirs.filter(d=>d.name===n)),getParents:()=>it(par?[par]:[]),getFilesByName:n=>it(o.files.filter(f=>f.name===n&&!f.tr)),createFile(a,b,c){const bl=typeof a==='string'?{n:a,b:Buffer.from(b)}:a;return File(bl.n,bl.b,o);}});par&&par.dirs.push(o);return o;}
 function File(name,b,par){const o={id:'D'+(++zlibId),name,b,par,tr:false};all[o.id]=o;Object.assign(o,{getId:()=>o.id,getName:()=>o.name,getSize:()=>o.b.length,isTrashed:()=>o.tr,getParents:()=>it([o.par]),moveTo(d){o.par.files=o.par.files.filter(x=>x!==o);o.par=d;d.files.push(o);},setTrashed(x){o.tr=x},setContent(s){o.b=Buffer.from(s)},getBlob:()=>({getBytes:()=>[...o.b],getDataAsString:()=>o.b.toString(),setContentType(){return this}})});par.files.push(o);return o;}
 const root=Folder('root');const P={},C={},log={mail:[],tg:[]};let upd=[];
 const g={console,JSON,Date,Math,Object,String,Number,RegExp,Error,parseInt,decodeURIComponent,encodeURIComponent,
  DriveApp:{getRootFolder:()=>root,createFolder:n=>Folder(n,root),getFolderById:i=>all[i],getFileById:i=>{if(!all[i])throw new Error('no file');return all[i]},getFilesByName:n=>it(Object.values(all).filter(x=>x.b&&x.name===n&&!x.tr))},
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>k in P?P[k]:null,setProperty(k,v){P[k]=String(v)},deleteProperty(k){delete P[k]},getProperties:()=>({...P})})},
  LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},CacheService:{getScriptCache:()=>({get:k=>k in C?C[k]:null,put(k,v){C[k]=v},remove(k){delete C[k]}})},
  MailApp:{sendEmail:(a,b,c)=>log.mail.push([a,b,c]),getRemainingDailyQuota:()=>1},Session:{getEffectiveUser:()=>({getEmail:()=>'capo@x'})},
  Utilities:{DigestAlgorithm:{},Charset:{},computeDigest:(a,t)=>[...crypto.createHash('sha256').update(t).digest()].map(b=>b>127?b-256:b),base64Encode:b=>Buffer.from(b).toString('base64'),base64Decode:s=>[...Buffer.from(s,'base64')],newBlob:(b,t,n)=>({n,b:Buffer.from(b)}),getUuid:()=>crypto.randomUUID(),unzip(){throw new Error('zip')}},
  UrlFetchApp:{fetch:(u,o)=>{let r;if(u.includes('api.telegram')){if(u.endsWith('getMe'))r={ok:true,result:{username:'biblessia_bot'}};else if(u.includes('getUpdates'))r={ok:true,result:upd};else{log.tg.push(JSON.parse(o.payload));r={ok:true}}}else r=cfg.rete(u);return{getContentText:()=>JSON.stringify(r)}}},
  ContentService:{MimeType:{},createTextOutput:t=>({t,setMimeType(){return this}})},Logger:{log(){}}};
 let src=fs.readFileSync('/home/claude/biblessia/script/Biblioteca.gs','utf8').replace('__CHIAVE__',cfg.chiave).replace('__NOME__',cfg.nome).replace('__DESCRIZIONE__',cfg.desc||'').replace('__CENTRALE__',cfg.centrale?'si':'no');
 vm.createContext(g);vm.runInContext(src+';this.doGet=doGet;this.doPost=doPost;',g);
 return{get:q=>JSON.parse(g.doGet({parameter:q}).t),post:b=>JSON.parse(g.doPost({postData:{contents:b}}).t),root,Folder,File,P,log,tg(t,id){upd.push({message:{text:t,chat:{id,type:'private'}}})}};
};
