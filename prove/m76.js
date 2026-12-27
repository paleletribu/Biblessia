// libri eliminati dalla biblioteca, ancora sul telefono
const {chromium}=require('playwright');const fs=require('fs');const finto=require('./finto.js');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;};
const app=fs.readFileSync('/home/claude/biblessia/index.html','utf8');const KEY='K'.repeat(48),OUT=process.env.OUT||'/tmp/';
const c=finto({chiave:KEY,nome:'Pbiblio',desc:'x',centrale:true,rete:()=>{}});const bk=c.Folder('Books',c.root),F=c.File('Canto.epub',fs.readFileSync(__dirname+'/prova.epub'),bk);c.File('_progresso-lettore.json',Buffer.from('{}'),bk);c.get({t:KEY,l:'b1'});
(async()=>{const b=await chromium.launch(),e=[];
async function apre(h,app){const x=await b.newContext({viewport:{width:360,height:760},userAgent:'Mozilla/5.0 (Linux; Android 14; Redmi) AppleWebKit/537.36 Chrome/143 Mobile Safari/537.36',serviceWorkers:'block'});await x.route(/script\.google|openlibrary|googleapis|weserv|itunes|mzstatic/,r=>{const u=r.request().url(),z={'access-control-allow-origin':'*'};if(!u.includes('script.google'))return r.fulfill({status:200,headers:z,body:'{}'});return r.fulfill({status:200,contentType:'application/json',headers:z,body:JSON.stringify(r.request().method()==='POST'?c.post(r.request().postData()):c.get(Object.fromEntries(new URL(u).searchParams)))});});if(app) await x.addInitScript(()=>{window.BibApp=new Proxy({},{get:(t,k)=>k==='arrivi'?()=>'[]':()=>''});});await x.addInitScript(()=>{localStorage.setItem('biblessia.tempoDetto','1');['tourL','tourR'].forEach(k=>localStorage.setItem('lettoreEpub.'+k,'1'));});const p=await x.newPage();p.on('pageerror',q=>e.push(q.message));p.dia=[];p.on('dialog',d=>{p.dia.push(d.message());d.accept();});await p.goto('http://localhost:8790/'+h);await p.waitForTimeout(1800);return p;}



c.post(JSON.stringify({t:KEY,l:'b1',a:'porta',si:true}));
const entra=async n=>{const p=await apre('',true);await p.waitForTimeout(900);await p.fill('#stNome',n);await p.click('#stVai');await p.waitForTimeout(3000);await p.evaluate(()=>{closeSheets();document.querySelector('#tour')&&document.querySelector('#tour').remove();});return p;};



const buf=fs.readFileSync(__dirname+'/prova.epub'),f2=c.File('Secondo.epub',buf,bk),f3=c.File('Terzo.epub',buf,bk),f4=c.File('Resta.epub',buf,bk),su=p=>p.evaluate(()=>{closeSheets();return dSync(true);}).then(()=>p.waitForTimeout(1200)),P=o=>c.post(JSON.stringify(Object.assign({t:KEY,l:'b1'},o)));
const a=await entra('Orsola');for(const n of ['Canto','Secondo','Terzo','Resta']){await a.evaluate(n=>dDownload(D.list.find(f=>f.name.startsWith(n))),n);await a.waitForTimeout(900);await a.evaluate(()=>closeReader());await a.waitForTimeout(300);}
await su(a);ok(await a.evaluate(()=>books.length===4)&&!await a.isVisible('#elBar')&&await a.locator('.elim').count()===0,'quattro scaricati, niente avvisi');
P({a:'trash',id:F.id});await su(a);console.log(await a.innerText('#elBar'));ok(await a.isVisible('#elBar')&&await a.locator('.elim').count()===1,'uno eliminato: si vede in alto e sul libro');await a.screenshot({path:OUT+'e1.png'});
await a.click('#elNo');ok(!await a.isVisible('#elBar')&&await a.locator('.elim').count()===1,'Tienilo: la scritta sul libro resta');await su(a);ok(!await a.isVisible('#elBar'),'non lo richiede');
await a.locator('[data-elim]').click();await a.waitForTimeout(600);ok(await a.evaluate(()=>books.length===3)&&await a.locator('.elim').count()===0,'con un tocco via dal telefono');
P({a:'trash',id:f2.id});P({a:'trash',id:f3.id});await su(a);ok(/2 libri/.test(await a.innerText('#elBar')),'due insieme');await a.click('#elSi');await a.waitForTimeout(800);ok(await a.evaluate(()=>books.length===1&&/^Resta/.test(books[0].key)),'via tutti e due, l’altro resta');
await a.evaluate(()=>{D.list=[];renderLib();});ok(await a.locator('.elim').count()===0,'elenco vuoto per un guasto: nessun falso allarme');
console.log('ERRORI',JSON.stringify(e));await b.close();})();