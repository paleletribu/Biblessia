// parole divise dal trattino, attaccate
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


const p=await apre('');await p.waitForTimeout(1500);
const u=await p.evaluate(async()=>{const sa=await dizionario();return ['biblio-teca','BIBLIO-TECA','biblio- teca','italo-americano','ri-cordare','Maria-Teresa','faccia-a-faccia','pic-nic','dell’univer-sità'].map(t=>tratUnisci(t,sa,false)).concat(tratUnisci('ri-cordare',sa,true));});console.log(u.join(' '));
ok(JSON.stringify(u)===JSON.stringify(['biblioteca','BIBLIOTECA','biblioteca','italo-americano','ri-cordare','Maria-Teresa','faccia-a-faccia','pic-nic','dell’università','ricordare']),'unisce le spezzate, lascia quelle volute');
const d2=OUT+'tratto.epub';execFileSync('python3',['-c',`
import zipfile,sys
fr='Il ragazzo entra nella biblio-teca del paese e trova un libro italo-americano che parla di un gior-no lontano. La maestra dice che ri-cordare vuol dire riportare nel cuore, e la univer-sità lo conferma. Poi tutti tornano a casa contenti.'
z=zipfile.ZipFile(sys.argv[1],'w');z.writestr('mimetype','application/epub+zip')
z.writestr('META-INF/container.xml','<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="c.opf" media-type="application/oebps-package+xml"/></rootfiles></container>')
z.writestr('c.opf','<package xmlns="http://www.idpf.org/2007/opf" version="2.0"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>Tratto</dc:title></metadata><manifest><item id="a" href="a.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="a"/></spine></package>')
z.writestr('a.xhtml','<html xmlns="http://www.w3.org/1999/xhtml"><body><h1>Uno</h1>'+('<p>'+fr+'</p>')+'<p>Una frase intera, che finisce bene.</p>'*20+'</body></html>');z.close()`,d2]);
const r=await p.evaluate(async d=>{const bl=await(await fetch('data:application/epub+zip;base64,'+d)).blob(),g=await esaminaLibro(await parseEpub(await bl.arrayBuffer())),x=await correggiEpub(bl);let t='';for(const c of await capitoliDi(await parseEpub(await x.blob.arrayBuffer()))) t+=c.b.textContent;return {g:[...g],f:x.fatto,re:[...x.resta],t};},fs.readFileSync(d2).toString('base64'));console.log(r.g,r.f,r.re);
ok(r.g.some(x=>/biblio-teca.*3 volte/.test(x)),'le trova nel controllo');ok(/biblioteca/.test(r.t)&&/giorno lontano/.test(r.t)&&/università/.test(r.t)&&/italo-americano/.test(r.t)&&/ri-cordare/.test(r.t),'corrette nel libro');ok(!r.re.some(x=>/trattino/.test(x)),'e non le segnala più');
{const x=await p.evaluate(async()=>{const sa=await dizionario();return ['La biblio teca','un gior no lontano','Lupin o Ganimard','la e sistenza','ma ghe dise','l’univer sità'].map(t=>{const st=spazStat();st.metti(t,sa);return spazUnisci(t,sa,st);});});ok(JSON.stringify(x)===JSON.stringify(['La biblioteca','un giorno lontano','Lupin o Ganimard','la esistenza','ma ghe dise','l’università']),'e quelle divise da uno spazio');}
console.log('ERRORI',JSON.stringify(e));await b.close();})();
