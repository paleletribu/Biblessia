// i controlli dei libri passano da un dispositivo all’altro
const {chromium}=require('playwright');const fs=require('fs');const finto=require('./finto.js');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;};
const app=fs.readFileSync('/home/claude/biblessia/index.html','utf8');const KEY='K'.repeat(48),OUT=process.env.OUT||'/tmp/';
const c=finto({chiave:KEY,nome:'Pbiblio',desc:'x',centrale:true,rete:()=>{}});const bk=c.Folder('Books',c.root),F=c.File('Canto.epub',fs.readFileSync(__dirname+'/prova.epub'),bk);c.File('_progresso-lettore.json',Buffer.from('{}'),bk);c.get({t:KEY,l:'b1'});
(async()=>{const b=await chromium.launch(),e=[];
async function apre(h,app){const x=await b.newContext({viewport:{width:360,height:760},userAgent:'Mozilla/5.0 (Linux; Android 14; Redmi) AppleWebKit/537.36 Chrome/143 Mobile Safari/537.36',serviceWorkers:'block'});await x.route(/script\.google|openlibrary|googleapis|weserv|itunes|mzstatic/,r=>{const u=r.request().url(),z={'access-control-allow-origin':'*'};if(!u.includes('script.google'))return r.fulfill({status:200,headers:z,body:'{}'});return r.fulfill({status:200,contentType:'application/json',headers:z,body:JSON.stringify(r.request().method()==='POST'?c.post(r.request().postData()):c.get(Object.fromEntries(new URL(u).searchParams)))});});if(app) await x.addInitScript(()=>{window.BibApp=new Proxy({},{get:(t,k)=>k==='arrivi'?()=>'[]':()=>''});});await x.addInitScript(()=>{localStorage.setItem('biblessia.tempoDetto','1');['tourL','tourR'].forEach(k=>localStorage.setItem('lettoreEpub.'+k,'1'));});const p=await x.newPage();p.on('pageerror',q=>e.push(q.message));p.dia=[];p.on('dialog',d=>{p.dia.push(d.message());d.accept();});await p.goto('http://localhost:8790/'+h);await p.waitForTimeout(1800);return p;}



c.post(JSON.stringify({t:KEY,l:'b1',a:'porta',si:true}));
const entra=async n=>{const p=await apre('',true);await p.waitForTimeout(900);await p.fill('#stNome',n);await p.click('#stVai');await p.waitForTimeout(3000);await p.evaluate(()=>{closeSheets();document.querySelector('#tour')&&document.querySelector('#tour').remove();});return p;};





for(let i=0;i<5;i++) c.File('Libro '+i+' - Mario Neri.epub',Buffer.from('x'.repeat(60+i)),bk);
const su=p=>p.evaluate(()=>{closeSheets();return dSync(true);}).then(()=>p.waitForTimeout(600)).then(()=>p.evaluate(()=>flushPush(false))).then(()=>p.waitForTimeout(500));
const a=await entra('Orsola'),url=await a.evaluate(()=>ELENCO_URL);
const capo=async n=>{const k=await apre('#entra='+Buffer.from(JSON.stringify({u:url,l:'b1',t:KEY,n})).toString('base64url'));await k.waitForTimeout(2500);await k.evaluate(n=>{closeSheets();if(!U) return addUser(n);},n);await k.waitForTimeout(600);await su(k);return k;};
const tel=await capo('Fra paolo'),pc=await capo('Fra Paolo'),n=p=>p.evaluate(()=>[nuoDa().length,nuoRotti().length,nuoDuri().length].join());
ok(await n(tel)==='6,0,0'&&await n(pc)==='6,0,0','all’inizio 6 da controllare');
/* telefono come adesso: controlli già fatti, senza data */
await tel.evaluate(()=>{const m={};nuoLibri().forEach((f,i)=>{m[dKey(f)]=i<4?1:i===4?{er:['parole spezzate (circa 9)'],w:NUO_W}:{no:['righe strane'],w:NUO_W};});localStorage.setItem(nuoCh(),JSON.stringify(m));localStorage.removeItem(nuoTc());nuoM=null;});
ok(await n(tel)==='0,1,1','telefono: 1 da correggere');await su(tel);await su(pc);console.log('pc',await n(pc));ok(await n(pc)==='0,1,1','il PC lo sa');
await pc.evaluate(()=>openHub());await pc.waitForTimeout(400);ok(/1 da correggere/.test(await pc.innerText('[data-h=nuovi]')),'e lo scrive in Gestisci');
await pc.evaluate(()=>{closeSheets();delete nuoS()[dKey(nuoLibri()[0])];openHub();});await pc.waitForTimeout(400);ok(/1 da correggere, 1 da controllare/.test(await pc.innerText('[data-h=nuovi]')),'tutti e due i numeri');await pc.evaluate(()=>{nuoS()[dKey(nuoLibri()[0])]=1;});
/* un risultato del controllo di prima si riguarda */
ok(await pc.evaluate(()=>{const f=nuoLibri()[1],k=dKey(f),v=nuoS()[k];nuoS()[k]=['l’indice potrebbe essere incompleto (si ferma a 50 voci)'];const a=nuoStato(f);nuoS()[k]=v;return a;})==='da','i vecchi falsi allarmi si ricontrollano');
/* dal PC al telefono */
await pc.evaluate(()=>nuoSegna(dKey(nuoRotti()[0]),1));await su(pc);await su(tel);ok(await n(tel)==='0,0,1','sistemato dal PC: a posto anche sul telefono');await su(tel);await su(pc);ok(await n(pc)==='0,0,1','non torna indietro');
await tel.evaluate(()=>openNuo());await tel.click('[data-nu=rifai]');await tel.waitForTimeout(200);ok(await n(tel)==='5,0,1','Ricontrolla tutti');await su(tel);ok(await n(tel)==='5,0,1','resta così dopo l’aggiornamento');await su(pc);ok(await n(pc)==='5,0,1','anche sul PC');
await su(a);ok(await a.evaluate(()=>!JSON.stringify(PR).includes('contr')),'a chi legge non arriva niente');
await pc.evaluate(()=>openStat());await pc.waitForTimeout(700);ok(!/contr/.test(await pc.evaluate(()=>document.body.innerText)),'statistiche pulite');
console.log('ERRORI',JSON.stringify(e));await b.close();})();