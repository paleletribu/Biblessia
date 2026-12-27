// parole cambiate a mano leggendo
const {chromium}=require('playwright');const fs=require('fs');const finto=require('./finto.js');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;};
const app=fs.readFileSync('/home/claude/biblessia/index.html','utf8');const KEY='K'.repeat(48),OUT=process.env.OUT||'/tmp/';
const c=finto({chiave:KEY,nome:'Pbiblio',desc:'x',centrale:true,rete:()=>{}});const bk=c.Folder('Books',c.root),F=c.File('Canto.epub',fs.readFileSync(__dirname+'/prova.epub'),bk);c.File('_progresso-lettore.json',Buffer.from('{}'),bk);c.get({t:KEY,l:'b1'});
(async()=>{const b=await chromium.launch(),e=[];
async function apre(h,app){const x=await b.newContext({viewport:{width:360,height:760},userAgent:'Mozilla/5.0 (Linux; Android 14; Redmi) AppleWebKit/537.36 Chrome/143 Mobile Safari/537.36',serviceWorkers:'block'});await x.route(/script\.google|openlibrary|googleapis|weserv|itunes|mzstatic/,r=>{const u=r.request().url(),z={'access-control-allow-origin':'*'};if(!u.includes('script.google'))return r.fulfill({status:200,headers:z,body:'{}'});return r.fulfill({status:200,contentType:'application/json',headers:z,body:JSON.stringify(r.request().method()==='POST'?c.post(r.request().postData()):c.get(Object.fromEntries(new URL(u).searchParams)))});});if(app) await x.addInitScript(()=>{window.BibApp=new Proxy({},{get:(t,k)=>k==='arrivi'?()=>'[]':()=>''});});await x.addInitScript(()=>{localStorage.setItem('biblessia.tempoDetto','1');['tourL','tourR'].forEach(k=>localStorage.setItem('lettoreEpub.'+k,'1'));});const p=await x.newPage();p.on('pageerror',q=>e.push(q.message));p.dia=[];p.on('dialog',d=>{p.dia.push(d.message());d.accept().catch(()=>{});});await p.goto('http://localhost:8790/'+h);await p.waitForTimeout(1800);return p;}



c.post(JSON.stringify({t:KEY,l:'b1',a:'porta',si:true}));
const entra=async n=>{const p=await apre('',true);await p.waitForTimeout(900);await p.fill('#stNome',n);await p.click('#stVai');await p.waitForTimeout(3000);await p.evaluate(()=>{closeSheets();document.querySelector('#tour')&&document.querySelector('#tour').remove();});return p;};

const {execFileSync}=require('child_process');const rotto=OUT+'rotto.epub';
execFileSync('python3',['-c',`
import zipfile,sys
fr='Quando il sole tramonta dietro la collina i ragazzi tornano verso casa portando con loro il ricordo di una giornata lunga e piena di giochi che nessuno vorrebbe mai vedere finire'.split()
ps=''.join('<p>'+' '.join(fr[(i*7+j)%len(fr)] for j in range(9)).lower()+'</p>' for i in range(400))
z=zipfile.ZipFile(sys.argv[1],'w');z.writestr('mimetype','application/epub+zip')
z.writestr('META-INF/container.xml','<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="c.opf" media-type="application/oebps-package+xml"/></rootfiles></container>')
z.writestr('c.opf','<package xmlns="http://www.idpf.org/2007/opf" version="2.0"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>Libro rotto</dc:title></metadata><manifest><item id="a" href="a.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="a"/></spine></package>')
z.writestr('a.xhtml','<html xmlns="http://www.w3.org/1999/xhtml"><body><h1>Uno</h1>'+ps+'</body></html>');z.close()`,rotto]);
const man=OUT+'mano.epub';execFileSync('python3',['-c',`
import zipfile,sys
z=zipfile.ZipFile(sys.argv[1],'w');z.writestr('mimetype','application/epub+zip')
z.writestr('META-INF/container.xml','<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="c.opf" media-type="application/oebps-package+xml"/></rootfiles></container>')
z.writestr('c.opf','<package xmlns="http://www.idpf.org/2007/opf" version="2.0"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>Libro a mano</dc:title></metadata><manifest><item id="a" href="a.xhtml" media-type="application/xhtml+xml"/><item id="b" href="b.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="a"/><itemref idref="b"/></spine></package>')
H='<html xmlns="http://www.w3.org/1999/xhtml"><body>%s</body></html>'
z.writestr('a.xhtml',H%'<h1>Uno</h1><p>Il cane mangia. Il cane <i>dor</i>me nel gardino.</p><p>Un altro cane nel gardino grande.</p>')
z.writestr('b.xhtml',H%'<h1>Due</h1><p>Gardino chiuso, gardino aperto.</p>');z.close()`,man]);c.File('Libro a mano - Carlo Uno.epub',fs.readFileSync(man),bk);


const a=await entra('Orsola');
const k=await apre('#entra='+Buffer.from(JSON.stringify({u:await a.evaluate(()=>ELENCO_URL),l:'b1',t:KEY,n:'Fra Paolo'})).toString('base64url'));k.on('dialog',d=>d.accept().catch(()=>{}));
await k.waitForTimeout(2500);await k.evaluate(()=>{closeSheets();if(!U) return addUser('Fra Paolo');});await k.waitForTimeout(600);
const apri=async p=>{await p.evaluate(()=>dSync(true));await p.waitForTimeout(900);await p.evaluate(()=>dDownload(D.list.find(f=>/^Libro a mano/.test(f.name))));await p.waitForTimeout(1800);};
const scegli=(p,i,da,q=0)=>p.evaluate(([i,da,q])=>{const el=cur.els[i],l=nodiTesto(el),T=el.textContent;let at=-1;for(let n=0;n<=q;n++) at=T.indexOf(da,at+1);const pt=o=>{for(const n of l){if(o<=n.length) return [n,o];o-=n.length;}};const r=document.createRange();r.setStart(...pt(at));r.setEnd(...pt(at+da.length));const s=getSelection();s.removeAllRanges();s.addRange(r);},[i,da,q]);
await apri(a);await scegli(a,1,'gardino');await a.waitForTimeout(200);ok(await a.isVisible('#qbar')&&!await a.isVisible('#sMano'),'chi legge non ha «Correggi»');await a.evaluate(()=>closeReader());
await apri(k);await scegli(k,2,'Un');await k.click('#hSave');await k.waitForTimeout(400);
await scegli(k,1,'cane',1);await k.click('#sMano');await k.waitForTimeout(600);ok(await k.inputValue('#maIn')==='cane'&&/3 volte/.test(await k.innerText('#maTutte')),'apre la parola, e dice quante volte c’è');await k.screenshot({path:OUT+'w1.png'});await k.fill('#maIn','gatto');await k.click('#maQui');await k.waitForTimeout(500);
ok(await k.evaluate(()=>cur.els[1].textContent)==='Il cane mangia. Il gatto dorme nel gardino.','solo qui: cambia la seconda, non la prima');
await scegli(k,1,'ardin');await k.click('#sMano');await k.waitForTimeout(600);ok(await k.inputValue('#maIn')==='gardino','prende la parola intera');await k.fill('#maIn','giardino');await k.click('#maTutte');await k.waitForTimeout(500);
await scegli(k,1,'dorme');await k.click('#sMano');await k.waitForTimeout(400);await k.fill('#maIn','riposa');await k.click('#maQui');await k.waitForTimeout(500);ok(/riposa nel giardino/.test(await k.evaluate(()=>cur.els[1].textContent)),'anche a cavallo del corsivo');
await k.evaluate(()=>closeReader());await k.waitForTimeout(900);ok(/3 correzioni/.test(await k.innerText('#msT')),'chiudendo chiede se salvare');await k.screenshot({path:OUT+'w2.png'});
await k.click('#msNo');await k.evaluate(()=>openCardMenu(books[0].id));ok(/3 parole/.test(await k.innerText('#cmMano')),'più tardi: è nei tre puntini');await k.click('#cmMano');await k.click('#msSi');await k.waitForTimeout(2500);console.log(await k.innerText('#toast'));
const s2=await k.evaluate(async()=>{const f=D.list.filter(f=>/^Libro a mano/.test(f.name)),b=books[0],bl=await rq(store('files').get(b.id));let t='';for(const c of await capitoliDi(await parseEpub(await bl.arrayBuffer()))) t+=c.b.textContent+'|';return {n:f.length,k:dKey(f[0])===b.key,t,m:b.mano,h:(b.hls||[]).length};});console.log(JSON.stringify(s2));
ok(s2.n===1&&s2.k&&!s2.m&&s2.h===1&&/Il cane mangia\. Il gatto riposa nel giardino\./.test(s2.t)&&/Giardino chiuso, giardino aperto/.test(s2.t),'salvato nel libro, con le maiuscole e la sottolineatura');
const o=await entra('Urbana');await apri(o);ok(/gatto riposa nel giardino/.test(await o.evaluate(()=>cur.els[1].textContent)),'lo leggono tutti');
await k.evaluate(()=>dSync(true));await k.waitForTimeout(900);ok(await k.evaluate(()=>(books[0].hls||[]).filter(h=>!h.del).length)===1,'la sottolineatura resta');
/* parole sospette: si riscrive quella proposta */
await k.evaluate(()=>{coN={fatto:[]};coP=[{da:'csaa',a:'casa',w:'csaa',n:1,prima:'la ',dopo:' è',si:true}];document.querySelectorAll('.sheet').forEach(x=>x.classList.add('hidden'));openSheet('#sheetCorr');coParole();coTasto();coMostra(true,false,true);});await k.fill('.copm','causa');await k.screenshot({path:OUT+'w3.png'});ok(await k.evaluate(()=>coP[0].mano==='causa'&&coP[0].si),'la proposta si può riscrivere');
{const t=await k.evaluate(async d=>{const bl=await(await fetch('data:application/epub+zip;base64,'+d)).blob(),r=await correggiParole(bl,[{da:'gardino',a:'x',w:'gardino',mano:'giardi no'}]);let t='';for(const c of await capitoliDi(await parseEpub(await r.blob.arrayBuffer()))) t+=c.b.textContent;return t;},fs.readFileSync(man).toString('base64'));ok(/nel giardi no\./.test(t)&&/Giardi no chiuso/.test(t),'e viene scritta così');}
console.log('ERRORI',JSON.stringify(e));await b.close();})();
