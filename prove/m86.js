// suggeriscimi un libro
const {chromium}=require('playwright');const fs=require('fs');const finto=require('./finto.js');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;};
const app=fs.readFileSync('/home/claude/biblessia/index.html','utf8');const KEY='K'.repeat(48),OUT=process.env.OUT||'/tmp/';
const c=finto({chiave:KEY,nome:'Pbiblio',desc:'x',centrale:true,rete:()=>{}});const bk=c.Folder('Books',c.root),F=c.File('Canto.epub',fs.readFileSync(__dirname+'/prova.epub'),bk);c.File('_progresso-lettore.json',Buffer.from('{}'),bk);c.get({t:KEY,l:'b1'});
(async()=>{const b=await chromium.launch(),e=[];
async function apre(h,app){const x=await b.newContext({viewport:{width:360,height:760},userAgent:'Mozilla/5.0 (Linux; Android 14; Redmi) AppleWebKit/537.36 Chrome/143 Mobile Safari/537.36',serviceWorkers:'block'});await x.route(/script\.google|openlibrary|googleapis|weserv|itunes|mzstatic/,r=>{const u=r.request().url(),z={'access-control-allow-origin':'*'};if(!u.includes('script.google'))return r.fulfill({status:200,headers:z,body:'{}'});return r.fulfill({status:200,contentType:'application/json',headers:z,body:JSON.stringify(r.request().method()==='POST'?c.post(r.request().postData()):c.get(Object.fromEntries(new URL(u).searchParams)))});});if(app) await x.addInitScript(()=>{window.BibApp=new Proxy({},{get:(t,k)=>k==='arrivi'?()=>'[]':()=>''});});await x.addInitScript(()=>{localStorage.setItem('biblessia.tempoDetto','1');['tourL','tourR'].forEach(k=>localStorage.setItem('lettoreEpub.'+k,'1'));});const p=await x.newPage();p.on('pageerror',q=>e.push(q.message));p.dia=[];p.on('dialog',d=>{p.dia.push(d.message());d.accept();});await p.goto('http://localhost:8790/'+h);await p.waitForTimeout(1800);return p;}



c.post(JSON.stringify({t:KEY,l:'b1',a:'porta',si:true}));
const entra=async n=>{const p=await apre('',true);await p.waitForTimeout(900);await p.fill('#stNome',n);await p.click('#stVai');await p.waitForTimeout(3000);await p.evaluate(()=>{closeSheets();document.querySelector('#tour')&&document.querySelector('#tour').remove();});return p;};


['Eretici - Gilbert Keith Chesterton.epub','Ortodossia - Gilbert Keith Chesterton.epub','Padre Brown - Gilbert Keith Chesterton.epub','Pinocchio - Carlo Collodi.epub','San Benedetto vita - Mario Neri.epub','Santa Chiara vita - Luigi Bianchi.epub','La mente adolescente - Daniel Siegel.epub','Segreto - Ugo Verdi.epub'].forEach((n,i)=>c.File(n,Buffer.from('x'.repeat(50+i)),bk));
const P=o=>c.post(JSON.stringify(Object.assign({t:KEY,l:'b1'},o))),su=p=>p.evaluate(()=>{closeSheets();return dSync(true);}).then(()=>p.waitForTimeout(1500));
const a=await entra('Orsola'),z=await entra('Carlo');
const k=await apre('#entra='+Buffer.from(JSON.stringify({u:await a.evaluate(()=>ELENCO_URL),l:'b1',t:KEY,n:'Fra Paolo'})).toString('base64url'));await k.waitForTimeout(2500);await k.evaluate(()=>{closeSheets();if(!U) return addUser('Fra Paolo');});await k.waitForTimeout(600);await su(k);
const leggi=(p,n)=>p.evaluate(n=>{const f=D.list.find(f=>f.name.startsWith(n));remSegna(f,{done:1});return flushPush(false);},n);

await a.evaluate(()=>{S.view='args';S.arg='tutti';saveS();renderLib();document.querySelector('#main').scrollTop=0;});await a.waitForTimeout(400);
const q=await a.evaluate(()=>{const g=document.querySelector('.argg').getBoundingClientRect(),s=document.querySelector('.sugt').getBoundingClientRect(),x=document.querySelector('.argt:not(.sugt)').getBoundingClientRect();return [s.width/g.width,s.width/x.width,s.top<x.top,document.documentElement.scrollWidth<=innerWidth];});console.log(q);ok(q[0]>.95&&q[1]>1.9&&q[2]&&q[3],'largo come due argomenti, in cima');await a.screenshot({path:OUT+'u1.png'});
await a.click('.sugt');await a.waitForTimeout(300);ok(/Chi lo legge/.test(await a.innerText('#sgB')),'parte il test');await a.screenshot({path:OUT+'u2.png'});
const ri=async(p,l)=>{for(const v of l) await p.click(`#sgB [data-sg=ris][data-v="${v}"]`);};
await ri(a,['2','r']);await a.click('[data-sg=prima]');ok(/Che cosa ti va/.test(await a.innerText('#sgB'))&&await a.isVisible('#sgB [data-v=r][style]'),'si torna indietro, con la risposta segnata');await ri(a,['r','a','v','']);
let t=await a.innerText('#sgB');console.log(t);ok(/Nella biblioteca/.test(t)&&/Padre Brown/.test(t)&&/Altri libri/.test(t)&&!/Il racconti/.test(t)&&t.indexOf('Padre Brown')<t.indexOf('Altri libri'),'prima quelli della biblioteca, poi gli altri');ok(t.split('Padre Brown').length===2,'quello che c’è non lo ripropone sotto');await a.screenshot({path:OUT+'u3.png'});
await a.click('[data-sg=altri]');ok(await a.innerText('#sgB')!==t,'mostrami altri');
await a.evaluate(()=>{closeSheets();openSug();});ok(/Rifai il test/.test(await a.innerText('#sgB')),'le risposte restano');
/* chiedere un libro che non c'è */
await a.locator('[data-sg=chiedi]').first().click();await a.waitForTimeout(700);ok(await a.isVisible('#sheetDes')&&(await a.inputValue('#dsT')).length>2,'chiedilo al bibliotecario: già scritto');await a.click('#dsSi');await a.waitForTimeout(700);ok(/In attesa/.test(await a.innerText('#dsL')),'mandato');
/* ragazzi: niente libri da grandi */
await a.evaluate(()=>{const f=D.list.find(f=>/^La mente/.test(f.name));TRB.m[trK(f.name)]='Parla della dipendenza dalla pornografia, della crisi e di una scelta. Profondo.';const g=D.list.find(f=>/^Eretici/.test(f.name));TRB.m[trK(g.name)]=TRB.m[trK(f.name)];closeSheets();openSug();});await a.click('[data-sg=rifai]');await ri(a,['1','i','c','d','']);const e1=await a.innerText('#sgB');ok(!/Eretici/.test(e1)&&!/Siegel/.test(e1),'a un ragazzo non propone quelli da grandi');
const eta=await a.evaluate(()=>{const o=[];for(const g of 'rspic') for(const t of 'lacd') for(const m of 'asdfv') for(const l of ['1','2','3','']){SGR={chi:'1',arg:g,tono:t,tema:m,lun:l};const r=sgTrova();for(const x of r.fuori) if(x.x.e>1) o.push(x.t);}return o.length;});ok(eta===0,'mai, con nessuna risposta');
/* letto = non più proposto */
await a.evaluate(()=>{SGR={chi:'2',arg:'r',tono:'a',tema:'v',lun:''};});await leggi(a,'Padre Brown');ok(!await a.evaluate(()=>sgTrova().qui.some(x=>/Padre Brown/.test(x.t))),'quello già letto non lo ripropone');
await k.evaluate(()=>{S.view='args';S.arg='tutti';renderLib();openSug();});await ri(k,['3','i','d','f','1']);ok(!/Chiedilo al/.test(await k.innerText('#sgB'))&&/Ortodossia/.test(await k.innerText('#sgB')),'il bibliotecario non chiede a sé stesso');await k.screenshot({path:OUT+'u4.png'});
await k.evaluate(()=>closeSheets());await k.setViewportSize({width:1200,height:800});await k.waitForTimeout(400);await k.screenshot({path:OUT+'u5.png'});
console.log('ERRORI',JSON.stringify(e));await b.close();})();
