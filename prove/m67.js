// biblioteca aperta: nome ed entra, senza permesso, da ogni strada
const {chromium}=require('playwright');const fs=require('fs');const finto=require('./finto.js');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;};
const app=fs.readFileSync('/home/claude/biblessia/index.html','utf8');const KEY='K'.repeat(48),OUT=process.env.OUT||'/tmp/';
const c=finto({chiave:KEY,nome:'Pbiblio',desc:'x',centrale:true,rete:()=>{}});const bk=c.Folder('Books',c.root),F=c.File('Canto.epub',fs.readFileSync(__dirname+'/prova.epub'),bk);c.File('_progresso-lettore.json',Buffer.from('{}'),bk);c.get({t:KEY,l:'b1'});
(async()=>{const b=await chromium.launch(),e=[];
async function apre(h,app){const x=await b.newContext({viewport:{width:360,height:760},userAgent:'Mozilla/5.0 (Linux; Android 14; Redmi) AppleWebKit/537.36 Chrome/143 Mobile Safari/537.36',serviceWorkers:'block'});await x.route(/script\.google|openlibrary|googleapis|weserv|itunes|mzstatic/,r=>{const u=r.request().url(),z={'access-control-allow-origin':'*'};if(!u.includes('script.google'))return r.fulfill({status:200,headers:z,body:'{}'});return r.fulfill({status:200,contentType:'application/json',headers:z,body:JSON.stringify(r.request().method()==='POST'?c.post(r.request().postData()):c.get(Object.fromEntries(new URL(u).searchParams)))});});if(app) await x.addInitScript(()=>{window.BibApp=new Proxy({},{get:(t,k)=>k==='arrivi'?()=>'[]':()=>''});});await x.addInitScript(()=>{localStorage.setItem('biblessia.tempoDetto','1');['tourL','tourR'].forEach(k=>localStorage.setItem('lettoreEpub.'+k,'1'));});const p=await x.newPage();p.on('pageerror',q=>e.push(q.message));p.dia=[];p.on('dialog',d=>{p.dia.push(d.message());d.accept();});await p.goto('http://localhost:8790/'+h);await p.waitForTimeout(1800);return p;}


const G=()=>c.get({t:KEY,l:'b1',a:'gestione'}),dentro=p=>p.evaluate(()=>D.nome==='Pbiblio'&&!!U&&$('#start').classList.contains('hidden')&&$('#who').classList.contains('hidden')&&D.list.length>0);
c.get({t:KEY,l:'b1',me:'fra paolo'});c.post(JSON.stringify({l:'b1',a:'chiedi',n:'Urbana',t:'u'.repeat(40)}));
const j0=c.post(JSON.stringify({t:KEY,l:'b1',a:'porta',si:true}));ok(j0.ap===1&&j0.dentro[0]==='Urbana'&&G().attese.length===0,'aprendo la porta entra chi aspettava');
/* app appena scaricata, senza invito */
const a=await apre('',true);await a.waitForTimeout(900);await a.screenshot({path:OUT+'o1.png'});ok(await a.isVisible('#stAp')&&/Entra in Pbiblio/.test(await a.innerText('#stAp')),'app nuova: nome ed entra');await a.fill('#stNome','Orsola');await a.click('#stVai');await a.waitForTimeout(3000);ok(await dentro(a)&&!a.dia.length&&G().persone.some(x=>x.n==='Orsola')&&!G().attese.length,'dentro, senza permesso');
/* la stessa persona su un altro telefono */
const d=await apre('',true);await d.waitForTimeout(900);await d.fill('#stNome','orsola');await d.click('#stVai');await d.waitForTimeout(3000);ok(await dentro(d)&&/Sei tu/.test(d.dia.join())&&G().persone.filter(x=>/orsola/i.test(x.n)).length===1&&G().persone.find(x=>x.n==='Orsola').d===2,'stesso nome: «sei tu?», e nell’elenco resta una persona sola');
/* il nome del proprietario no */
const f=await apre('',true);await f.waitForTimeout(900);await f.fill('#stNome','Fra Paolo');await f.click('#stVai');await f.waitForTimeout(900);ok(!await dentro(f)&&/di chi gestisce/.test(await f.innerText('#toast')),'nessuno entra col nome del proprietario');
/* invito vecchio, già usato o col permesso: entra lo stesso */
const inv=await apre('#invito='+Buffer.from(JSON.stringify({u:'',l:'b1',b:'Pbiblio',da:'Fra Paolo',c:'zzz'})).toString('base64url'));ok(await inv.innerText('#iiSi')==='Entra e leggi','invito vecchio: si entra');await inv.fill('#iiNome','Elisa');await inv.click('#iiSi');await inv.waitForTimeout(3000);ok(await dentro(inv),'Elisa dentro');
/* aveva una richiesta in attesa su questo telefono: al prossimo avvio è dentro */
const el=await apre('');await el.waitForTimeout(900);if(await el.isVisible('#stAltro')) await el.click('#stAltro');await el.click('#stEntra');await el.waitForTimeout(700);await el.click('[data-fi="0"]');await el.waitForTimeout(300);ok(await el.innerText('#fSend')==='Entra'&&!await el.isVisible('#fMsg'),'dall’elenco: Entra');await el.fill('#fChi','Mario');await el.click('#fSend');await el.waitForTimeout(3000);ok(await dentro(el),'Mario dentro');
/* mandare fuori toglie tutti i suoi dispositivi */
c.post(JSON.stringify({t:KEY,l:'b1',a:'togli',k:G().persone.find(x=>x.n==='Orsola').k}));ok(!G().persone.some(x=>x.n==='Orsola'),'mandata fuori da tutti i dispositivi');
/* porta chiusa: come prima, e se uno annulla lo dice */
c.post(JSON.stringify({t:KEY,l:'b1',a:'porta',si:false}));const T='k'.repeat(40);ok(c.post(JSON.stringify({l:'b1',a:'chiedi',n:'Luca',t:T})).stato==='attesa','chiusa: si chiede');c.post(JSON.stringify({l:'b1',a:'annulla',t:T}));ok(/Luca ha annullato/.test(JSON.stringify(c.log)),'avviso quando uno annulla');
const cl=await apre('',true);await cl.waitForTimeout(900);ok(!await cl.isVisible('#stAp'),'chiusa: niente ingresso libero');
/* il creatore apre con l'interruttore */
const k=await apre('#entra='+Buffer.from(JSON.stringify({u:await cl.evaluate(()=>ELENCO_URL),l:'b1',t:KEY,n:'Fra Paolo'})).toString('base64url'));await k.waitForTimeout(2500);await k.evaluate(()=>openAdm());await k.waitForTimeout(900);await k.screenshot({path:OUT+'o2.png'});const nd=k.dia.length;await k.click('[data-g=porta]');await k.waitForTimeout(900);ok(k.dia.length===nd+1&&/anche chi non conosci/.test(k.dia[nd])&&G().ap===1,'interruttore: spiega e apre');
console.log('ERRORI',JSON.stringify(e));await b.close();})();
