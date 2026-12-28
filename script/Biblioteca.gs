// Biblessia - lo script che collega una biblioteca al tuo Google Drive.
// Si incolla in script.google.com e si pubblica come App web:
//   "Esegui come: me", "Chi ha accesso: Chiunque".
// La CHIAVE qui sotto apre tutto: non darla a nessuno e non pubblicare questo testo compilato.
const CHIAVE = '__CHIAVE__';
const NOME = '__NOME__';
const DESCRIZIONE = '__DESCRIZIONE__';
const CENTRALE = '__CENTRALE__' === 'si';      // solo lo script che tiene l'elenco di tutte le biblioteche
const APP = 'https://paleletribu.github.io/Biblessia/';

const VERSIONE = 25;
const FILE_PROGRESSO = '_progresso-lettore.json';
const FILE_CHAT = '_chat-biblessia.json';
const FILE_AUTORI = '_autori-biblessia.json';
const FILE_TRAME = '_trame-biblessia.json';
const EBOOK = /\.(epub|txt|fb2|html?|pdf|mobi|azw3?|prc)$/i;
const P = PropertiesService.getScriptProperties();

// Da eseguire una volta dall'editor: Google chiede i permessi (Drive, email, collegamenti esterni).
function autorizza() {
  DriveApp.getRootFolder().getName();
  MailApp.getRemainingDailyQuota();
  UrlFetchApp.getRequest('https://api.telegram.org/');
  Session.getEffectiveUser().getEmail();
  Logger.log('Tutto pronto. Biblioteca: ' + biblioteche()[0].nome);
}

function doGet(e) { return rispondi((e && e.parameter) || {}); }
function doPost(e) {
  try { return rispondi(JSON.parse(e.postData.contents)); }
  catch (err) { return out({ error: 'richiesta non valida' }); }
}
function rispondi(p) {
  try { return out(gestisci(p)); }
  catch (err) { return out({ error: String((err && err.message) || err) }); }
}
function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- piccoli attrezzi ----------
function leggi(k) { const v = P.getProperty(k); return v ? JSON.parse(v) : null; }
function scrivi(k, v) { P.setProperty(k, JSON.stringify(v)); }
function conPrefisso(pre) {
  const tutte = P.getProperties(), r = {};
  for (const k in tutte) if (k.indexOf(pre) === 0) r[k.slice(pre.length)] = JSON.parse(tutte[k]);
  return r;
}
function impronta(t) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(t), Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('').slice(0, 40);
}
function pulito(t, n) { return String(t === undefined || t === null ? '' : t).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n); }
function nomeLettore(t) { return pulito(String(t || '').replace(/[|@<>]/g, ''), 40); }
function uidDi(n) { return n.toLowerCase(); }
function norma(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, ''); }
function conBlocco(f) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try { return f(); } finally { lock.releaseLock(); }
}
function freno(nome, max) {
  const c = CacheService.getScriptCache(), k = 'freno-' + nome, n = Number(c.get(k) || 0);
  if (n >= max) throw new Error('troppe richieste: riprova fra qualche minuto');
  c.put(k, String(n + 1), 600);
}

// ---------- biblioteche di questo script ----------
function biblioteche() {
  let b = leggi('bib');
  if (b && b.length) return b;
  let cart = null;
  const it = DriveApp.getFilesByName(FILE_PROGRESSO);        // chi aveva già Biblessia: si riparte dalla sua cartella
  while (it.hasNext() && !cart) { const ps = it.next().getParents(); if (ps.hasNext()) cart = ps.next(); }
  if (!cart) cart = DriveApp.createFolder('Biblessia - ' + NOME);
  b = [{ id: 'b1', nome: pulito(NOME, 40), desc: pulito(DESCRIZIONE, 160), cartella: cart.getId() }];
  scrivi('bib', b);
  return b;
}
function bibDi(id) {
  const b = biblioteche();
  if (!id) return b[0];
  for (let i = 0; i < b.length; i++) if (b[i].id === id) return b[i];
  throw new Error('biblioteca non trovata');
}
function nomeLibero(nome, tranne) {
  const n = norma(nome);
  if (n.length < 2) return false;
  if (biblioteche().some(function (b) { return norma(b.nome) === n && 'b:' + b.id !== tranne; })) return false;
  const e = leggi('e:' + n);
  return !e || 'e:' + n === tranne;
}

// ---------- chi sta chiamando ----------
function chi(t, bib) {
  if (!t) return null;
  if (String(t) === CHIAVE) return { capo: true, ruolo: 'bibliotecario', uid: '', n: '' };
  const u = leggi('u:' + bib.id + ':' + impronta(t));
  return u ? { capo: false, ruolo: u.r, uid: u.uid, n: u.n, k: impronta(t), pr: u.pr || [], sl: (u.sl || []).map(function (x) { return x.i; }) } : null;
}

