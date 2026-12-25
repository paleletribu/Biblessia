// Pagina Biblioteca: scelta veloce, swipe, avviso a chi legge un libro tolto
const {chromium}=require('playwright');const fs=require('fs');const finto=require('./finto.js');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;};
const app=fs.readFileSync('/home/claude/biblessia/index.html','utf8');const EL=/const ELENCO_URL='([^']+)'/.exec(app)[1],KEY='K'.repeat(48),OUT=process.env.OUT||'/tmp/';
const c=finto({chiave:KEY,nome:'Pbiblio',desc:'x',centrale:true,rete:()=>{}});const bk=c.Folder('Books',c.root),sub=c.Folder('Santi',bk),pr=fs.readFileSync('t/prova.epub');
const fl={};for(const [n,d] of [['San Francesco - Tommaso da Celano',sub],['Storia di un\u2019anima - Teresa di Lisieux',sub],['Confessioni - Agostino',bk],['Imitazione di Cristo - Tommaso da Kempis',bk]]) {const [a,z]=n.split(' - ');require('child_process').execFileSync('python3',[__dirname+'/titola.py','/tmp/t.epub',a,z]);fl[n.slice(0,6)]=c.File(n+'.epub',fs.readFileSync('/tmp/t.epub'),d);}
const DOC=c.File('Regola.pdf',Buffer.from('%PDF-1.4 y'),bk);c.File('_progresso-lettore.json',Buffer.from('{}'),bk);const T='L'.repeat(40),T2='M'.repeat(40);
c.P['u:b1:x']='';delete c.P['u:b1:x'];let vecchio=false;
(async()=>{const b=await chromium.launch(),e=[];
async function disp(cod){const x=await b.newContext({viewport:{width:360,height:760},hasTouch:true,serviceWorkers:'block'});await x.route(/script\.google|openlibrary|googleapis|weserv|itunes|mzstatic/,r=>{const u=r.request().url();if(!u.includes('script.google'))return r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},body:'{}'});const j=r.request().method()==='POST'?c.post(r.request().postData()):c.get(Object.fromEntries(new URL(u).searchParams));if(vecchio){if(j.v)j.v=10;if(JSON.parse(r.request().postData()||'{}').a==='metti')return r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},body:'{"error":"comando sconosciuto"}'});}return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(j)});});
await x.addInitScript(()=>['tourL','tourR'].forEach(k=>localStorage.setItem('lettoreEpub.'+k,'1')));const p=await x.newPage();p.on('pageerror',q=>e.push(q.message));p.on('dialog',d=>d.accept());await p.goto('http://localhost:8790/#entra='+Buffer.from(JSON.stringify(cod)).toString('base64url'));await p.waitForTimeout(2000);await p.click('[data-u="fra paolo"]',{timeout:1500}).catch(()=>{});await p.waitForTimeout(2500);return p;}
const p=await disp({u:EL,l:'',t:KEY,n:'Fra Paolo'}),W=t=>p.waitForTimeout(t);
const crypto=require('crypto'),imp=t=>crypto.createHash('sha256').update(t).digest('hex').slice(0,40);
for(const [t,n] of [[T,'Luca'],[T2,'Maria']]) c.P['u:b1:'+imp(t)]=JSON.stringify({uid:n.toLowerCase(),n,r:'lettore',ts:Date.now()});
const F=fl['San Fr'],K=F.name+'|'+F.b.length;c.post(JSON.stringify({t:T,l:'b1',a:'progress',items:{['luca||'+K]:{pct:.4,last:Date.now(),ch:1}}}));
const q=await disp({u:EL,l:'',t:T,n:'Luca'}),Wq=t=>q.waitForTimeout(t);
ok(!await q.isVisible('[data-tab=bib]')&&await q.locator('#tabs button').count()===10&&!/cosa si vede/.test(await q.evaluate(()=>{openDrawer();const t=$('#dList').innerText;closeDrawer();return t})),'un lettore non vede la pagina Biblioteca');
const sw=(o,a,z)=>o.evaluate(([a,z])=>{const m=$('#main'),t=x=>new Touch({identifier:1,target:m,clientX:x,clientY:300});m.dispatchEvent(new TouchEvent('touchstart',{touches:[t(a)],changedTouches:[t(a)]}));m.dispatchEvent(new TouchEvent('touchend',{changedTouches:[t(z)]}));},[a,z]);
await p.screenshot({path:OUT+'a0.png'});await sw(p,60,300);await W(900);ok(await p.isVisible('#bibPag')&&await p.locator('.bbr').count()===4,'swipe a destra: pagina Biblioteca con i 4 libri');
ok(/Una persona lo sta leggendo/.test(await p.innerText('.bbr:has-text("San Francesco")')),'dice quante persone leggono, senza nomi');await p.screenshot({path:OUT+'a1.png'});
await p.fill('#bbCerca','teresa');await W(200);ok(await p.locator('.bbr').count()===1,'la ricerca trova anche per autore');await p.fill('#bbCerca','');
await p.click('.bbr:has-text("Imitazione") .bbl');await p.click('.bbr:has-text("San Francesco")');await W(200);ok(/2 cambi/.test(await p.innerText('#bbBarra'))&&/avviso/.test(await p.innerText('#bbBarra')),'barra: 2 cambi, avvisa che chi legge riceve un avviso');await p.screenshot({path:OUT+'a2.png'});
ok(c.get({t:T,l:'b1'}).files.length===4,'finché non salvo non cambia niente');
await p.click('#bbSi');await W(1500);ok(/avviso mandato a una persona/.test(await p.innerText('#toast')),'salvato, avvisata una persona sola');
ok(c.get({t:T,l:'b1'}).files.length===2&&c.get({t:KEY,l:'b1'}).files.length===3,'Luca ne vede 2, io 3 (con quello solo mio)');ok(!(c.get({t:T2,l:'b1'}).avvisi||[]).length,'Maria, che non lo leggeva, non riceve niente');
ok(/libro della biblioteca/.test(JSON.stringify(c.get({t:T,l:'b1',a:'file',id:F.id}))),'tolto davvero: Luca non può più scaricarlo');
await q.evaluate(()=>dSync(true));await Wq(2200);ok(/San Francesco/.test(await q.innerText('#toB')),'Luca riceve l’avviso');await q.screenshot({path:OUT+'b1.png'});
await q.click('[data-t=chiedi]');await Wq(700);ok(!await q.isVisible('#sheetTolti'),'chiesto, l’avviso si chiude');ok(c.log.mail.some(m=>/Luca stava leggendo/.test(m[2])),'io ricevo la mail');
ok(/error/.test(JSON.stringify(c.post(JSON.stringify({t:T,l:'b1',a:'tieni',k:imp(T),id:F.id,si:true})))),'Luca non può darselo da solo');
ok(/error/.test(JSON.stringify(c.post(JSON.stringify({t:T,l:'b1',a:'tienimelo',id:fl['Imitaz'].id})))),'né chiedere un libro che non leggeva');
await p.evaluate(()=>dSync(true));await W(1200);ok(await p.innerText('#badge')==='1','numerino sulle biblioteche');await p.evaluate(()=>openAdm());await W(700);await p.screenshot({path:OUT+'a3.png'});await p.click('[data-g=tsi]');await W(900);ok(/Libri lasciati solo a Luca/.test(await p.innerText('#gBody')),'lasciato a Luca, e lo vedo nella sua scheda');await p.evaluate(()=>closeSheets());
ok(c.get({t:T,l:'b1'}).files.some(f=>f.id===F.id&&f.s)&&!c.get({t:T2,l:'b1'}).files.some(f=>f.id===F.id)&&c.get({t:T,l:'b1',a:'file',id:F.id}).data.length>50,'solo Luca lo vede e lo scarica');
await q.evaluate(()=>dSync(true));await Wq(2200);ok(/resta a te/.test(await q.innerText('#toB')),'Luca riceve la risposta');await q.click('[data-t=ok]');await Wq(600);ok(/Lasciato a te/.test(await q.innerText('#grid')),'nel suo elenco: Lasciato a te');await q.evaluate(()=>dSync(true));await Wq(1600);ok(!await q.isVisible('#sheetTolti'),'non ricompare');
// blocco, documenti, solo mio
await p.evaluate(()=>bbLeggi());await W(700);ok(/Lasciato a Luca/.test(await p.innerText('.bbr:has-text("San Francesco")')),'nella pagina: Lasciato a Luca');
await p.click('.bbg:has-text("Books") >> nth=0 >> [data-bg=no]');await W(200);ok(await p.evaluate(()=>[...BB.camb.keys()].length===1),'Tutti no: solo quella cartella, il «solo mio» non si tocca');await p.click('#bbNo');ok(!await p.isVisible('#bbBarra'),'Annulla');
await p.click('[data-bt=d]');await p.click('.bbr:has-text("Regola")');await p.click('#bbSi');await W(1500);ok(c.get({t:T2,l:'b1'}).files.some(f=>f.id===DOC.id),'documento messo dentro');
await p.click('[data-bt=l]');await p.click('[data-bf=mio]');await W(200);ok(await p.locator('.bbr').count()===1,'filtro Solo miei');
// rimesso per tutti: avvisi via; titolo cambiato: resta privato
await p.click('[data-bf=""]');await p.click('.bbr:has-text("San Francesco")');await p.click('#bbSi');await W(1500);ok(c.get({t:T2,l:'b1'}).files.some(f=>f.id===F.id),'rimesso per tutti');
// script non ancora aggiornato
vecchio=true;await p.evaluate(()=>dSync(true));await W(1500);await p.evaluate(()=>renderBib());await p.click('.bbr:has-text("Confessioni")');await p.click('#bbSi');await W(1500);const l2=c.get({t:T2,l:'b1'}).files.map(f=>f.name).join();ok(!/Confessioni/.test(l2)&&!/Imitazione/.test(l2)&&/Regola/.test(l2),'con lo script vecchio la pagina funziona lo stesso e il «solo mio» resta tale');ok(await p.isVisible('[data-bb=copia]'),'e propone lo script nuovo');await p.screenshot({path:OUT+'a4.png'});vecchio=false;await p.evaluate(()=>dSync(true));await W(1500);
await p.evaluate(()=>{renderBib()});await p.click('.bbr:has-text("Confessioni")');await sw(p,300,60);await W(400);ok(await p.isVisible('#grid')&&!await p.isVisible('#bibPag')&&!await p.isVisible('#bbBarra')&&/non ancora salvati/.test(await p.innerText('#toast')),'swipe a sinistra: torno ai Libri, mi ricorda i cambi non salvati');
await p.click('[data-tab=bib]');await W(500);ok(await p.isVisible('#bbBarra'),'i cambi sono ancora lì');await p.click('#bbNo');await p.evaluate(()=>history.back());await W(600);ok(await p.isVisible('#grid'),'indietro del telefono: torno ai Libri');
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'niente fuori dallo schermo');
console.log('ERRORI',JSON.stringify(e));await b.close();})();
