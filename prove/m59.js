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
await W(1500);console.log(await p.innerText('#coDiag'));ok(/Sistemo:/.test(await p.innerText('#coDiag'))&&/^Correggi/.test(await p.innerText('#coBib'))&&!await p.isVisible('#coOk')&&!/prova/i.test(await p.innerText('#sheetCorr')),'un tasto solo, niente prove');await p.screenshot({path:OUT+'k1.png'});
const nf=()=>c.get({t:KEY,l:'b1'}).files.filter(f=>/epub/.test(f.name)).length,s0=c.get({t:KEY,l:'b1'}).files[0].size;
await p.evaluate(()=>{window.SH=null;navigator.canShare=()=>true;navigator.share=async o=>{window.SH=o.files[0].size};copyText=async t=>{window.CP=t;return true;};});await p.click('#coVai');await W(400);const r=await p.evaluate(()=>[SH,CP,coN.blob.size]);ok(r[0]===r[2]&&/ha già sistemato/.test(r[1]),'a Claude va la copia già corretta, col messaggio');
await p.click('#coBib');await W(3000);ok(/Corretto/.test(await p.innerText('#toast'))&&nf()===1&&c.get({t:KEY,l:'b1'}).files[0].size!==s0,'un tocco: il libro corretto è al posto del vecchio');
await p.evaluate(()=>dDownload(D.list[0]));await W(2500);ok(await p.evaluate(()=>!!cur&&!/corretto/.test(cur.meta.title)&&cur.tocList.length===6),'si apre, con l’indice');
const tx=await p.innerText('#page');ok(/e poi venne la notte sul biblioteca del convento\. Vide l'Inferno e Infine torno\./.test(tx)&&!/^\d+$/m.test(tx),'testo riunito e corretto');await p.evaluate(()=>closeReader());await W(700);
/* già a posto: lo dice */
await p.evaluate(()=>openCardMenu(books[0].id));await W(300);await p.click('#cmCorr');await W(3000);ok(/già a posto/.test(await p.innerText('#coDiag'))&&!await p.isVisible('#coBib'),'riaperto: è già a posto');await p.screenshot({path:OUT+'k2.png'});await p.evaluate(()=>closeSheets());
/* un libro «Solo mio» resta «Solo mio», e lo vede ancora chi lo vedeva */
c.File('Mio.epub',fs.readFileSync('/tmp/male59.epub'),bk);const im=c.get({t:KEY,l:'b1'}).files.find(f=>/^Mio/.test(f.name)).id;c.post(JSON.stringify({t:KEY,l:'b1',a:'privato',id:im,si:true}));console.log(JSON.stringify(c.post(JSON.stringify({t:KEY,l:'b1',a:'fallovedere',id:im,per:['luca']}))));await p.evaluate(()=>dSync(true));await W(1500);
await p.evaluate(()=>openRemMenu(D.list.findIndex(f=>/^Mio/.test(f.name))));await W(300);await p.click('#cmCorr');await W(3500);await p.click('#coBib');await W(3000);const m9=c.get({t:KEY,l:'b1'}).files.find(f=>/^Mio/.test(f.name));ok(m9.id!==im&&m9.p===1&&(m9.q||[]).length===1,'«Solo mio» resta tale, e chi lo vedeva lo vede ancora');
await p.evaluate(()=>closeReader());await W(700);
console.log('ERRORI',JSON.stringify(e));await b.close();})();