function gestisci(p) {
  const a = p.a || '';
  // --- cose che può vedere chiunque ---
  if (a === 'elenco') return { elenco: elenco() };
  if (a === 'nome') return { libero: nomeLibero(p.n) };
  if (a === 'registra') return registra(p);
  if (a === 'chiedibib') return chiediBib(p);
  if (a === 'statobib') return statoBib(p);
  if (a === 'annullabib') { const q = leggi('n:' + impronta(p.t)); if (q && q.st !== 'ok') P.deleteProperty('n:' + impronta(p.t)); return { ok: true }; }
  const bib = bibDi(p.l);
  if (a === 'info') return { v: VERSIONE, l: bib.id, nome: bib.nome, desc: bib.desc, ap: bib.ap ? 1 : 0 };
  if (a === 'chiedi') return chiedi(p, bib);
  if (a === 'invito') return vediInvito(p, bib);
  if (a === 'accetta') return accetta(p, bib);
  if (a === 'annulla') {
    const q = leggi('r:' + bib.id + ':' + impronta(p.t));
    P.deleteProperty('r:' + bib.id + ':' + impronta(p.t));
    if (q && q.st === 'attesa' && !p.muto) avvisa(bib, q.n + ' ha annullato la richiesta di entrare in ' + bib.nome + '.');
    return { ok: true };
  }
  const io = chi(p.t, bib);
  if (a === 'stato') {
    if (io) return { stato: 'ok', ruolo: io.ruolo, capo: io.capo, uid: io.uid, n: io.n, nome: bib.nome, desc: bib.desc, l: bib.id };
    const r = p.t && leggi('r:' + bib.id + ':' + impronta(p.t));
    return { stato: r ? r.st : 'niente', nome: bib.nome };
  }
  if (!io) return { error: 'token' };

  // --- lettori e bibliotecari ---
  if (a === '') {
    const files = [];
    const sc = scelte(bib);
    const presi = {}, arg = conPrefisso('a:' + bib.id + ':'), amici = io.capo ? lasciatiA(bib) : {};
    tuttiFile(bib, sc).forEach(function (f) {
      if (!visibile(f, sc, io)) return;
      const x = { id: f.id, name: f.name, size: f.size };
      if (io.capo && sc.priv.indexOf(f.id) >= 0) { x.p = 1; if (amici[f.id]) x.q = amici[f.id]; }   // q: le persone che lo vedono lo stesso
      if (!io.capo && !visibile(f, sc, NESSUNO)) x.s = 1;      // tolto agli altri, lasciato a questa persona
      if (arg[f.id]) x.arg = arg[f.id];                          // argomento scelto a mano; gli altri li divide l'app
      presi[f.id] = 1; files.push(x);
    });
    (io.sl || []).forEach(function (id) {
      if (presi[id]) return;
      try { const f = DriveApp.getFileById(id); if (!f.isTrashed()) files.push({ id: id, name: f.getName(), size: f.getSize(), s: 1 }); } catch (e) {}
    });
    if (io.capo && p.me) segnaCapo(bib, p.me);
    try { daiBenvenuto(bib, io); } catch (e) {}      // se non riesce adesso, ci riprova alla prossima apertura
    const r = { v: VERSIONE, files: files, progress: visibili(leggiProgresso(bib), io, p.me), ruolo: io.ruolo, capo: io.capo, uid: io.uid, n: io.n, nome: bib.nome, desc: bib.desc, l: bib.id, premi: io.pr || [], avvisi: io.k ? (leggi('v:' + bib.id + ':' + io.k) || []) : [], via: io.capo ? [] : daTogliere(bib, files), chat: statoChat(bib, io), cons: io.capo ? [] : consigliPer(bib, io.uid), au: leggi('f:' + bib.id) || 0, tr: leggi('h:' + bib.id) || 0 };
    if (io.capo) { const be = benvenuto(bib); r.ben = be ? { t: be.t, si: be.si ? 1 : 0 } : null; }
    if (io.ruolo === 'bibliotecario') r.attese = inAttesa(bib).length + desideri(bib, io).length + (io.capo && CENTRALE ? daApprovare().length + bibChieste().length : 0) + (io.capo ? chiedonoDiTenere(bib).length + richiesteConsigli(bib).length : 0);
    return r;
  }
  if (a === 'progress' && !p.items) return { progress: visibili(leggiProgresso(bib), io, p.me) };
  if (a === 'progress') return salvaProgresso(p, bib, io);
  if (a === 'cover') return copertina(p.id, bib, io);
  if (a === 'file') {
    const f = libro(p.id, bib, io), bytes = f.getBlob().getBytes();
    return { name: f.getName(), size: bytes.length, data: Utilities.base64Encode(bytes) };
  }
  if (a === 'chat') return chat(p, bib, io);
  if (a === 'scrivi') return p.per && io.capo ? scriviAPiu(p, bib) : scriviChat(p, bib, io);
  if (a === 'cancella') return cancellaChat(p, bib, io);
  if (a === 'tempo') return contaTempo(p, bib);
  if (a === 'desidera') return desidera(p, bib, io);
  if (a === 'desideri') return { lista: desideri(bib, io) };
  if (a === 'consigliami') return consigliami(p, bib, io);
  if (a === 'autori') return { v: leggi('f:' + bib.id) || 0, m: leggiAutori(fileAutori(bib)) };
  if (a === 'trame') return { v: leggi('h:' + bib.id) || 0, m: leggiAutori(fileTrame(bib)) };
  if (a === 'segnala') return segnala(p, bib, io);
  if (a === 'esci') return conBlocco(function () {
    if (io.k) {
      const u = leggi('u:' + bib.id + ':' + io.k);
      if (u) scrivi('o:' + bib.id + ':' + io.k, posto(u));          // se è uscito per sbaglio, da questo telefono rientra da solo
      P.deleteProperty('u:' + bib.id + ':' + io.k); P.deleteProperty('v:' + bib.id + ':' + io.k);
    }
    return { ok: true };
  });
  if (a === 'telefono') return conBlocco(function () {
    const k = 'u:' + bib.id + ':' + io.k, u = io.k && leggi(k);
    if (u && String(p.d || '').length >= 32) { u.d = impronta(p.d); scrivi(k, u); }
    return { ok: true };
  });
  if (a === 'tienimelo') return tienimelo(p, bib, io);
  if (a === 'avvisovisto') return conBlocco(function () {
    if (io.k) scriviAvvisi(bib, io.k, (leggi('v:' + bib.id + ':' + io.k) || []).filter(function (x) { return x.id !== p.id || x.st === 'chiesto'; }));
    return { ok: true };
  });

  // --- solo bibliotecari ---
  if (io.ruolo !== 'bibliotecario') return { error: 'solo il bibliotecario può farlo' };
  if (a === 'carica') return carica(p, bib, io);
  if (a === 'trash') {
    const f = libro(p.id, bib, io), c = f.getName() + '|' + f.getSize();
    f.setTrashed(true);
    if (p.via && io.capo) conBlocco(function () { scriviRichiami(bib, richiami(bib).concat(segno(c))); });
    return { ok: true };
  }
  if (a === 'argomento') return conBlocco(function () {
    const f = libro(p.id, bib, io), l = (Array.isArray(p.arg) ? p.arg : []).map(String).filter(function (x) { return /^[a-z]$/.test(x); }).slice(0, 2);
    if (l.length) scrivi('a:' + bib.id + ':' + f.getId(), l); else P.deleteProperty('a:' + bib.id + ':' + f.getId());
    return { ok: true };
  });
  if (a === 'autore') return scriviAutore(p, bib);
  if (a === 'trama') return scriviTrame(p, bib);
  if (a === 'meta') return modificaMeta(p, bib, io);
  if (a === 'dentro') return trameDentro(p, bib, io);
  if (a === 'desfatto') return conBlocco(function () {
    const k = 'd:' + bib.id + ':' + p.k, d = leggi(k);
    if (d) { d.st = p.si ? 'fatto' : 'no'; d.ts = Date.now(); scrivi(k, d); }
    return { ok: true };
  });
  if (a === 'invita') return invita(p, bib, io);
  if (a === 'gestione') {
    const us = conPrefisso('u:' + bib.id + ':'), st = attivita(bib);
    return {
      attese: inAttesa(bib),
      desideri: desideri(bib, io),
      persone: Object.keys(us).filter(function (k) { return primo(us, k); }).map(function (k) { return { u: us[k].uid, d: Object.keys(us).filter(function (x) { return us[x].uid === us[k].uid; }).length, k: k, n: us[k].n, r: us[k].r, tg: !!us[k].tg, io: k === io.k, ts: us[k].ts || 0, pr: us[k].pr || [], sl: us[k].sl || [], st: st[us[k].uid] || null }; }),
      inviti: inviti(bib),
      tempo: io.capo ? leggi('t:' + bib.id) || { tot: 0, g: {} } : null,
      tenere: io.capo ? chiedonoDiTenere(bib) : [],
      consigli: io.capo ? richiesteConsigli(bib) : [],
      nuove: io.capo && CENTRALE ? daApprovare() : [],
      chieste: io.capo && CENTRALE ? bibChieste() : [],
      bib: io.capo ? biblioteche().map(function (b) { return { id: b.id, nome: b.nome, desc: b.desc }; }) : [],
      nome: bib.nome, desc: bib.desc, capo: io.capo, centrale: CENTRALE, ap: bib.ap ? 1 : 0, ch: bib.tutti ? 1 : 0,
      bot: P.getProperty('tgNome') || '', tg: io.capo ? !!P.getProperty('tgCapo') : !!(us[io.k] || {}).tg,
      can: io.capo ? canaliCapo() : canaliDi(us[io.k] || {}), em: io.capo ? '' : (us[io.k] || {}).em || ''
    };
  }
  if (a === 'rispondi') return rispondiRichiesta(p, bib);
  if (a === 'togli') return conBlocco(function () {
    const u = leggi('u:' + bib.id + ':' + p.k), us = conPrefisso('o:' + bib.id + ':');
    for (const k in us) if (u && us[k].uid === u.uid) P.deleteProperty('o:' + bib.id + ':' + k);      // chi è mandato fuori non rientra da solo
    gemelli(bib, p.k).forEach(function (k) { P.deleteProperty('u:' + bib.id + ':' + k); P.deleteProperty('v:' + bib.id + ':' + k); });
    return { ok: true };
  });
  if (a === 'tgcodice') return tgCodice(bib, io);
  if (a === 'canali') return scegliCanali(p, bib, io);
  if (a === 'tgcontrolla') return tgControlla(p.c);

  // --- solo il proprietario dello script ---
  if (!io.capo) return { error: 'solo il proprietario della biblioteca può farlo' };
  if (a === 'benvenuto') return conBlocco(function () {
    const t = String(p.testo || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, 1000), v = leggi('z:' + bib.id);
    if (p.si && !t) return { error: 'scrivi il messaggio' };
    const b = { t: t || (v ? v.t : ''), si: p.si ? 1 : 0, n: nomeLettore(p.n) || (v && v.n) || bib.nome, da: v && v.si && p.si ? v.da : Date.now() };
    scrivi('z:' + bib.id, b);
    return { ok: true, ben: { t: b.t, si: b.si } };
  });
  if (a === 'modbib') return conBlocco(function () {
    const nome = pulito(p.nome, 40);
    if (!nomeLibero(nome, 'b:' + bib.id)) return { error: 'questo nome esiste già' };
    const b = biblioteche();
    b.forEach(function (x) { if (x.id === bib.id) { x.nome = nome; x.desc = pulito(p.desc, 160); } });
    scrivi('bib', b);
    return { ok: true, nome: nome, desc: pulito(p.desc, 160) };
  });
  if (a === 'porta') {
    const r = conBlocco(function () {      // aperta: si entra scrivendo solo il nome
      const b = biblioteche();
      b.forEach(function (x) { if (x.id === bib.id) { if (p.si) x.ap = 1; else delete x.ap; } });
      scrivi('bib', b);
      const dentro = [];
      if (p.si) {
        const rs = conPrefisso('r:' + bib.id + ':');
        for (const k in rs) if (rs[k].st === 'attesa') {
          if (nomePreso(bib, uidDi(rs[k].n))) continue;                              // chi chiede di rientrare lo decide il bibliotecario
          entra(bib, k, rs[k].n, null, ''); P.deleteProperty('r:' + bib.id + ':' + k); dentro.push(rs[k].n);
        }
      }
      return { ok: true, ap: p.si ? 1 : 0, dentro: dentro };
    });
    return r;
  }
  if (a === 'chatsi') return conBlocco(function () {
    const b = biblioteche();
    b.forEach(function (x) { if (x.id === bib.id) { if (p.si) x.tutti = 1; else delete x.tutti; } });
    scrivi('bib', b);
    return { ok: true, si: !!p.si };
  });
  if (a === 'cartelle') return cartelle(p, bib);
  if (a === 'cosa') { const sc = scelte(bib), fl = tuttiFile(bib, sc); return { files: fl, lett: quantiLeggono(bib, fl), per: lasciati(bib), doc: sc.doc, mostra: sc.mostra, nasc: sc.nasc, priv: sc.priv, cartelle: nomiCartelle(sc, bib) }; }
  if (a === 'scegli') return conBlocco(function () { return conAvvisi(bib, true, function () { return scegli(p, bib); }); });
  if (a === 'metti') return conBlocco(function () { return conAvvisi(bib, false, function (files) { return metti(p, bib, files); }, p.via); });
  if (a === 'tieni') return conBlocco(function () { return tieni(p, bib); });
  if (a === 'fallovedere') return conBlocco(function () { return falloVedere(p, bib); });
  if (a === 'consiglia') return conBlocco(function () { return consiglia(p, bib, io); });
  if (a === 'viaconsiglio') { P.deleteProperty('y:' + bib.id + ':' + p.k); return { ok: true }; }
  if (a === 'viainvito') { P.deleteProperty('i:' + bib.id + ':' + p.k); return { ok: true }; }
  if (a === 'premia') return conBlocco(function () {
    const k = 'u:' + bib.id + ':' + p.k, u = leggi(k);
    if (!u) return { error: 'questa persona non c\'è più' };
    u.pr = (Array.isArray(p.pr) ? p.pr : []).slice(0, 12).map(function (x) { return { e: pulito(x.e, 8), t: pulito(x.t, 40), ts: Number(x.ts) || Date.now() }; }).filter(function (x) { return x.t; });
    gemelli(bib, p.k).forEach(function (x) { const v = leggi('u:' + bib.id + ':' + x); v.pr = u.pr; scrivi('u:' + bib.id + ':' + x, v); });
    return { ok: true, pr: u.pr };
  });
  if (a === 'privato') return conBlocco(function () { return conAvvisi(bib, false, function () { return privato(p, bib, io); }); });
  if (a === 'sposta') return conBlocco(function () { return conAvvisi(bib, true, function () { return sposta(p, bib); }); });
  if (a === 'creabib') return conBlocco(function () {
    return creaBib(p.nome, p.desc);
  });
  if (a === 'rispondibib') return CENTRALE ? conBlocco(function () { return rispondiBib(p); }) : { error: 'comando sconosciuto' };
  if (a === 'approva') return conBlocco(function () {
    const k = 'e:' + norma(p.nome), e = leggi(k);
    if (!e) return { error: 'non trovata' };
    if (p.si) { e.st = 'ok'; scrivi(k, e); } else P.deleteProperty(k);
    return { ok: true };
  });
  if (a === 'tgchiave') {
    const t = String(p.chiave || '').trim();
    if (!/^\d+:[\w-]{30,}$/.test(t)) return { error: 'la chiave del bot non sembra giusta' };
    const r = JSON.parse(UrlFetchApp.fetch('https://api.telegram.org/bot' + t + '/getMe', { muteHttpExceptions: true }).getContentText());
    if (!r.ok) return { error: 'Telegram non riconosce questa chiave' };
    P.setProperty('tgChiave', t); P.setProperty('tgNome', r.result.username);
    return { ok: true, bot: r.result.username };
  }
  return { error: 'comando sconosciuto' };
}

// ---------- elenco pubblico ----------
function elenco() {
  const r = biblioteche().map(function (b) { return { nome: b.nome, desc: b.desc, l: b.id, url: '', ap: b.ap ? 1 : 0 }; });
  if (CENTRALE) {
    const e = conPrefisso('e:');
    for (const k in e) if (e[k].st === 'ok') r.push({ nome: e[k].nome, desc: e[k].desc, l: e[k].l, url: e[k].url });
  }
  return r;
}
function creaBib(n, desc) {
  const nome = pulito(n, 40);
  if (!nomeLibero(nome)) return { error: 'questo nome esiste già' };
  const b = biblioteche(), id = 'b' + Date.now().toString(36);
  b.push({ id: id, nome: nome, desc: pulito(desc, 160), cartella: DriveApp.createFolder('Biblessia - ' + nome).getId() });
  scrivi('bib', b);
  return { ok: true, l: id, nome: nome };
}
/* chi vuole una biblioteca senza avere uno script la chiede al creatore: n:<impronta> = { n, nome, desc, msg, st, ts } */
function chiediBib(p) {
  if (!CENTRALE) return { error: 'questo script non tiene l\'elenco' };
  if (String(p.t || '').length < 24) return { error: 'chiave mancante' };
  const n = nomeLettore(p.n), nome = pulito(p.nome, 40), msg = pulito(p.msg, 400), k = impronta(p.t);
  if (n.length < 2) return { error: 'scrivi il tuo nome' };
  freno('chiedibib', 15);
  const r = conBlocco(function () {
    const q = conPrefisso('n:');
    let vive = 0;
    if (q[k]) return { stato: q[k].st };
    for (const x in q) {
      if (q[x].st !== 'attesa') { if (Date.now() - q[x].ts > 5184e6) P.deleteProperty('n:' + x); continue; }
      vive++;
      if (norma(q[x].nome) === norma(nome)) return { error: 'qualcuno ha già chiesto questo nome: scegline un altro' };
    }
    if (vive >= 40) return { error: 'ci sono troppe richieste in attesa: riprova più avanti' };
    if (!nomeLibero(nome)) return { error: 'questo nome esiste già: scegline un altro' };
    scrivi('n:' + k, { n: n, nome: nome, desc: pulito(p.desc, 160), msg: msg, st: 'attesa', ts: Date.now() });
    return { stato: 'attesa', nuova: true };
  });
  if (r.nuova) avvisaCapo(n + ' chiede una biblioteca: "' + nome + '"' + (pulito(p.desc, 160) ? '\n' + pulito(p.desc, 160) : '') + (msg ? '\nScrive: "' + msg + '"' : ''));
  return r;
}
function statoBib(p) {
  const q = p.t && leggi('n:' + impronta(p.t));
  if (!q) return { stato: 'niente' };
  return q.st === 'ok' ? { stato: 'ok', l: q.l, nome: q.nome, desc: q.desc, ruolo: 'bibliotecario', uid: uidDi(q.n), n: q.n } : { stato: q.st, nome: q.nome };
}
function bibChieste() {
  const q = conPrefisso('n:'), r = [];
  for (const k in q) if (q[k].st === 'attesa') r.push({ k: k, n: q[k].n, nome: q[k].nome, desc: q[k].desc, msg: q[k].msg, ts: q[k].ts });
  return r;
}
function rispondiBib(p) {
  const q = leggi('n:' + p.k);
  if (!q || q.st !== 'attesa') return { error: 'la richiesta non c\'è più' };
  q.ts = Date.now();
  if (!p.si) { q.st = 'no'; q.msg = ''; scrivi('n:' + p.k, q); return { ok: true }; }
  const r = creaBib(q.nome, q.desc);
  if (r.error) return r;
  scrivi('u:' + r.l + ':' + p.k, { uid: uidDi(q.n), n: q.n, r: 'bibliotecario', ts: Date.now() });
  q.st = 'ok'; q.l = r.l; q.msg = ''; scrivi('n:' + p.k, q);
  return r;
}
function daApprovare() {
  const e = conPrefisso('e:'), r = [];
  for (const k in e) if (e[k].st === 'attesa') r.push({ nome: e[k].nome, desc: e[k].desc });
  return r;
}
function registra(p) {
  if (!CENTRALE) return { error: 'questo script non tiene l\'elenco' };
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(String(p.url || ''))) return { error: 'indirizzo non valido' };
  if (String(p.rk || '').length < 16) return { error: 'chiave mancante' };
  freno('registra', 10);
  const l = pulito(p.l, 20).replace(/[^\w]/g, '');
  const info = JSON.parse(UrlFetchApp.fetch(p.url + '?a=info&l=' + l, { muteHttpExceptions: true }).getContentText());
  if (!info.nome) return { error: 'la biblioteca non risponde' };
  const r = conBlocco(function () {
    const nome = pulito(info.nome, 40), k = 'e:' + norma(nome), h = impronta(p.rk), e = conPrefisso('e:');
    let prima = null;
    for (const x in e) if (e[x].h === h) prima = x;
    if (!nomeLibero(nome, prima === null ? undefined : 'e:' + prima)) return { error: 'questo nome esiste già: scegline un altro' };
    if (Object.keys(e).filter(function (x) { return e[x].st === 'attesa'; }).length >= 40) return { error: 'troppe biblioteche in attesa: riprova più avanti' };
    const stesso = prima !== null && 'e:' + prima === k;
    if (prima !== null && !stesso) P.deleteProperty('e:' + prima);
    const st = stesso ? e[prima].st : 'attesa';
    scrivi(k, { nome: nome, desc: pulito(info.desc, 160), url: p.url, l: info.l, h: h, st: st, ts: Date.now() });
    return { ok: true, stato: st, nome: nome };
  });
  if (r.ok && r.stato === 'attesa') avvisaCapo('Nuova biblioteca da approvare: ' + r.nome);
  return r;
}

