// parole sospette negli EPUB di una cartella, e confronto col dizionario vero: node prove/parole.js cartella [parole.txt]
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await(await b.newContext({serviceWorkers:'block'})).newPage();const D=process.argv[2];await p.route('**/lib/*',r=>r.fulfill({body:fs.readFileSync(path.join(D,decodeURIComponent(r.request().url().split('/lib/')[1])))}));await p.goto('http://localhost:8790/');await p.waitForTimeout(800);
if(process.argv[3]){const w=fs.readFileSync(process.argv[3],'utf8').split('\n').filter(Boolean);console.log((await p.evaluate(async w=>{const t=performance.now(),s=await dizionario(),k=Math.round(performance.now()-t);return ['caricato in '+k+'ms',...w.map(x=>x+'\t'+(s(x)?1:0))];},w)).join('\n'));await b.close();return;}
for(const f of fs.readdirSync(D).filter(x=>/epub$/.test(x))){const r=await p.evaluate(async f=>{const t=performance.now();try{const bl=await(await fetch('/lib/'+encodeURIComponent(f))).blob(),x=(await cercaParole(bl)).l;let n=0;if(x.length) n=(await correggiParole(bl,x)).n;return {x,n,ms:Math.round(performance.now()-t)};}catch(e){return {err:e.message};}},f);
console.log('# '+f.slice(0,50),r.err?'ERR '+r.err:r.ms+'ms '+r.x.length+' parole, '+r.n+' cambi: '+r.x.map(x=>x.w+'→'+x.a).join(', '));}
await b.close();})();
