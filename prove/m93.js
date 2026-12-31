// Carnevale, Pasqua, Estate: colori e animazioni
const {chromium}=require('playwright');const ok=(c,m)=>{console.log((c?'✓ ':'✗ ROTTO ')+m);if(!c)process.exitCode=1;},OUT=process.env.OUT||'/tmp/';
(async()=>{const b=await chromium.launch(),e=[],x=await b.newContext({viewport:{width:360,height:700},hasTouch:true,isMobile:true,deviceScaleFactor:2}),p=await x.newPage();p.on('pageerror',q=>e.push(q.message));
await p.goto('http://localhost:8790/');await p.waitForTimeout(1200);
const via=()=>p.evaluate(()=>document.querySelectorAll('.sheet,#who,#tour,#start,#back').forEach(x=>x.classList.add('hidden')));
await p.evaluate(()=>{for(const q of ['#sheetSet','#sheetCol']) if(document.querySelectorAll(q+' [data-theme]').length<11) throw new Error('mancano colori in '+q);});
for(const t of ['carnevale','pasqua','estate']){
 await p.evaluate(t=>{document.querySelector('#sheetCol [data-theme='+t+']').click();},t);await via();await p.waitForTimeout(900);
 const r=await p.evaluate(()=>({t:S.theme,m:document.querySelector('meta[name=theme-color]').content,fr:[...document.querySelectorAll('.fregio')].filter(x=>getComputedStyle(x).display!=='none').length,pi:[...document.querySelectorAll('.pioggia')].filter(x=>getComputedStyle(x).display!=='none').length,ne:getComputedStyle(document.querySelector('#manto')).display,w:FND.w,sc:document.documentElement.scrollWidth}));
 ok(r.t===t&&r.pi===1&&r.ne==='none'&&r.w===360&&r.sc<=360,t+' '+JSON.stringify(r));
 await p.evaluate(t=>{document.querySelectorAll('.pioggia .vola').forEach(x=>{const a=x.getAnimations()[0];if(a) a.currentTime=5500;});if(t==='pasqua'){FND.con.att=0;FND.con.x=90;FND.con.f=1;}if(t==='estate') FND.att=1;for(let i=0;i<22;i++) FND.passo();},t);await p.waitForTimeout(60);await p.screenshot({path:OUT+'fs-'+t+'1.png'});
 const y=await p.evaluate(()=>document.querySelector('#tabs').getBoundingClientRect().top-6),v0=await p.evaluate(()=>S.view),X=t==='pasqua'?await p.evaluate(()=>FND.u[1].x):200;
 await p.touchscreen.tap(X,y);await p.waitForTimeout(t==='pasqua'?800:260);await p.screenshot({path:OUT+'fs-'+t+'2.png'});
 ok(await p.evaluate(t=>t==='carnevale'?FND.k.filter(q=>!q.giu).length>8:t==='pasqua'?FND.u[1].s>0:FND.on.length>0,t),t+': al tocco risponde');ok(await p.evaluate(()=>S.view)===v0,'e non apre niente');
 const ms=await p.evaluate(()=>{const t=performance.now();for(let i=0;i<900;i++){FND.passo();if(i%9===0) FND.disegna();}return (performance.now()-t)/900;});ok(ms<3,'leggera: '+ms.toFixed(2)+' ms');
 ok(await p.evaluate(t=>t!=='carnevale'||FND.k.filter(q=>q.giu).length>FND.k.length*.9,t),t+': dopo si ricompone');
 // contrasto dei testi
 const k=await p.evaluate(()=>{const L=c=>{const v=c.match(/\w\w/g).map(h=>{h=parseInt(h,16)/255;return h<=.03928?h/12.92:((h+.055)/1.055)**2.4;});return .2126*v[0]+.7152*v[1]+.0722*v[2];},h=(el,n)=>{let q=getComputedStyle(el).getPropertyValue(n).trim();return q.length===4?'#'+[...q.slice(1)].map(c=>c+c).join(''):q;},C=(a,b)=>{a=L(a);b=L(b);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);},B=document.body,T=document.querySelector('#lib>.top');return [C(h(B,'--fg'),h(B,'--bg')),C(h(B,'--mut'),h(B,'--bar')),C(h(B,'--accfg'),h(B,'--acc')),C(h(B,'--acc'),h(B,'--bg')),C(h(T,'--fg'),h(T,'--bar')),C(h(T,'--mut'),h(T,'--card'))].map(x=>+x.toFixed(1));});ok(k.every(x=>x>=4.5),'si legge bene '+k);
}
await p.evaluate(()=>{S.eink=true;applyS();});ok(await p.evaluate(()=>[...document.querySelectorAll('.fregio,.pioggia,#fondo')].every(x=>getComputedStyle(x).display==='none')),'sul Bigme niente animazioni');
await p.evaluate(()=>{S.eink=false;S.theme='light';applyS();});ok(await p.evaluate(()=>[...document.querySelectorAll('.fregio,.pioggia,#fondo')].every(x=>getComputedStyle(x).display==='none')),'con gli altri colori spariscono');
await p.evaluate(()=>{document.querySelector('#sheetCol').classList.remove('hidden');});await p.waitForTimeout(400);await p.screenshot({path:OUT+'fs-col.png'});
console.log('ERRORI',JSON.stringify(e));await b.close();})();
