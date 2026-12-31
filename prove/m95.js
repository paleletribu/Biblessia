// Note nel controllo dei libri: si collegano dentro il file senza toccare il testo. LIBRI=cartella con gli epub
const {chromium}=require('playwright'),fs=require('fs');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;};
(async()=>{const b=await chromium.launch(),e=[],p=await (await b.newContext({serviceWorkers:'block'})).newPage();p.on('pageerror',q=>e.push(q.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|ERR_/.test(m.text())) e.push(m.text().slice(0,200));});await p.goto('http://localhost:8790/');await p.waitForTimeout(1200);
ok(await p.evaluate(()=>soloCifre('idolo2,2l’idolo','idolo,2l’idolo',1)&&!soloCifre('casa2','cas2',0)&&!soloCifre('nel 1300','nel 130',0)),'il controllo si accorge se cambia altro');
await p.evaluate(()=>{window.NOTE=async bl=>{const ep=await openAny('epub',bl),me={zip:ep.zip,spine:ep.spine},d=new TextDecoder(),o=[],w=cur;
 for(const c of ep.spine){const x=await ep.zip.get(c);if(!x) continue;const B=await chapterBlocks(d.decode(x),c,{get:async()=>null},[],me),els=B.map(b=>{const e=document.createElement('div');e.className='b';e.innerHTML=b.html||'';return e;});cur={zip:ep.zip,spine:ep.spine,blocks:B,els,meta:{}};
  for(const e of els) for(const s of e.querySelectorAll('sup.nt')){$('#ntT').innerHTML='';await mostraNota(s);o.push([s.textContent.trim(),$('#ntT').textContent.replace(/\s+/g,' ').trim(),s.dataset.n.includes('#~')]);}}
 cur=w;closeSheets();return o;};
 window.TESTO=async bl=>{const ep=await parseEpub(await bl.arrayBuffer());let t='';for(const x of await capitoliDi(ep)) t+=x.b.textContent;return t;};});
for(const f of (process.env.LIBRI?fs.readdirSync(process.env.LIBRI):[])){
 const q=fs.readFileSync(process.env.LIBRI+'/'+f).toString('base64');let r;
 try{r=await p.evaluate(async q=>{const bl=await (await fetch('data:application/epub+zip;base64,'+q)).blob(),t0=performance.now(),g=await esaminaLibro(await openAny('epub',bl)),ms=Math.round(performance.now()-t0),nt=g.filter(x=>/not[ae]/.test(x));
  const o={t:(await openAny('epub',bl)).title,g:nt,sapere:g.sapere||[],ms};if(!nt.length) return o;
  const n1=await NOTE(bl),t1=await TESTO(bl),c=await correggiEpub(bl);o.fatto=c.fatto;o.resta=c.resta;if(!c.blob) return o;const n2=await NOTE(c.blob),t2=await TESTO(c.blob);
  const L=t=>t.replace(/[^\p{L}]/gu,'');o.lettere=L(t1)===L(t2);o.cifre=[t1,t2].map(t=>(t.match(/\d/g)||[]).length);o.solo=soloCifre(t1.replace(/\s+/g,''),t2.replace(/\s+/g,''),o.cifre[0]-o.cifre[1]);
  o.n=[n1.length,n2.length,n2.filter(x=>x[2]).length];o.div=n1.length===n2.length?n1.map((x,i)=>x[1]===n2[i][1]?null:[x[0],x[1].slice(0,60),n2[i][1].slice(0,60)]).filter(Boolean):['numero diverso'];o.nd=o.div.length;o.div=o.div.slice(0,4);
  if(window.SALVA) o.b=null;const e2=await openAny('epub',c.blob);for(const s of e2.spine){const h=new TextDecoder().decode(await e2.zip.get(s)),i=h.search(/#bib-nota|<sup>/);if(i>0){o.es=h.slice(Math.max(0,i-90),i+110).replace(/\s+/g,' ');break;}}return o;},q);}catch(x){ok(false,f+' '+x.message.slice(0,200));continue;}
 if(!r.g.length&&!r.sapere.length) continue;console.log('\n'+String(r.t).slice(0,50),r.ms+'ms',JSON.stringify(r.g),JSON.stringify(r.sapere));
 if(r.fatto){console.log('   ',JSON.stringify(r.fatto),'resta',JSON.stringify(r.resta),'cifre',r.cifre,'note prima/dopo/ancora sciolte',r.n);console.log('   ',r.es);ok(r.lettere&&(r.solo||r.fatto.some(x=>!/^not|^numeri delle note/.test(x))),'testo intatto');ok(r.n[0]===r.n[1]&&r.n[2]===0,'stesse note, tutte collegate');ok(r.nd<=Math.max(1,r.n[0]*.03),'ogni nota apre lo stesso testo (diverse '+r.nd+') '+JSON.stringify(r.div));ok(!r.resta.some(x=>/not[ae]/.test(x)),'al secondo controllo le note sono a posto');}
}
console.log('ERRORI',JSON.stringify(e.slice(0,5)));await b.close();})();
