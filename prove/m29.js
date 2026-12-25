const {chromium}=require('playwright');const fs=require('fs');const finto=require('./finto.js');
const assert=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;};
const app=fs.readFileSync('/home/claude/biblessia/index.html','utf8');const EL=/const ELENCO_URL='([^']+)'/.exec(app)[1];
const URL2='https://script.google.com/macros/s/ALTRO_abc/exec';const KEY='K'.repeat(48);
const S={};const rete=u=>{const x=new URL(u);const s=S[x.origin+x.pathname];return s.get(Object.fromEntries(x.searchParams));};
S[EL]=finto({chiave:KEY,nome:'Pbiblio',desc:'La biblioteca del creatore',centrale:true,rete});
const c=S[EL],books=c.Folder('Books',c.root);c.File('inglese.epub',fs.readFileSync('t/inglese.epub'),books);c.File('appunti.docx',Buffer.from('x'),books);
c.File('_progresso-lettore.json',Buffer.from(JSON.stringify({'paolo||inglese.epub|1':{n:'Paolo',ch:0,idx:1,pct:.1,last:5}})),books);
(async()=>{const b=await chromium.launch();const errs=[];
async function disp(nome){const x=await b.newContext({viewport:{width:393,height:800},hasTouch:true});const p=await x.newPage();p.on('pageerror',e=>errs.push(nome+': '+e.message));p.on('dialog',d=>{p.dial=(p.dial||[]);p.dial.push(d.message());d.accept(p.risp)});
 await x.route(/script\.google|openlibrary|googleapis/,r=>{const u=r.request().url();const J=o=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)});if(!u.includes('script.google'))return J({});const k=u.split('?')[0];if(!S[k])return J({error:'boh'});J(r.request().method()==='POST'?S[k].post(r.request().postData()):S[k].get(Object.fromEntries(new URL(u).searchParams)));});
 await p.addInitScript(()=>['tourL','tourR'].forEach(k=>(localStorage.setItem('biblessia.tempoDetto','1'),localStorage.setItem('lettoreEpub.'+k,'1'))));return p;}
