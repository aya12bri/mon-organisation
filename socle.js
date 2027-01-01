/* Socle du site : données gardées dans le navigateur, et connexion directe à Google. La synchronisation, si on la demande, passe par un serveur qui ne voit que du texte chiffré. */
window.socle = (() => {
  const KEY = 'mo-donnees', ID = window.CONFIG?.GOOGLE_ID || '', COL = ['items', 'cours', 'espaces', 'buts', 'formations', 'visions', 'groupes', 'gp', 'gm'];
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY)) || {}; COL.forEach(c => { d[c] ??= {}; }); return d; } catch { return Object.fromEntries(COL.map(c => [c, {}])); } };
  const write = d => { sync.avant(); localStorage.setItem(KEY, JSON.stringify(d)); sync.tap(); };
  const subs = [], send = ([c, f]) => { const d = read()[c] || {}; f({ docs: Object.entries(d).map(([id, v]) => ({ id, data: () => v })), metadata: { fromCache: false } }); };
  const fire = c => subs.filter(s => !c || s[0] === c).forEach(send);
  addEventListener('storage', e => { if (e.key === KEY) fire(); else if (/^org-(nom|av|sea)$/.test(e.key || '')) sync.recu(); });
  const db = {
    collection: c => ({ onSnapshot(f, err) { const s = [c, f]; subs.push(s); setTimeout(() => { try { send(s); } catch (e) { err?.(e); } }); } }),
    doc(p) { const [c, id] = p.split('/'), edit = async fn => { const d = read(); fn(d[c]); write(d); fire(c); }; return { set: v => edit(o => { o[id] = v; }), delete: () => edit(o => { delete o[id]; }) }; }
  };

  /* Synchronisation entre appareils. Un secret, connu des seuls appareils reliés, donne l'adresse et la clé de chiffrement.
     Le serveur ne reçoit que du texte chiffré. Chaque élément garde sa date : la modification la plus récente gagne. */
  const sync = (() => {
    const RK = ['nom', 'av', 'sea', 'budget', 'ignc', 'skip'], URLS = (window.CONFIG?.RAPPELS || '') + '/synchro', E = new TextEncoder();
    const L = [], dire = (r = false) => L.forEach(f => f(r)), hash = t => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return 4294967296 * (2097151 & b) + (a >>> 0) || 1; };
    const b64 = u => { let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(t); }, flux = async (u, T) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
    const sha = async t => new Uint8Array(await crypto.subtle.digest('SHA-256', E.encode(t))), cles = async x => ({ id: [...await sha('adresse:' + x)].slice(0, 24).map(b => b.toString(16).padStart(2, '0')).join(''), k: await crypto.subtle.importKey('raw', await sha('cle:' + x), 'AES-GCM', false, ['encrypt', 'decrypt']) });
    async function ferme(k, o) { let u = E.encode(JSON.stringify(o)), z = 0; if (window.CompressionStream && window.DecompressionStream) { u = await flux(u, new CompressionStream('gzip')); z = 1; } const p = new Uint8Array(u.length + 1), iv = crypto.getRandomValues(new Uint8Array(12)); p[0] = z; p.set(u, 1); const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, p)), r = new Uint8Array(12 + c.length); r.set(iv); r.set(c, 12); return b64(r); }
    async function ouvre(k, t) { const r = Uint8Array.from(atob(t), c => c.charCodeAt(0)), p = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: r.subarray(0, 12) }, k, r.subarray(12))); let u = p.subarray(1); if (p[0]) u = await flux(u, new DecompressionStream('gzip')); return JSON.parse(new TextDecoder().decode(u)); }
    async function appel(m, id, b, q = '') { let r; try { r = await fetch(URLS + q, { method: m, headers: { Authorization: 'Bearer ' + id, ...(b ? { 'Content-Type': 'application/json' } : {}) }, ...(b ? { body: JSON.stringify(b) } : {}) }); } catch { throw 'reseau'; } if (r.status === 404) throw 'inconnu'; if (r.status === 409) return null; if (r.status === 413) throw 'plein'; if (!r.ok) throw 'reseau'; return r.json(); }
    /* espace personnel : tout, sauf les projets de groupe qui ont chacun leur espace */
    const PERSO = COL.filter(c => c !== 'gp' && c !== 'gm'), parle = k => { const i = k.indexOf('/'); return [k.slice(0, i), k.slice(i + 1)]; }, bonId = id => /^[\w.~:@+-]{1,200}$/.test(id) && id !== '__proto__';
    const moiA = {
      lire() { const o = new Map(), d = read(); for (const c of PERSO) for (const [id, v] of Object.entries(d[c])) o.set(c + '/' + id, JSON.stringify(v)); for (const k of RK) { const v = localStorage.getItem('org-' + k); if (v !== null) o.set('r/' + k, v); } return o; },
      net(c, id, v) { if (c === 'r') return RK.includes(id) ? v : undefined; return PERSO.includes(c) && bonId(id) && (v === null || typeof v === 'object' && !Array.isArray(v)) ? v : undefined; },
      poser(d, c, id, v, j) { if (c === 'r') { if (j) localStorage.setItem('org-' + id, j); return !!j; } if (v) d[c][id] = v; else delete d[c][id]; }
    };
    /* ce qui vient d'un groupe est vérifié champ par champ : rien d'autre n'entre ni ne sort */
    const tx = (v, n) => String(v ?? '').slice(0, n), jr = v => /^\d{4}-\d\d-\d\d$/.test(v) ? v : '', cl = v => /^[\w-]{1,40}$/.test(v) ? v : '';
    const netP = (g, v) => ({ g, title: tx(v.title, 140), due: jr(v.due), time: /^\d\d:\d\d$/.test(v.time) ? v.time : '', note: tx(v.note, 1500), url: /^https:\/\/[^\s"'<>]+$/.test(v.url || '') ? tx(v.url, 600) : '', done: v.done === true, on: jr(v.on), steps: (Array.isArray(v.steps) ? v.steps : []).slice(0, 60).filter(q => q && cl(q.k) && q.t).map(q => ({ k: q.k, t: tx(q.t, 140), m: Math.min(600, Math.max(5, Math.round(+q.m) || 30)), d: q.d === true, on: jr(q.on), who: cl(q.who), a: jr(q.a), b: jr(q.b) })) });
    const netM = (g, v) => ({ g, nom: tx(v.nom, 30), p: /^[fh][1-4]$/.test(v.p) ? v.p : 'f1' });
    const grA = g => ({
      lire() { const o = new Map(), d = read(); for (const [id, v] of Object.entries(d.gp)) if (v?.g === g) o.set('gp/' + id, JSON.stringify(netP(g, v))); for (const [id, v] of Object.entries(d.gm)) if (v?.g === g) o.set('gm/' + id, JSON.stringify(netM(g, v))); const n = d.groupes[g]?.nom; if (n) o.set('g/nom', JSON.stringify(tx(n, 40))); return o; },
      net(c, id, v) { if (c === 'g') return id === 'nom' && typeof v === 'string' && v ? tx(v, 40) : undefined; if (!['gp', 'gm'].includes(c) || !cl(id)) return undefined; return v === null ? null : typeof v !== 'object' || Array.isArray(v) ? undefined : c === 'gp' ? netP(g, v) : netM(g, v); },
      poser(d, c, id, v) { if (c === 'g') { if (v && d.groupes[g]) d.groupes[g].nom = v; return; } if (d[c][id] && d[c][id].g !== g) return; if (v) d[c][id] = v; else delete d[c][id]; },
      /* deux personnes ont changé le même projet : on garde les deux changements, étape par étape */
      tri(c, B, M, R) { if (c !== 'gp') return null; const ch = (b, m, r) => Object.fromEntries(Object.keys(r).map(k => [k, k === 'steps' ? 0 : JSON.stringify(m[k]) !== JSON.stringify(b[k]) ? m[k] : r[k]])), P = l => new Map(l.map(q => [q.k, q])), b = P(B.steps), m = P(M.steps), r = P(R.steps), o = ch(B, M, R); o.steps = [];
        for (const [k, q] of r) { const u = b.get(k), v = m.get(k); if (!u || !v && JSON.stringify(q) !== JSON.stringify(u)) o.steps.push(v ? ch(q, v, q) : q); else if (v) o.steps.push(ch(u, v, q)); } for (const [k, q] of m) if (!r.has(k) && (!b.has(k) || JSON.stringify(q) !== JSON.stringify(b.get(k)))) o.steps.push(q); return netP(g, o); }
    });
    const espace = (SK, A) => { let err = '', tm, encours = null, mort = null;
    const get = () => { try { const s = JSON.parse(localStorage.getItem(SK)); return s?.s ? s : null; } catch { return null; } }, save = s => localStorage.setItem(SK, JSON.stringify(s)), locaux = A.lire, quand = s => s.v ? Date.now() : 1;
    /* repère ce qui a changé ici depuis la dernière fois */
    function note(s, t = Date.now()) {
      let sain = false; try { sain = !!JSON.parse(localStorage.getItem(KEY)); } catch {} const l = locaux(); let n = 0;
      for (const [k, v] of l) { const h = hash(v), m = s.m[k]; if (!m || m[1] !== h) { s.m[k] = [Math.max(t, (m?.[0] || 0) + 1), h]; n++; } }
      for (const k in s.m) if (!l.has(k) && s.m[k][1]) { if (/^[rg]\//.test(k)) delete s.m[k]; else if (!sain) { delete s.m[k]; s.vide = true; } else { s.m[k] = [Math.max(t, s.m[k][0] + 1), 0]; n++; } }
      if (n) { s.n = (s.n || 0) + n; s.sale = true; } return l;
    }
    /* données perdues ou abîmées dans ce navigateur : à reprendre en ligne, surtout pas à effacer ailleurs */
    const avant = () => { const s = get(); if (!s) return; try { if (JSON.parse(localStorage.getItem(KEY))) return; } catch {} note(s); save(s); };
    const tap = () => { const s = get(); if (!s) return; const n = s.n; note(s, quand(s)); if (s.n !== n) { save(s); clearTimeout(tm); tm = setTimeout(go, 2500); } };
    function fusion(s, R) {
      const l = note(s, quand(s)), d = read(), vus = new Set(), B = s.b || {}; let n = 0, reg = false;
      for (const [k, x] of Object.entries(R || {})) {
        const [c, id] = parle(k); if (!Array.isArray(x) || !Number.isFinite(x[0])) continue; const t = x[0], v = A.net(c, id, x[1]); if (v === undefined) continue;
        const j = v === null ? '' : JSON.stringify(v), h = j ? hash(j) : 0, m = s.m[k], b = B[k]; vus.add(k);
        const deux = A.tri && b && v && m?.[1] && m[1] !== h && hash(b) !== m[1] && hash(b) !== h ? A.tri(c, JSON.parse(b), JSON.parse(l.get(k)), v) : null;
        if (A.tri && c === 'gp') { s.b ??= {}; if (j) s.b[k] = j; else delete s.b[k]; }
        if (deux) { A.poser(d, c, id, deux); n++; const hd = hash(JSON.stringify(deux)); s.m[k] = [Math.max(t, m[0]) + 1, hd]; s.n = (s.n || 0) + 1; s.sale = true; continue; }
        if (!m || t > m[0] || t === m[0] && h > m[1]) { if (!m || m[1] !== h) { if (A.poser(d, c, id, v, j)) reg = true; n++; } s.m[k] = [t, h]; } else if (t !== m[0] || h !== m[1]) s.sale = true;
      }
      for (const k in s.m) if (!vus.has(k)) s.sale = true; if (n) localStorage.setItem(KEY, JSON.stringify(d)); return { n, reg };
    }
    async function tour(neuf) {
      let s = get(); if (!s) return; const x = s.s, K = await cles(x), moi = () => { const a = get(); return a?.s === x ? a : null; };
      for (let i = 0; i < 6; i++) {
        if (!neuf) {
          note(s, quand(s)); save(s); const r = await appel('GET', K.id, null, '?v=' + (s.vide ? 0 : s.v)), o = r.d ? await ouvre(K.k, r.d) : null; if (!(s = moi())) return;
          if (o) { const c = fusion(s, o.r); s.v = r.v; delete s.vide; save(s); if (c.n) fire(); if (c.reg) dire(true); }
          if (!s.sale) break;
        } else { note(s); save(s); }
        const l = note(s), n = s.n, R = {}; for (const k in s.m) { const [t, h] = s.m[k]; if (!h && t < Date.now() - 366 * 864e5) { delete s.m[k]; continue; } R[k] = [t, h ? JSON.parse(l.get(k)) : null]; } save(s);
        const p = await appel('PUT', K.id, { v: s.v, d: await ferme(K.k, { f: 1, r: R }) }); if (!(s = moi())) return;
        if (p) { s.v = p.v; if (A.tri) s.b = Object.fromEntries(Object.entries(R).filter(([k, x]) => x[1] && k.startsWith('gp/')).map(([k, x]) => [k, JSON.stringify(x[1])])); if (s.n === n) s.sale = false; save(s); if (!s.sale) break; } else if (neuf) throw 'reseau';
      }
      s.at = Date.now(); save(s);
    }
    const go = () => encours ??= (async () => { await null; try { if (!get()) return; await (navigator.locks ? navigator.locks.request(SK, { ifAvailable: true }, l => l ? tour() : null) : tour()); err = ''; } catch (e) { err = typeof e === 'string' ? e : 'reseau'; if (err === 'inconnu') { localStorage.removeItem(SK); mort?.(); } } finally { encours = null; dire(); } })();
    const fin = async () => { while (encours) await encours; };
      return { get, save, go, tap, avant, fin, tour, mort: f => { mort = f; }, err: x => x === undefined ? err : err = x, oubli: () => localStorage.removeItem(SK), efface: async () => { const s = get(); if (s) try { await appel('DELETE', (await cles(s.s)).id); } catch (e) { if (e !== 'inconnu') throw e; } } };
    };
    const P = espace('mo-sync', moiA), ouvert = !!(window.CONFIG?.RAPPELS && crypto.subtle), neuf = () => b64(crypto.getRandomValues(new Uint8Array(32))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''), G = new Map();
    const gid = async x => 'g' + [...await sha('groupe:' + x)].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
    const moteur = g => { let e = G.get(g); if (!e) { G.set(g, e = espace('mo-g-' + g, grA(g))); e.mort(() => { const d = read(); if (d.groupes[g]) { d.groupes[g].fin = true; write(d); fire(); } }); } return e; };
    const ouverts = () => Object.entries(read().groupes).filter(([, v]) => v?.s && !v.fin).map(([g]) => g);
    /* un groupe quitté sur un appareil l'est aussi sur les autres ; un groupe rejoint aussi */
    function accorde() {
      const d = read(); let n = 0; for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k?.startsWith('mo-g-') && !d.groupes[k.slice(5)]) { localStorage.removeItem(k); } }
      for (const c of ['gp', 'gm']) for (const id in d[c]) if (!d.groupes[d[c][id]?.g]) { delete d[c][id]; n++; } if (n) { localStorage.setItem(KEY, JSON.stringify(d)); fire(); }
      for (const g of ouverts()) { const e = moteur(g); if (!e.get()) e.save({ s: d.groupes[g].s, v: 0, m: {} }); }
    }
    /* données perdues dans ce navigateur : on oublie l'état des groupes pour tout reprendre en ligne, sans rien effacer chez les autres */
    const perdu = () => { try { if (JSON.parse(localStorage.getItem(KEY))) return; } catch {} for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k?.startsWith('mo-g-')) localStorage.removeItem(k); } };
    const tout = async () => { perdu(); await P.go(); accorde(); await Promise.all(ouverts().map(g => moteur(g).go())); };
    if (ouvert) { setTimeout(tout, 1200); setInterval(() => { if (!document.hidden) tout(); }, 3e4); addEventListener('online', tout); document.addEventListener('visibilitychange', () => { if (!document.hidden || P.get()?.sale || ouverts().some(g => moteur(g).get()?.sale)) tout(); }); }
    const tap = () => { P.tap(); for (const g of ouverts()) moteur(g).tap(); }, avant = () => { P.avant(); perdu(); }, adr = (k, x) => location.origin + location.pathname + '#' + k + '=' + x;
    return {
      ok: ouvert, on: f => L.push(f), info: () => { const s = P.get(); return { actif: !!s, at: s?.at || 0, err: P.err(), sale: !!s?.sale }; }, tap, avant, go: tout, recu: () => dire(true),
      lien: () => { const s = P.get(); return s ? adr('relier', s.s) : ''; }, meme: x => P.get()?.s === x,
      async creer() { await P.fin(); perdu(); if (P.get()) return; P.save({ s: neuf(), v: 0, m: {} }); try { await P.tour(true); P.err(''); } catch (e) { P.oubli(); throw e; } finally { dire(); } },
      /* ce qui est déjà ici est réuni avec l'autre appareil ; en cas de différence, l'autre appareil gagne */
      async rejoindre(x) { await P.fin(); perdu(); const a = P.get(); if (a?.s === x) return P.go(); P.save({ s: x, v: 0, m: {} }); try { await P.tour(); P.err(''); } catch (e) { if (a) P.save(a); else P.oubli(); throw typeof e === 'string' ? e : 'cle'; } finally { dire(); } tout(); },
      async arreter() { await P.fin(); P.oubli(); P.err(''); dire(); },
      async effacer() { await P.fin(); await P.efface(); P.oubli(); P.err(''); dire(); },
      groupes: {
        lien: g => adr('groupe', read().groupes[g]?.s || ''), err: g => moteur(g).err(), at: g => moteur(g).get()?.at || 0, go: g => moteur(g).go(),
        /* x : secret reçu par lien, ou rien pour créer un groupe */
        async entrer(x, nom, moi) {
          const cree = !x; x ||= neuf(); const g = await gid(x), d = read(), id = 'm' + neuf().replace(/[^a-z0-9]/gi, '').slice(0, 12); if (d.groupes[g] && !d.groupes[g].fin) return g;
          const e = moteur(g); await e.fin(); d.groupes[g] = { nom: cree ? nom : '', s: x, moi: id, at: Date.now() }; d.gm[id] = netM(g, { ...moi }); e.save({ s: x, v: 0, m: {} }); write(d);
          try { await e.tour(cree); e.err(''); } catch (q) { await e.fin(); e.oubli(); const k = read(); delete k.groupes[g]; for (const c of ['gp', 'gm']) for (const i in k[c]) if (k[c][i].g === g) delete k[c][i]; write(k); throw typeof q === 'string' ? q : 'cle'; } finally { fire(); } return g;
        },
        /* la dernière personne qui part efface la copie en ligne */
        async quitter(g) {
          const e = moteur(g); await e.fin(); if (!read().groupes[g]?.fin) { await e.go(); if (e.err() && e.err() !== 'inconnu') throw e.err(); } const fini = read().groupes[g]?.fin;
          if (!fini) { const d = read(), seul = !Object.entries(d.gm).some(([i, m]) => m.g === g && i !== d.groupes[g].moi); if (seul) await e.efface(); else { delete d.gm[d.groupes[g].moi]; write(d); await e.fin(); await e.go(); if (e.err()) throw e.err(); } }
          e.oubli(); const d = read(); delete d.groupes[g]; for (const c of ['gp', 'gm']) for (const i in d[c]) if (d[c][i].g === g) delete d[c][i]; write(d); G.delete(g); fire();
        }
      }
    };
  })();

  /* photos du tableau de vision : gardées à part, elles sont trop lourdes pour localStorage */
  let idb; const base = () => idb ??= new Promise((ok, no) => { const r = indexedDB.open('mo-images', 1); r.onupgradeneeded = () => r.result.createObjectStore('i'); r.onsuccess = () => ok(r.result); r.onerror = () => { idb = null; no(r.error); }; });
  const im = async (m, ...a) => { const d = await base(); return new Promise((ok, no) => { const t = d.transaction('i', m === 'get' || m === 'getAllKeys' ? 'readonly' : 'readwrite'), r = t.objectStore('i')[m](...a); if (m === 'get' || m === 'getAllKeys') r.onsuccess = () => ok(r.result); else t.oncomplete = () => ok(); t.onerror = t.onabort = () => no(t.error); }); };
  const images = { get: id => im('get', id), put: (id, b) => im('put', b, id), del: id => im('delete', id), keys: () => im('getAllKeys') };

  /* Google : le jeton reste en mémoire, il disparaît quand on ferme la page */
  const S = 'https://www.googleapis.com/auth/', NEED = { list_calendars: 'calendar.readonly', list_events: 'calendar.readonly', create_event: 'calendar.events', update_event: 'calendar.events', search_threads: 'gmail.readonly' }, tok = {};
  let gis;
  const load = () => gis ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = ok; s.onerror = () => { gis = null; no({ code: 'server_unavailable' }); }; document.head.append(s); });
  const valid = k => tok[k] && tok[k].end > Date.now() + 6e4;
  async function token(k) {
    if (valid(k)) return tok[k].t; await load();
    return new Promise((ok, no) => {
      google.accounts.oauth2.initTokenClient({ client_id: ID, scope: S + k, include_granted_scopes: false,
        callback(r) { if (r.error || !google.accounts.oauth2.hasGrantedAllScopes(r, S + k)) return no({ code: 'approval_required' }); tok[k] = { t: r.access_token, end: Date.now() + r.expires_in * 1000 }; ok(tok[k].t); },
        error_callback: () => no({ code: 'approval_required' }) }).requestAccessToken();
    });
  }
  async function api(k, url, body, method) {
    const t = await token(k); let r;
    try { r = await fetch(url, { headers: { Authorization: 'Bearer ' + t, ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { method: method || 'POST', body: JSON.stringify(body) } : {}) }); } catch { throw { code: 'server_unavailable' }; }
    if (r.status === 401) { delete tok[k]; throw { code: 'needs_reauth' }; } if (r.status === 429) throw { code: 'rate_limited' }; if (!r.ok) throw { code: 'tool_error', status: r.status }; return r.json();
  }
  const CAL = 'https://www.googleapis.com/calendar/v3/', GM = 'https://gmail.googleapis.com/gmail/v1/users/me/messages', Q = o => new URLSearchParams(Object.entries(o).filter(e => e[1] !== undefined)), loc = s => new Date(s).toISOString();
  const EV = i => ({ summary: i.summary, status: 'confirmed', start: { dateTime: loc(i.startTime) }, end: { dateTime: loc(i.endTime) }, reminders: { useDefault: false, overrides: i.overrideReminders } });
  const T = {
    async list_calendars() { const r = await api(NEED.list_calendars, CAL + 'users/me/calendarList?maxResults=100'); return { calendars: (r.items || []).map(c => ({ id: c.id, summary: c.summaryOverride || c.summary, primary: c.primary })) }; },
    async list_events(i) { const r = await api(NEED.list_events, `${CAL}calendars/${encodeURIComponent(i.calendarId)}/events?` + Q({ timeMin: loc(i.startTime), timeMax: loc(i.endTime), maxResults: i.pageSize, singleEvents: true, orderBy: 'startTime', pageToken: i.pageToken })); return { events: r.items || [], nextPageToken: r.nextPageToken }; },
    create_event: i => api(NEED.create_event, CAL + 'calendars/primary/events', EV(i)),
    async update_event(i) { try { return await api(NEED.update_event, CAL + 'calendars/primary/events/' + encodeURIComponent(i.eventId), EV(i), 'PATCH'); } catch (e) { if (e.status === 404 || e.status === 410) return T.create_event(i); throw e; } },
    async search_threads(i) {
      const r = await api(NEED.search_threads, GM + '?' + Q({ q: i.query, maxResults: i.pageSize })), seen = new Set(), l = (r.messages || []).filter(m => !seen.has(m.threadId) && seen.add(m.threadId)), out = [];
      for (let k = 0; k < l.length; k += 8) out.push(...await Promise.all(l.slice(k, k + 8).map(async m => { const d = await api(NEED.search_threads, `${GM}/${m.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From`), h = n => d.payload?.headers?.find(x => x.name.toLowerCase() === n)?.value || '', e = document.createElement('textarea'); e.innerHTML = d.snippet || ''; return { id: m.threadId, messages: [{ sender: h('from'), subject: h('subject'), snippet: e.value, date: new Date(+d.internalDate).toISOString() }] }; })));
      return { threads: out };
    }
  };
  const mcp = { async callTool(_, t, i) { if (!T[t]) throw { code: 'tool_error' }; return { payload: await T[t](i || {}) }; } };
  if (ID) load().catch(() => {});

  return {
    google: !!ID, token: () => valid('calendar.readonly'),
    use: async n => n === 'db' ? db : n === 'mcp' && ID ? mcp : null,
    images, sync,
    async exporter() { const photos = {}; try { for (const k of await images.keys()) { const b = await images.get(k); photos[k] = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); }); } } catch {} const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'mon-organisation', ...read(), photos }, null, 1)], { type: 'application/json' })); a.download = 'mon-organisation.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); },
    async importer(f) { const j = JSON.parse(await f.text()); if (j?.app !== 'mon-organisation') throw 0; const d = read(); let n = 0; for (const c of COL) for (const [id, v] of Object.entries(j[c] || {})) if (v && typeof v === 'object' && !Array.isArray(v) && /^[\w.~:@+-]{1,200}$/.test(id) && id !== '__proto__') { d[c][id] = v; if (c === 'items') n++; } for (const [k, u] of Object.entries(j.photos || {})) { const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(u); if (m && /^\w{1,60}$/.test(k)) await images.put(k, new Blob([Uint8Array.from(atob(m[2]), c => c.charCodeAt(0))], { type: m[1] })); } write(d); fire(); return n; }
  };
})();
