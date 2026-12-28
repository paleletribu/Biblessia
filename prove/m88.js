// messaggio di benvenuto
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

/* com'è adesso: messaggio già mandato a tutti con lo script vecchio, poi si aggiorna */
for(const n of ['Uno','Due','Tre','Quattro']) c.post(JSON.stringify({l:'b1',a:'chiedi',n:'Lettore '+n,t:('chiave'+n).repeat(8)}));
const BEN='Ti ringrazio di aver scaricato questa biblioteca… Buona lettura',filoDi=(u)=>{const f=bk.files.find(f=>f.name==='_chat-biblessia.json'&&!f.tr);return (JSON.parse(f.b.toString())['p:'+u]||[]);};
P({a:'scrivi',per:'tutti',testo:BEN,n:'Fra Paolo'});P({a:'scrivi',per:['carlo'],testo:'solo a te',n:'Fra Paolo'});
delete c.P['z:b1'];await su(k);ok(await k.evaluate(()=>D.ben&&D.ben.si===1&&/Ti ringrazio/.test(D.ben.t)),'riprende da solo il messaggio già mandato a tutti');
await su(a);await su(z);ok(filoDi('orsola').filter(x=>x.t===BEN).length===1&&filoDi('carlo').filter(x=>x.t===BEN).length===1,'chi l’ha già avuto non lo riceve di nuovo');
const nu=await entra('Marta');await su(nu);ok(filoDi('marta').length===1&&filoDi('marta')[0].t===BEN,'chi entra adesso lo riceve');ok(await nu.isVisible('#chBar')&&/ti ha scritto/.test(await nu.innerText('#chBar')),'e vede l’avviso');await nu.screenshot({path:OUT+'w1.png'});await nu.click('#chBar');await nu.waitForTimeout(900);ok(/Buona lettura/.test(await nu.innerText('#chL'))&&/Fra Paolo/.test(await nu.innerText('#chL')),'lo legge, da Fra Paolo');await nu.screenshot({path:OUT+'w2.png'});
await su(nu);await su(nu);ok(filoDi('marta').length===1,'una volta sola');
/* lo cambio e lo spengo */
await k.evaluate(()=>openMsg());await k.waitForTimeout(700);ok(/Acceso/.test(await k.innerText('[data-mb]')),'si vede in Messaggi');await k.screenshot({path:OUT+'w3.png'});await k.click('[data-mb]');await k.waitForTimeout(200);await k.screenshot({path:OUT+'w4.png'});await k.fill('#bnT','Ciao, benvenuto!');await k.click('[data-bn=si]');await k.waitForTimeout(700);
const n2=await entra('Luca');await su(n2);ok(filoDi('luca').map(x=>x.t).join()==='Ciao, benvenuto!','cambiato: arriva quello nuovo');await su(nu);await su(a);ok(filoDi('marta').length===1&&filoDi('orsola').length===1,'e gli altri non lo ricevono');
await k.evaluate(()=>openBen());await k.click('[data-bn=no]');await k.waitForTimeout(600);const n3=await entra('Sara');await su(n3);ok(filoDi('sara').length===0,'spento: niente');
await k.evaluate(()=>openBen());await k.waitForTimeout(200);ok(await k.inputValue('#bnT')==='Ciao, benvenuto!','il testo resta');await k.click('[data-bn=si]');await k.waitForTimeout(600);await su(n3);ok(filoDi('sara').length===0,'riacceso: solo da adesso in poi');
const tz=await z.evaluate(()=>D.token);ok(!!c.post(JSON.stringify({t:tz,l:'b1',a:'benvenuto',testo:'x',si:1})).error&&!await z.evaluate(()=>D.ben),'chi legge non lo può cambiare');
console.log('ERRORI',JSON.stringify(e));await b.close();})();
