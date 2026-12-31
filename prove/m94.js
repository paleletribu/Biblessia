// Note: tutti i libri. LIBRI=cartella con gli epub
const {chromium}=require('playwright'),fs=require('fs');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;};
(async()=>{const b=await chromium.launch(),e=[],p=await (await b.newContext({serviceWorkers:'block'})).newPage();p.on('pageerror',q=>e.push(q.message));await p.goto('http://localhost:8790/');await p.waitForTimeout(1200);
const t=await p.evaluate(()=>{const f=(h)=>{const d=new DOMParser().parseFromString('<body>'+h+'</body>','text/html');return [...d.querySelectorAll('a')].map(a=>eNota(a)?1:0).join('');};return [f('<p>più vivo che mai<span id="x"></span><a href="a.html#n">300</a>.</p>'),f('<p><a href="a.html#n">300</a> Testo della nota</p>'),f('<p>Abraham, <a href="a#p12">12</a>, <a href="a#p45">45</a>, <a href="a#p7">7</a></p>'),f('<p>fine.<sup><a href="#1">1</a></sup></p>'),f('<li><a href="#c1">1</a> Capitolo</li>'),f('<p>parola <a href="#c1">[4]</a></p>'),f('<p>«<span>fine</span><span>»</span><a href="#c">12</a></p>'),f('<p>idolo<span>2</span>,<span id="q"></span><a href="a#c">2</a>l’idolo</p>')];});ok(t.join()==='1,0,000,1,0,1,1,1','quali numeri sono note: '+t);
ok(await p.evaluate(()=>{const d=new DOMParser().parseFromString('<body><p>idolo<span>2</span>,<span id="q"></span><a href="a#c">2</a>l’idolo</p><p>nel 1300<a href="a#c">300</a></p></body>','text/html');viaDoppi(d.body);return d.body.textContent;})==='idolo,2l’idolonel 1300300','il numero doppio si toglie');
for(const f of (process.env.LIBRI?fs.readdirSync(process.env.LIBRI):[])){
 const q=fs.readFileSync(process.env.LIBRI+'/'+f).toString('base64');
 const r=await p.evaluate(async q=>{const bl=await (await fetch('data:application/epub+zip;base64,'+q)).blob(),ep=await openAny('epub',bl),me={zip:ep.zip,spine:ep.spine,meta:{},urls:[]},d=new TextDecoder(),o={t:ep.title||'',coll:0,sciolte:0,male:[],es:[],resta:[],ms:0};window.__c=cur;
  for(let c=0;c<ep.spine.length;c++){const x=await ep.zip.get(ep.spine[c]);if(!x) continue;const h=d.decode(x),t0=performance.now(),B=await chapterBlocks(h,ep.spine[c],{get:async()=>null},[],me);o.ms=Math.max(o.ms,performance.now()-t0);
   const els=B.map((b,i)=>{const e=document.createElement('div');e.className='b';e.innerHTML=b.html||'';return e;});cur={zip:ep.zip,spine:ep.spine,blocks:B,els,meta:{}};
   for(const e of els) for(const s of e.querySelectorAll('sup.nt')){const lib=s.dataset.n.includes('#~');lib?o.sciolte++:o.coll++;$('#ntT').innerHTML='';await mostraNota(s);const tx=$('#ntT').textContent.trim();if(tx.length<4) o.male.push(s.dataset.n+' '+s.textContent);else if(lib) o.es.push(s.textContent+': …'+(s.previousSibling?s.previousSibling.textContent.slice(-22):'')+' → '+tx.slice(0,46));}
   els.forEach(e=>{e.querySelectorAll('sup.nt').forEach(s=>s.remove());for(const m of e.textContent.matchAll(/\p{Ll}{3}[»”".,;:!?…)]{0,2}\d{1,3}(?=[\s.,;:)»”]|$)/gu)) o.resta.push(e.textContent.slice(Math.max(0,m.index-12),m.index+m[0].length+8));});}
  cur=window.__c;closeSheets();return o;},q);
 if(r.coll+r.sciolte+r.resta.length) console.log((r.t||f).slice(0,40).padEnd(41),'collegate',r.coll,'sciolte',r.sciolte,'non trovate',r.male.length,r.male.slice(0,4).join(' ; '),'restano',r.resta.length,r.resta.slice(0,5).join(' | '),Math.round(r.ms)+'ms');
 if(r.es.length) console.log('    ',[0,1,2,3,4].map(i=>r.es[Math.floor(i*(r.es.length-1)/4)]).join('\n     '));
 if(r.male.length>(r.coll+r.sciolte)*.03) ok(false,'troppe note non trovate in '+r.t);
}
console.log('ERRORI',JSON.stringify(e));await b.close();})();
