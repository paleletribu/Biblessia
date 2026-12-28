// titoli e autori: si trovano, si cercano, si scrivono dentro il file; copertine dentro il file
const {chromium}=require('playwright');const fs=require('fs');const finto=require('./finto.js');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;};
const app=fs.readFileSync('/home/claude/biblessia/index.html','utf8');const KEY='K'.repeat(48),OUT=process.env.OUT||'/tmp/';
const c=finto({chiave:KEY,nome:'Pbiblio',desc:'x',centrale:true,rete:()=>{}});const bk=c.Folder('Books',c.root),F=c.File('Canto.epub',fs.readFileSync(__dirname+'/prova.epub'),bk);c.File('_progresso-lettore.json',Buffer.from('{}'),bk);c.get({t:KEY,l:'b1'});
(async()=>{const b=await chromium.launch(),e=[];
async function apre(h,app){const x=await b.newContext({viewport:{width:360,height:760},userAgent:'Mozilla/5.0 (Linux; Android 14; Redmi) AppleWebKit/537.36 Chrome/143 Mobile Safari/537.36',serviceWorkers:'block'});await x.route(/script\.google|openlibrary|googleapis|weserv|itunes|mzstatic/,r=>{const u=r.request().url(),z={'access-control-allow-origin':'*'};if(!u.includes('script.google'))return r.fulfill({status:200,headers:z,body:'{}'});return r.fulfill({status:200,contentType:'application/json',headers:z,body:JSON.stringify(r.request().method()==='POST'?c.post(r.request().postData()):c.get(Object.fromEntries(new URL(u).searchParams)))});});if(app) await x.addInitScript(()=>{window.BibApp=new Proxy({},{get:(t,k)=>k==='arrivi'?()=>'[]':()=>''});});await x.addInitScript(()=>{localStorage.setItem('biblessia.tempoDetto','1');['tourL','tourR'].forEach(k=>localStorage.setItem('lettoreEpub.'+k,'1'));});const p=await x.newPage();p.on('pageerror',q=>e.push(q.message));p.dia=[];p.on('dialog',d=>{p.dia.push(d.message());d.accept();});await p.goto('http://localhost:8790/'+h);await p.waitForTimeout(1800);return p;}



c.post(JSON.stringify({t:KEY,l:'b1',a:'porta',si:true}));
const entra=async n=>{const p=await apre('',true);await p.waitForTimeout(900);await p.fill('#stNome',n);await p.click('#stVai');await p.waitForTimeout(3000);await p.evaluate(()=>{closeSheets();document.querySelector('#tour')&&document.querySelector('#tour').remove();});return p;};






const fai=(titolo,autore,frase,isbn,cop)=>{const f='/tmp/t80.epub';require('child_process').execFileSync('python3',['-c',`
import zipfile,sys
t,a,fr,i,c=sys.argv[1:6]
z=zipfile.ZipFile('/tmp/t80.epub','w');z.writestr('mimetype','application/epub+zip')
z.writestr('META-INF/container.xml','<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="O/c.opf"/></rootfiles></container>')
if c: z.write('/home/claude/biblessia/icona-192.png','O/cover.png')
z.writestr('O/c.opf','<package xmlns="http://www.idpf.org/2007/opf" version="2.0" unique-identifier="i"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:opf="http://www.idpf.org/2007/opf"><dc:identifier id="i">'+(i or 'x')+'</dc:identifier><dc:title>'+t+'</dc:title><dc:creator opf:role="aut" opf:file-as="Z">'+a+'</dc:creator><dc:language>it</dc:language></metadata><manifest>'+''.join('<item id="t%d" href="t%d.xhtml" media-type="application/xhtml+xml"/>'%(n,n) for n in range(6))+('<item id="cv" href="cover.png" media-type="image/png"/>' if c else '')+'</manifest><spine>'+''.join('<itemref idref="t%d"/>'%n for n in range(6))+'</spine></package>')
b='Il '+fr+' vecchio frate camminava piano verso il convento della montagna, pensando al genere umano e alla pace che non aveva mai trovato.'
for n in range(6): z.writestr('O/t%d.xhtml'%n,'<html xmlns="http://www.w3.org/1999/xhtml"><head><title>x</title></head><body><h1>Capitolo %d</h1>'%(n+1)+('<p>Riga %d. '%n+b+'</p>')*4+'</body></html>')
z.close()`,titolo,autore,frase,isbn||'',cop?'1':'']);return fs.readFileSync(f);};
c.File('Lavventurosa vita di SantAgostino (Louis de Wohl).epub',fai('Lavventurosa vita di SantAgostino','Louis de Wohl','agostino'),bk);
c.File('3021f522aaddec38b95c73b1090ac3425f4cf4.epub',fai('3021f522aaddec38b95c73b1090ac3425f4cf4','Unknown','uomovivo'),bk);
c.File('Il mondo al contrario (Robero Vannacci).epub',fai('Il mondo al contrario','Robero Vannacci','contrario','9788831823166'),bk);
c.File('DOC-20241221-WA0012..epub',fai('DOC-20241221-WA0012.','Unknown','ignoto'),bk);
c.File('Giusto (Mario Neri).epub',fai('Giusto','Mario Neri','giusto','',1),bk);
const a=await entra('Orsola'),url=await a.evaluate(()=>ELENCO_URL);
const k=await apre('#entra='+Buffer.from(JSON.stringify({u:url,l:'b1',t:KEY,n:'Fra Paolo'})).toString('base64url'));k.on('dialog',d=>d.accept().catch(()=>{}));
const J=(r,j)=>r.fulfill({json:j,headers:{'access-control-allow-origin':'*'}}),gi=(t,au)=>({volumeInfo:{title:t,authors:[au]}});
await k.route(/googleapis\.com\/books/,r=>{const q=decodeURIComponent(r.request().url());if(/uomovivo|"[^"]*"/.test(q)&&/"/.test(q)) return J(r,{items:/uomovivo/.test(q)||k.uv?[gi('Uomovivo','Gilbert Keith Chesterton')]:[]});if(/isbn:9788831823166/.test(q)) return J(r,{items:[gi('Il mondo al contrario','Roberto Vannacci')]});if(/contrario/i.test(q)) return J(r,{items:[gi('Il mondo al contrario','Roberto Vannacci')]});return J(r,{});});
await k.route(/itunes\.apple/,r=>{const q=decodeURIComponent(r.request().url());return J(r,{results:/contrario/i.test(q)?[{trackName:'Il mondo al contrario',artistName:'Roberto Vannacci'}]:/agostino/i.test(q)?[{trackName:"L'avventurosa vita di Sant'Agostino",artistName:'Louis de Wohl'}]:[]});});
await k.route(/openlibrary/,r=>J(r,/inside/.test(r.request().url())&&/uomovivo/.test(r.request().url())?{hits:{hits:[{edition:{title:'Uomovivo',authors:[{name:'G. K. Chesterton'}]}}]}}:{docs:[]}));
await k.waitForTimeout(2500);await k.evaluate(()=>{closeSheets();if(!U) return addUser('Fra Paolo');});await k.waitForTimeout(600);const su=p=>p.evaluate(()=>{closeSheets();return dSync(true);}).then(()=>p.waitForTimeout(2500));await su(k);await su(a);
await k.evaluate(()=>openHub());await k.waitForTimeout(500);await k.click('[data-h=tit]');await k.waitForTimeout(300);let fr=0;k.on('request',r=>{if(/inside|itunes/.test(r.url())) fr++;});const t0=Date.now();await k.click('[data-ti=via]');await k.waitForFunction(()=>!titGira);console.log('ms',Date.now()-t0);ok(fr===0&&Date.now()-t0<6000,'solo ISBN: veloce');let t=await k.innerText('#tiL');console.log(t.slice(0,300));ok(/libri non li ho trovati con l’ISBN/.test(t)&&/Sì, cercali/.test(t),'senza ISBN: lo chiede');await k.screenshot({path:OUT+'t4.png'});await k.click('[data-ti=frasi]');await k.waitForFunction(()=>!titGira);t=await k.innerText('#tiL');ok(!/con l’ISBN\s/.test(t)&&!/cercali/.test(t),'cercati: non lo richiede');console.log(t);await k.screenshot({path:OUT+'t1.png'});
ok(/→ L[’']avventurosa vita di Sant[’']Agostino/.test(t),'apostrofi');ok(/→ Uomovivo/.test(t)&&/frase del libro/.test(t),'il codice: trovato con una frase');ok(/Roberto Vannacci/.test(t),'autore scritto male');ok(/Questi scrivili tu \(1\)/.test(t),'quello che non trova lo lascia a me');ok(!/Giusto/.test(t),'quelli giusti non li tocca');
await k.click('[data-ti=tutti]');await k.waitForTimeout(9000);t=await k.innerText('#tiL');console.log(t);ok(!/Da cambiare/.test(t),'cambiati tutti');
await k.click('[data-ti=mano]');await k.waitForTimeout(300);await k.fill('#edTitle','Preparazione alla Messa');await k.fill('#edAuthor','');await k.screenshot({path:OUT+'t2.png'});await k.click('#edSave');await k.waitForTimeout(3500);ok(await k.isVisible('#sheetTit')&&/a posto/.test(await k.innerText('#tiL')),'scritto da me, e torna all’elenco');
/* gli altri lettori, e il file */
await su(a);await a.waitForTimeout(2500);const ta=await a.evaluate(()=>D.list.map(f=>remT(f)+'/'+remA(f)).sort());console.log(ta);ok(ta.some(x=>/^L[’']avventurosa/.test(x))&&ta.some(x=>/^Uomovivo\/.*Chesterton/.test(x))&&ta.some(x=>/Roberto Vannacci/.test(x))&&ta.some(x=>/^Preparazione alla Messa/.test(x)),'li vedono tutti');
/* copertina dentro */
const lg=()=>k.evaluate(async()=>{const f=D.list.find(f=>/^Giusto/.test(f.name)),j=await dCall({a:'file',id:f.id}),e=await parseEpub(await (await (await fetch('data:application/epub+zip;base64,'+j.data)).blob()).arrayBuffer()),d=await e.zip.get(e.coverPath),m=await createImageBitmap(new Blob([d]));return [e.coverPath,m.width,m.height,e.title,e.spine.length,f.id];});
const p0=await lg();await k.evaluate(async()=>{const c=document.createElement('canvas');c.width=600;c.height=900;const g=c.getContext('2d');g.fillStyle='#c33';g.fillRect(0,0,600,900);g.fillStyle='#fff';g.fillRect(100,200,300,80);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));cvT={b:null,f:D.list.find(f=>/^Giusto/.test(f.name))};await cvUsa({b,u:''});});await k.waitForTimeout(1500);const p1=await lg();console.log(p0,p1);ok(p0[1]===192&&p1[1]===600&&p1[2]===900&&p1[3]==='Giusto'&&p1[4]===6&&p1[5]!==p0[5],'la copertina è dentro il file');
await k.evaluate(()=>openTit());ok(!/Copertine/.test(await k.innerText('#tiL')),'niente copertine da mettere dentro');
/* cercalo su internet, dal menu */
await k.evaluate(()=>{closeSheets();openRemMenu(D.list.findIndex(f=>/contrario/.test(f.name)));});await k.click('#cmEdit');await k.click('#edCerca');await k.waitForTimeout(2500);console.log(await k.innerText('#edL'));ok(/Il mondo al contrario/.test(await k.innerText('#edL')),'cerca dal menu');await k.screenshot({path:OUT+'t3.png'});await k.click('[data-ed="0"]');ok(await k.inputValue('#edAuthor')==='Roberto Vannacci','un tocco riempie');
/* senza rete */
await k.unroute(/googleapis\.com\/books/);for(const x of [/googleapis/,/itunes/,/openlibrary/]) await k.route(x,r=>r.abort());await k.evaluate(()=>{titM={};titSalva();openTit();});await k.evaluate(()=>{for(const x in metaMemo) delete metaMemo[x];});await k.click('[data-ti=via]');await k.waitForTimeout(5000);ok(/internet non risponde/.test(await k.innerText('#tiL')),'senza internet lo dice');
console.log('ERRORI',JSON.stringify(e));await b.close();})();