// ---------- richieste di entrare ----------
function inAttesa(bib) {
  const rs = conPrefisso('r:' + bib.id + ':'), prog = leggiProgresso(bib), r = [];
  for (const k in rs) if (rs[k].st === 'attesa') {
    const uid = uidDi(rs[k].n);
    let gia = false;
    for (const x in prog) if (x.indexOf(uid + '||') === 0) { gia = true; break; }
    r.push({ k: k, n: rs[k].n, msg: rs[k].msg, ts: rs[k].ts, gia: gia, ri: rs[k].ri || 0 });
  }
  return r;
}
// ---------- messaggi: il proprietario con ogni persona, da soli; più, se la accende, la chat di tutti ----------
function fileChat(bib) {
  const it = DriveApp.getFolderById(bib.cartella).getFilesByName(FILE_CHAT);
  return it.hasNext() ? it.next() : null;
}
function leggiChat(f) { const j = f ? JSON.parse(f.getBlob().getDataAsString()) : {}; return Array.isArray(j) ? { tutti: j } : j; }
function chiaveChat(bib, con) { return 'm:' + bib.id + ':' + (con === 'tutti' ? 'tutti' : 'p:' + con); }
/* con chi si parla: chi legge può scrivere solo al proprietario (la sua conversazione) o a tutti */
function conChi(p, bib, io) {
  if (p.con === 'tutti') { if (!bib.tutti) throw new Error('la chat di tutti è spenta'); return 'tutti'; }
  if (!io.capo) return io.uid;
  const u = String(p.con || ''), us = conPrefisso('u:' + bib.id + ':');
  for (const k in us) if (us[k].uid === u) return u;
  throw new Error('questa persona non c\'è più');
}
function statoChat(bib, io) {
  const r = { g: bib.tutti ? (leggi(chiaveChat(bib, 'tutti')) || { v: 0 }) : null };
  if (io.capo) r.pp = conPrefisso('m:' + bib.id + ':p:'); else r.p = leggi(chiaveChat(bib, io.uid)) || { v: 0 };
  return r;
}
function salvaChat(bib, f, j, con, ultimo) {
  const s = JSON.stringify(j), q = chiaveChat(bib, con), m = leggi(q) || { v: 0 };
  if (f) f.setContent(s); else DriveApp.getFolderById(bib.cartella).createFile(FILE_CHAT, s, 'application/json');
  m.v++;
  if (ultimo) { m.ts = ultimo.ts; m.u = ultimo.u; m.n = ultimo.n; }
  scrivi(q, m);
  return m.v;
}
function filo(con) { return con === 'tutti' ? 'tutti' : 'p:' + con; }
function chat(p, bib, io) {
  const con = conChi(p, bib, io), m = leggi(chiaveChat(bib, con)) || { v: 0 };
  if (Number(p.v) === m.v) return { v: m.v, uguale: 1 };          // niente di nuovo: non si apre nemmeno il file
  const io1 = io.capo ? 'capo' : io.uid;
  return { v: m.v, l: (leggiChat(fileChat(bib))[filo(con)] || []).map(function (x) {
    return { i: x.i, n: x.n, t: x.t, ts: x.ts, b: x.b || 0, io: x.u === io1 ? 1 : 0 };
  }) };
}
function scriviChat(p, bib, io) {
  const con = conChi(p, bib, io), t = String(p.testo || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, 1000);
  if (!t) return { error: 'scrivi qualcosa' };
  freno('chat-' + (io.k || 'capo').slice(0, 12), io.capo ? 100 : 30);
  const x = { i: Utilities.getUuid().slice(0, 12), u: io.capo ? 'capo' : io.uid, n: io.capo ? nomeLettore(p.n) || bib.nome : io.n, t: t, ts: Date.now() };
  if (io.ruolo === 'bibliotecario') x.b = 1;
  const v = conBlocco(function () {
    const f = fileChat(bib), j = leggiChat(f), k = filo(con);
    j[k] = (j[k] || []).concat(x).slice(con === 'tutti' ? -300 : -200);
    return salvaChat(bib, f, j, con, x);
  });
  if (!io.capo) {                                                   // un avviso ogni 10 minuti per persona, non uno per messaggio
    const c = CacheService.getScriptCache(), q = 'chatav-' + bib.id + impronta(filo(con)).slice(0, 12);
    if (!c.get(q)) { c.put(q, '1', 600); avvisaCapo(x.n + (con === 'tutti' ? ' ha scritto nella chat di tutti, ' + bib.nome : ' ti ha scritto da ' + bib.nome) + ':\n"' + t.slice(0, 300) + '"'); }
  }
  return { ok: true, v: v };
}
/* lo stesso messaggio a più persone: ognuno lo trova nella sua conversazione, e risponde solo al proprietario */
function scriviAPiu(p, bib) {
  const t = String(p.testo || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, 1000), us = conPrefisso('u:' + bib.id + ':'), chi = {};
  if (!t) return { error: 'scrivi qualcosa' };
  for (const k in us) if (p.per === 'tutti' || (Array.isArray(p.per) && p.per.indexOf(us[k].uid) >= 0)) chi[us[k].uid] = 1;
  const l = Object.keys(chi);
  if (!l.length) return { error: 'scegli almeno una persona' };
  freno('chat-capo', 100);
  conBlocco(function () {
    const f = fileChat(bib), j = leggiChat(f), nuove = {}, ts = Date.now(), n = nomeLettore(p.n) || bib.nome;
    l.forEach(function (u) {
      const k = filo(u), q = chiaveChat(bib, u), m = leggi(q) || { v: 0 };
      j[k] = (j[k] || []).concat({ i: Utilities.getUuid().slice(0, 12), u: 'capo', n: n, t: t, ts: ts, b: 1 }).slice(-200);
      m.v++; m.ts = ts; m.u = 'capo'; m.n = n; nuove[q] = m;
    });
    const s = JSON.stringify(j);
    if (f) f.setContent(s); else DriveApp.getFolderById(bib.cartella).createFile(FILE_CHAT, s, 'application/json');
    for (const q in nuove) scrivi(q, nuove[q]);
  });
  return { ok: true, n: l.length };
}
/* il messaggio di benvenuto: z:<bib> = { t, si, n, da }. Lo riceve una volta sola chi entra da quel momento in poi, nella sua conversazione */
function benvenuto(bib) {
  const b = leggi('z:' + bib.id);
  if (b || !CENTRALE || bib.id !== biblioteche()[0].id) return b;
  // la prima volta, in questa biblioteca, vale il primo messaggio già mandato a tutti
  const j = leggiChat(fileChat(bib)), n = {};
  for (const k in j) if (k !== 'tutti') j[k].forEach(function (x) { if (x.u === 'capo') { const q = x.ts + '|' + x.t; (n[q] = n[q] || { x: x, c: 0 }).c++; } });
  const l = Object.keys(n).map(function (q) { return n[q]; }).filter(function (y) { return y.c >= 5; }).sort(function (a, c) { return a.x.ts - c.x.ts; });
  const r = l.length ? { t: l[0].x.t, si: 1, n: l[0].x.n, da: l[0].x.ts } : { t: '', si: 0, n: bib.nome, da: 0 };
  scrivi('z:' + bib.id, r);
  return r;
}
function daiBenvenuto(bib, io) {
  if (io.capo || !io.k) return;
  const q = 'u:' + bib.id + ':' + io.k, u0 = leggi(q);
  if (!u0 || u0.be) return;
  const b = benvenuto(bib);
  if (!b || !b.si || !b.t || u0.ts < b.da) return;
  conBlocco(function () {
    const u = leggi(q);
    if (!u || u.be) return;
    const f = fileChat(bib), j = leggiChat(f), k = filo(u.uid);
    if (!(j[k] || []).some(function (x) { return x.w || (x.u === 'capo' && x.t === b.t); })) {      // chi rientra, o ha un altro telefono, non lo riceve due volte
      const x = { i: Utilities.getUuid().slice(0, 12), u: 'capo', n: b.n || bib.nome, t: b.t, ts: Date.now(), b: 1, w: 1 };
      j[k] = (j[k] || []).concat(x).slice(-200);
      salvaChat(bib, f, j, u.uid, x);
    }
    u.be = 1; scrivi(q, u);
  });
}
function cancellaChat(p, bib, io) {
  const con = conChi(p, bib, io), io1 = io.capo ? 'capo' : io.uid, tutto = io.capo || (con === 'tutti' && io.ruolo === 'bibliotecario');
  return conBlocco(function () {
    const f = fileChat(bib), j = leggiChat(f), l = j[filo(con)] || [];
    const r = l.filter(function (x) { return !(x.i === p.i && (tutto || x.u === io1)); });
    if (r.length === l.length) return { error: 'questo messaggio non lo puoi cancellare' };
    j[filo(con)] = r;
    return { ok: true, v: salvaChat(bib, f, j, con) };
  });
}

