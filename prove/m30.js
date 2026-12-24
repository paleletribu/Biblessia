// Lettura con le voci di Biblessia dentro l'app
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const x=await b.newContext({viewport:{width:390,height:800}});const p=await x.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(/voce/.test(m.text()))console.log('  log',m.text().slice(0,200));});
const ok=(n,c)=>console.log(c?'✓':'✗',n);
await p.goto('http://localhost:8790/');await p.waitForTimeout(1500);await p.reload();await p.waitForTimeout(1500);
console.log('isolata',await p.evaluate(()=>crossOriginIsolated),'processori',await p.evaluate(()=>navigator.hardwareConcurrency));
console.log((await p.evaluate(()=>document.body.innerText)).slice(0,300).replace(/\n+/g,' | '));
await p.screenshot({path:'/tmp/claude-0/s/946082692897/scratchpad/a.png'});
await p.evaluate(()=>{document.querySelectorAll('.tour,.tut').forEach(e=>e.remove());});
const fi=await p.$('input[type=file]');await fi.setInputFiles('/home/claude/bib/t/prova.epub');await p.waitForTimeout(3000);
if(!await p.evaluate(()=>!!cur)) {await p.evaluate(()=>document.querySelector('#lib .card, .card').click());await p.waitForTimeout(1500);}
ok('libro aperto',await p.evaluate(()=>!!cur));
await p.evaluate(()=>openVoices());await p.waitForTimeout(800);await p.screenshot({path:'/tmp/claude-0/s/946082692897/scratchpad/voci.png'});
for(const id of (process.argv[2]||'bib:paola:paola,bib:super:F1').split(',')){
 await p.evaluate(()=>{openVoices();});await p.waitForTimeout(400);
 await p.evaluate(id=>document.querySelector('[data-v="'+id+'"] .vn').click(),id);
 await p.waitForFunction(id=>voiceId()===id,id,{timeout:60000});ok(id+' scelta, ci='+await p.evaluate(id=>NV.ci[id.split(':')[1]],id),true);
 await p.evaluate(()=>{closeSheets();window.PAR=[];if(!NV.aud._x){NV.aud._x=1;NV.aud.addEventListener('playing',()=>PAR.push([tts.bi+':'+tts.si,Math.round(performance.now()),+NV.aud.duration.toFixed(1)]));}tts.bi=0;tts.si=0;});
 await p.evaluate(()=>{const t=performance.now();window.T0=t;toggleTTS();});
 for(let i=0;i<11;i++){await p.waitForTimeout(4000);console.log('  ',await p.evaluate(()=>JSON.stringify({pos:tts.bi+':'+tts.si,scorta:+nvScorta().s.toFixed(1),rit:+NV.rit.toFixed(2),passi:NV.passi,suona:!NV.aud.paused,gioca:tts.playing})));if(i===5) await p.evaluate(()=>setRate(1));}
 console.log('  frasi',await p.evaluate(()=>JSON.stringify(PAR.map(q=>[q[0],((q[1]-T0)/1000).toFixed(1),q[2]]))));
 await p.evaluate(()=>{toggleTTS();setRate(-1);});ok('pausa',await p.evaluate(()=>NV.aud.paused));
}
await p.evaluate(()=>openVoices());await p.waitForTimeout(400);await p.evaluate(()=>document.querySelector('[data-togli]').click());await p.waitForTimeout(600);
ok('voce tolta',await p.evaluate(async()=>!NV.ci.super||!NV.ci.paola));console.log('ERRORI',err);await b.close();})();
