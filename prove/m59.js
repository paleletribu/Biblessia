// «Correggi con Biblessia», la prova, poi in biblioteca o a Claude
const {chromium}=require('playwright');const fs=require('fs'),crypto=require('crypto');const finto=require('./finto.js');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;};
const app=fs.readFileSync('/home/claude/biblessia/index.html','utf8');const EL=/const ELENCO_URL='([^']+)'/.exec(app)[1],KEY='K'.repeat(48),OUT=process.env.OUT||'/tmp/',T='L'.repeat(40);
require('child_process').execFileSync('python3',['-c',`
import zipfile
z=zipfile.ZipFile('/tmp/male59.epub','w');z.writestr('mimetype','application/epub+zip')
z.writestr('META-INF/container.xml','<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="c.opf"/></rootfiles></container>')
lungo='Il sole tramontava dietro le colline e il vecchio frate camminava piano verso il convento, pensando alla giornata appena finita. '*4
n=6;p=''
for i in range(n):
    p='<p class="c"><b>CAPITOLO '+'I II III IV V VI'.split()[i]+'</b></p><p>LA STORIA NUMERO '+'UNO DUE TRE QUATTRO CINQUE SEI'.split()[i]+'</p>'+''.join('<p>'+lungo+' e poi venne la</p><p>notte sul bibliote-</p><p>ca del convento. Vide l\\'lnferno e lnfine torno.</p><p>%d</p>'%(i*6+k) for k in range(4))
    z.writestr('t%d.xhtml'%i,'<html xmlns="http://www.w3.org/1999/xhtml"><head><title/></head><body>'+p+'</body></html>')
z.writestr('toc.ncx','<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/"><navMap><navPoint><navLabel><text>Avvio</text></navLabel><content src="t0.xhtml"/></navPoint></navMap></ncx>')
z.writestr('c.opf','<package xmlns="http://www.idpf.org/2007/opf"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>Storie del convento</dc:title><dc:creator>Anonimo</dc:creator></metadata><manifest><item id="n" href="toc.ncx" media-type="application/x-dtbncx+xml"/>'+''.join('<item id="t%d" href="t%d.xhtml" media-type="application/xhtml+xml"/>'%(i,i) for i in range(n))+'</manifest><spine toc="n">'+''.join('<itemref idref="t%d"/>'%i for i in range(n))+'</spine></package>');z.close()`]);
const c=finto({chiave:KEY,nome:'Pbiblio',desc:'x',centrale:true,rete:()=>{}});const bk=c.Folder('Books',c.root);c.File('Storie.epub',fs.readFileSync('/tmp/male59.epub'),bk);c.File('_progresso-lettore.json',Buffer.from('{}'),bk);c.get({t:KEY,l:'b1'});
c.P['u:b1:'+crypto.createHash('sha256').update(T).digest('hex').slice(0,40)]=JSON.stringify({uid:'luca',n:'Luca',r:'lettore',ts:1});
(async()=>{const b=await chromium.launch(),e=[];
async function disp(cod){const x=await b.newContext({viewport:{width:360,height:760},serviceWorkers:'block'});await x.route(/script\.google|openlibrary|googleapis|weserv|itunes|mzstatic/,r=>{const u=r.request().url();if(!u.includes('script.google'))return r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},body:'{}'});return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(r.request().method()==='POST'?c.post(r.request().postData()):c.get(Object.fromEntries(new URL(u).searchParams)))});});await x.addInitScript(()=>['tourL','tourR'].forEach(k=>localStorage.setItem('lettoreEpub.'+k,'1')));const p=await x.newPage();p.on('pageerror',q=>e.push(q.message));p.on('dialog',d=>d.accept());await p.goto('http://localhost:8790/#entra='+Buffer.from(JSON.stringify(cod)).toString('base64url'));await p.waitForTimeout(4000);return p;}
const p=await disp({u:EL,l:'',t:KEY,n:'Fra Paolo'}),W=t=>p.waitForTimeout(t);