/* la stessa persona su più dispositivi: stesso nome, chiavi diverse */
function primo(us, k) { for (const x in us) if (us[x].uid === us[k].uid) return x === k; return true; }
function gemelli(bib, k) {
  const us = conPrefisso('u:' + bib.id + ':');
  return us[k] ? Object.keys(us).filter(function (x) { return us[x].uid === us[k].uid; }) : [];
}
/* il nome del proprietario non lo può prendere nessuno */
function segnaCapo(bib, me) {
  const k = 'c:' + bib.id, u = String(me).slice(0, 60), l = leggi(k) || [];
  if (l.indexOf(u) < 0) conBlocco(function () { scrivi(k, l.concat(u).slice(-6)); });
}
/* un nome registrato è di chi l'ha registrato: per rientrare serve lo stesso telefono, oppure il permesso */
function posto(u) { const r = { uid: u.uid, n: u.n, r: u.r, ts: Date.now() }; if (u.pr) r.pr = u.pr; if (u.sl) r.sl = u.sl; if (u.d) r.d = u.d; return r; }
function nomePreso(bib, uid) {
  if ((leggi('c:' + bib.id) || []).indexOf(uid) >= 0) return true;
  const tutte = P.getProperties(), pu = 'u:' + bib.id + ':', po = 'o:' + bib.id + ':';
  for (const k in tutte) if ((k.indexOf(pu) === 0 || k.indexOf(po) === 0) && JSON.parse(tutte[k]).uid === uid) return true;
  const prog = leggiProgresso(bib);
  for (const x in prog) if (x.indexOf(uid + '||') === 0) return true;
  return false;
}
/* la persona di prima, se torna dallo stesso telefono */
function riconosci(bib, k, d, uid) {
  const o = leggi('o:' + bib.id + ':' + k);
  if (o && o.uid === uid) return o;
  if (String(d || '').length < 32) return null;
  const i = impronta(d), us = conPrefisso('u:' + bib.id + ':'), os = conPrefisso('o:' + bib.id + ':');
  for (const x in us) if (us[x].d === i && us[x].uid === uid) return us[x];
  for (const x in os) if (os[x].d === i && os[x].uid === uid) return os[x];
  return null;
}
function diPrima(bib, uid) {
  const us = conPrefisso('u:' + bib.id + ':'), os = conPrefisso('o:' + bib.id + ':');
  for (const x in us) if (us[x].uid === uid) return us[x];
  for (const x in os) if (os[x].uid === uid) return os[x];
  return null;
}
function entra(bib, k, n, prima, d, ruolo) {
  const u = { uid: uidDi(n), n: prima ? prima.n : n, r: ruolo || (prima && prima.r) || 'lettore', ts: Date.now() };
  if (prima && prima.pr) u.pr = prima.pr;
  if (prima && prima.sl) u.sl = prima.sl;
  if (String(d || '').length >= 32) u.d = impronta(d);
  scrivi('u:' + bib.id + ':' + k, u);
  if (!leggi('g:' + bib.id) && quantiSono(bib) >= 50) { scrivi('g:' + bib.id, 1); avvisaCapo('In ' + bib.nome + ' siete arrivati a 50 lettori! È il momento di aprire il Club del libro.'); }
  const os = conPrefisso('o:' + bib.id + ':');
  for (const x in os) if (x === k || (u.d && os[x].d === u.d && os[x].uid === u.uid)) P.deleteProperty('o:' + bib.id + ':' + x);
  return scheda(bib, u);
}
function scheda(bib, u) { return { stato: 'ok', ruolo: u.r, capo: false, uid: u.uid, n: u.n, nome: bib.nome, desc: bib.desc, l: bib.id }; }
function chiedi(p, bib) {
  if (String(p.t || '').length < 24) return { error: 'chiave mancante' };
  const n = nomeLettore(p.n), k = impronta(p.t), uid = uidDi(n), msg = pulito(p.msg, 300);
  if (n.length < 2) return { error: 'scrivi il tuo nome' };
  freno('chiedi', bib.ap ? 120 : 30);
  let avviso = '';
  const r = conBlocco(function () {
    const gia = leggi('u:' + bib.id + ':' + k), kr = 'r:' + bib.id + ':' + k, mia = leggi(kr);
    if (gia) return scheda(bib, gia);
    const prima = riconosci(bib, k, p.d, uid);
    if (prima) { P.deleteProperty(kr); avviso = prima.n + ' è rientrato in ' + bib.nome + ' dal suo telefono.'; return entra(bib, k, n, prima, p.d); }
    if (mia && mia.st === 'attesa') return { stato: 'attesa' };
    if (mia && mia.st === 'no' && Date.now() - mia.ts < 864e5) return { stato: 'no' };
    const rs = conPrefisso('r:' + bib.id + ':');
    let preso = nomePreso(bib, uid);
    if (!preso) for (const x in rs) if (x !== k && rs[x].st === 'attesa' && uidDi(rs[x].n) === uid) preso = true;
    if (preso && !p.rientro) return { stato: 'esiste' };
    if (bib.ap && !preso) { P.deleteProperty(kr); avviso = n + ' è entrato in ' + bib.nome + '.'; return entra(bib, k, n, null, p.d); }
    if (Object.keys(rs).filter(function (x) { return rs[x].st === 'attesa'; }).length >= 50) return { error: 'ci sono troppe richieste in attesa: riprova più avanti' };
    const q = { n: n, msg: msg, st: 'attesa', ts: Date.now() };
    if (preso) q.ri = 1;
    if (String(p.d || '').length >= 32) q.d = impronta(p.d);
    scrivi(kr, q);
    avviso = n + (preso ? ' chiede di rientrare in ' + bib.nome + '. Questo nome c\'è già: accetta solo se sai che è la stessa persona.' : ' chiede di entrare in ' + bib.nome + (msg ? ':\n"' + msg + '"' : '.'));
    return { stato: 'attesa' };
  });
  if (avviso) avvisa(bib, avviso);
  return r;
}
function rispondiRichiesta(p, bib) {
  return conBlocco(function () {
    const kr = 'r:' + bib.id + ':' + p.k, r = leggi(kr);
    if (!r) return { error: 'la richiesta non c\'è più' };
    if (!p.si) { r.st = 'no'; r.ts = Date.now(); r.msg = ''; scrivi(kr, r); return { ok: true }; }
    entra(bib, p.k, r.n, r.ri ? diPrima(bib, uidDi(r.n)) : null, '', p.ruolo === 'bibliotecario' ? 'bibliotecario' : 'lettore');
    if (r.d) { const u = leggi('u:' + bib.id + ':' + p.k); u.d = r.d; scrivi('u:' + bib.id + ':' + p.k, u); }
    P.deleteProperty(kr);
    return { ok: true };
  });
}

// ---------- avvisi ----------
function telegram(chat, testo) {
  const t = P.getProperty('tgChiave');
  if (!t || !chat) return;
  UrlFetchApp.fetch('https://api.telegram.org/bot' + t + '/sendMessage', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    payload: JSON.stringify({ chat_id: chat, text: testo, reply_markup: { inline_keyboard: [[{ text: 'Apri Biblessia', url: APP }]] } })
  });
}
/* ognuno sceglie dove ricevere gli avvisi; nell'app ci sono sempre. Senza una scelta: Telegram se collegato, altrimenti la mail del proprietario */
function canaliCapo() {
  const c = leggi('cCapo'), tg = !!P.getProperty('tgCapo');
  return { tg: tg && (!c || c.tg !== 0), mail: c ? !!c.mail : !tg };
}
function canaliDi(u) { const c = u.ca; return { tg: !!u.tg && (!c || c.tg !== 0), mail: !!(c && c.mail && u.em) }; }
function posta(a, testo) {
  MailApp.sendEmail(a, 'Biblessia: ' + testo.split('\n')[0].slice(0, 120), testo + '\n\nApri Biblessia per rispondere: ' + APP + '\nPer non ricevere più queste mail: Gestisci la biblioteca, Avvisi.');
}
function avvisaCapo(testo) {
  const c = canaliCapo();
  if (c.mail) try { posta(Session.getEffectiveUser().getEmail(), testo); } catch (e) {}
  if (c.tg) try { telegram(P.getProperty('tgCapo'), testo); } catch (e) {}
}
function avvisa(bib, testo) {
  avvisaCapo(testo);
  const us = conPrefisso('u:' + bib.id + ':');
  for (const k in us) {
    if (us[k].r !== 'bibliotecario') continue;
    const c = canaliDi(us[k]);
    if (c.tg) try { telegram(us[k].tg, testo); } catch (e) {}
    if (c.mail) try { posta(us[k].em, testo); } catch (e) {}
  }
}
function scegliCanali(p, bib, io) {
  const em = String(p.em || '').trim().slice(0, 120), c = { tg: p.tg ? 1 : 0, mail: p.mail ? 1 : 0 };
  if (io.capo) { scrivi('cCapo', c); return { ok: true, can: canaliCapo() }; }
  if (c.mail && !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(em)) return { error: 'scrivi un indirizzo mail giusto' };
  freno('canali-' + io.k.slice(0, 12), 10);
  let nuova = false;
  const r = conBlocco(function () {
    const k = 'u:' + bib.id + ':' + io.k, u = leggi(k);
    if (!u) return { error: 'accesso non trovato' };
    nuova = c.mail && u.em !== em;
    u.ca = c; if (c.mail) u.em = em; else delete u.em;
    scrivi(k, u);
    return { ok: true, can: canaliDi(u) };
  });
  if (nuova && r.ok) try { posta(em, 'Da ora gli avvisi di ' + bib.nome + ' ti arrivano qui.'); } catch (e) { return { error: 'non riesco a mandare la mail a questo indirizzo' }; }
  return r;
}
function tgCodice(bib, io) {
  const bot = P.getProperty('tgNome');
  if (!bot) return { error: 'il bot di Telegram non è ancora configurato' };
  const c = Utilities.getUuid().replace(/-/g, '').slice(0, 20);
  CacheService.getScriptCache().put('tg-' + c, io.capo ? 'capo' : 'u:' + bib.id + ':' + io.k, 1800);
  return { c: c, link: 'https://t.me/' + bot + '?start=' + c };
}
function tgControlla(c) {
  c = String(c || '').replace(/[^\w]/g, '');
  const cache = CacheService.getScriptCache(), dove = cache.get('tg-' + c), t = P.getProperty('tgChiave');
  if (!dove || !t) return { error: 'codice scaduto: tocca di nuovo Collega Telegram' };
  const r = JSON.parse(UrlFetchApp.fetch('https://api.telegram.org/bot' + t + '/getUpdates?limit=100', { muteHttpExceptions: true }).getContentText());
  let chat = null;
  (r.result || []).forEach(function (u) { if (u.message && u.message.text === '/start ' + c && u.message.chat.type === 'private') chat = String(u.message.chat.id); });
  if (!chat) return { ok: false };
  if (dove === 'capo') { P.setProperty('tgCapo', chat); const c0 = leggi('cCapo'); if (c0) { c0.tg = 1; scrivi('cCapo', c0); } }
  else { const u = leggi(dove); if (!u) return { error: 'accesso non trovato' }; u.tg = chat; if (u.ca) u.ca.tg = 1; scrivi(dove, u); }
  cache.remove('tg-' + c);
  telegram(chat, 'Collegato! Qui ti arriveranno le richieste di entrare.');
  return { ok: true };
}

// ---------- libri ----------
/* Cosa mostrare. I libri sono gli EPUB; tutto il resto è un documento. sc.doc: 'scelti' o '' (mai scelto) = solo quelli in sc.mostra, 'tutti'.
   sc.nasc = libri nascosti a tutti. sc.cartelle = cartelle da mostrare (vuoto = quella della biblioteca). */
