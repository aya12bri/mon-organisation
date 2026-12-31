/* Socle du site : données gardées dans le navigateur, et connexion directe à Google. Aucun serveur. */
window.socle = (() => {
  const KEY = 'mo-donnees', ID = window.CONFIG?.GOOGLE_ID || '', COL = ['items', 'cours', 'espaces', 'buts', 'formations', 'visions'];
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY)) || {}; COL.forEach(c => { d[c] ??= {}; }); return d; } catch { return { items: {}, cours: {}, espaces: {}, buts: {}, formations: {}, visions: {} }; } };
  const write = d => localStorage.setItem(KEY, JSON.stringify(d));
  const subs = [], send = ([c, f]) => { const d = read()[c] || {}; f({ docs: Object.entries(d).map(([id, v]) => ({ id, data: () => v })), metadata: { fromCache: false } }); };
  const fire = c => subs.filter(s => !c || s[0] === c).forEach(send);
  addEventListener('storage', e => { if (e.key === KEY) fire(); });
  const db = {
    collection: c => ({ onSnapshot(f, err) { const s = [c, f]; subs.push(s); setTimeout(() => { try { send(s); } catch (e) { err?.(e); } }); } }),
    doc(p) { const [c, id] = p.split('/'), edit = async fn => { const d = read(); fn(d[c]); write(d); fire(c); }; return { set: v => edit(o => { o[id] = v; }), delete: () => edit(o => { delete o[id]; }) }; }
  };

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
    images,
    async exporter() { const photos = {}; try { for (const k of await images.keys()) { const b = await images.get(k); photos[k] = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); }); } } catch {} const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'mon-organisation', ...read(), photos }, null, 1)], { type: 'application/json' })); a.download = 'mon-organisation.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); },
    async importer(f) { const j = JSON.parse(await f.text()); if (j?.app !== 'mon-organisation') throw 0; const d = read(); let n = 0; for (const c of COL) for (const [id, v] of Object.entries(j[c] || {})) if (v && typeof v === 'object' && !Array.isArray(v) && /^[\w.~:@+-]{1,200}$/.test(id) && id !== '__proto__') { d[c][id] = v; if (c === 'items') n++; } for (const [k, u] of Object.entries(j.photos || {})) { const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(u); if (m && /^\w{1,60}$/.test(k)) await images.put(k, new Blob([Uint8Array.from(atob(m[2]), c => c.charCodeAt(0))], { type: m[1] })); } write(d); fire(); return n; }
  };
})();
