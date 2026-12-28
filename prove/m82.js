// ISBN scritto a mano dentro il file, e trame messe da Claude nel file su Drive
const {chromium}=require('playwright');const fs=require('fs');const finto=require('./finto.js');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;};
const app=fs.readFileSync('/home/claude/biblessia/index.html','utf8');const KEY='K'.repeat(48),OUT=process.env.OUT||'/tmp/';
const c=finto({chiave:KEY,nome:'Pbiblio',desc:'x',centrale:true,rete:()=>{}});const bk=c.Folder('Books',c.root),F=c.File('Canto.epub',fs.readFileSync(__dirname+'/prova.epub'),bk);c.File('_progresso-lettore.json',Buffer.from('{}'),bk);c.get({t:KEY,l:'b1'});
(async()=>{const b=await chromium.launch(),e=[];
async function apre(h,app){const x=await b.newContext({viewport:{width:360,height:760},userAgent:'Mozilla/5.0 (Linux; Android 14; Redmi) AppleWebKit/537.36 Chrome/143 Mobile Safari/537.36',serviceWorkers:'block'});await x.route(/script\.google|openlibrary|googleapis|weserv|itunes|mzstatic/,r=>{const u=r.request().url(),z={'access-control-allow-origin':'*'};if(!u.includes('script.google'))return r.fulfill({status:200,headers:z,body:'{}'});return r.fulfill({status:200,contentType:'application/json',headers:z,body:JSON.stringify(r.request().method()==='POST'?c.post(r.request().postData()):c.get(Object.fromEntries(new URL(u).searchParams)))});});if(app) await x.addInitScript(()=>{window.BibApp=new Proxy({},{get:(t,k)=>k==='arrivi'?()=>'[]':()=>''});});await x.addInitScript(()=>{localStorage.setItem('biblessia.tempoDetto','1');['tourL','tourR'].forEach(k=>localStorage.setItem('lettoreEpub.'+k,'1'));});const p=await x.newPage();p.on('pageerror',q=>e.push(q.message));p.dia=[];p.on('dialog',d=>{p.dia.push(d.message());d.accept();});await p.goto('http://localhost:8790/'+h);await p.waitForTimeout(1800);return p;}



c.post(JSON.stringify({t:KEY,l:'b1',a:'porta',si:true}));
const entra=async n=>{const p=await apre('',true);await p.waitForTimeout(900);await p.fill('#stNome',n);await p.click('#stVai');await p.waitForTimeout(3000);await p.evaluate(()=>{closeSheets();document.querySelector('#tour')&&document.querySelector('#tour').remove();});return p;};






const fai=(titolo,autore,frase,isbn,cop,descr)=>{const f='/tmp/t80.epub';require('child_process').execFileSync('python3',['-c',`
import zipfile,sys
t,a,fr,i,c=sys.argv[1:6]
z=zipfile.ZipFile('/tmp/t80.epub','w');z.writestr('mimetype','application/epub+zip')
z.writestr('META-INF/container.xml','<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="O/c.opf"/></rootfiles></container>')
if c: z.write('/home/claude/biblessia/icona-192.png','O/cover.png')
z.writestr('O/c.opf','<package xmlns="http://www.idpf.org/2007/opf" version="2.0" unique-identifier="i"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:opf="http://www.idpf.org/2007/opf"><dc:identifier id="i">'+(i or 'x')+'</dc:identifier><dc:title>'+t+'</dc:title><dc:creator opf:role="aut" opf:file-as="Z">'+a+'</dc:creator><dc:description>'+(sys.argv[6] if len(sys.argv)>6 else '')+'</dc:description><dc:language>it</dc:language></metadata><manifest>'+''.join('<item id="t%d" href="t%d.xhtml" media-type="application/xhtml+xml"/>'%(n,n) for n in range(6))+('<item id="cv" href="cover.png" media-type="image/png"/>' if c else '')+'</manifest><spine>'+''.join('<itemref idref="t%d"/>'%n for n in range(6))+'</spine></package>')
b='Il '+fr+' vecchio frate camminava piano verso il convento della montagna, pensando al genere umano e alla pace che non aveva mai trovato.'
for n in range(6): z.writestr('O/t%d.xhtml'%n,'<html xmlns="http://www.w3.org/1999/xhtml"><head><title>x</title></head><body><h1>Capitolo %d</h1>'%(n+1)+('<p>Riga %d. '%n+b+'</p>')*4+'</body></html>')
z.close()`,titolo,autore,frase,isbn||'',cop?'1':'',descr||'']);return fs.readFileSync(f);};
const TR='Un ragazzo parte per la montagna e scopre che la strada di casa è più lunga di quella che aveva immaginato. Una storia di amicizia e di coraggio.';
c.File('La strada lunga (Mario Neri).epub',fai('La strada lunga','Mario Neri','uno','','','&lt;p&gt;'+TR+'&lt;/p&gt;'),bk);
c.File('Il vento (Ugo Verdi).epub',fai('Il vento','Ugo Verdi','due','9788831823166'),bk);
c.File('Anna di Siena (Pia Rossi).epub',fai('Anna di Siena','Pia Rossi','tre','9788804668237'),bk);
c.File('Senza nulla (Tito Bo).epub',fai('Senza nulla','Tito Bo','quattro'),bk);
c.File('Segreto (Lia Fo).epub',fai('Segreto','Lia Fo','cinque','','','&lt;p&gt;SEGRETISSIMO '+TR+'&lt;/p&gt;'),bk);
const a=await entra('Orsola'),url=await a.evaluate(()=>ELENCO_URL);
const k=await apre('#entra='+Buffer.from(JSON.stringify({u:url,l:'b1',t:KEY,n:'Fra Paolo'})).toString('base64url'));k.on('dialog',d=>d.accept().catch(()=>{}));
const J=(r,j)=>r.fulfill({json:j,headers:{'access-control-allow-origin':'*'}});
await k.route(/googleapis\.com\/books/,r=>{const q=decodeURIComponent(r.request().url());if(/isbn:9788831823166/.test(q)) return J(r,{items:[{volumeInfo:{title:'Il vento',authors:['Ugo Verdi'],description:'Il vento soffia sul paese e porta via i tetti. '+TR,categories:['Fiction / General']}}]});if(/isbn:9788804668237/.test(q)) return J(r,{items:[{volumeInfo:{title:'Anna di Siena',authors:['Pia Rossi'],description:'The life of a woman of Siena who did many things in the city and was loved by all of the people.',categories:['Religion / General']}},{volumeInfo:{title:'Tutt’altro libro',authors:['Pia Rossi'],description:'SBAGLIATA '+TR}}]});return J(r,{});});
await k.route(/itunes\.apple/,r=>{const q=decodeURIComponent(r.request().url());return J(r,{results:/lookup.*isbn=9788804668237/.test(q)?[{trackName:'Anna di Siena',artistName:'Pia Rossi',description:'<b>La vita di una beata</b> che amava i poveri della sua città.<br/>'+TR,genres:['Biografie','Libri']}]:[]});});
await k.waitForTimeout(2500);await k.evaluate(()=>{closeSheets();if(!U) return addUser('Fra Paolo');});await k.waitForTimeout(600);const su=p=>p.evaluate(()=>{closeSheets();return dSync(true);}).then(()=>p.waitForTimeout(2000));await su(k);
await k.evaluate(()=>dPost({a:'privato',id:D.list.find(f=>/^Segreto/.test(f.name)).id,si:true}));await su(k);

/* ISBN: lo metto io */
ok(await k.evaluate(()=>{const i='9788804668237';return isbnDi(isbn10(i))===i&&isbnDi('ISBN 978-88-04-66823-7')===i&&isbnDi('9788804668238')===''&&isbnDi('abc')==='';}),'ISBN: 10 o 13 cifre, e quelli sbagliati no');
await k.route(/googleapis\.com\/books/,r=>{const q=decodeURIComponent(r.request().url());return J(r,/isbn:9788804668237/.test(q)?{items:[{volumeInfo:{title:'Senza nulla',authors:['Tito Bo'],description:TR}}]}:{});});
await k.evaluate(()=>{for(const f of D.list) TRB.no[trK(f.name)]=1;openTrame();});await k.screenshot({path:OUT+'i1.png'});
await k.locator('.dpr',{hasText:'Senza nulla'}).locator('[data-tm=isbn]').click();await k.waitForTimeout(700);ok(await k.isVisible('#edIsbn')&&await k.inputValue('#edIsbn')==='','campo ISBN vuoto');
await k.fill('#edIsbn','9788804668238');await k.click('#edSave');ok(/non torna/.test(await k.innerText('#toast'))&&await k.isVisible('#sheetEdit'),'numeri sbagliati: lo dice');
await k.fill('#edIsbn','978-88-04-66823-7');await k.screenshot({path:OUT+'i2.png'});await k.click('#edSave');await k.waitForTimeout(3000);
const dl=await k.evaluate(async()=>{const f=D.list.find(f=>/^Senza/.test(f.name)),j=await dCall({a:'file',id:f.id}),e=await parseEpub(await (await (await fetch('data:application/epub+zip;base64,'+j.data)).blob()).arrayBuffer());return [await e.isbn(),e.title,e.spine.length,trDi(f)];});console.log(dl);
ok(dl[0].join()==='9788804668237'&&dl[1]==='Senza nulla'&&dl[2]===6,'è dentro il file');ok(dl[3]===TR&&await k.isVisible('#sheetTrame'),'trovata la trama, e torna all’elenco');
await k.evaluate(()=>{openRemMenu(D.list.findIndex(f=>/^Il vento/.test(f.name)));document.querySelector('#cmEdit').click();});await k.waitForTimeout(700);ok(await k.inputValue('#edIsbn')==='9788831823166','mostra quello che c’è già');
/* Claude mette il file su Drive */
await su(a);const pr=await k.evaluate(()=>['Canto','La strada'].map(n=>trK(D.list.find(f=>f.name.startsWith(n)).name)));
const leggiT=()=>k.evaluate(async()=>dCall({a:'trame'}));const ora=await leggiT();
const m=Object.assign({},ora.m,{[pr[0]]:'Messa da Claude.',[pr[1]]:'Anche questa.'});bk.files.filter(f=>f.name==='_trame-biblessia.json').forEach(f=>{f.tr=true;});c.File('_trame-biblessia.json',Buffer.from(JSON.stringify(m)),bk);
await su(a);ok(!await a.evaluate(()=>/Messa da Claude/.test(JSON.stringify(TRB.m))),'(prima che apra il bibliotecario)');
await k.reload();await k.waitForTimeout(3500);await su(k);await su(a);
for(const [n,p] of [['io',k],['chi legge',a]]) ok(await p.evaluate(()=>trDi(D.list.find(f=>/^Canto/.test(f.name)))==='Messa da Claude.'&&trDi(D.list.find(f=>/^La strada/.test(f.name)))==='Anche questa.'),'le vede '+n);
const v1=(await leggiT()).v;await k.reload();await k.waitForTimeout(3500);await su(k);ok((await leggiT()).v===v1,'e non riscrive a vuoto');
console.log('ERRORI',JSON.stringify(e));await b.close();})();