const LIBRO = /\.epub$/i;
function scelte(bib) {
  const s = leggi('s:' + bib.id) || {};
  const pezzi = function (k) { let r = [], i = 0, p; while ((p = leggi('s:' + bib.id + ':' + k + i))) { r = r.concat(p); i++; } return r; };
  return { doc: s.doc || '', cartelle: s.cartelle || [], mostra: pezzi('m'), nasc: pezzi('n'), priv: pezzi('p') };
}
function scegli(p, bib) {
  const ids = function (l) { return (Array.isArray(l) ? l : []).map(String).filter(function (x) { return /^[\w-]{2,80}$/.test(x); }).slice(0, 3000); };
  const cs = ids(p.cartelle).slice(0, 30);
  cs.forEach(function (c) { DriveApp.getFolderById(c).getName(); });
  if (p.priv === undefined) p.priv = scelte(bib).priv;
  scrivi('s:' + bib.id, { doc: p.doc === 'tutti' ? 'tutti' : 'scelti', cartelle: cs });
  [['m', ids(p.mostra)], ['n', ids(p.nasc)], ['p', ids(p.priv)]].forEach(function (x) {
    let i = 0;
    for (; i * 150 < x[1].length; i++) scrivi('s:' + bib.id + ':' + x[0] + i, x[1].slice(i * 150, i * 150 + 150));
    while (P.getProperty('s:' + bib.id + ':' + x[0] + i)) { P.deleteProperty('s:' + bib.id + ':' + x[0] + i); i++; }
  });
  return { ok: true };
}
function sposta(p, bib) {   // toglie i documenti dalla cartella dei libri, senza cancellare niente
  const nome = 'Documenti (da Biblessia)', it = DriveApp.getRootFolder().getFoldersByName(nome), sc = scelte(bib);
  const dove = it.hasNext() ? it.next() : DriveApp.createFolder(nome);
  let n = 0;
  (Array.isArray(p.ids) ? p.ids : []).slice(0, 25).forEach(function (id) {
    try { const f = DriveApp.getFileById(String(id)); if (EBOOK.test(f.getName()) && !LIBRO.test(f.getName()) && dentro(f, radici(sc, bib))) { f.moveTo(dove); n++; } } catch (e) {}
  });
  return { ok: true, n: n };
}
function privato(p, bib, io) {
  const id = libro(p.id, bib, io).getId(), sc = scelte(bib);
  sc.priv = sc.priv.filter(function (x) { return x !== id; });
  if (p.si) sc.priv.push(id);
  return scegli(sc, bib);
}

/* cambi veloci dalla pagina Biblioteca: p.cambi = { id: 'si' | 'no' | 'mio' } */
function metti(p, bib, files) {
  const sc = scelte(bib), cambi = p.cambi || {}, togli = function (l, id) { return l.filter(function (x) { return x !== id; }); };
  let n = 0;
  files.forEach(function (f) {
    const v = cambi[f.id], doc = !LIBRO.test(f.name);
    if (v !== 'si' && v !== 'no' && v !== 'mio') return;
    n++;
    if (doc && v === 'no' && sc.doc === 'tutti') { sc.doc = 'scelti'; sc.mostra = files.filter(function (x) { return !LIBRO.test(x.name); }).map(function (x) { return x.id; }); }
    sc.nasc = togli(sc.nasc, f.id); sc.priv = togli(sc.priv, f.id); sc.mostra = togli(sc.mostra, f.id);
    if (v === 'mio') sc.priv.push(f.id);
    else if (v === 'si') { if (doc) sc.mostra.push(f.id); }
    else if (!doc) sc.nasc.push(f.id);
  });
  scegli(sc, bib);
  return { ok: true, n: n };
}

// ---------- libri tolti mentre qualcuno li legge ----------
/* v:<biblioteca>:<persona> = avvisi: { id, n: nome del file, z: peso, st: 'tolto' | 'chiesto' | 'si' | 'no', ts } */
const NESSUNO = { capo: false, sl: [] };
function scriviAvvisi(bib, k, l) {
  const q = 'v:' + bib.id + ':' + k;
  if (l.length) scrivi(q, l.slice(-25)); else P.deleteProperty(q);
}
/* le persone che stanno leggendo ognuno di questi file: { id: [chiave della persona] } */
function chiLegge(bib, files) {
  const us = conPrefisso('u:' + bib.id + ':'), prog = leggiProgresso(bib), r = {};
  files.forEach(function (f) {
    for (const k in us) {
      const c = f.name + '|' + f.size, x = prog[us[k].uid + '||' + c] || {}, s = prog['f@@' + us[k].uid + '@@' + c] || {};
      const finito = s.done === undefined || s.done < 0 ? (x.pct || 0) >= 0.97 : !!s.done;
      const legge = s.leggo === undefined || s.leggo < 0 ? (x.last || 0) > 0 && (x.pct || 0) > 0 : !!s.leggo;
      if (legge && !finito) (r[f.id] = r[f.id] || []).push(k);
    }
  });
  return r;
}
function quantiLeggono(bib, files) { const l = chiLegge(bib, files), r = {}; for (const id in l) r[id] = l[id].length; return r; }
function lasciati(bib) {
  const us = conPrefisso('u:' + bib.id + ':'), r = {};
  for (const k in us) (us[k].sl || []).forEach(function (x) { r[x.i] = r[x.i] || []; if (r[x.i].indexOf(us[k].n) < 0) r[x.i].push(us[k].n); });
  return r;
}
/* esegue un cambio e poi avvisa chi stava leggendo un libro che non si vede più */
/* libri da togliere anche dai telefoni: solo un'impronta, così chi li riceve non scopre titoli che non aveva */
function segno(chiave) { return impronta(chiave).slice(0, 20); }
function richiami(bib) { let r = [], i = 0, x; while ((x = leggi('k:' + bib.id + ':' + i))) { r = r.concat(x); i++; } return r; }
function scriviRichiami(bib, l) {
  l = l.filter(function (x, i) { return l.lastIndexOf(x) === i; }).slice(-900);
  let i = 0;
  for (; i * 300 < l.length; i++) scrivi('k:' + bib.id + ':' + i, l.slice(i * 300, i * 300 + 300));
  while (P.getProperty('k:' + bib.id + ':' + i)) { P.deleteProperty('k:' + bib.id + ':' + i); i++; }
}
function daTogliere(bib, files) {
  const l = richiami(bib);
  if (!l.length) return [];
  const ha = {};
  files.forEach(function (f) { ha[segno(f.name + '|' + f.size)] = 1; });
  return l.filter(function (x) { return !ha[x]; });
}
function conAvvisi(bib, rileggi, cambia, via) {
  const s1 = scelte(bib), f1 = tuttiFile(bib, s1), si = function (s) { return function (f) { return visibile(f, s, NESSUNO); }; };
  const prima = f1.filter(si(s1)), r = cambia(f1);
  if (r && r.error) return r;
  const s2 = scelte(bib), dopo = (rileggi ? tuttiFile(bib, s2) : f1).filter(si(s2)), ci = {}, nomi = {};
  dopo.forEach(function (f) { ci[f.id] = 1; nomi[f.name + '|' + f.size] = 1; });
  const tolti = prima.filter(function (f) { return !ci[f.id] && !nomi[f.name + '|' + f.size]; });
  const vecchi = conPrefisso('v:' + bib.id + ':');
  for (const k in vecchi) { const l = vecchi[k].filter(function (x) { return !ci[x.id]; }); if (l.length !== vecchi[k].length) scriviAvvisi(bib, k, l); }
  const rich = richiami(bib);
  if (rich.length || (via && tolti.length)) {
    const di = {};
    for (const n in nomi) di[segno(n)] = 1;                       // rimesso per tutti: non si toglie più
    scriviRichiami(bib, rich.filter(function (x) { return !di[x]; }).concat(via ? tolti.map(function (f) { return segno(f.name + '|' + f.size); }) : []));
  }
  r.avvisati = 0;
  if (!tolti.length) return r;
  const chi = chiLegge(bib, tolti), us = conPrefisso('u:' + bib.id + ':'), visti = {};
  tolti.forEach(function (f) {
    (chi[f.id] || []).forEach(function (k) {
      if ((us[k].sl || []).some(function (x) { return x.i === f.id; })) return;
      const l = (leggi('v:' + bib.id + ':' + k) || []).filter(function (x) { return x.id !== f.id; });
      l.push({ id: f.id, n: f.name, z: f.size, st: 'tolto', ts: Date.now() });
      scriviAvvisi(bib, k, l); visti[k] = 1;
    });
  });
  r.avvisati = Object.keys(visti).length;
  return r;
}
function tienimelo(p, bib, io) {
  if (!io.k) return { error: 'solo un lettore può chiederlo' };
  const r = conBlocco(function () {
    const l = leggi('v:' + bib.id + ':' + io.k) || [], x = l.filter(function (y) { return y.id === p.id; })[0];
    if (!x) return { error: 'questo libro non c\'è più tra gli avvisi' };
    if (x.st !== 'tolto') return { ok: true };
    x.st = 'chiesto'; x.ts = Date.now();
    scriviAvvisi(bib, io.k, l);
    return { ok: true, nuovo: x.n };
  });
  if (r.nuovo) avvisaCapo(io.n + ' stava leggendo "' + r.nuovo.replace(/\.\w{2,5}$/, '') + '", che hai tolto da ' + bib.nome + ', e chiede di poterlo tenere.');
  return r;
}
function chiedonoDiTenere(bib) {
  const v = conPrefisso('v:' + bib.id + ':'), r = [];
  for (const k in v) { const u = leggi('u:' + bib.id + ':' + k); if (u) v[k].forEach(function (x) { if (x.st === 'chiesto') r.push({ k: k, n: u.n, id: x.id, f: x.n, z: x.z, ts: x.ts }); }); }
  return r;
}
/* il proprietario lascia (si) o non lascia più (no) un libro a una persona sola */
function tieni(p, bib) {
  const ku = 'u:' + bib.id + ':' + p.k, u = leggi(ku);
  if (!u) return { error: 'questa persona non c\'è più' };
  const l = leggi('v:' + bib.id + ':' + p.k) || [];
  let x = l.filter(function (y) { return y.id === p.id; })[0];
  const gia = (u.sl || []).filter(function (y) { return y.i === p.id; })[0];
  if (!x && !gia) return { error: 'la richiesta non c\'è più' };
  if (!x) { x = { id: p.id, n: gia.n, z: 0 }; l.push(x); }
  u.sl = (u.sl || []).filter(function (y) { return y.i !== p.id; });
  if (p.si) { if (u.sl.length >= 60) return { error: 'questa persona ha già troppi libri lasciati' }; u.sl.push({ i: p.id, n: x.n }); }
  x.st = p.si ? 'si' : 'no'; x.ts = Date.now();
  gemelli(bib, p.k).forEach(function (k) { const v = leggi('u:' + bib.id + ':' + k); v.sl = u.sl; scrivi('u:' + bib.id + ':' + k, v); });   // anche sugli altri suoi dispositivi
  scriviAvvisi(bib, p.k, l);
  return { ok: true };
}

