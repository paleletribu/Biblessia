// i suggeriti che mancano, sotto ogni persona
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

const ri=async(p,l)=>{for(const v of l) await p.click(`#sgB [data-sg=ris][data-v="${v}"]`);};
await a.evaluate(()=>openSug());ok(/vede solo i titoli/.test(await a.innerText('#sgB')),'chi legge lo sa prima di rispondere');await ri(a,['2','r','a','v','']);ok(/Il bibliotecario vede questi titoli/.test(await a.innerText('#sgB')),'e lo rilegge alla fine');
const v1=await a.evaluate(()=>[...document.querySelectorAll('#sgB [data-sg=chiedi]')].map(b=>SGL.find(x=>x.q===b.dataset.q).t));console.log(v1);await a.click('[data-sg=altri]');const v2=await a.evaluate(()=>[...document.querySelectorAll('#sgB [data-sg=chiedi]')].map(b=>SGL.find(x=>x.q===b.dataset.q).t));await a.waitForTimeout(3500);
const js=JSON.stringify(c.get({t:KEY,l:'b1'}).progress);ok(/~sugg~/.test(js)&&!/"arg"|"tono"|"tema"/.test(js),'arrivano i titoli, non le risposte');
await su(k);await k.evaluate(()=>openAdm('persone'));await k.waitForTimeout(900);await k.locator('.pers summary',{hasText:'Orsola'}).click();let t=await k.locator('.pers',{hasText:'Orsola'}).innerText();console.log(t);
ok(v1.concat(v2).every(x=>t.includes(x))&&/qui non ci sono/.test(t),'sotto Orsola ci sono tutti quelli visti');ok(!/Suggeriti/.test(await k.locator('.pers',{hasText:'Carlo'}).evaluate(e=>e.textContent)),'sotto Carlo niente');await k.screenshot({path:OUT+'v1.png'});
/* ora il libro c'è */
const gia=v1[0],gx=await a.evaluate(t=>{const x=SGL.find(y=>y.t===t);return x.t+' - '+x.a;},gia);c.File(gx+'.epub',Buffer.from('finto'),bk);await su(k);await k.evaluate(()=>openAdm('persone'));await k.waitForTimeout(900);t=await k.locator('.pers',{hasText:'Orsola'}).evaluate(e=>e.textContent);ok(!t.includes(v1[0])&&t.includes(v1[1]),'quello che ho aggiunto sparisce');
await su(z);ok(!await z.evaluate(()=>D.sugg)&&!/~sugg~/.test(JSON.stringify(await z.evaluate(()=>dCall({a:'progress'})))),'gli altri lettori non li vedono');
await k.evaluate(()=>openSug());ok(!/bibliotecario vede/.test(await k.innerText('#sgB')),'a me non lo scrive');
console.log('ERRORI',JSON.stringify(e));await b.close();})();
