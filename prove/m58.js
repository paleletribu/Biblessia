// le copertine degli altri libri non si ricaricano quando si tocca stella, orologio o spunta
const {chromium}=require('playwright');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;};
(async()=>{const b=await chromium.launch(),e=[];const x=await b.newContext({viewport:{width:360,height:760},serviceWorkers:'block'});await x.addInitScript(()=>['tourL','tourR'].forEach(k=>localStorage.setItem('lettoreEpub.'+k,'1')));
const p=await x.newPage(),W=t=>p.waitForTimeout(t);p.on('pageerror',q=>e.push(q.message));await p.goto('http://localhost:8790/');await W(1200);
await p.evaluate(async()=>{closeSheets();if(!$('#start').classList.contains('hidden')) await attiva('mia');closeSheets();if(!U){U={id:'fra',name:'Fra'};USERS.push(U);}
 const cov=i=>new Promise(r=>{const c=document.createElement('canvas');c.width=200;c.height=300;const g=c.getContext('2d');g.fillStyle='hsl('+i*50+',60%,45%)';g.fillRect(0,0,200,300);c.toBlob(r);});
 for(let i=0;i<6;i++){const bk={id:'t'+i,key:'t'+i+'.epub|'+(1000+i),title:'Libro '+i,author:'A',kind:'epub',fmt:'epub',cover:await cov(i),added:i,prog:{},flags:{}};books.push(bk);await rq(store('books','readwrite').put(bk));}
 $('#who').classList.add('hidden');S.view='all';S.sort='title';renderLib();});await W(600);
const segna=()=>p.evaluate(()=>{window.caric=0;window.nodi=[...document.querySelectorAll('#grid .card')].map(c=>[c.dataset.id,c,c.querySelector('img')]);nodi.forEach(n=>n[2].onload=()=>caric++);return nodi.length;});
const guarda=()=>p.evaluate(()=>{const r={fermi:0,img:0,caric,vive:0};nodi.forEach(([id,c,i])=>{if(c.isConnected) r.fermi++;if(i.isConnected) r.img++;});document.querySelectorAll('#grid .cover>img').forEach(i=>{if(i.complete&&i.naturalWidth) r.vive++;});r.n=document.querySelectorAll('#grid .card').length;return r;});
ok(await segna()===6,'6 libri');
for(const [a,n] of [['toread','orologio'],['fav','stella']]){await segna();await p.click('[data-'+a+'="t2"]');await W(700);const g=await guarda();ok(g.fermi===5&&g.img===6&&g.caric===0&&g.vive===6,n+': cambia un solo libro, nessuna copertina ricaricata '+JSON.stringify(g));ok(await p.evaluate(a=>document.querySelector('[data-'+a+'="t2"]').classList.contains('on'),a),n+' acceso');}
await segna();await p.click('[data-toread="t2"]');await W(500);ok(!await p.evaluate(()=>document.querySelector('[data-toread="t2"]').classList.contains('on')),'orologio si spegne');
await segna();await p.click('[data-done="t3"]');await W(700);let g=await guarda();ok(g.n===5&&g.fermi===5&&g.caric===0,'spunta: il libro esce, gli altri fermi '+JSON.stringify(g));
const ord=()=>p.evaluate(()=>[...document.querySelectorAll('#grid .card')].map(c=>c.dataset.id).join());const o1=await ord();await p.click('#sortDir');await W(400);const o2=await ord();ok(o2===o1.split(',').reverse().join()&&(await guarda()).vive===5,'ordine girato: '+o2);
await p.evaluate(()=>{S.view='done';renderLib();});await W(500);g=await guarda();ok(g.n===1&&g.vive===1,'Già letti: copertina presente');
await p.evaluate(()=>{S.view='all';renderLib();});await W(500);g=await guarda();ok(g.n===5&&g.vive===5,'ritorno a Libri: tutte le copertine presenti');
await p.evaluate(()=>{covKey='t1';renderLib();});ok(await p.evaluate(()=>document.querySelectorAll('.card.busy').length)===1,'rotellina su un libro');await p.evaluate(()=>{covKey='';renderLib();});ok(await p.evaluate(()=>document.querySelectorAll('.card.busy').length)===0,'rotellina tolta');
console.log('ERRORI',JSON.stringify(e));await b.close();})();
