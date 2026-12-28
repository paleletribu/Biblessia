// mentre lavora sui libri si può fare altro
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



let ritardo=0;await k.route(/script\.google/,async r=>{const q=r.request(),b=q.method()==='POST'?q.postData():'';if(/"a":"carica"/.test(b)&&ritardo) await new Promise(o=>setTimeout(o,ritardo));const u=new URL(q.url());return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(b?c.post(b):c.get(Object.fromEntries(u.searchParams)))});});
await k.evaluate(()=>{for(const f of D.list) trMetti(f,'Trama di '+f.name);for(const f of D.list) titS()[dKey(f)]=/^Anna/.test(f.name)?{n:{t:'Anna da Siena',a:'Pia Rossi'},c:[],st:[]}:1;titSalva();return trManda();});
const n0=await k.evaluate(()=>D.list.length);ritardo=1500;
await k.evaluate(()=>openTrame());await k.evaluate(()=>{TRD_MAX=0;});await k.click('[data-tm=dentro]');await k.waitForTimeout(400);ok(/Va avanti da solo/.test(await k.innerText('#tmP')),'lavora');ok(!await k.isVisible('[data-tm=dentro]')&&await k.evaluate(()=>[...document.querySelectorAll('#tmL button')].filter(b=>!b.dataset.giro&&b.disabled).length===0),'gli altri tasti restano accesi');
await k.screenshot({path:OUT+'g1.png'});await k.evaluate(()=>closeSheets());await k.waitForTimeout(300);ok(await k.isVisible('#giroBar button')&&/Metto le trame nei libri: \d di/.test(await k.innerText('#giroBar')),'chiusa la finestra va avanti, con la barra in alto');await k.screenshot({path:OUT+'g2.png'});
/* intanto cambio un titolo, e controllo tutti i libri */
await k.evaluate(()=>openTit());ok(await k.isVisible('#tiP .giro'),'si vede anche nelle altre finestre');await k.click('[data-ti=uno]');await k.waitForTimeout(300);
await k.evaluate(()=>openNuo());ok(await k.isEnabled('[data-nu=tutti]'),'Controlla e correggi si può premere');await k.evaluate(()=>{window.MAXG=0;const g=giri.set.bind(giri);giri.set=(a,b)=>{const r=g(a,b);MAXG=Math.max(MAXG,giri.size);return r;};});await k.click('[data-nu=tutti]');await k.waitForTimeout(500);ok(await k.evaluate(()=>MAXG)===2,'due lavori insieme');await k.screenshot({path:OUT+'g3.png'});
/* intanto leggo un libro e ne butto un altro */
await k.evaluate(()=>{closeSheets();return dDownload(D.list.find(f=>/^Canto/.test(f.name)));});await k.waitForTimeout(1500);ok(await k.evaluate(()=>!!cur),'intanto leggo');
await k.evaluate(async()=>{const f=D.list.find(f=>/^Il vento/.test(f.name));await dPost({a:'trash',id:f.id});D.list=D.list.filter(x=>x!==f);dSync(true);});
await k.waitForTimeout(12000);console.log(await k.evaluate(()=>[...giri.values()].map(g=>[g.nome,g.fatti,g.n,g.ora,g.fase])));await k.evaluate(()=>closeReader());
await k.waitForFunction(()=>!giri.size,null,{timeout:60000});await k.waitForTimeout(1500);ok(!await k.isVisible('#giroBar'),'finito: la barra sparisce');await k.evaluate(()=>dSync(true));await k.waitForTimeout(1500);
const fin=await k.evaluate(async()=>{const r=[];for(const f of D.list){const j=await dCall({a:'file',id:f.id}),e=await parseEpub(await (await (await fetch('data:application/epub+zip;base64,'+j.data)).blob()).arrayBuffer());r.push([f.name,e.title,trUguale(e.descr,trDi(f)),nuoStato(f),titS()[dKey(f)]===1,!!f.p]);}return r;});console.log(fin);
ok(fin.length===n0-1&&new Set(fin.map(x=>x[0])).size===fin.length,'nessun doppione, e quello buttato resta buttato');ok(fin.every(x=>x[2]),'la trama è dentro tutti');ok(fin.find(x=>/^Anna/.test(x[0]))[1]==='Anna da Siena','e il titolo cambiato intanto è rimasto');ok(fin.every(x=>x[3]!=='da'),'tutti controllati');ok(fin.every(x=>x[4]),'i titoli già controllati non si ricontrollano');ok(fin.filter(x=>x[5]).length===1,'quello solo mio resta solo mio');
/* ferma, e riparte */
await k.evaluate(()=>{for(const f of D.list) trMetti(f,'Seconda trama di '+f.name);openTrame();});await k.click('[data-tm=dentro]');await k.waitForTimeout(300);await k.click('#tmP [data-giro=ferma]');await k.waitForFunction(()=>!giri.size,null,{timeout:20000});await k.waitForTimeout(500);ok(/Ne mancano/.test(await k.innerText('#tmL'))&&await k.isVisible('[data-tm=dentro]'),'Ferma: riprende da dove era');
/* scrivo mentre lavora: non mi cancella niente */
ritardo=300;await k.click('[data-tm=dentro]');await k.evaluate(()=>{TRB.no[trK(D.list[0].name)]=1;});await k.evaluate(()=>{const f=D.list[0];openTrama(f);trScrivi();});await k.fill('#trM','Sto scrivendo');await k.waitForFunction(()=>!giri.size,null,{timeout:30000});ok(await k.inputValue('#trM')==='Sto scrivendo'&&await k.isVisible('#trM'),'mentre scrivo non mi cambia la finestra');
console.log('ERRORI',JSON.stringify(e));await b.close();})();
