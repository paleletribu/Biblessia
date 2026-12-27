// gruppi di lettori
const {chromium}=require('playwright');const fs=require('fs');const finto=require('./finto.js');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;};
const app=fs.readFileSync('/home/claude/biblessia/index.html','utf8');const KEY='K'.repeat(48),OUT=process.env.OUT||'/tmp/';
const c=finto({chiave:KEY,nome:'Pbiblio',desc:'x',centrale:true,rete:()=>{}});const bk=c.Folder('Books',c.root),F=c.File('Canto.epub',fs.readFileSync(__dirname+'/prova.epub'),bk);c.File('_progresso-lettore.json',Buffer.from('{}'),bk);c.get({t:KEY,l:'b1'});
(async()=>{const b=await chromium.launch(),e=[];
async function apre(h,app){const x=await b.newContext({viewport:{width:360,height:760},userAgent:'Mozilla/5.0 (Linux; Android 14; Redmi) AppleWebKit/537.36 Chrome/143 Mobile Safari/537.36',serviceWorkers:'block'});await x.route(/script\.google|openlibrary|googleapis|weserv|itunes|mzstatic/,r=>{const u=r.request().url(),z={'access-control-allow-origin':'*'};if(!u.includes('script.google'))return r.fulfill({status:200,headers:z,body:'{}'});return r.fulfill({status:200,contentType:'application/json',headers:z,body:JSON.stringify(r.request().method()==='POST'?c.post(r.request().postData()):c.get(Object.fromEntries(new URL(u).searchParams)))});});if(app) await x.addInitScript(()=>{window.BibApp=new Proxy({},{get:(t,k)=>k==='arrivi'?()=>'[]':()=>''});});await x.addInitScript(()=>{localStorage.setItem('biblessia.tempoDetto','1');['tourL','tourR'].forEach(k=>localStorage.setItem('lettoreEpub.'+k,'1'));});const p=await x.newPage();p.on('pageerror',q=>e.push(q.message));p.dia=[];p.on('dialog',d=>{p.dia.push(d.message());d.accept();});await p.goto('http://localhost:8790/'+h);await p.waitForTimeout(1800);return p;}



c.post(JSON.stringify({t:KEY,l:'b1',a:'porta',si:true}));
const entra=async n=>{const p=await apre('',true);await p.waitForTimeout(900);await p.fill('#stNome',n);await p.click('#stVai');await p.waitForTimeout(3000);await p.evaluate(()=>{closeSheets();document.querySelector('#tour')&&document.querySelector('#tour').remove();});return p;};






['Uno','Due','Tre'].forEach((n,i)=>c.File(n+' - Mario Neri.epub',Buffer.from('x'.repeat(60+i)),bk));const P=o=>c.post(JSON.stringify(Object.assign({t:KEY,l:'b1'},o)));
const su=p=>p.evaluate(()=>{closeSheets();return dSync(true);}).then(()=>p.waitForTimeout(500)).then(()=>p.evaluate(()=>flushPush(false))).then(()=>p.waitForTimeout(400));
const a=await entra('Orsola'),z=await entra('Carlo'),w=await entra('Zeno'),url=await a.evaluate(()=>ELENCO_URL);
const capo=async n=>{const k=await apre('#entra='+Buffer.from(JSON.stringify({u:url,l:'b1',t:KEY,n})).toString('base64url'));await k.waitForTimeout(2500);await k.evaluate(n=>{closeSheets();if(!U) return addUser(n);},n);await k.waitForTimeout(600);await su(k);return k;};
const tel=await capo('Fra paolo'),pc=await capo('Fra Paolo');
await tel.evaluate(()=>openHub());await tel.waitForTimeout(500);ok(!/undefined/.test(await tel.locator('[data-h=gruppi]').innerHTML()),'icona');await tel.click('[data-h=gruppi]');await tel.waitForTimeout(500);await tel.click('[data-gra=nuovo]');await tel.waitForTimeout(400);await tel.click('[data-ge=orsola]');await tel.click('[data-ge=carlo]');await tel.click('#geSi');ok(/nome del gruppo/.test(await tel.innerText('#toast')),'senza nome non va');
await tel.fill('#geM','Parenti');await tel.screenshot({path:OUT+'h1.png'});await tel.click('#geSi');await tel.waitForTimeout(700);ok(/Parenti/.test(await tel.innerText('#grB'))&&/Carlo/.test(await tel.innerText('#grB'))&&/Orsola/.test(await tel.innerText('#grB')),'gruppo fatto');await tel.screenshot({path:OUT+'h2.png'});
await su(tel);await su(pc);ok(await pc.evaluate(()=>grL().length===1&&grL()[0].u.length===2),'c’è anche sul PC');await su(a);ok(await a.evaluate(()=>!JSON.stringify(PR).includes('gruppi')&&!D.gr),'chi legge non lo sa');
/* un libro solo mio al gruppo */
const id=await tel.evaluate(()=>D.list.find(f=>/^Uno/.test(f.name)).id);P({a:'privato',id,si:true});await su(tel);await tel.evaluate(()=>openGru());await tel.waitForTimeout(500);await tel.click('[data-gra=libro]');await tel.waitForTimeout(200);await tel.screenshot({path:OUT+'h3.png'});await tel.fill('#grQ','uno');await tel.click('[data-gra=questo]');await tel.waitForTimeout(500);ok(await tel.locator('[data-geg]').getAttribute('aria-checked')==='true','gruppo già scelto');await tel.screenshot({path:OUT+'h4.png'});await tel.click('#geSi');await tel.waitForTimeout(800);
const ha=p=>p.evaluate(()=>D.list.some(f=>/^Uno/.test(f.name)));await su(a);await su(z);await su(w);ok(await ha(a)&&await ha(z)&&!await ha(w),'lo vedono solo i due del gruppo');
await su(tel);await tel.evaluate(()=>{S.view='all';renderLib();});ok(/Tu e Parenti/.test(await tel.locator('.card[data-rn^=Uno]').innerText()),'etichetta con il gruppo');
/* messaggio */
await tel.evaluate(()=>openGru());await tel.waitForTimeout(500);await tel.click('[data-gra=scrivi]');await tel.waitForTimeout(400);await tel.fill('#geM','Ciao parenti');await tel.click('#geSi');await tel.waitForTimeout(700);const msg=async p=>{await su(p);await p.evaluate(()=>openChat(''));await p.waitForTimeout(600);return /Ciao parenti/.test(await p.innerText('#chL'));};ok(await msg(a)&&await msg(z)&&!await msg(w),'messaggio solo al gruppo');
/* entra un altro parente */
await su(tel);await tel.evaluate(()=>openGru());await tel.waitForTimeout(500);await tel.click('[data-gra=mod]');await tel.waitForTimeout(500);ok(await tel.inputValue('#geM')==='Parenti','modifica');await tel.click('[data-ge=zeno]');await tel.click('#geSi');await tel.waitForTimeout(1000);await su(w);ok(await ha(w),'chi si aggiunge vede i libri del gruppo');
/* scegliere il gruppo da «Solo ad alcuni», e toglierlo */
await su(pc);ok(await pc.evaluate(()=>grL()[0].u.length===3),'PC aggiornato');const i2=await pc.evaluate(()=>D.list.findIndex(f=>/^Due/.test(f.name)));await pc.evaluate(i=>openGente({m:'vede',f:D.list[i]}),i2);await pc.waitForTimeout(500);await pc.click('[data-geg]');ok(await pc.locator('[data-ge][aria-checked=true]').count()===3,'un tocco sceglie tutti');await pc.click('[data-geg]');ok(await pc.locator('[data-ge][aria-checked=true]').count()===0,'e li toglie');
await pc.evaluate(()=>openGru());await pc.waitForTimeout(500);await pc.click('[data-gra=via]');await su(pc);await su(tel);ok(await tel.evaluate(()=>grL().length===0),'eliminato dappertutto');await su(a);ok(await ha(a),'i libri dati restano');
console.log('ERRORI',JSON.stringify(e));await b.close();})();