// ---------- libri richiesti dai lettori ----------
function desidera(p, bib, io) {
  const t = pulito(p.titolo, 160), au = pulito(p.autore, 100), m = pulito(p.nota, 300);
  if (t.length < 2) return { error: 'scrivi il titolo del libro' };
  freno('desidera', 30);
  const r = conBlocco(function () {
    const d = conPrefisso('d:' + bib.id + ':');
    let miei = 0;
    for (const k in d) {
      if (d[k].st !== 'attesa' && Date.now() - d[k].ts > 5184e6) { P.deleteProperty('d:' + bib.id + ':' + k); continue; }
      if (d[k].st === 'attesa' && d[k].uid === io.uid) { miei++; if (norma(d[k].t) === norma(t)) return { error: 'lo hai già chiesto' }; }
    }
    if (miei >= 20 || Object.keys(d).length >= 200) return { error: 'ci sono già molte richieste: aspetta una risposta' };
    scrivi('d:' + bib.id + ':' + Utilities.getUuid().slice(0, 13).replace(/-/g, ''), { uid: io.uid, n: io.n, t: t, a: au, m: m, st: 'attesa', ts: Date.now() });
    return { ok: true };
  });
  if (r.ok) avvisa(bib, (io.n || 'Qualcuno') + ' chiede un libro per ' + bib.nome + ': "' + t + '"' + (au ? ' di ' + au : '') + (m ? '\n' + m : ''));
  return r;
}
function desideri(bib, io) {
  const d = conPrefisso('d:' + bib.id + ':'), r = [];
  for (const k in d) if (io.ruolo === 'bibliotecario' ? d[k].st === 'attesa' : d[k].uid === io.uid) r.push({ k: k, n: d[k].n, t: d[k].t, a: d[k].a, m: d[k].m, st: d[k].st, ts: d[k].ts });
  return r.sort(function (a, b) { return b.ts - a.ts; });
}
// ---------- immagini degli autori scelte dal bibliotecario: le vedono tutti ----------
/* m: { autore: 'data:image/...' piccola, indirizzo di Wikipedia, 'sim:nome' di una figura, oppure '' = solo le iniziali } */
function fileAutori(bib) { const it = DriveApp.getFolderById(bib.cartella).getFilesByName(FILE_AUTORI); return it.hasNext() ? it.next() : null; }
function leggiAutori(f) { try { return f ? JSON.parse(f.getBlob().getDataAsString()) : {}; } catch (e) { return {}; } }
function scriviAutore(p, bib) {
  const k = pulito(p.k, 120), u = String(p.u || '');
  if (!k) return { error: 'manca l\'autore' };
  if (u && (u.length > 24000 || !/^(data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+|https:\/\/upload\.wikimedia\.org\/[\w\-.~%\/!$&'()*+,;=:@?]+|sim:[a-z]+)$/.test(u))) return { error: 'questa immagine non va bene' };
  return conBlocco(function () {
    const f = fileAutori(bib), m = leggiAutori(f);
    if (p.via) delete m[k]; else m[k] = u;
    if (Object.keys(m).length > 1500) return { error: 'ci sono già troppe immagini' };
    const s = JSON.stringify(m), v = (leggi('f:' + bib.id) || 0) + 1;
    if (f) f.setContent(s); else DriveApp.getFolderById(bib.cartella).createFile(FILE_AUTORI, s, 'application/json');
    scrivi('f:' + bib.id, v);
    return { ok: true, v: v };
  });
}
// ---------- di cosa parla ogni libro: lo scrive il bibliotecario, lo leggono tutti ----------
/* m: { sigla del nome del libro: trama } */
function fileTrame(bib) { const it = DriveApp.getFolderById(bib.cartella).getFilesByName(FILE_TRAME); return it.hasNext() ? it.next() : null; }
function scriviTrame(p, bib) {
  const l = (Array.isArray(p.tr) ? p.tr : []).slice(0, 60);
  if (!l.length) return { error: 'manca la trama' };
  return conBlocco(function () {
    const f = fileTrame(bib), m = leggiAutori(f);
    l.forEach(function (x) {
      const k = pulito(x && x.k, 40), t = String(x && x.t || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, 1600);
      if (/^[a-z0-9]{4,40}$/.test(k)) { if (t) m[k] = t; else delete m[k]; }
    });
    if (Object.keys(m).length > 3000) return { error: 'ci sono già troppe trame' };
    const s = JSON.stringify(m), v = (leggi('h:' + bib.id) || 0) + 1;
    if (f) f.setContent(s); else DriveApp.getFolderById(bib.cartella).createFile(FILE_TRAME, s, 'application/json');
    scrivi('h:' + bib.id, v);
    return { ok: true, v: v };
  });
}
// ---------- libri miei mostrati solo ad alcuni ----------
function quantiSono(bib) { const us = conPrefisso('u:' + bib.id + ':'), v = {}; for (const k in us) v[us[k].uid] = 1; return Object.keys(v).length; }
function lasciatiA(bib) {
  const us = conPrefisso('u:' + bib.id + ':'), r = {};
  for (const k in us) (us[k].sl || []).forEach(function (x) { const l = r[x.i] = r[x.i] || []; if (!l.some(function (y) { return y.u === us[k].uid; })) l.push({ u: us[k].uid, n: us[k].n }); });
  return r;
}
/* aggiunge (o toglie) un libro a una persona, su tutti i suoi dispositivi */
function daiLibro(bib, us, uid, id, nome, si) {
  for (const k in us) {
    if (us[k].uid !== uid) continue;
    const l = (us[k].sl || []).filter(function (x) { return x.i !== id; });
    if (si) { if (l.length >= 60) throw new Error(us[k].n + ' ha già troppi libri solo suoi'); l.push({ i: id, n: nome }); }
    us[k].sl = l; scrivi('u:' + bib.id + ':' + k, us[k]);
  }
}
function falloVedere(p, bib) {
  const f = libro(p.id, bib, { capo: true, sl: [] }), us = conPrefisso('u:' + bib.id + ':'), chi = (Array.isArray(p.per) ? p.per : []).map(String), visti = {};
  if (scelte(bib).priv.indexOf(f.getId()) < 0 && chi.length) return { error: 'prima il libro deve essere «Solo mio»' };
  for (const k in us) {
    const u = us[k].uid;
    if (visti[u]) continue;
    visti[u] = 1;
    const ha = (us[k].sl || []).some(function (x) { return x.i === f.getId(); }), si = chi.indexOf(u) >= 0;
    if (ha !== si) daiLibro(bib, us, u, f.getId(), f.getName(), si);
  }
  return { ok: true, q: lasciatiA(bib)[f.getId()] || [] };
}
// ---------- consigli ----------
/* w:<bib>:<k> = { per: persona o 'tutti', i: libro, m: messaggio, ts }     y:<bib>:<k> = quello che chi legge chiede o consiglia al bibliotecario */
function consigliPer(bib, uid) {
  const w = conPrefisso('w:' + bib.id + ':'), r = [];
  for (const k in w) if (w[k].per === 'tutti' || w[k].per === uid) r.push({ k: k, i: w[k].i, m: w[k].m, ts: w[k].ts, da: w[k].da || '' });
  return r.sort(function (a, b) { return b.ts - a.ts; }).slice(0, 30);
}
function richiesteConsigli(bib) {
  const y = conPrefisso('y:' + bib.id + ':'), r = [];
  for (const k in y) r.push({ k: k, u: y[k].uid, n: y[k].n, i: y[k].i || '', t: y[k].t || '', m: y[k].m, ts: y[k].ts });
  return r.sort(function (a, b) { return a.ts - b.ts; });
}
function nuovaK() { return Utilities.getUuid().slice(0, 13).replace(/-/g, ''); }
function consigliami(p, bib, io) {
  const m = pulito(p.m, 300), q = 'y:' + bib.id + ':';
  if (io.capo) return { error: 'il bibliotecario sei tu' };
  freno('consigliami', 40);
  conBlocco(function () {
    const y = conPrefisso(q);
    for (const k in y) if (y[k].uid === io.uid && !y[k].i) P.deleteProperty(q + k);      // vale l'ultima richiesta
    if (Object.keys(y).length >= 150) throw new Error('ci sono già molte richieste: riprova più avanti');
    scrivi(q + nuovaK(), { uid: io.uid, n: io.n, m: m, ts: Date.now() });
  });
  avvisaCapo(io.n + ' ti chiede un consiglio su cosa leggere, da ' + bib.nome + (m ? ':\n"' + m + '"' : '.'));
  return { ok: true };
}
function segnala(p, bib, io) {
  if (io.capo) return { error: 'il bibliotecario sei tu' };
  const f = libro(p.id, bib, io), m = pulito(p.m, 300), t = pulito(p.titolo, 160) || f.getName().replace(/\.\w{2,5}$/, ''), q = 'y:' + bib.id + ':';
  freno('consigliami', 40);
  const r = conBlocco(function () {
    const y = conPrefisso(q);
    let miei = 0;
    for (const k in y) if (y[k].uid === io.uid && y[k].i) { miei++; if (y[k].i === f.getId()) return { error: 'lo hai già consigliato' }; }
    if (miei >= 5 || Object.keys(y).length >= 150) return { error: 'ne hai già consigliati altri: aspetta una risposta' };
    scrivi(q + nuovaK(), { uid: io.uid, n: io.n, i: f.getId(), t: t, m: m, ts: Date.now() });
    return { ok: true };
  });
  if (r.ok) avvisaCapo(io.n + ' consiglia un libro di ' + bib.nome + ': "' + t + '"' + (m ? '\n"' + m + '"' : ''));
  return r;
}
function consiglia(p, bib, io) {
  const f = libro(p.id, bib, { capo: true, sl: [] }), id = f.getId(), sc = scelte(bib), us = conPrefisso('u:' + bib.id + ':'), q = 'w:' + bib.id + ':', w = conPrefisso(q);
  const libero = visibile({ id: id, name: f.getName() }, sc, NESSUNO), tutti = p.per === 'tutti', ci = {};
  if (tutti && !libero) return { error: 'questo libro lo vedi solo tu: scegli le persone, oppure mettilo per tutti' };
  for (const k in us) ci[us[k].uid] = us[k];
  const chi = tutti ? ['tutti'] : (Array.isArray(p.per) ? p.per : []).map(String).filter(function (u) { return ci[u]; });
  if (!chi.length) return { error: 'scegli almeno una persona' };
  for (const k in w) if (Date.now() - w[k].ts > 1555e7 || (w[k].i === id && chi.indexOf(w[k].per) >= 0)) { P.deleteProperty(q + k); delete w[k]; }   // dopo sei mesi non serve più
  const vive = Object.keys(w).sort(function (a, b) { return w[a].ts - w[b].ts; });
  while (vive.length + chi.length > 300) P.deleteProperty(q + vive.shift());
  chi.forEach(function (u) {
    if (!tutti && !libero && !(ci[u].sl || []).some(function (x) { return x.i === id; })) daiLibro(bib, us, u, id, f.getName(), true);
    const x = { per: u, i: id, m: pulito(p.m, 300), ts: Date.now() };
    if (p.da) x.da = nomeLettore(p.da);                                       // l'idea è di un altro lettore
    scrivi(q + nuovaK(), x);
  });
  if (p.k) P.deleteProperty('y:' + bib.id + ':' + p.k);
  return { ok: true, n: chi.length, q: lasciatiA(bib)[id] || [] };
}
function radici(sc, bib) { return sc.cartelle.length ? sc.cartelle : [bib.cartella]; }
function nomiCartelle(sc, bib) {
  return radici(sc, bib).map(function (id) { try { return { id: id, nome: DriveApp.getFolderById(id).getName() }; } catch (e) { return { id: id, nome: '(cartella non trovata)' }; } });
}
function cartelle(p, bib) {
  const c = p.id ? DriveApp.getFolderById(p.id) : DriveApp.getRootFolder(), r = [], ds = c.getFolders(), radice = DriveApp.getRootFolder().getId();
  while (ds.hasNext() && r.length < 400) { const d = ds.next(); r.push({ id: d.getId(), nome: d.getName() }); }
  r.sort(function (a, b) { return a.nome.toLowerCase() < b.nome.toLowerCase() ? -1 : 1; });
  let su = '';
  if (c.getId() !== radice) { const ps = c.getParents(); su = ps.hasNext() ? ps.next().getId() : radice; }
  return { id: c.getId(), nome: c.getId() === radice ? 'Il mio Drive' : c.getName(), su: su, figli: r, radice: c.getId() === radice };
}
function tuttiFile(bib, sc) {
  const files = [], visti = {};
  radici(sc, bib).forEach(function (id) { try { raccogli(DriveApp.getFolderById(id), files, visti, ''); } catch (e) {} });
  return files;
}
function visibile(f, sc, io) {
  if (io.sl && io.sl.indexOf(f.id) >= 0) return true;           // lasciato a questa persona
  if (sc.nasc.indexOf(f.id) >= 0) return false;
  if (sc.priv.indexOf(f.id) >= 0) return io.capo;              // libri personali del proprietario
  if (LIBRO.test(f.name) || sc.doc === 'tutti') return true;
  return sc.mostra.indexOf(f.id) >= 0;
}
function dentro(oggetto, cartelle) {
  const it = oggetto.getParents();
  while (it.hasNext()) { const par = it.next(); if (cartelle.indexOf(par.getId()) >= 0 || dentro(par, cartelle)) return true; }
  return false;
}
function libro(id, bib, io) {
  const f = DriveApp.getFileById(id), sc = scelte(bib);
  if (io.sl && io.sl.indexOf(f.getId()) >= 0 && EBOOK.test(f.getName()) && !f.isTrashed()) return f;
  if (!EBOOK.test(f.getName()) || !dentro(f, radici(sc, bib)) || !visibile({ id: f.getId(), name: f.getName() }, sc, io)) throw new Error('questo file non è un libro della biblioteca');
  return f;
}
function raccogli(cartella, files, visti, dove) {
  if (visti[cartella.getId()]) return;
  visti[cartella.getId()] = 1;
  const qui = dove ? dove + ' / ' + cartella.getName() : cartella.getName();
  const fs = cartella.getFiles();
  while (fs.hasNext()) { const f = fs.next(); if (EBOOK.test(f.getName()) && !visti[f.getId()]) { visti[f.getId()] = 1; files.push({ id: f.getId(), name: f.getName(), size: f.getSize(), d: qui, c: cartella.getId() }); } }
  const ds = cartella.getFolders();
  while (ds.hasNext()) raccogli(ds.next(), files, visti, qui);
}

// ---------- inviti: fanno entrare una persona sola entro 7 giorni, oppure un certo numero di persone, oppure tutti fino a una certa data ----------
function invita(p, bib, io) {
  const f = p.id ? libro(p.id, bib, io) : null, c = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').slice(0, 40), ora = Date.now();
  return conBlocco(function () {
    const vecchi = conPrefisso('i:' + bib.id + ':');
    let vivi = 0;
    for (const k in vecchi) if (vecchi[k].f < ora) P.deleteProperty('i:' + bib.id + ':' + k); else vivi++;
    if (vivi >= 60) return { error: 'ci sono già troppi inviti aperti: aspetta che scadano' };
    const i = { da: nomeLettore(p.da), k: f ? f.getName() + '|' + f.getSize() : '', f: ora + 6048e5 };
    const quante = Math.floor(Number(p.quante) || 0), fino = Math.floor(Number(p.fino) || 0);
    if (quante > 0) { i.m = Math.min(quante, 500); i.f = ora + 30 * 864e5; }       // si chiude dopo tante persone (o dopo 30 giorni)
    else if (p.fino !== undefined) {                                               // aperto a tutti fino alla scadenza
      if (!(fino > ora)) return { error: 'la scadenza è già passata' };
      i.m = 0; i.f = Math.min(fino, ora + 366 * 864e5);
    }
    scrivi('i:' + bib.id + ':' + impronta(c), i);
    return { ok: true, c: c };
  });
}
function inviti(bib) {
  const i = conPrefisso('i:' + bib.id + ':'), r = [];
  for (const k in i) if (i[k].f > Date.now()) r.push({ k: k, da: i[k].da, b: String(i[k].k || '').split('|')[0], f: i[k].f, m: i[k].m === undefined ? 1 : i[k].m, u: i[k].u || 0 });
  return r;
}
/* per ogni lettore: ultima lettura e quanti libri ha finito o sta leggendo. I titoli non si dicono. */
function attivita(bib) {
  const p = leggiProgresso(bib), r = {}, di = function (u) { return r[u] || (r[u] = { u: 0, f: 0, l: 0 }); };
  for (const k in p) {
    const i = k.indexOf('||');
    if (i <= 0 || k.indexOf('@@') >= 0) continue;
    const uid = k.slice(0, i), s = di(uid), x = p[k], fl = p['f@@' + uid + '@@' + k.slice(i + 2)] || {};
    s.u = Math.max(s.u, x.last || 0);
    if (fl.done === 1 || (fl.done !== 0 && (x.pct || 0) >= 0.97)) s.f++; else if ((x.pct || 0) > 0) s.l++;
  }
  return r;
}
function vediInvito(p, bib) {
  const i = leggi('i:' + bib.id + ':' + impronta(p.c));
  return i && i.f > Date.now() ? { ok: true, da: i.da, nome: bib.nome, desc: bib.desc, k: i.k, l: bib.id } : { ok: false, nome: bib.nome };
}
function accetta(p, bib) {
  if (String(p.t || '').length < 24) return { error: 'chiave mancante' };
  const n = nomeLettore(p.n), ki = 'i:' + bib.id + ':' + impronta(p.c);
  if (n.length < 2) return { error: 'scrivi il tuo nome' };
  const r = conBlocco(function () {
    const i = leggi(ki);
    if (!i || i.f < Date.now()) return { error: 'questo invito è già stato usato o è scaduto: chiedine un altro' };
    const uid = uidDi(n), prima = riconosci(bib, impronta(p.t), p.d, uid);
    if (!prima && nomePreso(bib, uid)) return { stato: 'esiste' };
    const e = entra(bib, impronta(p.t), n, prima, p.d);
    i.u = (i.u || 0) + 1;
    if (i.m === 0 || i.u < (i.m || 1)) scrivi(ki, i); else P.deleteProperty(ki);
    return { ok: true, l: bib.id, nome: bib.nome, desc: bib.desc, ruolo: e.ruolo, uid: uid, n: e.n, k: i.k };
  });
  if (r.ok) avvisa(bib, n + ' è entrato in ' + bib.nome + ' con un invito.');
  return r;
}
function carica(b, bib, io) {
  const name = pulito(b.name, 200);
  if (!EBOOK.test(name)) return { error: 'questo tipo di file non è un ebook' };
  const sc = scelte(bib), cart = DriveApp.getFolderById(radici(sc, bib).indexOf(bib.cartella) >= 0 ? bib.cartella : radici(sc, bib)[0]), bytes = Utilities.base64Decode(b.data), it = cart.getFilesByName(name);
  while (it.hasNext()) { const f = it.next(); if (f.getSize() === bytes.length) return { ok: true, existed: true, id: f.getId(), name: name, size: bytes.length }; }
  const nuovo = cart.createFile(Utilities.newBlob(bytes, 'application/epub+zip', name));
  const mio = !!b.priv && io.capo;
  if (mio || !LIBRO.test(name)) conBlocco(function () {   // un documento aggiunto apposta si vede; un libro personale lo vede solo il proprietario
    const s2 = scelte(bib);
    if (mio) s2.priv.push(nuovo.getId());
    else if (s2.doc !== 'tutti') s2.mostra.push(nuovo.getId());
    scegli(s2, bib);
  });
  return { ok: true, id: nuovo.getId(), name: name, size: bytes.length };
}
function copertina(id, bib, io) {
  const f = libro(id, bib, io);
  if (!/\.epub$/i.test(f.getName())) return { none: true };
  const blobs = Utilities.unzip(f.getBlob().setContentType('application/zip'));
  const by = {};
  blobs.forEach(function (b) { by[b.getName()] = b; });
  let img = null, meta = {};
  try {
    const cont = by['META-INF/container.xml'].getDataAsString();
    const opfPath = /full-path="([^"]+)"/.exec(cont)[1];
    const opf = by[opfPath].getDataAsString();
    const dir = opfPath.indexOf('/') >= 0 ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
    const tg = function (n) { const m = new RegExp('<dc:' + n + '\\b[^>]*>([\\s\\S]*?)</dc:' + n + '>', 'i').exec(opf); return m ? m[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/\s+/g, ' ').trim() : ''; };
    meta = { title: tg('title'), author: tg('creator') };
    const items = opf.match(/<item\b[^>]*>/g) || [];
    const attr = function (t, n) { const m = new RegExp('\\b' + n + '="([^"]*)"').exec(t); return m ? m[1] : ''; };
    let href = '';
    items.forEach(function (t) { if (/cover-image/.test(attr(t, 'properties'))) href = attr(t, 'href'); });
    if (!href) {
      const m = /<meta[^>]*name="cover"[^>]*content="([^"]+)"/.exec(opf) || /<meta[^>]*content="([^"]+)"[^>]*name="cover"/.exec(opf);
      if (m) items.forEach(function (t) { if (attr(t, 'id') === m[1]) href = attr(t, 'href'); });
    }
    if (!href) {
      items.forEach(function (t) {
        if (!href && /^image\//.test(attr(t, 'media-type')) && /cover|copertina/i.test(attr(t, 'href'))) href = attr(t, 'href');
      });
    }
    if (href) {
      let h = decodeURIComponent(href);
      img = by[dir + h] || by[h];
      if (!img) blobs.forEach(function (b) { if (!img && b.getName().slice(-h.replace(/^(\.\.\/)+/, '').length) === h.replace(/^(\.\.\/)+/, '')) img = b; });
    }
  } catch (e) {}
  if (!img) return { none: true, title: meta.title, author: meta.author };
  const bytes = img.getBytes();
  if (bytes.length > 3000000) return { none: true, title: meta.title, author: meta.author };
  return { mime: img.getContentType() || 'image/jpeg', data: Utilities.base64Encode(bytes), title: meta.title, author: meta.author };
}

function modificaMeta(b, bib, io) {
  const f = libro(b.id, bib, io);
  if (!/\.epub$/i.test(f.getName())) return { error: 'si possono modificare solo gli EPUB' };
  const blobs = Utilities.unzip(f.getBlob().setContentType('application/zip'));
  const by = {};
  blobs.forEach(function (x, i) { by[x.getName()] = i; });
  const cont = blobs[by['META-INF/container.xml']].getDataAsString();
  const opfPath = /full-path="([^"]+)"/.exec(cont)[1];
  const opfIdx = by[opfPath];
  let opf = blobs[opfIdx].getDataAsString();
  const esc = function (v) { return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  const setTag = function (tag, val) {
    const re = new RegExp('(<dc:' + tag + '\\b[^>]*>)[\\s\\S]*?(</dc:' + tag + '>)', 'i');
    if (re.test(opf)) opf = opf.replace(re, function (m, a, c) { return a + esc(val) + c; });
    else opf = opf.replace(/(<metadata\b[^>]*>)/i, function (m) { return m + '<dc:' + tag + '>' + esc(val) + '</dc:' + tag + '>'; });
  };
  if (b.title) setTag('title', b.title);
  if (b.author) setTag('creator', b.author);
  const first = [], rest = [];
  blobs.forEach(function (x, i) {
    const y = i === opfIdx ? Utilities.newBlob(opf, 'application/xml', opfPath) : x;
    (x.getName() === 'mimetype' ? first : rest).push(y);
  });
  const zip = Utilities.zip(first.concat(rest), f.getName());
  zip.setContentType('application/epub+zip');
  const ps = f.getParents(), nuovo = (ps.hasNext() ? ps.next() : DriveApp.getFolderById(bib.cartella)).createFile(zip);
  eredita(bib, f.getId(), nuovo.getId());
  f.setTrashed(true);
  return { ok: true, id: nuovo.getId(), name: nuovo.getName(), size: nuovo.getSize() };
}

function eredita(bib, v, n) {
  conBlocco(function () {   // il file nuovo eredita dal vecchio: nascosto, personale, mostrato, lasciato a qualcuno
    const s = scelte(bib), cambia = function (l) { return l.map(function (x) { return x === v ? n : x; }); };
    if (s.nasc.concat(s.priv, s.mostra).indexOf(v) >= 0) { s.nasc = cambia(s.nasc); s.priv = cambia(s.priv); s.mostra = cambia(s.mostra); scegli(s, bib); }
    const ar = leggi('a:' + bib.id + ':' + v);
    if (ar) { scrivi('a:' + bib.id + ':' + n, ar); P.deleteProperty('a:' + bib.id + ':' + v); }
    const us = conPrefisso('u:' + bib.id + ':');
    for (const k in us) if ((us[k].sl || []).some(function (x) { return x.i === v; })) { us[k].sl.forEach(function (x) { if (x.i === v) x.i = n; }); scrivi('u:' + bib.id + ':' + k, us[k]); }
    ['w:', 'y:'].forEach(function (q) {
      const c = conPrefisso(q + bib.id + ':');
      for (const k in c) if (c[k].i === v) { c[k].i = n; scrivi(q + bib.id + ':' + k, c[k]); }
    });
  });
}

// ---------- le trame dentro i libri, quando sono pochi: lo fa Google, anche a telefono spento ----------
/* lb: [{ id, x: trama }]. Ogni libro si riscrive cambiando solo la sua scheda (dc:description); il resto si copia com'è.
   Quello che non riesce torna indietro in "no" e lo fa Biblessia. */
function trameDentro(p, bib, io) {
  const l = (Array.isArray(p.lb) ? p.lb : []).slice(0, 10), t0 = Date.now(), fatti = [], no = [];
  if (!l.length) return { error: 'manca il libro' };
  l.forEach(function (x) {
    const id = String(x && x.id || ''), tr = String(x && x.x || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, 1600);
    if (Date.now() - t0 > 200000 || !tr) { no.push(id); return; }      // Google ferma tutto a 6 minuti: meglio smettere prima
    try { fatti.push(tramaDentro(id, tr, bib, io)); } catch (e) { no.push(id); }
  });
  return { ok: true, fatti: fatti, no: no };
}
function tramaDentro(id, tr, bib, io) {
  const f = libro(id, bib, io), nome = f.getName(), vecchio = nome + '|' + f.getSize();
  if (!/\.epub$/i.test(nome) || f.getSize() > 6e6) throw new Error('troppo grande');
  const apri = function (b) { const r = {}; Utilities.unzip(b.setContentType('application/zip')).forEach(function (x) { r[x.getName()] = x; }); return r; };
  const prima = apri(f.getBlob()), via = /full-path\s*=\s*["']([^"']+)["']/.exec(prima['META-INF/container.xml'].getDataAsString())[1], opf = prima[via].getDataAsString();
  const nuova = schedaConTrama(opf, tr);
  if (!nuova) return { v: id, id: id, name: nome, size: f.getSize() };      // c'è già
  XmlService.parse(nuova.replace(/^\uFEFF/, ''));      // se non è scritta bene si ferma qui
  const bytes = cambiaNelloZip(f.getBlob().getBytes(), via, Utilities.newBlob(nuova).getBytes()), dopo = apri(Utilities.newBlob(bytes, 'application/zip', nome));
  if (Object.keys(dopo).sort().join('\n') !== Object.keys(prima).sort().join('\n') || dopo[via].getDataAsString() !== nuova) throw new Error('il controllo non torna');
  if (bytes.length === f.getSize()) throw new Error('stessa grandezza');      // i segni di lettura distinguono i libri dalla grandezza
  const ps = f.getParents(), n = (ps.hasNext() ? ps.next() : DriveApp.getFolderById(bib.cartella)).createFile(Utilities.newBlob(bytes, 'application/epub+zip', nome));
  if (f.isTrashed()) { n.setTrashed(true); throw new Error('il libro non c\'è più'); }
  eredita(bib, id, n.getId());
  copiaSegni(bib, vecchio, nome + '|' + n.getSize());
  f.setTrashed(true);
  return { v: id, id: n.getId(), name: nome, size: n.getSize() };
}
/* la scheda con la trama nuova; '' se è già quella */
function schedaConTrama(opf, tr) {
  if (/^\s*(\uFEFF)?<\?xml[^>]*encoding\s*=\s*["'](?!utf-?8)/i.test(opf)) throw new Error('non è in UTF-8');
  const testa = (/<(?:\w+:)?package\b[^>]*>/.exec(opf) || [''])[0] + (/<(?:\w+:)?metadata\b[^>]*>/.exec(opf) || [''])[0];
  const q = /xmlns:(\w+)\s*=\s*["']http:\/\/purl\.org\/dc\/elements\/1\.1\/["']/.exec(testa), fine = opf.search(/<\/(?:\w+:)?metadata\s*>/);
  if (!q || fine < 0) throw new Error('scheda non riconosciuta');
  const esc = function (v) { return v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }, tag = q[1] + ':description';
  const re = new RegExp('<' + tag + '(\\s[^>]*?)?(?:/>|>([\\s\\S]*?)</' + tag + '\\s*>)', 'g'), ci = [];
  let m; while ((m = re.exec(opf))) ci.push(m);
  const liscio = function (s) { return s.replace(/\s+/g, ' ').trim(); };
  if (ci.length === 1 && liscio(ci[0][2] || '') === liscio(esc(tr))) return '';
  const id = ci.length ? /\sid\s*=\s*("[^"]*"|'[^']*')/.exec(ci[0][1] || '') : null, riga = '<' + tag + (id ? ' id=' + id[1] : '') + '>' + esc(tr) + '</' + tag + '>';
  if (!ci.length) return opf.slice(0, fine) + riga + '\n' + opf.slice(fine);
  let primo = true;
  return opf.replace(re, function () { if (primo) { primo = false; return riga; } return ''; });
}
/* cambia un solo file dentro l'EPUB e lascia gli altri byte per byte: "mimetype" resta per primo e non compresso, come vogliono i lettori */
function cambiaNelloZip(b, nome, dati) {
  const u = function (i) { return b[i] & 255; }, u2 = function (i) { return u(i) | u(i + 1) << 8; }, u4 = function (i) { return (u2(i) | u2(i + 2) << 16) >>> 0; };
  const s1 = function (x) { x &= 255; return x > 127 ? x - 256 : x; }, m2 = function (x) { return [s1(x), s1(x >>> 8)]; }, m4 = function (x) { return m2(x).concat(m2(x >>> 16)); };
  let e = b.length - 22;
  while (e >= 0 && e > b.length - 66000 && u4(e) !== 0x06054b50) e--;
  if (e < 0 || u4(e) !== 0x06054b50) throw new Error('zip non riconosciuto');
  const quanti = u2(e + 10), inizio = u4(e + 16), voci = [];
  if (quanti === 65535 || inizio === 0xffffffff) throw new Error('zip troppo grande');
  let i = inizio;
  for (let k = 0; k < quanti; k++) {
    if (u4(i) !== 0x02014b50) throw new Error('zip rovinato');
    const lu = 46 + u2(i + 28) + u2(i + 30) + u2(i + 32), n = Utilities.newBlob(b.slice(i + 46, i + 46 + u2(i + 28))).getDataAsString();
    voci.push({ i: i, lu: lu, n: n, da: u4(i + 42) }); i += lu;
  }
  const qui = voci.filter(function (v) { return v.n === nome; });
  if (qui.length !== 1 || u4(qui[0].da) !== 0x04034b50) throw new Error('scheda non trovata');
  const v = qui[0], ln = u2(v.i + 28), dopo = voci.reduce(function (a, x) { return x.da > v.da && x.da < a ? x.da : a; }, inizio);
  let crc = -1;
  for (let k = 0; k < dati.length; k++) { crc ^= dati[k] & 255; for (let z = 0; z < 8; z++) crc = crc >>> 1 ^ (crc & 1 ? 0xedb88320 : 0); }
  crc = (crc ^ -1) >>> 0;
  const flag = u2(v.i + 8) & 0x800, ora = b.slice(v.i + 12, v.i + 16), nb = b.slice(v.i + 46, v.i + 46 + ln), mis = m4(crc).concat(m4(dati.length), m4(dati.length));
  const pezzo = m4(0x04034b50).concat(m2(20), m2(flag), m2(0), ora, mis, m2(ln), m2(0), nb, dati), sposta = pezzo.length - (dopo - v.da);
  let indice = [];
  voci.forEach(function (x) {
    const r = b.slice(x.i, x.i + x.lu);
    const metti = function (dove, q) { for (let k = 0; k < q.length; k++) r[dove + k] = q[k]; };
    if (x === v) { metti(8, m2(flag)); metti(10, m2(0)); metti(16, mis); }
    else if (x.da > v.da) metti(42, m4(x.da + sposta));
    indice = indice.concat(r);
  });
  const coda = b.slice(e), im = m4(indice.length).concat(m4(inizio + sposta));
  for (let k = 0; k < im.length; k++) coda[12 + k] = im[k];
  return b.slice(0, v.da).concat(pezzo, b.slice(dopo, inizio), indice, coda);
}
/* i segni di lettura di tutti valgono anche per il file nuovo: il testo è lo stesso */
function copiaSegni(bib, vecchio, nuovo) {
  conBlocco(function () {
    const f = fileProgresso(bib);
    if (!f) return;
    const prog = JSON.parse(f.getBlob().getDataAsString());
    let n = 0;
    for (const k in prog) {
      const i = k.indexOf(vecchio), d = k.slice(i + vecchio.length);
      if (i < 1 || !/(\|\||@@|~)$/.test(k.slice(0, i)) || (d && d.indexOf('@@') !== 0)) continue;
      const q = k.slice(0, i) + nuovo + d;
      if (!prog[q]) { prog[q] = prog[k]; n++; }
    }
    if (n) f.setContent(JSON.stringify(prog));
  });
}

// ---------- segni di lettura, preferiti, citazioni (q@@), sottolineature (h@@) ----------
function fileProgresso(bib) {
  const it = DriveApp.getFolderById(bib.cartella).getFilesByName(FILE_PROGRESSO);
  return it.hasNext() ? it.next() : null;
}
function leggiProgresso(bib) {
  const f = fileProgresso(bib);
  if (!f) return {};
  try { return JSON.parse(f.getBlob().getDataAsString()); } catch (e) { return {}; }
}
function diChi(k) {
  const m = /^(?:f|q|h)@@([^@|]+)@@/.exec(k) || /^([^@|]+)\|\|/.exec(k);
  return m ? m[1] : null;
}
// Le sottolineature personali escono solo verso chi le ha fatte.
function visibili(prog, io, me) {
  const mio = io.capo ? String(me || '') : io.uid, r = {};
  for (const k in prog) {
    const v = prog[k], suo = diChi(k);
    if (suo === null) continue;
    if (k.indexOf('q@@') === 0) r[k] = v;
    else if (k.indexOf('h@@') === 0) {
      if (suo === mio || v.pub) r[k] = v;
      else if (v.era) r[k] = { n: v.n, t: '', del: 1, last: v.last };
    } else if (io.capo || suo === mio) r[k] = v;
  }
  return r;
}
/* tempo passato in Biblessia: un solo conto per tutta la biblioteca. Chi l'ha passato non si scrive da nessuna parte. */
function contaTempo(p, bib) {
  return conBlocco(function () {
    const t = leggi('t:' + bib.id) || { tot: 0, g: {} }, ora = Date.now();
    Object.keys(p.g || {}).slice(0, 10).forEach(function (d) {
      const s = Math.min(Math.round(Number(p.g[d]) || 0), 86400);
      if (!/^\d{4}-\d\d-\d\d$/.test(d) || !(s > 0) || !(Math.abs(new Date(d).getTime() - ora) < 40 * 864e5)) return;
      t.tot += s; t.g[d] = (t.g[d] || 0) + s;
    });
    Object.keys(t.g).sort().slice(0, -60).forEach(function (d) { delete t.g[d]; });
    scrivi('t:' + bib.id, t);
    return { ok: true };
  });
}
function salvaProgresso(p, bib, io) {
  return conBlocco(function () {
    const f = fileProgresso(bib);
    let prog = {};
    if (f) prog = JSON.parse(f.getBlob().getDataAsString());      // se è rovinato ci si ferma: non si sovrascrive
    for (const k in prog) if (k.indexOf('@@~tempo~') > 0) delete prog[k];      // i vecchi tempi per persona si cancellano
    let n = 0;
    for (const k in p.items) {
      if (k.indexOf('@@~tempo~') > 0) continue;
      if (++n > 1000 || k.length > 500) break;
      const v = p.items[k], suo = diChi(k), old = prog[k];
      if (suo === null || !v || typeof v !== 'object' || JSON.stringify(v).length > 6000) continue;
      if (!io.capo && suo !== io.uid) {
        // un bibliotecario può togliere le citazioni e le sottolineature condivise dagli altri, nient'altro
        if (io.ruolo !== 'bibliotecario' || !v.del || !old || !(k.indexOf('q@@') === 0 || (k.indexOf('h@@') === 0 && old.pub))) continue;
        prog[k] = Object.assign({}, old, { t: '', del: 1, last: Math.max(Number(v.last) || 0, (old.last || 0) + 1) });
        continue;
      }
      if (old && !((v.last || 0) > (old.last || 0))) continue;
      if (!io.capo) v.n = io.n;
      if (k.indexOf('h@@') === 0 && (v.pub || (old && (old.pub || old.era)))) v.era = 1;
      prog[k] = v;
    }
    const s = JSON.stringify(prog);
    if (f) f.setContent(s); else DriveApp.getFolderById(bib.cartella).createFile(FILE_PROGRESSO, s, 'application/json');
    return { ok: true };
  });
}
