// Ascolto: segni «§§§§», frase seguita, pagina che gira, parole straniere, accenti, lingue scaricate, blocchi
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const x=await b.newContext({viewport:{width:390,height:800},serviceWorkers:'block'});const p=await x.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));
const ok=(n,c)=>console.log(c?'✓':'ROTTO',n),E=(f,a)=>p.evaluate(f,a);
await p.addInitScript(()=>{localStorage.setItem('biblessia.tempoDetto','1');localStorage.setItem('biblessia.start','1');['tourL','tourR'].forEach(k=>localStorage.setItem('lettoreEpub.'+k,'1'));});await p.goto('http://localhost:8790/');await p.waitForTimeout(1500);await E(()=>document.querySelectorAll('.tour,.tut').forEach(e=>e.remove()));
// segni
const sg=await E(()=>{const d=document.createElement('div');d.innerHTML='<p><span>§§§§</span><span> - </span><span>L’ARRESTO</span></p><p>§§§§ - Due</p><p>Il § 22 resta - così.</p><p>\uf0b7 cittȃ</p>';const n=viaSegni(d);return [n,d.textContent.replace(/\s+/g,' ').trim()];});
ok('segni tolti, «§ 22» intatto: '+JSON.stringify(sg),sg[1]==='L’ARRESTO DueIl § 22 resta - così.• città'||(!/§§|\uf0b7|ȃ/.test(sg[1])&&/§ 22 resta - così/.test(sg[1])&&!/- L’A|- Due/.test(sg[1])));
// parole straniere
const pr=await E(()=>['Lewis e Chesterton amano Shakespeare.','Arsène Lupin e Ganimard','Il fidèle Beaurivage','caffè perché città men','Dominus vobiscum'].map(paroleIt));console.log('  ',pr);
ok('nomi riscritti',/cèsterton/i.test(pr[0])&&/lupèn/i.test(pr[1]));ok('italiano e latino intatti',pr[3]==='caffè perché città men'&&pr[4]==='Dominus vobiscum');
const lf=await E(()=>['The man who was in the house is not the one that you want.','Il est dans la maison et je ne sais pas pour qui il est.','La mattina dopo il medico salì sul treno e non disse niente.','Per il bene di tutti si deve andare in città con la madre.','Et in terra pax hominibus qui sunt in caelis et non aliud ad.'].map(t=>linguaFrase(t,'it')));ok('lingua della frase '+lf,lf.join()==='en,fr,it,it,la');
// libro
await (await p.$('input[type=file]')).setInputFiles(process.env.LIBRO||'/home/claude/bib/t/prova.epub');await p.waitForTimeout(4000);
await p.waitForFunction(()=>cur&&cur.els.length,null,{timeout:4000}).catch(()=>{});
if(!await E(()=>!!cur)){await E(()=>document.querySelector('#lib .card,.card').click());await p.waitForTimeout(2500);}
if(process.env.LIBRO) await E(()=>goChapter(5,0)),await p.waitForTimeout(1500);
ok('libro aperto',await E(()=>!!cur));
if(process.env.LIBRO) ok('nel libro e nell’indice non c’è più §§§',await E(()=>!/§§§/.test(document.querySelector('#content').textContent+cur.tocList.map(t=>segniTesto(t.label||'')).join())));
await E(()=>{closeSheets();});
// ogni frase si ritrova nella pagina
const mp=await E(()=>{let t=0,k=0,es=[];cur.blocks.forEach((b,i)=>{if(!speakable(b)||!cur.els[i]) return;(b.sent||(b.sent=splitSentences(b.text))).forEach((s,j)=>{t++;if(fraseIn(i,j)) k++;else if(es.length<3) es.push(s.slice(0,60));});});return [k,t,es];});ok('frasi ritrovate '+mp[0]+'/'+mp[1]+' '+mp[2],mp[0]/mp[1]>.98);
// voce finta del telefono
await E(()=>{window.DETTE=[];window.PIANTA=0;let u=null,sp=false;const V=[{name:'Finta',lang:'it-IT',voiceURI:'f1',localService:true,default:true},{name:'Finta2',lang:'it-IT',voiceURI:'f2',localService:true},{name:'Eng',lang:'en-US',voiceURI:'e1',localService:true}];
 const o={getVoices:()=>V,speak:q=>{DETTE.push([q.text,q.voice&&q.voice.voiceURI]);if(PIANTA>0){PIANTA--;sp=false;return;}sp=true;u=q;let k=0;const n=q.text.length,iv=setInterval(()=>{if(u!==q){clearInterval(iv);return;}k+=Math.max(8,n/5);if(k>=n){clearInterval(iv);sp=false;u=null;q.onend&&q.onend({});}else q.onboundary&&q.onboundary({charIndex:Math.floor(k)});},100);},cancel:()=>{u=null;sp=false;},pause(){},resume(){},get speaking(){return sp;},get pending(){return false;},addEventListener(){}};
 Object.defineProperty(window,'speechSynthesis',{value:o,configurable:true});window.SpeechSynthesisUtterance=function(t){this.text=t;};Object.defineProperty(SpeechSynthesis.prototype,'x',{value:1});S.voice='';S.rate=1;saveS();});
