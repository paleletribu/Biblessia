// Voci neurali di Biblessia: Piper e Supertonic, tutte sul dispositivo.
// Messaggi: {id,a:'carica',tipo,file:{nome:ArrayBuffer},conf} e {id,a:'parla',testo,lingua,voce,vel} -> {id,pcm,hz}
importScripts('ort.wasm.min.js','piper_phonemize.js');
ort.env.wasm.numThreads=self.crossOriginIsolated?Math.min(4,navigator.hardwareConcurrency>3?navigator.hardwareConcurrency-1:navigator.hardwareConcurrency||1):1;
ort.env.wasm.wasmPaths=new URL('./',self.location.href).href;
let M=null,fonW=null,fonD=null;
const sess=b=>ort.InferenceSession.create(b,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
const T=(t,d,s)=>new ort.Tensor(t,d,s);
async function fonemi(testo,lingua){
  if(!fonW){const g=async f=>(await fetch(new URL(f,self.location.href))).arrayBuffer();[fonW,fonD]=await Promise.all([g('piper_phonemize.wasm'),g('piper_phonemize.data')]);}
  const out=[];
  const m=await createPiperPhonemize({wasmBinary:fonW,getPreloadedPackage:()=>fonD,print:x=>out.push(x),printErr:()=>{},locateFile:x=>x});
  m.callMain(['-l',lingua==='en'?'en-us':'it','--input',JSON.stringify(Array.isArray(testo)?testo.map(text=>({text})):[{text:testo}]),'--espeak_data','/espeak-ng-data']);
  const r=[];for(const x of out) try{const p=JSON.parse(x).phonemes;Array.isArray(testo)?r.push(p):r.push(...p);}catch(e){}
  if(Array.isArray(testo)&&r.length!==testo.length) throw new Error('fonemi');
  return r;
}
/* accenti: prima l'elenco controllato sul dizionario (accenti-it-1.txt), poi le code regolari, poi espeak */
const GR={a:'à',e:'é',i:'ì',o:'ó',u:'ù'},AP={'ɛ':'è','ɔ':'ò'},NUDA={'à':'a','è':'e','é':'e','ì':'i','ò':'o','ó':'o','ù':'u'},ACC=new Map();
const tipo=c=>'aàáæɐ'.includes(c)?'a':'eèéɛə'.includes(c)?'e':'iìíɪj'.includes(c)?'i':'oòóɔ'.includes(c)?'o':'uùúʊw'.includes(c)?'u':'';
let DIZ=null;
async function diz(){
  if(DIZ) return DIZ;const m=new Map();
  try{const r=await fetch(new URL('accenti-it-1.txt',self.location.href));if(!r.ok) throw 0;let p='';for(const x of (await r.text()).split('\n')){p=p.slice(0,parseInt(x[0],36))+x.slice(1);m.set(p.replace(/[àèéìòóù]/,c=>NUDA[c]),p);}DIZ=m;}catch(e){}
  return m;
}
const CODE=[[/(..r)(emmo)$/,'émmo'],[/(.[aei]r)(est[ie])$/,'é'],[/(.[aei]r)(emo)$/,'é'],[/(.[aei]r)(ebbero)$/,'è'],[/(..)(ev(?:[aoi]|ano))$/,'é'],[/(..)(ess(?:[ei]|ero))$/,'é'],[/(..)(os[aoei])$/,'ó']];
function codaReg(w){for(const [r,a] of CODE){const m=r.exec(w);if(m){const i=w.length-m[2].length;return w.slice(0,i)+a[0]+w.slice(i+1);}}return '';}
/* la i di figlio, faccia, camicia non si pronuncia: non va contata */
function accenta(w,ph){
  const v=[];let st=-1,at=false,q='';for(const c of ph){if(c==='ˈ'){at=true;continue;}const t=tipo(c);if(!t) continue;v.push(t);if(at&&c!=='j'&&c!=='w'){st=v.length-1;q=AP[c]||GR[t];at=false;}}
  if(st<0) return w;
  const pos=[],mute=[];for(let i=0;i<w.length;i++) if(tipo(w[i])){pos.push(i);if(w[i]==='i'&&/[aeiou]/.test(w[i+1]||'')&&/(gl|c|g)$/.test(w.slice(0,i))) mute.push(i);}
  for(const g of [[],mute,mute.slice(0,1),mute.slice(-1)]){const P=pos.filter(i=>!g.includes(i));if(P.map(i=>tipo(w[i])).join('')===v.join('')){const i=P[st];return 'aeiou'.includes(w[i])?w.slice(0,i)+q+w.slice(i+1):w;}}
  return w;
}
async function accenti(t,tutte){
  const D=await diz(),R=/[a-zàèéìòóù]{3,}/gi,m=new Map(),manca=[];
  for(const x of t.match(R)||[]){
    const w=x.toLowerCase();if(m.has(w)||/[àèéìòóù]/.test(w)||(w.match(/[aeiou]/g)||[]).length<2) continue;
    const a=D.get(w)||codaReg(w);if(a){m.set(w,a);continue;}
    m.set(w,w);if(tutte&&(w.match(/[aeiou]/g)||[]).length>2){if(ACC.has(w)) m.set(w,ACC.get(w));else manca.push(w);}
  }
  if(manca.length) try{const ph=await fonemi(manca,'it');manca.forEach((w,i)=>{const a=ph[i]?accenta(w,ph[i]):w;ACC.set(w,a);m.set(w,a);});}catch(e){}
  return t.replace(R,w=>{const a=m.get(w.toLowerCase());return !a||a===w.toLowerCase()?w:[...a].map((c,i)=>w[i]!==w[i].toLowerCase()?c.toUpperCase():c).join('');});
}
/* la punteggiatura: ogni pezzo si dice da solo e in mezzo ci va la pausa del suo segno, sempre la stessa */
const PAUSA={'.':.5,'!':.5,'?':.55,'…':.6,';':.36,':':.32,',':.2};
function pezzi(t){
  const g=t.replace(/\.{3}/g,'…').match(/[^.!?…;:,]+[.!?…;:,]*["')]*\s*|[.!?…;:,]+\s*/g)||[t],r=[];
  const segno=x=>{const m=/([.!?…;:,])[.!?…;:,"')\s]*$/.exec(x);return m?m[1]:'';},lung=x=>(x.match(/[\p{L}\d]/gu)||[]).length;
  for(const p of g){
    const u=r.length-1,s=u>=0?segno(r[u]):'';
    if(u>=0&&(!lung(p)||!/\s$/.test(r[u])||s===''||(s===','&&(lung(r[u])<14||lung(p)<9))||(s==='.'&&/(?:^|\s)\p{L}\.\s*$/u.test(r[u])))) r[u]+=p;else r.push(p);
  }
  return r.map(x=>({t:x.trim(),p:PAUSA[segno(x)]||0})).filter(x=>lung(x.t));
}
/* via il silenzio che il motore lascia a caso all'inizio e alla fine */
function rifila(a,hz){
  const f=Math.round(hz*.01),n=Math.floor(a.length/f);if(n<8) return a;const e=new Float32Array(n);let mx=0;
  for(let i=0;i<n;i++){let s=0;for(let k=i*f;k<(i+1)*f;k++) s+=a[k]*a[k];e[i]=Math.sqrt(s/f);if(e[i]>mx) mx=e[i];}
  const q=mx*.012;let x=0,y=n-1;while(x<n&&e[x]<q) x++;while(y>x&&e[y]<q) y--;x=Math.max(0,x-3);y=Math.min(n,y+5);
  const b=a.slice(x*f,y*f),d=Math.min(f,b.length>>1);for(let i=0;i<d;i++){b[i]*=i/d;b[b.length-1-i]*=i/d;}
  return b;
}
async function dici(d){
  let t=pulisci(d.testo);
  // i pezzi fra \x01lingua\x02 e \x03 sono nomi in un'altra lingua: non si toccano
  if(d.lingua==='it'){const q=t.split(/(\x01[a-z]+\x02[^\x03]*\x03)/);for(let i=0;i<q.length;i+=2) q[i]=q[i]&&await accenti(q[i],M.tutte);t=q.join('');}
  const P=pezzi(t);if(!P.length) P.push({t,p:0});const out=[];let n=0,hz=0;
  for(const x of P){const r=await M(x.t.replace(/…/g,'...').replace(/\x01([a-z]+)\x02([^\x03]*)\x03/g,M.tutte?'<$1>$2</$1>':'$2'),d.lingua,d.voce,d.vel||1,d.passi||8);hz=r.hz;const a=P.length>1||x.p?rifila(r.pcm,hz):r.pcm;out.push(a);n+=a.length;const z=Math.round(x.p*hz/Math.sqrt(d.vel||1));if(z){out.push(new Float32Array(z));n+=z;}}
  const pcm=new Float32Array(n);let i=0;for(const a of out){pcm.set(a,i);i+=a.length;}
  return {pcm,hz};
}
const pulisci=t=>t.normalize('NFC').replace(/[«»“”„]/g,'"').replace(/[‘’`´]/g,"'").replace(/[–—]/g,', ').replace(/…/g,'...').replace(/[\[\]{}|\\*_#~<>^=]/g,' ').replace(/\s+/g,' ').trim();
const MOTORI={
  async piper(f,conf){
    const s=await sess(f.modello),map=conf.phoneme_id_map,cl=new Set((conf.vowel_clusters||[]).map(x=>x.join('')));
    return async(t,l,v,vel)=>{
      const ph=await fonemi(t,l),ids=[map['^'][0],map._[0]];
      for(let i=0;i<ph.length;i++){let p=ph[i];if(cl.has(p+ph[i+1])&&map[p+ph[i+1]]){p+=ph[i+1];i++;}if(map[p]) for(const x of map[p]) ids.push(x,map._[0]);}
      ids.push(map.$[0]);
      const k=conf.inference,feed={input:T('int64',BigInt64Array.from(ids,BigInt),[1,ids.length]),input_lengths:T('int64',BigInt64Array.of(BigInt(ids.length)),[1]),scales:T('float32',Float32Array.of(k.noise_scale,k.length_scale/vel,k.noise_w),[3])};
      if(s.inputNames.includes('sid')) feed.sid=T('int64',BigInt64Array.of(0n),[1]);
      const r=await s.run(feed);return {pcm:new Float32Array(r[s.outputNames[0]].data),hz:conf.audio.sample_rate};
    };
  },
  async supertonic(f,conf){
    const [dp,te,ve,vo]=[await sess(f.dp),await sess(f.te),await sess(f.ve),await sess(f.vo)],c=conf.tts,ix=conf.indice,voci={};
    const stile=v=>voci[v]||(voci[v]={ttl:T('float32',Float32Array.from(conf.voci[v].style_ttl.data.flat(9)),conf.voci[v].style_ttl.dims),dp:T('float32',Float32Array.from(conf.voci[v].style_dp.data.flat(9)),conf.voci[v].style_dp.dims)});
    return async(t,l,v,vel,passi)=>{
      if(!/[.!?;:,'")]$/.test(t)) t+='.';
      t='<'+l+'>'+t.normalize('NFKD')+'</'+l+'>';
      const S=stile(v),ids=[...t].map(x=>{const q=ix[x.codePointAt(0)];return q===undefined?-1:q;}),n=ids.length;
      const ti=T('int64',BigInt64Array.from(ids,BigInt),[1,n]),tm=T('float32',new Float32Array(n).fill(1),[1,1,n]);
      const dur=(await dp.run({text_ids:ti,style_dp:S.dp,text_mask:tm})).duration.data[0]/vel;
      const emb=(await te.run({text_ids:ti,style_ttl:S.ttl,text_mask:tm})).text_emb,hz=c.ae.sample_rate;
      const ch=c.ae.base_chunk_size*c.ttl.chunk_compress_factor,W=Math.floor(dur*hz),L=Math.ceil(W/ch),D=c.ttl.latent_dim*c.ttl.chunk_compress_factor;
      let x=new Float32Array(D*L);for(let i=0;i<x.length;i++) x[i]=Math.sqrt(-2*Math.log(Math.max(1e-4,Math.random())))*Math.cos(2*Math.PI*Math.random());
      const lm=T('float32',new Float32Array(L).fill(1),[1,1,L]),tot=T('float32',Float32Array.of(passi),[1]);
      for(let i=0;i<passi;i++) x=(await ve.run({noisy_latent:T('float32',x,[1,D,L]),text_emb:emb,style_ttl:S.ttl,latent_mask:lm,text_mask:tm,current_step:T('float32',Float32Array.of(i),[1]),total_step:tot})).denoised_latent.data;
      return {pcm:new Float32Array((await vo.run({latent:T('float32',x,[1,D,L])})).wav_tts.data).slice(0,W),hz};
    };
  }
};
let coda=Promise.resolve();
self.onmessage=({data:d})=>{coda=coda.then(async()=>{
  try{
    if(d.a==='carica'){M=null;M=await MOTORI[d.tipo](d.file,d.conf);M.tutte=d.tipo==='supertonic';if(DIZ===null) diz();self.postMessage({id:d.id,ok:true,thread:ort.env.wasm.numThreads});}
    else if(d.a==='accenti') self.postMessage({id:d.id,testo:await accenti(pulisci(d.testo),d.tutte!==false)});
    else{const r=await dici(d);self.postMessage({id:d.id,pcm:r.pcm,hz:r.hz},[r.pcm.buffer]);}
  }catch(e){self.postMessage({id:d.id,error:String(e&&e.message||e)});}
});};
