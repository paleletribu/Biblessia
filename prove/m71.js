// Correggi tutti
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
c.File('Libro rotto - Carlo Uno.epub',fs.readFileSync(rotto),bk);c.File('Altro rotto - Carlo Due.epub',Buffer.concat([fs.readFileSync(rotto)]),c.Folder('Santi',bk));c.File('Libro_di_prova.epub',Buffer.from('non sono un epub, no'),bk);

const a=await entra('Orsola');
const k=await apre('#entra='+Buffer.from(JSON.stringify({u:await a.evaluate(()=>ELENCO_URL),l:'b1',t:KEY,n:'Fra Paolo'})).toString('base64url'));const dia=[];k.on('dialog',d=>{dia.push(d.message());d.accept().catch(()=>{});});
await k.waitForTimeout(2500);await k.evaluate(()=>{closeSheets();if(!U) return addUser('Fra Paolo');});await k.waitForTimeout(600);await k.evaluate(()=>dSync(true));await k.waitForTimeout(900);
const nomi=()=>k.evaluate(()=>D.list.map(f=>f.name+' '+f.size+(f.arg||'')).sort()),testo=()=>k.innerText('#nuL');
/* uno lo sto leggendo a metà, e ha un argomento scelto da me */
await k.evaluate(async()=>{const f=D.list.find(x=>/^Altro/.test(x.name));await dPost({a:'argomento',id:f.id,arg:['s']});await dSync(true);await dDownload(D.list.find(x=>/^Altro/.test(x.name)));closeReader(true);const b=books[0];setP(b,{ch:0,idx:200,pct:.5,last:Date.now()});await rq(store('books','readwrite').put(b));queueProgress(b);await flushPush();await loadLib();});await k.waitForTimeout(500);console.log(await nomi());
await k.evaluate(()=>openNuo());await k.click('[data-nu=via]');await k.waitForTimeout(4000);let t=await testo();ok(/Da correggere \(2\)/.test(t)&&/da sola non li so correggere \(1\)/.test(t),'due da correggere, uno a parte');
/* corretto ma ancora in prova: lo dice */
await k.locator('.gcard:has-text("Carlo Uno") [data-nu=corr]').click();await k.waitForTimeout(1500);await k.click('#coBib');await k.waitForTimeout(4000);await k.click('#coBib');await k.waitForTimeout(2500);await k.evaluate(()=>{closeReader();openNuo();});await k.waitForTimeout(500);t=await testo();ok(/Già corretto/.test(t),'corretto in prova: spiega perché resta');await k.screenshot({path:OUT+'n1.png'});
await k.click('[data-nu=tutti]');await k.waitForTimeout(6000);t=await testo();console.log(t.slice(0,300),await nomi());await k.screenshot({path:OUT+'n2.png'});
ok(/cestino/.test(dia[0])&&dia.length===1,'chiede una volta sola');ok(/Corretti 2 libri/.test(t)&&!/Da correggere/.test(t),'corretti tutti e due');
const n2=await nomi();ok(n2.length===4&&n2.some(x=>/^Altro rotto.*epub \d+s$/.test(x))&&!n2.some(x=>/24162/.test(x)),'i nuovi al posto dei vecchi, con l’argomento');
const pp=await k.evaluate(()=>{const b=books.find(x=>/^Altro/.test(x.key)),f=D.list.find(x=>/^Altro/.test(x.name));return {n:books.length,ok:b.key===dKey(f),p:P(b),pr:PR[U.id+'||'+dKey(f)]};});console.log(JSON.stringify(pp));ok(pp.n===1&&pp.ok&&Math.abs(pp.p.pct-.5)<.1&&pp.pr&&pp.pr.pct===pp.p.pct,'il segno di lettura c’è ancora, niente doppioni sul telefono');
await k.evaluate(()=>{closeSheets();openBook(books[0].id);});await k.waitForTimeout(1500);ok(await k.evaluate(()=>!!cur&&document.querySelectorAll('#page .b').length>0),'il libro corretto si apre');await k.evaluate(()=>closeReader());
await k.evaluate(()=>dSync(true));await k.waitForTimeout(1200);await k.evaluate(()=>openNuo());ok(!/Da correggere/.test(await testo())&&!/Controlla /.test(await testo()),'e non tornano');
console.log('ERRORI',JSON.stringify(e));await b.close();})();
