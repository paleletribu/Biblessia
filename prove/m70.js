// Gestisci: menu subito, libri nuovi da controllare, doppioni
const {chromium}=require('playwright');const fs=require('fs');const finto=require('./finto.js');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;};
const app=fs.readFileSync('/home/claude/biblessia/index.html','utf8');const KEY='K'.repeat(48),OUT=process.env.OUT||'/tmp/';
const c=finto({chiave:KEY,nome:'Pbiblio',desc:'x',centrale:true,rete:()=>{}});const bk=c.Folder('Books',c.root),F=c.File('Canto.epub',fs.readFileSync(__dirname+'/prova.epub'),bk);c.File('_progresso-lettore.json',Buffer.from('{}'),bk);c.get({t:KEY,l:'b1'});
(async()=>{const b=await chromium.launch(),e=[];
async function apre(h,app){const x=await b.newContext({viewport:{width:360,height:760},userAgent:'Mozilla/5.0 (Linux; Android 14; Redmi) AppleWebKit/537.36 Chrome/143 Mobile Safari/537.36',serviceWorkers:'block'});await x.route(/script\.google|openlibrary|googleapis|weserv|itunes|mzstatic/,r=>{const u=r.request().url(),z={'access-control-allow-origin':'*'};if(!u.includes('script.google'))return r.fulfill({status:200,headers:z,body:'{}'});return r.fulfill({status:200,contentType:'application/json',headers:z,body:JSON.stringify(r.request().method()==='POST'?c.post(r.request().postData()):c.get(Object.fromEntries(new URL(u).searchParams)))});});if(app) await x.addInitScript(()=>{window.BibApp=new Proxy({},{get:(t,k)=>k==='arrivi'?()=>'[]':()=>''});});await x.addInitScript(()=>{localStorage.setItem('biblessia.tempoDetto','1');['tourL','tourR'].forEach(k=>localStorage.setItem('lettoreEpub.'+k,'1'));});const p=await x.newPage();p.on('pageerror',q=>e.push(q.message));p.dia=[];p.on('dialog',d=>{p.dia.push(d.message());d.accept();});await p.goto('http://localhost:8790/'+h);await p.waitForTimeout(1800);return p;}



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
c.File('Libro rotto - Carlo Uno.epub',fs.readFileSync(rotto),bk);c.File('Libro_di_prova.epub',Buffer.from('non sono un epub, no'),bk);
const a=await entra('Orsola');await a.click('#btnDrive');await a.waitForTimeout(300);ok(await a.isVisible('#sheetLib')&&!await a.isVisible('#sheetHub'),'chi legge vede le sue biblioteche');
const k=await apre('#entra='+Buffer.from(JSON.stringify({u:await a.evaluate(()=>ELENCO_URL),l:'b1',t:KEY,n:'Fra Paolo'})).toString('base64url'));await k.waitForTimeout(2500);await k.evaluate(()=>{closeSheets();if(!U) return addUser('Fra Paolo');});await k.waitForTimeout(600);await k.evaluate(()=>dSync(true));await k.waitForTimeout(900);
/* rete lenta: il menu si apre lo stesso subito */
await k.evaluate(()=>{const q=dCall;window.lento=2500;dCall=async(...r)=>{await new Promise(ok=>setTimeout(ok,window.lento));return q(...r);};});
await k.click('#btnDrive');await k.waitForTimeout(150);ok(await k.isVisible('#sheetHub [data-h=nuovi]'),'si apre subito, anche con la rete lenta');
const voci=await k.locator('#huL [data-h]').evaluateAll(l=>l.map(x=>x.dataset.h));ok(['piu','nuovi','doppi','arg','cosa','cop','stat','persone','msg','invita','inviti','porte','avvisi','nome','dev','agg','libs','trova','crea','cod','esci'].every(x=>voci.includes(x)),'ci sono tutte le voci');
await k.waitForTimeout(3500);ok(/1 persona/.test(await k.innerText('[data-h=persone]')),'poi arrivano i numeri');await k.screenshot({path:OUT+'g1.png'});await k.evaluate(()=>{$('#sheetHub').scrollTop=9999});await k.waitForTimeout(200);await k.screenshot({path:OUT+'g2.png'});
await k.click('[data-h=persone]');await k.waitForTimeout(150);ok(/Orsola/.test(await k.innerText('#gBody'))&&!await k.isVisible('#gNome')&&await k.innerText('#admT')==='Chi è dentro','le persone: subito, e solo loro');
await k.click('#sheetAdm [data-hind]');await k.waitForTimeout(150);ok(await k.isVisible('#sheetHub')&&!await k.isVisible('#sheetAdm'),'‹ Gestisci torna indietro');
await k.click('[data-h=nome]');ok(await k.isVisible('#gNome')&&!/Orsola/.test(await k.innerText('#gBody')),'nome e descrizione');await k.click('#sheetAdm [data-hind]');await k.click('[data-h=porte]');ok(await k.locator('#gBody [role=switch]:visible').count()===2,'come si entra: i due interruttori');await k.click('#sheetAdm [data-hind]');await k.click('[data-h=inviti]');ok(/Nessun invito/.test(await k.innerText('#gBody')),'nessun invito');await k.click('#sheetAdm [data-hind]');
await k.evaluate(()=>{window.lento=0;});
c.post(JSON.stringify({t:KEY,l:'b1',a:'porta',si:false}));c.post(JSON.stringify({l:'b1',a:'chiedi',n:'Carlo',t:'x'.repeat(30)}));await k.evaluate(()=>gLeggi());await k.waitForTimeout(500);ok(/Una persona vuole entrare/.test(await k.innerText('#huL')),'da fare in cima');await k.click('[data-h=fare]');await k.waitForTimeout(300);await k.locator('#gBody [data-g=si]:visible').click();await k.waitForTimeout(900);ok(/Niente da fare/.test(await k.innerText('#gBody')),'accettato: niente da fare');await k.click('#sheetAdm [data-hind]');
/* libri nuovi */
ok(/3 da controllare/.test(await k.innerText('[data-h=nuovi]')),'3 da controllare');await k.click('[data-h=nuovi]');await k.click('[data-nu=via]');await k.waitForTimeout(4000);const nu=await k.innerText('#nuL');console.log(nu.slice(0,500));await k.screenshot({path:OUT+'g3.png'});ok(/Libro rotto/.test(nu)&&/spezzate/.test(nu)&&/non si apre/.test(nu)&&/1 libro a posto/.test(nu),'trova quello rotto e quello che non si apre');
await k.locator('.gcard',{hasText:'non si apre'}).locator('[data-nu=bene]').click();ok(!/non si apre/.test(await k.innerText('#nuL')),'va bene così');
await k.click('.gcard:has-text("spezzate") [data-nu=corr]');await k.waitForTimeout(1500);ok(await k.isVisible('#sheetCorr')&&/spezzate/.test(await k.innerText('#coDiag')),'Correggi apre il correttore');await k.click('#coBib');await k.waitForTimeout(5000);await k.click('#coBib');await k.waitForTimeout(3000);await k.evaluate(()=>{closeReader();const b=books.find(x=>x.corr);openCardMenu(b.id);});await k.click('#cmCorr');await k.waitForTimeout(1200);await k.click('#coMetti');await k.waitForTimeout(3000);
ok(await k.evaluate(()=>nuoRotti().length)===0&&await k.evaluate(()=>nuoDa().length)===0,'corretto e messo: non resta da correggere');
/* doppioni */
await k.click('#btnDrive');await k.waitForTimeout(600);await k.click('[data-h=doppi]');await k.waitForTimeout(1500);const dt=await k.innerText('#doL');await k.screenshot({path:OUT+'g4.png'});ok(await k.locator('[data-dg]').count()===2&&/Libro di prova/.test(dt)&&/Libro rotto/.test(dt),'due coppie: il libro di prova, e il libro corretto con il vecchio');
k.on('dialog',d=>d.accept());await k.locator('[data-df]:has-text("Libro_di_prova.epub") [data-dx]').click();await k.waitForTimeout(500);if(await k.isVisible('#sheetVia')) await k.click('#sheetVia [data-via=no]');await k.waitForTimeout(1500);ok(await k.locator('[data-dg]').count()===1&&await k.isVisible('#sheetDop'),'butto un doppio, resto lì');
await k.click('[data-dn]');await k.waitForTimeout(200);ok(/Non trovo libri doppi/.test(await k.innerText('#doL')),'non sono doppi: non li ripropone');
await k.click('#sheetDop [data-hind]');await k.click('[data-h=arg]');await k.waitForTimeout(400);ok(await k.evaluate(()=>S.view)==='args','argomenti');await k.click('#btnDrive');await k.click('[data-h=libs]');ok(await k.isVisible('#sheetLib')&&await k.isVisible('#lbFind'),'cambia biblioteca');
/* titolo rovinato dentro il file, e menu dei tre puntini */
ok(await k.evaluate(()=>['/tmp/tmp.g4u55aL0Fg/bed85ca3587250c69e3e7c9420ae40b0.pdf','C:\\Users\\a\\b.doc','/app/public/x.pdf','file:///a/b.html'].every(junkT)&&!['Fede e/o ragione','L’uomo/la donna','Uno, nessuno e centomila','1984','Lettera a/da un amico'].some(junkT)),'riconosce i titoli che sono percorsi');
await k.evaluate(async()=>{const b=books[0];b.title='/tmp/tmp.g4u55aL0Fg/bed85ca3587250c69e3e7c9420ae40b0.pdf';b.author='Rino Cammilleri';b.key='I santi militari (Rino Cammilleri) (z-library.sk, 1lib.sk, z-lib.sk).epub|1000240';b.gen=true;await rq(store('books','readwrite').put(b));closeSheets();S.view='all';await loadLib();});await k.waitForTimeout(500);
ok(await k.evaluate(()=>books.some(b=>b.title==='I santi militari')),'il titolo torna giusto');
await k.evaluate(()=>openCardMenu(books[0].id));await k.waitForTimeout(300);await k.screenshot({path:OUT+'g5.png'});ok(await k.locator('#sheetCard .htl:visible svg path').count()===await k.locator('#sheetCard .htl:visible').count()&&await k.locator('#sheetCard h3:visible').count()>=3,'menu a gruppi con le icone');
await k.setViewportSize({width:1500,height:800});await k.evaluate(()=>{closeSheets();openRemMenu(0);});await k.waitForTimeout(300);await k.screenshot({path:OUT+'g6.png'});await k.evaluate(()=>{closeSheets();openHub();});await k.waitForTimeout(500);await k.screenshot({path:OUT+'g7.png'});
console.log('ERRORI',JSON.stringify(e));await b.close();})();
