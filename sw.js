// L'app funziona anche senza rete; con la rete prende sempre l'ultima versione.
const C='biblessia-app-1',BASE=['./','manifest.webmanifest','icona-192.png'];
// Queste due intestazioni permettono alle voci di usare più processori insieme.
const iso=r=>{
  if(!r||!r.ok||r.type==='opaque') return r;
  const h=new Headers(r.headers);h.set('Cross-Origin-Opener-Policy','same-origin');h.set('Cross-Origin-Embedder-Policy','credentialless');
  return new Response(r.body,{status:r.status,statusText:r.statusText,headers:h});
};
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(BASE)));self.skipWaiting();});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),p=u.pathname;
  if(e.request.method==='POST'&&u.origin===location.origin&&p.endsWith('/ricevi')){   // un libro condiviso da un'altra app
    e.respondWith((async()=>{
      try{
        const d=await e.request.formData(),c=await caches.open('biblessia-arrivi-1');let n=0;
        for(const f of d.getAll('libro')) if(f&&f.size) await c.put('./arrivo-'+Date.now()+'-'+(n++),new Response(f,{headers:{'x-nome':encodeURIComponent(f.name||'libro.epub')}}));
        const t=[d.get('titolo'),d.get('testo'),d.get('url')].filter(Boolean).join(' ');
        if(!n&&t) await c.put('./arrivo-testo',new Response(t,{headers:{'x-nome':encodeURIComponent('#testo')}}));
      }catch(x){}
      return Response.redirect('./',303);
    })());
    return;
  }
  if(e.request.method!=='GET'||u.origin!==location.origin) return;
  if(/\/(versione\.json|Biblessia\.apk)$/.test(p)) return;   // sempre dalla rete
  if(p.includes('/motore/enit/')||/\/voci\/(supertonic|piper|prova)\//.test(p)) return;   // file grandi: li conserva l'app
  if(p.includes('/motore/')){   // motori di traduzione e di voce: una volta scaricati restano
    const nuovo=/voce-worker/.test(p);
    e.respondWith(caches.match(e.request).then(r=>{
      const rete=()=>fetch(e.request).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(e.request,y));}return x;});
      return nuovo?rete().catch(()=>r):(r||rete());
    }).then(iso));
    return;
  }
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{
    if(r.ok){const y=r.clone();caches.open(C).then(c=>c.put(e.request,y));}
    return r;
  }).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))).then(iso));
});

/* app chiusa: ogni tanto guarda se ci sono libri nuovi e avvisa */
self.addEventListener('periodicsync',e=>{if(e.tag==='libri') e.waitUntil(guardaLibri());});
async function guardaLibri(){
  const c=await caches.open('biblessia-sorveglia-1'),r=await c.match('./sorveglia');if(!r) return 0;
  let n=0;const nomi=[];
  for(const x of await r.json()) try{
    const j=await (await fetch(x.u+'?'+new URLSearchParams({t:x.t,l:x.l}))).json(),k=(j.files||[]).filter(f=>!x.v.includes(f.id)).length;
    if(k){n+=k;nomi.push(x.n);}
  }catch(q){}
  if(!n) return 0;
  try{if(self.navigator.setAppBadge) await self.navigator.setAppBadge(n);}catch(q){}
  const m=await c.match('./detti');if(m&&+(await m.text())===n) return n;   // già avvisato
  await c.put('./detti',new Response(String(n)));
  await self.registration.showNotification(n===1?'Un libro nuovo':n+' libri nuovi',{body:'In '+nomi.join(', '),tag:'libri',icon:'icona-192.png',badge:'icona-192.png',silent:true});
  return n;
}
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const x=l.find(k=>k.url.startsWith(self.registration.scope));return x?x.focus():clients.openWindow('./');}));
});
