/* Socle du site : données gardées dans le navigateur, et connexion directe à Google. La synchronisation, si on la demande, passe par un serveur qui ne voit que du texte chiffré. */
window.socle = (() => {
  const KEY = 'mo-donnees', ID = window.CONFIG?.GOOGLE_ID || '', COL = ['items', 'cours', 'espaces', 'buts', 'formations', 'visions'];
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY)) || {}; COL.forEach(c => { d[c] ??= {}; }); return d; } catch { return { items: {}, cours: {}, espaces: {}, buts: {}, formations: {}, visions: {} }; } };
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
    const SK = 'mo-sync', RK = ['nom', 'av', 'sea', 'budget', 'ignc', 'skip'], URLS = (window.CONFIG?.RAPPELS || '') + '/synchro', E = new TextEncoder();
    const get = () => { try { const s = JSON.parse(localStorage.getItem(SK)); return s?.s ? s : null; } catch { return null; } }, save = s => localStorage.setItem(SK, JSON.stringify(s)), L = []; let err = '', tm, encours = null;
    const dire = (r = false) => L.forEach(f => f(r)), hash = t => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return 4294967296 * (2097151 & b) + (a >>> 0) || 1; };
    const locaux = () => { const o = new Map(), d = read(); for (const c of COL) for (const [id, v] of Object.entries(d[c])) o.set(c + '/' + id, JSON.stringify(v)); for (const k of RK) { const v = localStorage.getItem('org-' + k); if (v !== null) o.set('r/' + k, v); } return o; };
    /* repère ce qui a changé ici depuis la dernière fois */
    function note(s, t = Date.now()) {
      let sain = false; try { sain = !!JSON.parse(localStorage.getItem(KEY)); } catch {} const l = locaux(); let n = 0;
      for (const [k, v] of l) { const h = hash(v), m = s.m[k]; if (!m || m[1] !== h) { s.m[k] = [Math.max(t, (m?.[0] || 0) + 1), h]; n++; } }
      for (const k in s.m) if (!l.has(k) && s.m[k][1]) { if (k.startsWith('r/')) delete s.m[k]; else if (!sain) { delete s.m[k]; s.vide = true; } else { s.m[k] = [Math.max(t, s.m[k][0] + 1), 0]; n++; } }
      if (n) { s.n = (s.n || 0) + n; s.sale = true; } return l;
    }
    /* données perdues ou abîmées dans ce navigateur : à reprendre en ligne, surtout pas à effacer ailleurs */
    const avant = () => { const s = get(); if (!s) return; try { if (JSON.parse(localStorage.getItem(KEY))) return; } catch {} note(s); save(s); };
    const tap = () => { const s = get(); if (!s) return; const n = s.n; note(s); if (s.n !== n) { save(s); clearTimeout(tm); tm = setTimeout(go, 2500); } };
    function fusion(s, R) {
      note(s, s.v ? Date.now() : 1); const d = read(), vus = new Set(); let n = 0, reg = false;
      for (const [k, x] of Object.entries(R || {})) {
        const i = k.indexOf('/'), c = k.slice(0, i), id = k.slice(i + 1); if (!Array.isArray(x) || !Number.isFinite(x[0]) || !(c === 'r' ? RK.includes(id) : COL.includes(c) && /^[\w.~:@+-]{1,200}$/.test(id) && id !== '__proto__')) continue;
        const [t, v] = x; if (c !== 'r' && v !== null && (typeof v !== 'object' || Array.isArray(v))) continue; const j = v === null ? '' : JSON.stringify(v), h = j ? hash(j) : 0, m = s.m[k]; vus.add(k);
        if (!m || t > m[0] || t === m[0] && h > m[1]) { if (!m || m[1] !== h) { if (c === 'r') { if (j) { localStorage.setItem('org-' + id, j); reg = true; } } else if (j) d[c][id] = v; else delete d[c][id]; n++; } s.m[k] = [t, h]; } else if (t !== m[0] || h !== m[1]) s.sale = true;
      }
      for (const k in s.m) if (!vus.has(k)) s.sale = true; if (n) localStorage.setItem(KEY, JSON.stringify(d)); return { n, reg };
    }
    const b64 = u => { let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(t); }, flux = async (u, T) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
    const sha = async t => new Uint8Array(await crypto.subtle.digest('SHA-256', E.encode(t))), cles = async x => ({ id: [...await sha('adresse:' + x)].slice(0, 24).map(b => b.toString(16).padStart(2, '0')).join(''), k: await crypto.subtle.importKey('raw', await sha('cle:' + x), 'AES-GCM', false, ['encrypt', 'decrypt']) });
    async function ferme(k, o) { let u = E.encode(JSON.stringify(o)), z = 0; if (window.CompressionStream && window.DecompressionStream) { u = await flux(u, new CompressionStream('gzip')); z = 1; } const p = new Uint8Array(u.length + 1), iv = crypto.getRandomValues(new Uint8Array(12)); p[0] = z; p.set(u, 1); const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, p)), r = new Uint8Array(12 + c.length); r.set(iv); r.set(c, 12); return b64(r); }
    async function ouvre(k, t) { const r = Uint8Array.from(atob(t), c => c.charCodeAt(0)), p = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: r.subarray(0, 12) }, k, r.subarray(12))); let u = p.subarray(1); if (p[0]) u = await flux(u, new DecompressionStream('gzip')); return JSON.parse(new TextDecoder().decode(u)); }
    async function appel(m, id, b, q = '') { let r; try { r = await fetch(URLS + q, { method: m, headers: { Authorization: 'Bearer ' + id, ...(b ? { 'Content-Type': 'application/json' } : {}) }, ...(b ? { body: JSON.stringify(b) } : {}) }); } catch { throw 'reseau'; } if (r.status === 404) throw 'inconnu'; if (r.status === 409) return null; if (r.status === 413) throw 'plein'; if (!r.ok) throw 'reseau'; return r.json(); }
    async function tour(neuf) {
      let s = get(); if (!s) return; const x = s.s, K = await cles(x), moi = () => { const a = get(); return a?.s === x ? a : null; };
      for (let i = 0; i < 6; i++) {
        if (!neuf) {
          note(s, s.v ? Date.now() : 1); save(s); const r = await appel('GET', K.id, null, '?v=' + (s.vide ? 0 : s.v)), o = r.d ? await ouvre(K.k, r.d) : null; if (!(s = moi())) return;
          if (o) { const c = fusion(s, o.r); s.v = r.v; delete s.vide; save(s); if (c.n) fire(); if (c.reg) dire(true); } else { note(s); save(s); }
          if (!s.sale) break;
        } else { note(s); save(s); }
        const l = note(s), n = s.n, R = {}; for (const k in s.m) { const [t, h] = s.m[k]; if (!h && t < Date.now() - 366 * 864e5) { delete s.m[k]; continue; } R[k] = [t, h ? JSON.parse(l.get(k)) : null]; } save(s);
        const p = await appel('PUT', K.id, { v: s.v, d: await ferme(K.k, { f: 1, r: R }) }); if (!(s = moi())) return;
        if (p) { s.v = p.v; if (s.n === n) s.sale = false; save(s); if (!s.sale) break; } else if (neuf) throw 'reseau';
      }
      s.at = Date.now(); save(s);
    }
    const go = () => encours ??= (async () => { await null; try { if (!get()) return; await (navigator.locks ? navigator.locks.request('mo-sync', { ifAvailable: true }, l => l ? tour() : null) : tour()); err = ''; } catch (e) { err = typeof e === 'string' ? e : 'reseau'; if (err === 'inconnu') localStorage.removeItem(SK); } finally { encours = null; dire(); } })();
    if (window.CONFIG?.RAPPELS && crypto.subtle) { setTimeout(go, 1200); setInterval(() => { if (!document.hidden) go(); }, 3e4); addEventListener('online', go); document.addEventListener('visibilitychange', () => { const s = get(); if (!document.hidden || s?.sale) go(); }); }
    const fin = async () => { while (encours) await encours; };
    return {
      ok: !!(window.CONFIG?.RAPPELS && crypto.subtle), on: f => L.push(f), info: () => { const s = get(); return { actif: !!s, at: s?.at || 0, err, sale: !!s?.sale }; }, tap, avant, go, recu: () => dire(true),
      lien: () => { const s = get(); return s ? location.origin + location.pathname + '#relier=' + s.s : ''; }, meme: x => get()?.s === x,
      async creer() { await fin(); if (get()) return; const x = b64(crypto.getRandomValues(new Uint8Array(32))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''); save({ s: x, v: 0, m: {} }); try { await tour(true); err = ''; } catch (e) { localStorage.removeItem(SK); throw e; } finally { dire(); } },
      /* ce qui est déjà ici est réuni avec l'autre appareil ; en cas de différence, l'autre appareil gagne */
      async rejoindre(x) { await fin(); const a = get(); if (a?.s === x) return go(); save({ s: x, v: 0, m: {} }); try { await tour(); err = ''; } catch (e) { if (a) save(a); else localStorage.removeItem(SK); throw typeof e === 'string' ? e : 'cle'; } finally { dire(); } },
      async arreter() { await fin(); localStorage.removeItem(SK); err = ''; dire(); },
      async effacer() { await fin(); const s = get(); if (s) { try { await appel('DELETE', (await cles(s.s)).id); } catch (e) { if (e !== 'inconnu') throw e; } } localStorage.removeItem(SK); err = ''; dire(); }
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