const W=(p,t=700)=>p.waitForTimeout(t),B='http://localhost:8790/';
const link=k=>B+'#entra='+Buffer.from(JSON.stringify(k)).toString('base64url');
const P=await disp('Paolo');await P.goto(link({u:EL,l:'',t:KEY,n:'Paolo'}));await W(P,1800);
assert(await P.evaluate(()=>D.nome==='Pbiblio'&&D.capo&&canEdit()),'il collegamento apre Pbiblio come bibliotecario');
await P.click('[data-u=paolo]').catch(()=>{});await W(P,2500);
assert(c.P.bib.includes(books.id),'usa da sola la cartella Books');
assert((await P.evaluate(()=>D.list.map(f=>f.name).join()))==='inglese.epub','vede solo i libri');
await P.setInputFiles('#file','t/prova.epub');await W(P,500);await P.click('[data-dv=bib]');await W(P,2500);assert(books.files.some(f=>f.name==='prova.epub'),'il bibliotecario carica nella biblioteca');
// Arturo
const A=await disp('Arturo');await A.goto(B);await W(A,900);await A.screenshot({path:'t/start.png'});
assert(await A.isVisible('#stEntra'),'prima apertura: scelta iniziale');
await A.click('#stEntra');await W(A);await A.screenshot({path:'t/elenco.png'});assert((await A.textContent('#fList')).includes('Pbiblio'),'elenco con Pbiblio: '+(await A.innerText('#fList')).replace(/\n/g,' | '));
await A.click('[data-fi="0"]');await A.fill('#fChi','Arturo');await A.fill('#fMsg','Sono <b>io</b>');await A.click('#fSend');await W(A,900);
assert(c.log.mail.length===1,'email al bibliotecario: '+(c.log.mail[0]||[])[1]);
let t=await A.evaluate(()=>LIBS[0].token);
assert(c.get({t}).error==='token','prima del sì non vede i libri');assert(c.get({t:'x'.repeat(30)}).error==='token','chiave inventata rifiutata');
await P.evaluate(()=>dSync(true));await W(P);assert((await P.textContent('#badge'))==='1','numero rosso delle richieste');
await P.evaluate(()=>{openLibs()});await P.click('#lbAdm');await W(P);await P.screenshot({path:'t/adm.png'});
assert(await P.evaluate(()=>!document.querySelector('#gBody p b')),'il messaggio non può iniettare HTML');
// telegram
await P.fill('#tgKey','123456:'+'a'.repeat(35));await P.click('[data-g=tgk]');await W(P);await P.click('[data-g=tg]');await W(P);const lk=await P.getAttribute('#tgBox a','href');c.tg('/start '+lk.split('start=')[1],77);await P.click('[data-g=tgok]');await W(P);
assert(c.P.tgCapo==='77','Telegram collegato');
await P.click('[data-g=si]');await W(P);assert((await P.innerText('#gBody')).includes('Arturo · lettore'),'Arturo accettato come lettore');
await A.evaluate(()=>openLibs());await W(A,900);await A.click('#libList .lrow:nth-child(2)');await W(A,1800);
assert(await A.evaluate(()=>D.nome==='Pbiblio'&&U.name==='Arturo'&&!canEdit()&&$('#who').classList.contains('hidden')),'Arturo entra col suo nome, senza «Chi legge?»');
assert(await A.evaluate(()=>D.list.length)===2,'Arturo vede i 2 libri');
await A.click('[data-rmenu]');await W(A,300);assert(!(await A.isVisible('#cmDrv'))&&!(await A.isVisible('#cmEdit')),'il lettore non ha Elimina né Modifica');await A.evaluate(()=>closeSheets());
const id=books.files[0].id;for(const a of [{a:'trash',id},{a:'meta',id,title:'x'},{a:'carica',name:'z.epub',data:''},{a:'gestione'},{a:'creabib',nome:'Zz'},{a:'rispondi',k:'x',si:1}]) assert(/bibliotecario/.test(c.post(JSON.stringify({t,...a})).error||''),'lo script nega al lettore: '+a.a);
assert(c.get({t,a:'file',id:books.files.find(f=>f.name.startsWith('_')).id}).error,'il lettore non può leggere il file dei segni');
// lettura e sottolineature
await A.click('[data-rn="prova"] .cover');await W(A,2500);
const sel=(p,i,j)=>p.evaluate(([i,j])=>{const r=document.createRange();r.setStart(cur.els[i].querySelector('i')?cur.els[i].firstChild:cur.els[i].firstChild,3);r.setEnd(cur.els[j].lastChild,20);const s=getSelection();s.removeAllRanges();s.addRange(r);},[i,j]);
await sel(A,1,2);await W(A,300);await A.screenshot({path:'t/sel.png'});await A.click('#hSave');await W(A,600);
assert(await A.evaluate(()=>cur.meta.hls.length===2&&document.querySelectorAll('mark.s.mine').length>=2),'sottolinea anche su due paragrafi');
await A.evaluate(()=>flushPush(false));await W(A);await P.evaluate(()=>{closeSheets();return dSync(true)});await W(P);
assert(await P.evaluate(()=>books.reduce((n,b)=>n+(b.hls||[]).length,0))===0,'Paolo NON vede le sottolineature personali di Arturo');
await A.evaluate(()=>{showHl(cur.meta.hls[0].id)});await A.click('#hPub');await W(A,300);await A.evaluate(()=>flushPush(false));await W(A);await P.evaluate(()=>dSync(true));await W(P);
assert(await P.evaluate(()=>books.reduce((n,b)=>n+hlVis(b).length,0))===1,'condivisa: ora Paolo ne vede 1');
await A.evaluate(()=>{showHl(cur.meta.hls[0].id)});await A.click('#hPub');await W(A,300);await A.evaluate(()=>flushPush(false));await W(A);await P.evaluate(()=>dSync(true));await W(P);
assert(await P.evaluate(()=>books.reduce((n,b)=>n+hlVis(b).length,0))===0,'tornata personale: sparisce da Paolo');
await sel(A,4,4);await W(A,300);await A.click('#qSave');await W(A,300);await A.evaluate(()=>flushPush(false));await W(A);await P.evaluate(()=>dSync(true));await W(P);
await P.evaluate(()=>{S.view='quotes';renderLib()});assert((await P.innerText('#grid')).includes('Arturo'),'la citazione di Arturo arriva a Paolo');
const pr=()=>JSON.parse(books.files.find(f=>f.name.startsWith('_')).b.toString());
c.post(JSON.stringify({t,a:'progress',items:{'paolo||inglese.epub|1':{n:'x',ch:9,last:9e15}}}));assert(pr()['paolo||inglese.epub|1'].ch===0,'il lettore non può cambiare i segni di Paolo');
await P.evaluate(()=>{const b=books.find(b=>(b.quotes||[]).length);const q=b.quotes[0];q.del=true;q.ts=Date.now()+5;queueQuote(b,q);return flushPush(false)});await W(P);assert(Object.entries(pr()).some(([k,v])=>k.startsWith('q@@arturo')&&v.del),'il bibliotecario può togliere una citazione');
// indietro
await A.evaluate(()=>openSheet('#sheetSet'));await A.goBack();await W(A,300);assert(await A.evaluate(()=>!!cur&&$('#back').classList.contains('hidden')),'indietro chiude il pannello e resta nel libro');
await A.goBack();await W(A,500);assert(await A.evaluate(()=>!cur),'indietro torna alla biblioteca');
// nomi, altre biblioteche
await P.evaluate(()=>{S.view='all';renderLib();openNew()});await P.fill('#nNome','p BIBLIÒ');await W(P,1200);assert((await P.textContent('#nStato')).includes('esiste già'),'«p BIBLIÒ» è lo stesso nome');
await P.fill('#nNome','Oratorio');await W(P,1200);await P.click('#nMio');await W(P,1800);assert(await P.evaluate(()=>D.nome==='Oratorio'&&!D.list.length&&!books.length),'seconda biblioteca vuota e separata');
S[URL2]=null;const M=await disp('Maria');await M.goto(B);await W(M);await M.click('#stCrea');await M.fill('#nNome',"L'angolo");await M.fill('#nDesc',"Libri d'arte");await W(M,1200);await M.click('#nAltro');await W(M,400);
const nb=await M.evaluate(()=>NB);S[URL2]=finto({chiave:nb.chiave,nome:"L\\'angolo",desc:"Libri d\\'arte",rete});
await M.fill('#nUrl',URL2);await M.click('#nCollega');await W(M,1800);assert(await M.evaluate(()=>D.capo&&D.nome==="L'angolo"),'Maria crea la sua sul suo Drive');
assert(!c.get({a:'elenco'}).elenco.some(x=>x.url),'non è in elenco prima del sì di Paolo');assert(c.log.tg.length>=2,'avviso Telegram: '+c.log.tg.at(-1).text);
await P.evaluate(()=>openAdm());await W(P,900);await P.click('[data-g=bsi]');await W(P,900);assert(c.get({a:'elenco'}).elenco.some(x=>x.url===URL2),'approvata: ora è in elenco con '+c.get({a:'elenco'}).elenco.map(x=>x.nome).join(', '));
assert(!('ruolo' in c.get({a:'elenco'}).elenco[0])&&JSON.stringify(Object.keys(c.get({a:'elenco'}).elenco[0]))==='["nome","desc","l","url"]','l’elenco mostra solo nome e descrizione');
// traduzione
await A.click('[data-rn="inglese"] [data-rmenu]').catch(()=>{});await W(A,300);await A.click('#cmTrad');
for(let i=0;i<60&&!(await A.evaluate(()=>books.some(b=>/italiano/.test(b.title))));i++) await W(A,500);
assert(await A.evaluate(()=>books.some(b=>b.title==='The English Book (italiano)'&&b.lang==='it')),'traduzione creata in libreria');
assert(!books.files.some(f=>/italiano/.test(f.name)),'la traduzione del lettore resta solo sul suo telefono');
await A.evaluate(()=>openBook(books.find(b=>/italiano/.test(b.title)).id));await W(A,1500);console.log('  testo:',(await A.innerText('#page')).replace(/\n+/g,' | ').slice(0,230));
await A.screenshot({path:'t/trad.png'});
// togli Arturo
await P.evaluate(()=>attiva(LIBS.find(l=>l.nome==='Pbiblio').k));await W(P,1500);await P.evaluate(()=>openAdm());await W(P);await P.click('[data-g=via]');await W(P);assert(c.get({t}).error==='token','tolto dalla biblioteca: accesso chiuso subito');
await P.evaluate(()=>{closeSheets();S.view='all';renderLib()});await W(P,400);await P.screenshot({path:'t/paolo.png'});await P.evaluate(()=>openLibs());await W(P,400);await P.screenshot({path:'t/libs.png'});
console.log('ERRORI',errs);if(errs.length)process.exitCode=1;await b.close();})();
