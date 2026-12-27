// autori: immagini scelte, e la pagina che resta ferma
const {chromium}=require('playwright');const fs=require('fs');const finto=require('./finto.js');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;};
const app=fs.readFileSync('/home/claude/biblessia/index.html','utf8');const KEY='K'.repeat(48),OUT=process.env.OUT||'/tmp/';
const c=finto({chiave:KEY,nome:'Pbiblio',desc:'x',centrale:true,rete:()=>{}});const bk=c.Folder('Books',c.root),F=c.File('Canto.epub',fs.readFileSync(__dirname+'/prova.epub'),bk);c.File('_progresso-lettore.json',Buffer.from('{}'),bk);c.get({t:KEY,l:'b1'});
(async()=>{const b=await chromium.launch(),e=[];
async function apre(h,app){const x=await b.newContext({viewport:{width:360,height:760},userAgent:'Mozilla/5.0 (Linux; Android 14; Redmi) AppleWebKit/537.36 Chrome/143 Mobile Safari/537.36',serviceWorkers:'block'});await x.route(/script\.google|openlibrary|googleapis|weserv|itunes|mzstatic/,r=>{const u=r.request().url(),z={'access-control-allow-origin':'*'};if(!u.includes('script.google'))return r.fulfill({status:200,headers:z,body:'{}'});return r.fulfill({status:200,contentType:'application/json',headers:z,body:JSON.stringify(r.request().method()==='POST'?c.post(r.request().postData()):c.get(Object.fromEntries(new URL(u).searchParams)))});});if(app) await x.addInitScript(()=>{window.BibApp=new Proxy({},{get:(t,k)=>k==='arrivi'?()=>'[]':()=>''});});await x.addInitScript(()=>{localStorage.setItem('biblessia.tempoDetto','1');['tourL','tourR'].forEach(k=>localStorage.setItem('lettoreEpub.'+k,'1'));});const p=await x.newPage();p.on('pageerror',q=>e.push(q.message));p.dia=[];p.on('dialog',d=>{p.dia.push(d.message());d.accept();});await p.goto('http://localhost:8790/'+h);await p.waitForTimeout(1800);return p;}



c.post(JSON.stringify({t:KEY,l:'b1',a:'porta',si:true}));
const entra=async n=>{const p=await apre('',true);await p.waitForTimeout(900);await p.fill('#stNome',n);await p.click('#stVai');await p.waitForTimeout(3000);await p.evaluate(()=>{closeSheets();document.querySelector('#tour')&&document.querySelector('#tour').remove();});return p;};




const NN=['Alberti','Bianchi','Colombo','Damiani','Esposito','Ferrari','Greco','Longo','Marino','Neri','Orlando','Parisi','Ricci','Santoro','Testa','Villa'];NN.forEach((n,i)=>c.File('Libro '+i+' - Mario '+n+'.epub',Buffer.from('x'.repeat(60+i)),bk));
const su=p=>p.evaluate(()=>{closeSheets();return dSync(true);}).then(()=>p.waitForTimeout(1200));
const a=await entra('Orsola'),k=await apre('#entra='+Buffer.from(JSON.stringify({u:await a.evaluate(()=>ELENCO_URL),l:'b1',t:KEY,n:'Fra Paolo'})).toString('base64url'));await k.waitForTimeout(2500);await k.evaluate(()=>{closeSheets();if(!U) return addUser('Fra Paolo');});await k.waitForTimeout(600);await su(k);await su(a);
for(const p of [a,k]) await p.route(/wikipedia\.org/,r=>r.fulfill({json:{query:{pages:{1:{index:1,title:'Tizio',description:'calciatore',thumbnail:{source:'https://upload.wikimedia.org/a/Tizio.jpg'}},2:{index:2,title:'Mario Santoro',description:'scrittore',thumbnail:{source:'https://upload.wikimedia.org/a/San.jpg'}}}}},headers:{'access-control-allow-origin':'*'}}));
for(const p of [a,k]) await p.route(/upload\.wikimedia/,r=>r.fulfill({path:'/home/claude/biblessia/icona-192.png'}));
const vai=p=>p.evaluate(()=>{localStorage.removeItem('biblessia.autori');RA={};S.view='authors';renderLib();}).then(()=>p.waitForTimeout(500));await vai(a);await vai(k);
/* resta fermo */
const riga=(p,n)=>p.locator('.aut',{hasText:n});await k.evaluate(()=>{$('#main').scrollTop=600;$('#tabs').scrollLeft=30;});await k.waitForTimeout(200);
for(const n of ['Santoro','Ricci','Santoro']){const y0=(await riga(k,n).boundingBox()).y,s0=await k.evaluate(()=>$('#main').scrollTop);await riga(k,n).evaluate(x=>x.click());await k.waitForTimeout(300);const y1=(await riga(k,n).boundingBox()).y;ok(Math.abs(y1-y0)<3&&s0>100,'toccando '+n+' resta dov’era ('+Math.round(y0)+' → '+Math.round(y1)+')');}
ok(await k.evaluate(()=>$('#tabs').scrollLeft)===30,'anche la barra in basso resta ferma');
/* immagini */
await a.evaluate(()=>{autAp.add('Mario Neri');renderLib();});ok(await a.locator('[data-auti]').count()===0,'chi legge non cambia le immagini');
await riga(k,'Santoro').evaluate(x=>x.click());await k.waitForTimeout(200);await k.click('[data-auti="Mario Santoro"]');await k.screenshot({path:OUT+'a1.png'});await k.click('[data-aus=foto]');await k.waitForTimeout(600);ok(await k.locator('.aur').count()===2,'foto da scegliere');await k.screenshot({path:OUT+'a2.png'});await k.locator('.aur',{hasText:'Mario Santoro'}).click();await k.waitForTimeout(700);ok(/San\.jpg/.test(await riga(k,'Santoro').locator('img').getAttribute('src')),'foto scelta');
await k.evaluate(()=>openAut('Mario Neri'));await k.click('[data-aus=rapp]');await k.waitForTimeout(200);await k.screenshot({path:OUT+'a3.png'});await k.click('[data-k=giglio]');await k.waitForTimeout(600);ok(await riga(k,'Neri').locator('svg.fo').count()===1,'figura');
await k.evaluate(()=>openAut('Mario Villa'));await k.setInputFiles('#auFile','/home/claude/biblessia/icona-512.png');await k.waitForTimeout(900);ok(/^data:image\/jpeg/.test(await riga(k,'Villa').locator('img').getAttribute('src')),'dal telefono');
await k.evaluate(()=>openAut('Mario Testa'));await k.click('[data-au=no]');await k.waitForTimeout(500);
await su(a);await a.waitForTimeout(500);ok(/San\.jpg/.test(await riga(a,'Santoro').locator('img').getAttribute('src'))&&await riga(a,'Neri').locator('svg.fo').count()===1&&/^data:/.test(await riga(a,'Villa').locator('img').getAttribute('src'))&&await riga(a,'Testa').locator('span.fo').count()===1,'le vedono tutti');await a.evaluate(()=>{$('#main').scrollTop=9999;});await a.waitForTimeout(300);await a.screenshot({path:OUT+'a4.png'});
await k.evaluate(()=>openAut('Mario Neri'));await k.click('[data-au=auto]');await k.waitForTimeout(500);ok(await riga(k,'Neri').locator('svg.fo').count()===0,'di nuovo automatico');
const tk=await a.evaluate(()=>D.token);ok(!!c.post(JSON.stringify({t:tk,l:'b1',a:'autore',k:'x',u:'sim:croce'})).error&&!!c.post(JSON.stringify({t:KEY,l:'b1',a:'autore',k:'x',u:'javascript:1'})).error,'lo script controlla chi e cosa');
await k.evaluate(()=>{D.v=20;openAut('Mario Ricci');});ok(/solo tu/.test(await k.innerText('#auS')),'script vecchio: lo dice');await k.click('[data-aus=rapp]');await k.click('[data-k=croce]');await k.waitForTimeout(400);ok(await riga(k,'Ricci').locator('svg.fo').count()===1,'e intanto la vede lui');
console.log('ERRORI',JSON.stringify(e));await b.close();})();