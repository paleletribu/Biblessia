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
/* le voci espressive non sanno dove cade l'accento («sabàto»): si chiede a espeak e lo si scrive sulla vocale */
const ACC={},GR={a:'à',e:'é',i:'ì',o:'ó',u:'ù'},AP={'ɛ':'è','ɔ':'ò'},LIBERE=new Set('ancora subito capito principi seguito desideri nettare impari ambito compito'.split(' '));
const tipo=c=>'aàáæɐ'.includes(c)?'a':'eèéɛə'.includes(c)?'e':'iìíɪj'.includes(c)?'i':'oòóɔ'.includes(c)?'o':'uùúʊw'.includes(c)?'u':'';
function accenta(w,ph){
  const v=[];let st=-1,at=false;for(const c of ph){if(c==='ˈ'){at=true;continue;}const t=tipo(c);if(!t) continue;v.push([t,c]);if(at&&c!=='j'&&c!=='w'){st=v.length-1;at=false;}}
  if(st<0) return w;const L=[...w.toLowerCase()];let i=L.length-1;
  for(let k=v.length-1;k>=0;k--){while(i>=0&&tipo(L[i])!==v[k][0]) i--;if(i<0) return w;if(k===st){const W=[...w];if(!/[aeiou]/i.test(W[i])) return w;const s=AP[v[k][1]]||GR[v[k][0]];W[i]=W[i]===W[i].toUpperCase()?s.toUpperCase():s;return W.join('');}i--;}
  return w;
}
async function accenti(t){
  const R=/[a-zàèéìòù]{5,}/gi,l=[...new Set((t.match(R)||[]).filter(w=>!/[àèéìòóù]/i.test(w)&&(w.match(/[aeiou]/gi)||[]).length>2).map(w=>w.toLowerCase()))].filter(w=>!(w in ACC)&&!LIBERE.has(w));
  if(l.length) try{
    const ph=await fonemi(l,'it');l.forEach((w,i)=>{ACC[w]=ph[i]?accenta(w,ph[i]):w;});
  }catch(e){l.forEach(w=>{ACC[w]=w;});}
  return t.replace(R,w=>{const a=ACC[w.toLowerCase()];return !a||a===w.toLowerCase()?w:[...a].map((c,i)=>w[i]===w[i].toUpperCase()&&w[i]!==w[i].toLowerCase()?c.toUpperCase():c).join('');});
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
      if(l==='it') t=await accenti(t);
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
    if(d.a==='carica'){M=null;M=await MOTORI[d.tipo](d.file,d.conf);self.postMessage({id:d.id,ok:true,thread:ort.env.wasm.numThreads});}
    else if(d.a==='accenti') self.postMessage({id:d.id,testo:await accenti(d.testo)});
    else{const r=await M(pulisci(d.testo),d.lingua,d.voce,d.vel||1,d.passi||8);self.postMessage({id:d.id,pcm:r.pcm,hz:r.hz},[r.pcm.buffer]);}
  }catch(e){self.postMessage({id:d.id,error:String(e&&e.message||e)});}
});};