const m0=await p.innerText('.card.remote');
await p.click('[data-rmenu]');await W(300);ok(await p.innerText('#cmCorr')==='Correggi il libro','voce «Correggi il libro» nei tre puntini');await p.click('#cmCorr');await W(1800);
ok(await p.isVisible('#coBib')&&!await p.isVisible('#coDue')&&!await p.isVisible('#coOk'),'prima c’è solo «Correggi con Biblessia»');await p.screenshot({path:OUT+'k1.png'});
await p.click('#coBib');await W(1800);console.log(await p.innerText('#coDiag'));ok(/Ho sistemato/.test(await p.innerText('#coDiag'))&&await p.innerText('#coBib')==='Prova il libro corretto'&&await p.isVisible('#coVai'),'dopo: prova il libro, oppure invialo a Claude');await p.screenshot({path:OUT+'k2.png'});
const nf=()=>c.get({t:KEY,l:'b1'}).files.filter(f=>/epub/.test(f.name)).length;
await p.click('#coBib');await W(3500);ok(await p.evaluate(()=>!!cur&&/\(corretto\)$/.test(cur.meta.title)&&cur.tocList.length===6),'si apre la copia corretta, con l’indice');
const tx=await p.innerText('#page');ok(/e poi venne la notte sul biblioteca del convento\. Vide l'Inferno e Infine torno\./.test(tx)&&!/^\d+$/m.test(tx),'testo riunito e corretto');await p.screenshot({path:OUT+'k3.png'});
ok(nf()===1,'in biblioteca non è cambiato niente');await p.evaluate(()=>closeReader());await W(900);await p.evaluate(()=>dSync(true));await W(1500);ok(nf()===1&&await p.evaluate(()=>books.length)===1,'e la copia resta solo sul telefono');
await p.click('[data-del]');await W(300);await p.click('#cmCorr');await W(1500);ok(await p.isVisible('#coMetti')&&await p.isVisible('#coVai')&&!await p.isVisible('#coBib'),'dopo la prova: «mettilo nella biblioteca» o «Invia a Claude»');await p.screenshot({path:OUT+'k4.png'});
await p.evaluate(()=>{window.SH=null;navigator.canShare=()=>true;navigator.share=async o=>{window.SH=o.files[0].size};copyText=async t=>{window.CP=t;return true;};});await p.click('#coVai');await W(400);const r=await p.evaluate(()=>[SH,CP,+books[0].key.split('|').pop()]);ok(r[0]===r[2]&&/ha già sistemato/.test(r[1]),'a Claude va la copia già corretta, col messaggio');
await p.evaluate(()=>{window.confirm=()=>false;});await p.click('#coMetti');await W(2500);ok(nf()===2&&await p.evaluate(()=>!books[0].corr&&books[0].title==='Storie del convento'&&!!dFileOf(books[0])),'messo in biblioteca');
/* un libro «Solo mio» resta «Solo mio» */
{const l=c.get({t:KEY,l:'b1'}).files;const nu=l.find(f=>f.size!==fs.statSync('/tmp/male59.epub').size);const rr=c.post(JSON.stringify({t:KEY,l:'b1',a:'trash',id:nu.id}));console.log(JSON.stringify(rr).slice(0,80));const d=l.find(f=>f.size===fs.statSync('/tmp/male59.epub').size);c.post(JSON.stringify({t:KEY,l:'b1',a:'privato',id:d.id,si:true}));}
await p.evaluate(async()=>{await delBook(books[0].id,true);await dSync(true);});await W(1500);
const priv=await p.evaluate(()=>D.list.findIndex(f=>f.p));await p.evaluate(i=>openRemMenu(i),priv);await W(300);await p.click('#cmCorr');await W(1500);await p.click('#coBib');await W(4000);await p.click('#coBib');await W(4000);ok(await p.evaluate(()=>books[0]&&books[0].corr&&books[0].corr.priv===true),'un libro «Solo mio» corretto resta «Solo mio»');
await p.evaluate(()=>closeReader());await W(700);
console.log('ERRORI',JSON.stringify(e));await b.close();})();
