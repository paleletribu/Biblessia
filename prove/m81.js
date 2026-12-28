// trame e argomenti: dal file, dall’ISBN, dal titolo; una volta trovate le vedono tutti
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
await k.evaluate(()=>openHub());await k.waitForTimeout(400);ok(/6 senza trama/.test(await k.innerText('[data-h=trame]')),'Gestisci: quanti senza trama');await k.click('[data-h=trame]');await k.waitForTimeout(300);await k.click('[data-tm=via]');await k.waitForTimeout(500);await k.waitForFunction(()=>!titGira);await k.waitForTimeout(1500);let t=await k.innerText('#tmL');console.log(t);await k.screenshot({path:OUT+'r1.png'});
ok(/Trovate 4 trame/.test(t)&&/Da far fare a Claude \(2\)/.test(t)&&/Senza nulla/.test(t),'trovate; le altre a parte');
const di=(p,n)=>p.evaluate(n=>{const f=D.list.find(f=>f.name.startsWith(n));return f?[trDi(f),argDi(null,f).join()]:null;},n);
const an=await di(k,'Anna');console.log(an);ok(/^La vita di una beata/.test(an[0])&&!/SBAGLIATA|The life|</.test(an[0]),'in italiano, senza codici, del libro giusto');ok((await di(k,'Il vento'))[1]==='r'&&an[1]==='s','argomenti: romanzo e santi');
await su(a);const va=await di(a,'La strada');ok(va&&va[0]===TR,'la vede chi legge');ok((await di(a,'Il vento'))[1]==='r','e anche l’argomento');ok(!await a.evaluate(()=>JSON.stringify(TRB).includes('SEGRETISSIMO')),'quella di un libro solo mio non parte');
await a.evaluate(()=>{S.view='all';renderLib();});await a.locator('.card[data-rn^="La strada"] [data-tra]').click();await a.waitForTimeout(300);ok(/montagna/.test(await a.innerText('#trP'))&&await a.locator('[data-tr=mod]').count()===0&&await a.isVisible('[data-tr=apri]'),'scheda per chi legge');await a.screenshot({path:OUT+'r2.png'});await a.click('[data-tr=dopo]');await a.waitForTimeout(300);await a.click('[data-tr=apri]');await a.waitForTimeout(2500);ok(await a.evaluate(()=>!!cur),'Leggilo lo apre');
const tk=await a.evaluate(()=>D.token);ok(!!c.post(JSON.stringify({t:tk,l:'b1',a:'trama',tr:[{k:'tabc1',t:'x'}]})).error,'chi legge non può scriverle');
/* le altre a Claude */
ok(await k.evaluate(()=>!Object.values(TRB.m).some(x=>/SBAGLIATA/.test(x))),'mai con il solo titolo');
await k.evaluate(()=>{window.SH=null;navigator.canShare=()=>true;navigator.share=async o=>{window.SH=await o.files[0].text();};copyText=async t=>{window.CP=t;return true;};});
await k.click('[data-tm=claude]');await k.waitForTimeout(1500);ok(await k.innerText('[data-tm=claude]')==='Invia a Claude','file pronto');await k.screenshot({path:OUT+'r5.png'});await k.click('[data-tm=claude]');await k.waitForTimeout(400);const sh=await k.evaluate(()=>SH);console.log(sh.slice(0,1500));ok(/Titolo: Senza nulla/.test(sh)&&/quattro vecchio frate/.test(sh)&&/=== t\w+ ===/.test(sh)&&!/SEGRET/.test(sh),'a Claude vanno codice, titolo e pezzi del testo');
const kk=await k.evaluate(()=>['Senza','Canto'].map(n=>trK(D.list.find(f=>f.name.startsWith(n)).name)));
await k.evaluate(()=>{navigator.clipboard.readText=async()=>{throw 0;};});await k.click('[data-tm=incolla]');await k.fill('#tmT','ciao');await k.click('[data-tm=metti]');ok(/non riconosco/.test(await k.innerText('#toast')),'risposta sbagliata: lo dice');
await k.fill('#tmT','Ecco le trame:\n\n=== '+kk[0]+' ===\nUn frate cammina verso il convento.\n\nPensa alla **pace**.\n\n**=== '+kk[1]+' ===**\nnon lo so\n');await k.click('[data-tm=metti]');await k.waitForTimeout(900);ok(/Messa 1 trama/.test(await k.innerText('#tmL')),'messa');await su(a);ok((await di(a,'Senza'))[0]==='Un frate cammina verso il convento.\nPensa alla pace.'&&(await di(a,'Canto'))[0]==='','la vedono tutti; «non lo so» resta vuota');
await k.evaluate(()=>{const f=D.list.find(f=>/^Senza/.test(f.name));trMetti(f,'');TRB.no[trK(f.name)]=1;openTrame();});
/* scritta da me */
await k.locator('.dpr',{hasText:'Senza nulla'}).locator('[data-tm=mano]').click();await k.fill('#trM','Trama scritta da Paolo.\nSeconda riga.');await k.screenshot({path:OUT+'r3.png'});await k.click('[data-tr=salva]');await k.waitForTimeout(900);ok(/la vedono tutti/.test(await k.innerText('#toast')),'scritta da me');await a.evaluate(()=>closeReader());await su(a);ok((await di(a,'Senza'))[0]==='Trama scritta da Paolo.\nSeconda riga.','e la vedono');await a.evaluate(()=>{S.view='all';renderLib();});await a.screenshot({path:OUT+'r4.png'});
/* dopo una correzione del file resta */
await k.evaluate(async()=>{const f=D.list.find(f=>/^Il vento/.test(f.name));await salvaMeta({b:null,f},{title:'Il vento forte',author:'Ugo Verdi'});await dSync(true);});await k.waitForTimeout(800);const dv=await di(k,'Il vento');ok(/^Il vento soffia/.test(dv[0])&&dv[1]==='r','cambiando il file trama e argomento restano');
await k.evaluate(()=>dPost({a:'privato',id:D.list.find(f=>/^Segreto/.test(f.name)).id,si:false}));await su(k);await su(a);ok(/SEGRETISSIMO/.test((await di(a,'Segreto'))[0]),'se poi lo metto per tutti, arriva anche la trama');
/* script vecchio */
await k.evaluate(()=>{D.v=22;const f=D.list.find(f=>/^Canto/.test(f.name));trMetti(f,'Solo qui');openTrame();});ok(/script nuovo/.test(await k.innerText('#tmL')),'script vecchio: lo dice');await su(k);await k.waitForTimeout(500);await su(a);ok((await di(a,'Canto'))[0]==='Solo qui','e con lo script nuovo parte da sola');
console.log('ERRORI',JSON.stringify(e));await b.close();})();