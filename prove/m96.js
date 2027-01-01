// il controllo dei titoli passa da un dispositivo all'altro
const {chromium}=require('playwright');const fs=require('fs');const finto=require('./finto.js');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;};
const app=fs.readFileSync('/home/claude/biblessia/index.html','utf8');const KEY='K'.repeat(48),OUT=process.env.OUT||'/tmp/';
const c=finto({chiave:KEY,nome:'Pbiblio',desc:'x',centrale:true,rete:()=>{}});const bk=c.Folder('Books',c.root);for(let i=1;i<6;i++) c.File('Libro'+i+' - Autore.epub',Buffer.concat([fs.readFileSync(__dirname+'/prova.epub'),Buffer.alloc(i)]),bk);const F=c.File('Canto.epub',fs.readFileSync(__dirname+'/prova.epub'),bk);c.File('_progresso-lettore.json',Buffer.from('{}'),bk);c.get({t:KEY,l:'b1'});
(async()=>{const b=await chromium.launch(),e=[];
async function apre(h,app){const x=await b.newContext({viewport:{width:360,height:760},userAgent:'Mozilla/5.0 (Linux; Android 14; Redmi) AppleWebKit/537.36 Chrome/143 Mobile Safari/537.36',serviceWorkers:'block'});await x.route(/script\.google|openlibrary|googleapis|weserv|itunes|mzstatic/,r=>{const u=r.request().url(),z={'access-control-allow-origin':'*'};if(!u.includes('script.google'))return r.fulfill({status:200,headers:z,body:'{}'});return r.fulfill({status:200,contentType:'application/json',headers:z,body:JSON.stringify(r.request().method()==='POST'?c.post(r.request().postData()):c.get(Object.fromEntries(new URL(u).searchParams)))});});if(app) await x.addInitScript(()=>{window.BibApp=new Proxy({},{get:(t,k)=>k==='arrivi'?()=>'[]':()=>''});});await x.addInitScript(()=>{localStorage.setItem('biblessia.tempoDetto','1');['tourL','tourR'].forEach(k=>localStorage.setItem('lettoreEpub.'+k,'1'));});const p=await x.newPage();p.on('pageerror',q=>e.push(q.message));p.dia=[];p.on('dialog',d=>{p.dia.push(d.message());d.accept();});await p.goto('http://localhost:8790/'+h);await p.waitForTimeout(1800);return p;}



c.post(JSON.stringify({t:KEY,l:'b1',a:'porta',si:true}));
const entra=async n=>{const p=await apre('',true);await p.waitForTimeout(900);await p.fill('#stNome',n);await p.click('#stVai');await p.waitForTimeout(3000);await p.evaluate(()=>{closeSheets();document.querySelector('#tour')&&document.querySelector('#tour').remove();});return p;};







const sync=async p=>{await p.evaluate(async()=>{clearTimeout(pushT);await flushPush(false);});await p.evaluate(()=>dSync(true));await p.waitForTimeout(700);await p.evaluate(async()=>{clearTimeout(pushT);await flushPush(false);});};
const da=p=>p.evaluate(()=>titDa().length);
const a=await entra('Orsola'),url=await a.evaluate(()=>ELENCO_URL);
const mio=async()=>{const p=await apre('#entra='+Buffer.from(JSON.stringify({u:url,l:'b1',t:KEY,n:'Fra Paolo'})).toString('base64url'));await p.waitForTimeout(2000);await p.evaluate(()=>{closeSheets();const t=document.querySelector('#tour');if(t) t.remove();if(!U) return addUser('Fra Paolo');});await p.waitForTimeout(500);return p;};
const pc=await mio();await pc.evaluate(()=>dSync(true));await pc.waitForTimeout(800);ok(await pc.evaluate(()=>canEdit()),'sono io');
// com'era prima: un controllo già fatto solo sul PC, senza date
await pc.evaluate(()=>{const l=titLibri(),o={'~r2':1,'~ni':{}};l.slice(0,4).forEach((f,i)=>{o[dKey(f)]=i===1?{n:{t:'Titolo Giusto',a:'Autore'},d:'scritto nel libro',st:['x'],c:[]}:1;});o['~ni'][dKey(l[2])]=1;localStorage.setItem(titC(),JSON.stringify(o));localStorage.removeItem(titTc());titMk='';});
ok(await da(pc)===2,'sul PC ne restano 2');await sync(pc);
const tel=await mio();await tel.evaluate(()=>dSync(true));await tel.waitForTimeout(800);
ok(await tel.evaluate(()=>D.list.length)===6,'telefono nella stessa biblioteca');await sync(tel);
ok(await da(tel)===2,'il telefono sa già quelli fatti sul PC: '+await da(tel));ok(await tel.evaluate(()=>titCamb().length===1&&titNi().length===1&&titCamb()[0]&&titS()[dKey(titCamb()[0])].n.t==='Titolo Giusto'),'e anche la proposta da cambiare');
// il telefono controlla gli altri due
await tel.evaluate(()=>{for(const f of titDa()) titS()[dKey(f)]=1;titSalva();});await sync(tel);await sync(pc);ok(await da(pc)===0,'quelli fatti sul telefono arrivano al PC');
// «Va bene così» sul PC
await pc.evaluate(()=>{const f=titCamb()[0];titS()[dKey(f)]=1;titSalva();});await sync(pc);await sync(tel);ok(await tel.evaluate(()=>titCamb().length)===0,'«Va bene così» vale dappertutto');
// un libro nuovo resta da controllare; niente rimbalzi
const n0=c.root?await tel.evaluate(()=>Object.keys(pend).length):0;await sync(tel);ok(await tel.evaluate(()=>Object.keys(pend).filter(k=>k.includes('~tit~')).length)===0&&n0===0,'non rimanda quello che è uguale');
// ricontrolla tutti
await pc.evaluate(()=>{titM={'~r2':1};titSalva();});ok(await da(pc)===6,'ricontrolla tutti: 6 sul PC');await sync(pc);await sync(tel);ok(await da(tel)===6,'e 6 sul telefono: '+await da(tel));
// il libro cambia file ma non nome: lo stato lo segue e non torna indietro
await tel.evaluate(()=>{for(const f of titDa()) titS()[dKey(f)]=1;titSalva();});await sync(tel);await sync(pc);
await pc.evaluate(()=>{const f=D.list.find(x=>/Libro1/.test(x.name));f.size=+f.size+7;titEredita();});ok(await da(pc)===0,'un libro corretto non si ricontrolla');
// i titoli scelti da me
await sync(pc);await pc.evaluate(()=>{closeSheets();openTit();});await pc.fill('#tiCerca','libro3');await pc.waitForTimeout(200);ok(await pc.evaluate(()=>document.querySelectorAll('#tiTr [data-tcam]').length)===1,'cerco il libro da cambiare');
await pc.screenshot({path:OUT+'ti1.png'});await pc.click('#tiTr [data-tcam]');await pc.waitForTimeout(700);ok(await pc.evaluate(()=>aperto('#sheetEdit')),'si apre la scheda');await pc.fill('#edTitle','Come Dico Io');await pc.fill('#edAuthor','Mio Autore');await pc.screenshot({path:OUT+'ti2.png'});await pc.click('#edSave');await pc.waitForFunction(()=>Object.keys(titMio()).length===1,null,{timeout:15000});await pc.waitForTimeout(1200);
ok(await pc.evaluate(()=>D.list.some(f=>titOra(f).t==='Come Dico Io'&&titMio()[dKey(f)]&&titS()[dKey(f)]===1)),'salvato e segnato come mio');
await pc.evaluate(()=>{titM['~mio']=titMio();document.querySelector('#tiL').onclick({target:{closest:q=>q==='[data-ti]'?{dataset:{ti:'rifai'},closest:()=>null}:null}});});
ok(await pc.evaluate(()=>titDa().length===titLibri().length-1&&!titDa().some(f=>titOra(f).t==='Come Dico Io')),'«Ricontrolla tutti» non lo tocca');
await sync(pc);await sync(tel);ok(await tel.evaluate(()=>!titDa().some(f=>titMio()[dKey(f)])&&Object.keys(titMio()).length===1&&titDa().length===titLibri().length-1),'e vale anche sul telefono');
// un controllo in corso non lo sovrascrive; «Va bene così» blocca
await tel.evaluate(()=>{const f=titDa()[0];titS()[dKey(f)]={n:{t:'X',a:'Y'},c:[],st:[],d:''};titSalva();openTit();});await tel.waitForTimeout(300);await tel.click('[data-ti=bene]');ok(await tel.evaluate(()=>Object.keys(titMio()).length)===2,'«Va bene così» vuol dire che l’ho scelto io');
// dalla scheda del libro
await tel.evaluate(()=>{closeSheets();openTrama(D.list.find(f=>/Libro5/.test(f.name)));});await tel.waitForTimeout(300);await tel.screenshot({path:OUT+'ti3.png'});await tel.click('[data-tr=tit]');await tel.waitForTimeout(500);ok(await tel.evaluate(()=>aperto('#sheetEdit')&&document.querySelector('#edTitle').value.length>0),'anche dalla scheda del libro');
await a.evaluate(()=>{closeSheets();openTrama(D.list[0]);});ok(await a.evaluate(()=>!document.querySelector('[data-tr=tit]')),'chi legge non vede il pulsante');
ok(await a.evaluate(()=>!canEdit()&&!Object.keys(pend).some(k=>k.includes('~tit~'))),'i lettori non c’entrano');
console.log('ERRORI',JSON.stringify(e));await b.close();})();
