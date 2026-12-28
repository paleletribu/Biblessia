// neve sulla barra: si posa, si tocca, si inclina
const {chromium}=require('playwright');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;},OUT=process.env.OUT||'/tmp/';
(async()=>{const b=await chromium.launch(),e=[],x=await b.newContext({viewport:{width:360,height:700},hasTouch:true,isMobile:true}),p=await x.newPage();p.on('pageerror',q=>e.push(q.message));
await p.goto('http://localhost:8790/');await p.waitForTimeout(1200);await p.evaluate(()=>{S.theme='natale';saveS();applyS();document.querySelectorAll('.sheet,#who,#tour,#start,#back').forEach(x=>x.classList.add('hidden'));});await p.waitForTimeout(600);
const som=()=>p.evaluate(()=>NVB.h.reduce((a,b)=>a+b,0));const s0=await som();await p.evaluate(()=>{for(let i=0;i<600;i++) NVB.passo();});const s1=await som();console.log('minuto e mezzo:',await p.evaluate(()=>{const h=NVB.h.slice();for(let i=0;i<2100;i++) NVB.passo();const v=NVB.h.reduce((a,b)=>a+b,0)/NVB.mx.reduce((a,b)=>a+b,0);NVB.h=h;return v;}));ok(s1>s0,'si accumula');
await p.evaluate(()=>{for(let i=0;i<6000;i++) NVB.passo();});const pieno=await som();console.log(s0,s1,pieno);ok(pieno>s0*1.8&&await p.evaluate(()=>NVB.h.every((h,i)=>h<=NVB.mx[i]+3)),'fino a un certo punto');await p.waitForTimeout(100);await p.screenshot({path:OUT+'nv1.png'});
/* tocco */
const q=await p.evaluate(()=>{const r=document.querySelector('#tabs').getBoundingClientRect();return {y:r.top-6,b:r.top+30};});const T=()=>p.evaluate(()=>S.view);const v0=await T();await p.touchscreen.tap(180,q.y);await p.waitForTimeout(160);await p.screenshot({path:OUT+'nv2.png'});
ok(await p.evaluate(()=>NVB.h[45]<4&&NVB.h[5]>8&&NVB.g.length>10),'toccata: cade lì, e solo lì');ok(await T()===v0,'e non apre niente');await p.waitForTimeout(1200);ok(await p.evaluate(()=>NVB.g.length)===0,'i pezzetti spariscono');
await p.touchscreen.tap(270,q.b);await p.waitForTimeout(300);ok(await T()!==v0,'i tasti sotto funzionano');
/* inclinato */
const inc=v=>p.evaluate(v=>{for(let i=0;i<40;i++) dispatchEvent(Object.assign(new Event('devicemotion'),{accelerationIncludingGravity:{x:v*9.8,y:6,z:6}}));},v);
await p.evaluate(()=>{for(let i=0;i<6000;i++) NVB.passo();});await inc(.05);await p.waitForTimeout(500);const a=await som();ok(a>pieno*.8,'fermo in mano: resta');
await inc(-.55);await p.waitForTimeout(250);await p.screenshot({path:OUT+'nv3.png'});await p.waitForTimeout(1500);const c=await som();console.log(a,c);ok(c<a*.35,'inclinato: cade');
await p.evaluate(()=>{for(let i=0;i<7000;i++) NVB.passo();});ok(await som()<a*.1&&await p.evaluate(()=>NVB.g.length>0),'finché è storto continua a cadere e non si posa');await inc(.08);await p.evaluate(()=>{for(let i=0;i<4000;i++) NVB.passo();});ok(await som()>a*.7,'dritto: si posa di nuovo');
const ms=await p.evaluate(()=>{const t=performance.now();for(let i=0;i<300;i++) NVB.passo();return (performance.now()-t)/300;});console.log('ms',ms);
await p.evaluate(()=>{S.theme='light';applyS();});ok(await p.evaluate(()=>getComputedStyle(document.querySelector('#manto')).display)==='none','con gli altri colori non c’è');
console.log('ERRORI',JSON.stringify(e));await b.close();})();
