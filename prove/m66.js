// «parole sbagliate: lista con le spunte, e se sono troppe si manda a Claude
const {chromium}=require('playwright');const fs=require('fs'),crypto=require('crypto');const finto=require('./finto.js');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;};
const app=fs.readFileSync('/home/claude/biblessia/index.html','utf8');const EL=/const ELENCO_URL='([^']+)'/.exec(app)[1],KEY='K'.repeat(48),OUT=process.env.OUT||'/tmp/',T='L'.repeat(40);
require('child_process').execFileSync('python3',['-c',`
import zipfile,re
def fai(f,capi):
    z=zipfile.ZipFile(f,'w');z.writestr('mimetype','application/epub+zip')
    z.writestr('META-INF/container.xml','<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="c.opf"/></rootfiles></container>')
    for i,c in enumerate(capi): z.writestr('t%d.xhtml'%i,'<html xmlns="http://www.w3.org/1999/xhtml"><head><title>x</title></head><body><h1>Capitolo %d</h1>'%(i+1)+c+'</body></html>')
    z.writestr('toc.ncx','<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/"><navMap>'+''.join('<navPoint><navLabel><text>Capitolo %d</text></navLabel><content src="t%d.xhtml"/></navPoint>'%(i+1,i) for i in range(len(capi)))+'</navMap></ncx>')
    z.writestr('c.opf','<package xmlns="http://www.idpf.org/2007/opf"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>'+f[5:-5]+'</dc:title><dc:creator>Anonimo</dc:creator></metadata><manifest><item id="n" href="toc.ncx" media-type="application/x-dtbncx+xml"/>'+''.join('<item id="t%d" href="t%d.xhtml" media-type="application/xhtml+xml"/>'%(i,i) for i in range(len(capi)))+'</manifest><spine toc="n">'+''.join('<itemref idref="t%d"/>'%i for i in range(len(capi)))+'</spine></package>');z.close()
b='<p>Il sole tramontava dietro le colline e il vecchio frate camminava piano verso il convento della Irlanda, pensando al genere umano e a Gesù, che non era lite ma pace. </p>'*3
fai('/tmp/Storie.epub',[b+'<p>Tutto il genere urnano era <i>dolce</i> davanti a lui.</p><p>L\\'amore di GESFJ CRISTO per noi. Partì per la lrlanda con Zorvak.</p>',b+'<p>Disse: this life would never change without them.</p>',b])
w='convento colline tramontava camminava pensando giornata momento mamma tempo comprare sempre domanda fiamma campana camera gomma somma limone fame lume cammino amico amore mondo primo ultimo uomini fermo domani mare mattina montagna mano medico memoria mente mercato mestiere metodo miele minuto miseria misura moglie monaco morale motivo movimento musica'.split()
fai('/tmp/Tante.epub',[b+'<p>'+' il '.join(w)+'.</p>']+[b+''.join('<p>Allora il frate vide che la %s era bella e grande.</p>'%x.replace('m','rn',1) for x in w if 'm' in x)])
`]);
const c=finto({chiave:KEY,nome:'Pbiblio',desc:'x',centrale:true,rete:()=>{}});const bk=c.Folder('Books',c.root);c.File('Storie.epub',fs.readFileSync('/tmp/Storie.epub'),bk);c.File('Tante.epub',fs.readFileSync('/tmp/Tante.epub'),bk);c.File('_progresso-lettore.json',Buffer.from('{}'),bk);c.get({t:KEY,l:'b1'});
c.P['u:b1:'+crypto.createHash('sha256').update(T).digest('hex').slice(0,40)]=JSON.stringify({uid:'luca',n:'Luca',r:'lettore',ts:1});
(async()=>{const b=await chromium.launch(),e=[];
async function disp(cod){const x=await b.newContext({viewport:{width:360,height:760},serviceWorkers:'block'});await x.route(/script\.google|openlibrary|googleapis|weserv|itunes|mzstatic/,r=>{const u=r.request().url();if(!u.includes('script.google'))return r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},body:'{}'});return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(r.request().method()==='POST'?c.post(r.request().postData()):c.get(Object.fromEntries(new URL(u).searchParams)))});});await x.addInitScript(()=>['tourL','tourR'].forEach(k=>localStorage.setItem('lettoreEpub.'+k,'1')));const p=await x.newPage();p.on('pageerror',q=>e.push(q.message));p.on('dialog',d=>d.accept());await p.goto('http://localhost:8790/#entra='+Buffer.from(JSON.stringify(cod)).toString('base64url'));await p.waitForTimeout(4000);return p;}
const p=await disp({u:EL,l:'',t:KEY,n:'Fra Paolo'}),W=t=>p.waitForTimeout(t);




await p.evaluate(()=>{closeSheets();openAdm();});await W(900);await p.fill('#gNome','E_Biblio');await p.click('[data-g=mod]');await W(1200);ok(await p.evaluate(()=>D.nome==='E_Biblio')&&c.get({a:'info',l:'b1'}).nome==='E_Biblio','la biblioteca cambia nome');await p.evaluate(()=>closeSheets());
await p.evaluate(()=>{navigator.share=undefined;ivT={bib:true};$('#ivTit').textContent='Biblioteca '+D.nome;ivChiudi();openSheet('#sheetInv');});await W(400);await p.screenshot({path:OUT+'n1.png'});
await p.evaluate(()=>{const m=manda;manda=x=>{window.MSG=x;return m(x);};});await p.click('#ivPronto');await W(1000);const x=await p.evaluate(()=>window.MSG);console.log(x);ok(/nella biblioteca E_Biblio/.test(x)&&/#invito=[\w-]+\n/.test(x)&&/3\. Per avere/.test(x),'messaggio pronto con i passi');
const inv=c.get({t:KEY,l:'b1',a:'gestione'}).inviti;ok(inv.length===1&&inv[0].m===0&&inv[0].f-Date.now()>29*864e5,'vale per tutti, 30 giorni');
const code=JSON.parse(Buffer.from(/#invito=([\w-]+)/.exec(x)[1],'base64url')).c;for(const n of ['Anna','Bruno','Carla']) c.post(JSON.stringify({l:'b1',a:'accetta',c:code,n,t:n.repeat(8)}));ok(['Anna','Bruno','Carla'].every(n=>c.get({t:KEY,l:'b1',a:'gestione'}).persone.some(q=>q.n===n)),'entrano in tanti senza approvazione');
await p.evaluate(x=>{closeSheets();return daTesto(x);},x);
console.log('ERRORI',JSON.stringify(e));await b.close();})();