const lungo=process.env.LIBRO?0:1;
for(const pag of [true,false]){
 await E(g=>{if(S.pages!==g){S.pages=g;saveS();if(window.applyS) applyS();const c=document.querySelector('#content');document.body.classList.toggle('pages',g);}restore(cur.idx||0);},pag);await p.waitForTimeout(700);
 const r=await E(async()=>{const c=document.querySelector('#content'),cb=c.getBoundingClientRect(),o={n:0,fuori:0,giri:0,es:[]};let ultimo=c.scrollLeft+','+c.scrollTop;tts.bi=0;tts.si=0;restore(cur.blocks.findIndex((b,i)=>i>=3&&speakable(b)));await new Promise(r=>setTimeout(r,500));DETTE.length=0;toggleTTS();let vista='';
  for(let i=0;i<160;i++){await new Promise(r=>setTimeout(r,60));const k=tts.bi+':'+tts.si;if(k!==vista&&tts.playing){vista=k;await new Promise(r=>setTimeout(r,S.pages?20:450));const f=fraseIn(tts.bi,tts.si);if(!f) continue;const q=rettC(f,f.a);if(k!==tts.bi+':'+tts.si) continue;o.n++;if(q.left<cb.left-2||q.left>cb.right||q.top<cb.top-4||q.top>cb.bottom) {o.fuori++;o.es.push(k+' '+Math.round(q.left)+','+Math.round(q.top));}}
   const z=c.scrollLeft+','+c.scrollTop;if(z!==ultimo){o.giri++;ultimo=z;}}
  o.hl=CSS.highlights.has('frase');o.pages=S.pages;o.dette=DETTE.length;toggleTTS();o.dopo=tts.playing;return o;});
 console.log('  ',JSON.stringify(r));ok((pag?'a pagine':'scorrendo')+': la frase letta è sempre in vista',r.n>8&&r.fuori===0&&r.giri>0&&(r.hl||r.dopo));
 if(pag) await p.evaluate(()=>{});
}
await E(()=>{restore(5);toggleTTS();});await p.waitForTimeout(150);if(process.env.OUT) await p.screenshot({path:process.env.OUT+'m90a.png'});await E(()=>toggleTTS());
// voce piantata
const pi=await E(async()=>{PIANTA=3;DETTE.length=0;tts.playing||toggleTTS();await new Promise(r=>setTimeout(r,16000));const o={r:tts.riserva,g:tts.playing,d:DETTE.map(d=>d[1]).slice(0,6)};tts.playing&&toggleTTS();return o;});console.log('  ',JSON.stringify(pi));ok('voce bloccata: riprova e poi cambia voce',pi.r==='f2'&&pi.g&&pi.d[0]==='f1'&&pi.d[3]==='f2');
// lingue
await E(()=>openVoices());await p.waitForTimeout(700);await E(()=>{document.querySelector('.lgq').open=true;});await p.waitForTimeout(300);const lg=await E(()=>document.querySelector('.lgq').innerText);console.log('  ',lg.replace(/\n+/g,' | '));ok('lingue scaricate',/Italiano/.test(lg)&&/Inglese/.test(lg));if(process.env.OUT) await p.screenshot({path:process.env.OUT+'m90b.png'});
// motore vero: accenti
const ac=await E(async()=>{for(const f of nvFile('super')) await nvLeggi(f);await nvPronta('super');return (await nvChiama({a:'accenti',testo:'Il sabato il vescovo cadono ancora sul tavolo della parrocchia; Presero la macchina, perché desiderava cominciare subito la preghiera di Gerusalemme.'})).testo;});console.log('  ',ac);ok('accenti scritti',/sàbato/.test(ac)&&/v[èé]scovo/.test(ac)&&/càdono/.test(ac)&&/Pr[eé]sero/i.test(ac)&&/tavolo/.test(ac)|| /tàvolo/.test(ac)&&/sàbato/.test(ac));
console.log('ERRORI',err);await b.close();})();
