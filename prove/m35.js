// Copertine: ISBN dentro il libro, scelta tra le trovate, galleria, passaggio all'altro dispositivo
const {chromium}=require('playwright');const fs=require('fs');const cp=require('child_process');const finto=require('./finto.js');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;};
const app=fs.readFileSync('/home/claude/biblessia/index.html','utf8');const EL=/const ELENCO_URL='([^']+)'/.exec(app)[1],KEY='K'.repeat(48);
const img=(col,w,h)=>{const f='/tmp/c_'+col+w+'.jpg';cp.execSync(`ffmpeg -loglevel error -y -f lavfi -i "color=${col}:s=${w}x${h},noise=alls=40:allf=t" -frames:v 1 ${f}`);return fs.readFileSync(f);};
const ROSSA=img('red',400,600),VERDE=img('green',400,610),FINTA=img('gray',400,620),FOTO='/tmp/c_blue300.jpg';img('blue',300,450);
const c=finto({chiave:KEY,nome:'Pbiblio',desc:'x',centrale:true,rete:()=>{}});const bk=c.Folder('Books',c.root),pr=fs.readFileSync('t/prova.epub');['aaa.epub','bbb.epub'].forEach(n=>c.File(n,pr,bk));c.File('_progresso-lettore.json',Buffer.from('{}'),bk);
(async()=>{const b=await chromium.launch(),e=[];
async function disp(){const x=await b.newContext({viewport:{width:393,height:800}});const H={'access-control-allow-origin':'*'};
await x.route(/script\.google|openlibrary|googleapis|weserv|itunes|mzstatic/,r=>{const u=decodeURIComponent(r.request().url()),J=o=>r.fulfill({status:200,contentType:'application/json',headers:H,body:JSON.stringify(o)}),I=o=>r.fulfill({status:200,contentType:'image/jpeg',headers:H,body:o});
 if(u.includes('script.google')) return J(r.request().method()==='POST'?c.post(r.request().postData()):c.get(Object.fromEntries(new URL(r.request().url()).searchParams)));
 if(u.includes('itunes')) return J({results:[{trackName:'Libro di prova edizione nuova',artistName:'Autore Uno',artworkUrl100:'https://is1-ssl.mzstatic.com/a/100x100bb.jpg'},{trackName:'Altro',artistName:'Tizio',artworkUrl100:'https://is1-ssl.mzstatic.com/no/100x100bb.jpg'}]});
 if(u.includes('mzstatic')) return I(u.includes('/no/')?FINTA:ROSSA);if(u.includes('ibs.it')) return I(FINTA);
 if(u.includes('search.json')) return J({docs:[{title:'x',cover_i:7}]});if(u.includes('/b/id/7')) return I(VERDE);
 return r.fulfill({status:404,headers:H,body:''});});
await x.addInitScript(()=>['tourL','tourR'].forEach(k=>(localStorage.setItem('biblessia.tempoDetto','1'),localStorage.setItem('lettoreEpub.'+k,'1'))));const p=await x.newPage();p.on('pageerror',q=>e.push(q.message));p.on('dialog',d=>d.accept());
await p.goto('http://localhost:8790/#entra='+Buffer.from(JSON.stringify({u:EL,l:'',t:KEY,n:'Fra Paolo'})).toString('base64url'));await p.waitForTimeout(2000);await p.click('[data-u="fra paolo"]').catch(()=>{});await p.waitForTimeout(4000);return p;}
const p=await disp();
ok(await p.evaluate(()=>JSON.stringify(isbnTutti('ISBN 978-88-04-49290-0 x 9788804492901 y'))==='["9788804492900"]'),'riconosce l’ISBN e scarta quello sbagliato');
ok(await p.locator('[data-cvr]').count()===2,'senza copertina: pulsante «Scegli copertina»');await p.screenshot({path:'/tmp/claude-0/s/946082692897/scratchpad/c1.png'});
await p.locator('[data-cvr]').first().click();await p.waitForFunction(()=>/Tocca quella|Nessuna/.test($('#cvMsg').textContent),null,{timeout:20000});await p.screenshot({path:'/tmp/claude-0/s/946082692897/scratchpad/c2.png'});
ok(await p.locator('#cvGrid button').count()===2,'due trovate: la figura «non disponibile» e il libro sbagliato sono scartati ('+await p.locator('#cvGrid button').count()+')');
await p.locator('#cvGrid button').first().click();await p.waitForTimeout(1500);ok(await p.locator('[data-cvr]').count()===1,'scelta una: il pulsante sparisce');
await p.locator('[data-cvr]').first().click();await p.waitForTimeout(800);await p.setInputFiles('#cvFile',FOTO);await p.waitForTimeout(3500);
ok(await p.locator('[data-cvr]').count()===0,'dalla galleria funziona');
const J=JSON.parse(bk.files.find(f=>/_prog/.test(f.name)).b.toString());console.log('  ',Object.entries(J).map(([k,v])=>k+' '+String(v.cov).slice(0,40)+' '+String(v.cov).length).join(' ; '));
const q=await disp();await q.waitForTimeout(2500);ok(await q.evaluate(()=>D.list.every(f=>(RC[dTitle(f.name)]||{}).covT)),'le due scelte arrivano sull’altro dispositivo');
await q.evaluate(()=>dDownload(D.list[1]));await q.waitForTimeout(3000);ok(await q.evaluate(()=>books[0].covT>0&&!books[0].gen),'resta anche quando il libro si scarica');
console.log('ERRORI',JSON.stringify(e));await b.close();})();
