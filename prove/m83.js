// trame dentro i file (dc:description)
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


ok(await k.evaluate(()=>mkN(85)==='85'&&mkN(86)==='⎊1.1'&&mkN(170)==='⎊1.85'&&mkN(171)==='⎊2.1'),'contatore');
await k.evaluate(()=>{for(const f of D.list) if(!/^Senza/.test(f.name)) trMetti(f,'Trama di '+f.name+' con «virgolette», <segni> & a capo.\nSeconda riga.');return trManda();});
await su(a);await a.evaluate(()=>dDownload(D.list.find(f=>/^Il vento/.test(f.name))));await a.waitForTimeout(2500);await a.evaluate(async()=>{closeReader();await dSync(true);vistiTutti();renderLib();});
const prima=await k.evaluate(()=>D.list.map(f=>[f.name,f.id,f.size,!!f.p]));console.log(prima.length);
await k.evaluate(()=>{for(const f of D.list) if(!trDi(f)) TRB.no[trK(f.name)]=1;openTrame();});ok(/Metti le trame dentro 5 libri/.test(await k.innerText('#tmL')),'quanti');await k.screenshot({path:OUT+'d1.png'});
await k.evaluate(()=>{TRD_MAX=0;});await k.click('[data-tm=dentro]');await k.waitForTimeout(300);await k.screenshot({path:OUT+'d2.png'});await k.waitForFunction(()=>!titGira,null,{timeout:60000});await k.waitForTimeout(1500);console.log((await k.innerText('#tmL')).slice(0,80));ok(/Fatto: le trame sono dentro/.test(await k.innerText('#tmL'))&&await k.locator('[data-tm=dentro]').count()===0,'fatto');await k.screenshot({path:OUT+'d3.png'});
const dopo=await k.evaluate(async()=>{const r=[];for(const f of D.list){const j=await dCall({a:'file',id:f.id}),e=await parseEpub(await (await (await fetch('data:application/epub+zip;base64,'+j.data)).blob()).arrayBuffer());r.push([f.name,f.id,trUguale(e.descr,trDi(f)),e.spine.length,!!f.p,e.title]);}return r;});console.log(dopo);
ok(dopo.length===prima.length&&dopo.every(x=>/^Senza/.test(x[0])?prima.some(y=>y[1]===x[1]):x[2]&&!prima.some(y=>y[1]===x[1])),'dentro ogni file, solo dove c’è la trama');ok(dopo.filter(x=>x[4]).length===1&&/^Segreto/.test(dopo.find(x=>x[4])[0]),'quello solo mio resta solo mio');
await su(a);ok(await a.evaluate(()=>nuoviLibri().length===0&&D.visti.length>0),'per gli altri non sono libri nuovi');ok(await a.evaluate(()=>!(D.avvisi||[]).length),'e nessun avviso di libro tolto');
await a.evaluate(()=>openBook(books[0].id));await a.waitForTimeout(3000);ok(await a.evaluate(()=>!!dFileOf(books[0])&&books.length===1),'chi lo ha scaricato lo legge ancora');await a.evaluate(()=>closeReader());
/* un'altra volta: non riscrive */
await k.evaluate(()=>{TRD={};trdSalva();openTrame();});const id1=await k.evaluate(()=>D.list.map(f=>f.id).sort().join());await k.click('[data-tm=dentro]');await k.waitForFunction(()=>!titGira);await k.waitForTimeout(800);ok(await k.evaluate(()=>D.list.map(f=>f.id).sort().join())===id1,'se c’è già non lo riscrive');
/* cambio la trama, poi il titolo: entra anche lei */
await k.evaluate(async()=>{const f=D.list.find(f=>/^Anna/.test(f.name));trMetti(f,'Trama nuova di Anna.');openTrame();});ok(/dentro 1 libro/.test(await k.innerText('#tmL')),'trama cambiata: la ripropone');
const n=await k.evaluate(async()=>{const f=D.list.find(f=>/^Anna/.test(f.name));await salvaMeta({b:null,f},{title:'Anna',author:'Pia Rossi'});const g=D.list.find(f=>/^Anna/.test(f.name)),e=await parseEpub(await (await nuoBlob(g)).arrayBuffer());return [e.title,e.descr,trdManca().length];});console.log(n);ok(n[0]==='Anna'&&n[1]==='Trama nuova di Anna.'&&n[2]===0,'entra insieme al titolo');
console.log('ERRORI',JSON.stringify(e));await b.close();})();
