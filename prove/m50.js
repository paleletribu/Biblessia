// Persone: solo i nomi, dettagli al tocco. Statistiche: libri più letti e tempo passato nell'app
const {chromium}=require('playwright');const fs=require('fs'),crypto=require('crypto');const finto=require('./finto.js');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;};
const app=fs.readFileSync('/home/claude/biblessia/index.html','utf8');const EL=/const ELENCO_URL='([^']+)'/.exec(app)[1],KEY='K'.repeat(48),OUT=process.env.OUT||'/tmp/',T='L'.repeat(40),T2='M'.repeat(40);
const c=finto({chiave:KEY,nome:'Pbiblio',desc:'x',centrale:true,rete:()=>{}});const bk=c.Folder('Books',c.root),pr=fs.readFileSync(__dirname+'/prova.epub');
const A=c.File('Canto di Natale - Charles Dickens.epub',pr,bk),B=c.File('Confessioni - Agostino.epub',pr,bk);c.File('_progresso-lettore.json',Buffer.from('{}'),bk);c.get({t:KEY,l:'b1'});
const imp=t=>crypto.createHash('sha256').update(t).digest('hex').slice(0,40),K=f=>f.name+'|'+f.b.length,DAY=864e5,ora=Date.now(),g=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
for(const [t,n] of [[T,'Luca'],[T2,'Beatrice'],['Z'.repeat(40),'Anna']]) c.P['u:b1:'+imp(t)]=JSON.stringify({uid:n.toLowerCase(),n,r:'lettore',ts:ora,pr:n==='Beatrice'?[{e:'🎖️',t:'Prima lettrice',ts:1}]:[]});
c.P.tgChiave='123456:'+'A'.repeat(35);c.P.tgNome='biblessia_bot';c.P.tgCapo='555';
c.post(JSON.stringify({t:T,l:'b1',a:'progress',items:{['luca||'+K(A)]:{pct:1,last:ora},['luca||'+K(B)]:{pct:.2,last:ora-20*DAY},'f@@luca@@~tempo~aa':{tot:9000,g:{[g(ora)]:3600,[g(ora-20*DAY)]:5400},last:ora},'f@@luca@@~tempo~bb':{tot:60,g:{[g(ora)]:60},last:ora}}}));
c.post(JSON.stringify({t:T2,l:'b1',a:'progress',items:{['beatrice||'+K(A)]:{pct:.4,last:ora}}}));
c.post(JSON.stringify({t:T,l:'b1',a:'tempo',g:{[g(ora)]:3660}}));{const f=bk.files.find(x=>/progresso/.test(x.name)),o=JSON.parse(f.b);o['f@@luca@@~tempo~aa']={tot:9};f.b=Buffer.from(JSON.stringify(o));}
(async()=>{const b=await chromium.launch(),e=[];
async function disp(cod){const x=await b.newContext({viewport:{width:360,height:760},serviceWorkers:'block'});await x.route(/script\.google|openlibrary|googleapis|weserv|itunes|mzstatic/,r=>{const u=r.request().url(),h={'access-control-allow-origin':'*'};if(!u.includes('script.google'))return r.fulfill({status:200,headers:h,body:'{}'});return r.fulfill({status:200,contentType:'application/json',headers:h,body:JSON.stringify(r.request().method()==='POST'?c.post(r.request().postData()):c.get(Object.fromEntries(new URL(u).searchParams)))});});await x.addInitScript(()=>['tourL','tourR'].forEach(k=>localStorage.setItem('lettoreEpub.'+k,'1')));const p=await x.newPage();p.on('pageerror',q=>e.push(q.message));p.on('dialog',d=>d.accept());await p.goto('http://localhost:8790/#entra='+Buffer.from(JSON.stringify(cod)).toString('base64url'));await p.waitForTimeout(6000);return p;}
const p=await disp({u:EL,l:'',t:KEY,n:'Fra Paolo'}),W=t=>p.waitForTimeout(t);
await p.evaluate(()=>openAdm());await W(700);
ok(await p.locator('.pers').count()===3&&!await p.isVisible('[data-g=via]')&&!await p.isVisible('.premi'),'si vedono solo i nomi');await p.screenshot({path:OUT+'p1.png'});
await p.click('.pers:has-text("Beatrice") summary');ok(await p.locator('[data-g=via]:visible').count()===1&&/Prima lettrice/.test(await p.innerText('.pers[open]')),'al tocco: dettagli solo di quella persona');
await p.click('.pers[open] [data-g=pre]');await p.click('.pers[open] [data-g=pdai][data-x="0"]');await W(900);ok(/Lettore pro/.test(await p.innerText('.pers[open]')),'dopo il premio resta aperta');await p.screenshot({path:OUT+'p2.png'});
await p.locator('[data-x=mail]').scrollIntoViewIfNeeded();const q1=await p.locator('[data-x=mail] .sw').boundingBox();ok(q1.width===50&&q1.x>250,'interruttore degli avvisi intero, a destra');await p.screenshot({path:OUT+'p3.png'});
await p.click('[data-g=stat]');await W(900);const t=()=>p.innerText('#stBody');let s=await t();
ok(/2 persone · 1 l’ha finito[\s\S]*1 persona\n/.test(s),'libri più letti in ordine');ok(/1 ora e 1 minuto/.test(s)&&!/Luca|Beatrice/.test(s),'tempo di tutti insieme, nessun nome');await p.screenshot({path:OUT+'s1.png'});await p.locator('#stBody > p').last().scrollIntoViewIfNeeded();await p.screenshot({path:OUT+'s2.png'});
await p.click('[data-sg="7"]');s=await t();ok((s.match(/Autore Uno/g)||[]).length===1,'7 giorni: solo cose recenti');
await p.evaluate(()=>{closeSheets();openDrawer()});ok(await p.isVisible('[data-x=stat]'),'voce Statistiche nel menu');
const q=await disp({u:EL,l:'',t:T,n:'Luca'});ok(!await q.isVisible('.sheet:not(.hidden)'),'chi legge non vede avvisi');const T0=()=>JSON.parse(c.P['t:b1']).tot,z0=T0();
c.post(JSON.stringify({t:T,l:'b1',a:'progress',items:{['luca||'+K(A)]:{pct:1,last:Date.now()}}}));await q.evaluate(()=>{tpUlt=Date.now()-60000;contaTempo();return mandaTempo(1,false)});await q.waitForTimeout(400);const z1=T0();ok(z1-z0>=60&&z1-z0<100,'il tempo si somma al totale');
await q.evaluate(()=>{tpUlt=Date.now()-60000;tpTocco=Date.now()-4e5;contaTempo();return mandaTempo(1,false)});ok(T0()===z1,'fermo da più di 5 minuti: non conta');
ok(!/luca/i.test(c.P['t:b1'])&&!/~tempo~/.test(JSON.stringify(c.get({t:KEY,l:'b1',a:'progress'}))),'non resta scritto di chi è, e i vecchi tempi per persona sono cancellati');
await q.evaluate(()=>{closeSheets();openDrawer()});ok(!await q.isVisible('[data-x=stat]'),'chi legge non ha le statistiche');
console.log('ERRORI',JSON.stringify(e));if(e.length)process.exitCode=1;await b.close();})();
