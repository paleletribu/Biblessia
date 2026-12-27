// un libro corretto altrove, pagine, autori, figure degli argomenti, barre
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



const a=await entra('Orsola');const cod='#entra='+Buffer.from(JSON.stringify({u:await a.evaluate(()=>ELENCO_URL),l:'b1',t:KEY,n:'Fra Paolo'})).toString('base64url');
const capo=async()=>{const k=await apre(cod);k.on('dialog',d=>d.accept().catch(()=>{}));await k.waitForTimeout(2500);await k.evaluate(()=>{closeSheets();if(!U) return addUser('Fra Paolo');});await k.waitForTimeout(600);await k.evaluate(()=>dSync(true));await k.waitForTimeout(900);return k;};
const giu=async(p,n)=>{await p.evaluate(n=>dDownload(D.list.find(f=>f.name.startsWith(n))),n);await p.waitForTimeout(1500);};
const k1=await capo(),k2=await capo();
/* stesso libro su telefono e computer: sul computer lo sottolineo */
await giu(k1,'Libro a mano');await k1.evaluate(()=>closeReader());await giu(k2,'Libro a mano');
await k2.evaluate(async()=>{const m=cur.meta;m.hls=[{id:'z1',uid:U.id,n:U.name,ch:0,i:2,t:'Un altro cane',pub:false,ts:Date.now()}];await rq(store('books','readwrite').put(m));queueHl(m,m.hls[0]);await flushPush();closeReader();});await k2.waitForTimeout(500);
/* dal telefono correggo una parola: file nuovo */
await k1.evaluate(async()=>{const b=books[0];b.mano=[{da:'gardino',a:'giardino'}];await rq(store('books','readwrite').put(b));manoChiedi(b.id);});await k1.click('#msSi');await k1.waitForTimeout(2500);
await k2.evaluate(()=>dSync(true));await k2.waitForTimeout(1200);const g=await k2.innerText('#grid');ok(!/Solo su questo telefono/.test(g)&&(g.match(/Libro a mano/g)||[]).length===1,'sull’altro dispositivo: niente «solo su questo telefono», niente doppione');
await k2.evaluate(()=>openBook(books[0].id));await k2.waitForTimeout(2500);ok(await k2.evaluate(()=>/giardino/.test(cur.els[1].textContent)&&dKey(dFileOf(cur.meta))===cur.meta.key&&document.querySelectorAll('mark.s').length===1),'aprendolo prende la versione corretta, con la sottolineatura');await k2.evaluate(()=>closeReader());
/* nome con due spazi: Drive lo scrive con uno */
await k1.evaluate(async d=>{const bl=await(await fetch('data:application/epub+zip;base64,'+d)).blob();await importFiles([new File([bl],'Titolo  doppio   spazio.epub',{type:'application/epub+zip'})]);},fs.readFileSync(rotto).toString('base64'));await k1.waitForTimeout(1500);
ok(await k1.evaluate(()=>books.every(b=>!!dFileOf(b)&&dKey(dFileOf(b))===b.key)),'nome con spazi doppi: è nella biblioteca');
await k1.evaluate(async()=>{const b=books.find(b=>/^Titolo/.test(b.key));b.key='Titolo  doppio   spazio.epub|'+b.key.split('|')[1];b.backed=false;await rq(store('books','readwrite').put(b));await dSync(true);});await k1.waitForTimeout(900);ok(await k1.evaluate(()=>books.every(b=>dFileOf(b)&&dKey(dFileOf(b))===b.key))&&!/Solo su questo/.test(await k1.innerText('#grid')),'e si aggiustano anche quelli di prima');
/* un salvataggio non riuscito si riprova da solo */
await k1.evaluate(async()=>{const q=dPost;window.no=1;dPost=async(o,...r)=>{if(o.a==='carica'&&window.no) throw new Error('rete');return q(o,...r);};});await k1.evaluate(async d=>{const bl=await(await fetch('data:application/epub+zip;base64,'+d)).blob();await importFiles([new File([bl],'Riprova.epub',{type:'application/epub+zip'})]);},fs.readFileSync(man).toString('base64'));await k1.waitForTimeout(900);ok(await k1.evaluate(()=>!dFileOf(books.find(b=>/^Riprova/.test(b.key)))),'salvataggio non riuscito');await k1.evaluate(()=>{window.no=0;return dSync(true);});await k1.waitForTimeout(3000);ok(await k1.evaluate(()=>!!dFileOf(books.find(b=>/^Riprova/.test(b.key)))),'alla sincronizzazione dopo ci riprova da solo');
/* pagine */
for(const pg of [true,false]){
await k1.evaluate(pg=>{S.pages=pg;saveS();applyS();const b=books.find(b=>/^Titolo/.test(b.key));return openBook(b.id);},pg);await k1.waitForTimeout(700);const t0=await k1.innerText('#hSub');await k1.waitForTimeout(3500);const t1=await k1.innerText('#hSub');console.log(t0,'|',t1);const m=/pg\. (\d+)\/(\d+)/.exec(t1);ok(m&&+m[1]<=(pg?1:4)&&+m[2]>5,'pagina 1 di tante');
const ve=await k1.evaluate(()=>{const c=$('#content');return S.pages?Math.round(c.scrollWidth/c.clientWidth):Math.ceil($('#page').scrollHeight/c.clientHeight);});ok(Math.abs(ve-m[2])<=(pg?0:1),'il conto è giusto ('+ve+')');
await k1.evaluate(()=>{const c=$('#content');if(S.pages) c.scrollLeft=c.clientWidth*3;else c.scrollTop=c.scrollHeight;});await k1.waitForTimeout(700);const m2=/pg\. (\d+)\/(\d+)/.exec(await k1.innerText('#hSub'));ok(pg?+m2[1]===4:m2[1]===m2[2],'girando cambia');if(pg) await k1.screenshot({path:OUT+'p1.png'});
await k1.evaluate(()=>{S.fs+=8;applyS();});await k1.waitForTimeout(4500);const m3=/pg\. (\d+)\/(\d+)/.exec(await k1.innerText('#hSub'));ok(m3&&+m3[2]>+m2[2],'caratteri più grandi: più pagine');await k1.evaluate(()=>{S.fs-=8;applyS();closeReader();});await k1.waitForTimeout(500);}
await k1.evaluate(()=>{S.pages=true;saveS();applyS();return openBook(books.find(b=>/^Riprova/.test(b.key)).id);});await k1.waitForTimeout(3000);await k1.evaluate(()=>goChapter(1));await k1.waitForTimeout(500);ok(/Cap\. 2\/2 · pg\. 2\/2/.test(await k1.innerText('#hSub')),'capitolo 2, pagina 2 di 2');await k1.evaluate(()=>closeReader());
/* autori */
const u=await k1.evaluate(()=>{const n=[['Gilbert Keith Chesterton',false],['G.K. Chesterton',false],['G. K. Chesterton',true],['Chesterton',false],['G.K.Cesterton',false],['Tolkien J.R.R.',false],['J. R. R. Tolkien',false],['JRR Tolkien',false],['C.S. Lewis [Lewis, C.S.]',false],['C. S. Lewis',false],['Lewis, C.S.',false],['San Francesco di Sales',false],['Papa Francesco',false],['Francesco di Sales',false],['Giovanni Paolo II',false],['San Giovanni Paolo II',false],['San Giovanni della Croce',false],['Maria Valtorta',false],['Valtorta Maria',false],['Antonio Rossi',false],['Aldo Rossi',false],['A. Rossi',false],['MAURICE LEBLANC',false],['Maurice Leblanc',false]],R=autUnisci(n);const g={};n.forEach(x=>(g[R.get(x[0])]=g[R.get(x[0])]||[]).push(x[0]));return g;});console.log(u);
ok(u['G. K. Chesterton']&&u['G. K. Chesterton'].length===5,'Chesterton è uno solo, col nome corretto a mano');ok(Object.keys(u).length===12,'gli altri uniti, i diversi restano diversi ('+Object.keys(u).length+')');
await k1.route(/wikipedia\.org/,r=>r.fulfill({json:{query:{pages:{1:{index:1,title:'Carlo Uno',description:'calciatore italiano',thumbnail:{source:'http://localhost:8790/icon-192.png'}},2:{index:2,title:'Carlo Uno (scrittore)',description:'scrittore italiano',thumbnail:{source:'http://localhost:8790/icona-192.png'}}}}},headers:{'access-control-allow-origin':'*'}}));
await k1.evaluate(async()=>{for(const b of books){b.author='Carlo Uno';await rq(store('books','readwrite').put(b));}S.view='authors';renderLib();});await k1.waitForTimeout(1500);ok(await k1.locator('.aut img.fo').count()===1&&/icona-192/.test(await k1.getAttribute('.aut img.fo','src')),'foto: solo quella dello scrittore');ok(await k1.locator('#grid .card').count()===0,'chiusi');await k1.screenshot({path:OUT+'p2.png'});await k1.click('.aut:has(img)');await k1.waitForTimeout(300);console.log(await k1.innerText('#grid'));ok(await k1.locator('#grid .card').count()>=2,'tocco la foto: i suoi libri');await k1.click('[data-auti]');await k1.click('[data-au=no]');await k1.waitForTimeout(500);await k1.waitForTimeout(300);ok(await k1.locator('.aut img.fo').count()===0,'foto sbagliata: via');
await k1.evaluate(()=>{S.view='args';S.arg='tutti';for(const [i,b] of books.entries()) b.title=['Pinocchio','San Benedetto, vita','La mente adolescente'][i]||b.title;D.list.push({id:'q1',name:'Eretici - Chesterton.epub',size:5},{id:'q2',name:'Il Vangelo.epub',size:6},{id:'q3',name:'Zyx.epub',size:7});renderLib();});await k1.waitForTimeout(400);await k1.screenshot({path:OUT+'p3.png'});await k1.evaluate(()=>document.querySelector('[data-arc=r]').click());await k1.waitForTimeout(300);await k1.screenshot({path:OUT+'p4.png'});ok(await k1.locator('.argb').count()===1,'argomento aperto con la figura');
await k1.evaluate(()=>{lavoro('x','Salvo «Pinocchio» su Drive…',null);});ok(await k1.isVisible('#lav .barra'),'barra');await k1.screenshot({path:OUT+'p5.png'});await k1.evaluate(()=>lavoro('x'));ok(!await k1.isVisible('#lav'),'poi sparisce');
ok(!/Formati/.test(await k1.innerText('#tabs')),'Formati non c’è più');
console.log('ERRORI',JSON.stringify(e));await b.close();})();
