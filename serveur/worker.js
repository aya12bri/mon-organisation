/* Rappels par mail : inscription confirmée, un seul mail par jour au maximum, arrêt en un clic. */
const JOUR = 864e5, enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async t => hex(await crypto.subtle.digest('SHA-256', enc.encode(t)));
const alea = () => hex(crypto.getRandomValues(new Uint8Array(24)));
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const isDate = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s));
const utc = () => new Date().toISOString().slice(0, 10);
const ici = (tz, d = new Date()) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value])); return { jour: `${p.year}-${p.month}-${p.day}`, h: +p.hour }; };
const ecart = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / JOUR);
const beau = (d, en) => new Date(d + 'T12:00:00Z').toLocaleDateString(en ? 'en-GB' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const quand = (n, en) => en ? (n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`) : n === 0 ? "aujourd'hui" : n === 1 ? 'demain' : `dans ${n} jours`;

function propre(b) {
  const dates = (Array.isArray(b?.dates) ? b.dates : []).slice(0, 80).filter(e => isDate(e?.d) && typeof e.t === 'string' && e.t.trim()).map(e => ({ t: e.t.trim().replace(/[\u0000-\u001f]+/g, ' ').slice(0, 140), d: e.d, h: /^\d\d:\d\d$/.test(e.h || '') ? e.h : '', x: e.x ? 1 : 0 }));
  const jours = [...new Set((Array.isArray(b?.jours) ? b.jours : [7, 3, 1]).filter(n => [0, 1, 3, 7, 14].includes(n)))];
  let tz = 'Europe/Paris'; try { if (typeof b?.tz === 'string' && b.tz.length < 60) { new Intl.DateTimeFormat('fr', { timeZone: b.tz }); tz = b.tz; } } catch {}
  return { dates: JSON.stringify(dates), jours: JSON.stringify(jours), tz, lang: b?.lang === 'en' ? 'en' : 'fr' };
}
const bonMail = e => e.length <= 200 && /^[^\s@<>"',;:\\()[\]]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(e);
/* lien de calendrier : Moodle (CELENE), ADE (emploi du temps) ou fichier .ics public, rien d'autre */
function lienCal(t) {
  let u; try { u = new URL(String(t || '').trim().replace(/^webcals?:/i, 'https:')); } catch { return null; }
  if (u.protocol !== 'https:' || u.username || u.password || u.port || u.href.length > 1500) return null;
  if (!/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(u.hostname) || /\.(local|internal|localhost|test|arpa)$/i.test(u.hostname)) return null;
  return /\/calendar\/export_execute\.php$|\/anonymous_cal\.jsp$|\.ics$/i.test(u.pathname) ? u.href : null;
}
/* +1 au compteur du jour ; rend faux si la limite est dépassée */
async function compte(env, k, max) {
  const j = utc(); const r = await env.DB.prepare('INSERT INTO compteurs (k,n,jour) VALUES (?1,1,?2) ON CONFLICT(k) DO UPDATE SET n=CASE WHEN jour=?2 THEN n+1 ELSE 1 END, jour=?2 RETURNING n').bind(k, j).first();
  return r.n <= max;
}
async function mail(env, a, sujet, html, texte, stop, en) {
  if (!await compte(env, 'mails', +env.MAX_JOUR || 95)) return false;
  const l = stop ? `${env.ICI}/arreter?j=${stop}` : '';
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: env.DE, to: [a], subject: sujet, html: cadre(html, l, env, en), text: texte + (l ? `\n\n${en ? 'Stop these emails:' : 'Ne plus recevoir ces mails :'} ${l}` : ''), ...(l ? { headers: { 'List-Unsubscribe': `<${l}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } } : {}) }) });
  if (!r.ok) console.log('envoi refusé', r.status); return r.ok;
}
const cadre = (h, l, env, en) => `<!doctype html><html lang="${en ? 'en' : 'fr'}"><body style="margin:0;background:#fbf4f2;padding:24px 12px;font:15px/1.6 Arial,sans-serif;color:#433034"><div style="max-width:520px;margin:auto;background:#fff;border-radius:16px;padding:28px">${h}</div><p style="max-width:520px;margin:16px auto;font-size:12px;color:#7d6468;text-align:center"><a href="${env.SITE}" style="color:#7d6468">${en ? 'My organiser' : 'Mon organisation'}</a>${l ? ` · <a href="${l}" style="color:#7d6468">${en ? 'Stop these emails' : 'Ne plus recevoir ces mails'}</a>` : ''}</p></body></html>`;
const bouton = (u, t) => `<p style="margin:22px 0"><a href="${u}" style="background:#a85c6c;color:#fff;text-decoration:none;border-radius:10px;padding:12px 20px;display:inline-block">${t}</a></p>`;
const page = (t, h, s = 200) => new Response(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${t}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#fbf4f2;color:#433034;font:16px/1.6 system-ui,sans-serif}main{background:#fff;border-radius:20px;padding:32px;max-width:420px;margin:16px}h1{font-size:24px;margin:0 0 8px}button,a.b{background:#a85c6c;color:#fff;border:0;border-radius:12px;padding:12px 20px;font:inherit;cursor:pointer;text-decoration:none;display:inline-block;margin-top:14px}</style></head><body><main><h1>${t}</h1>${h}</main></body></html>`, { status: s, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'" } });

export default {
  async fetch(q, env) {
    const u = new URL(q.url), P = u.pathname, j = (u.searchParams.get('j') || '').slice(0, 80);
    const cors = { 'Access-Control-Allow-Origin': env.SITE, 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE', 'Access-Control-Allow-Headers': 'Content-Type,Authorization', 'Access-Control-Max-Age': '86400', Vary: 'Origin', 'Cache-Control': 'no-store' };
    const J = (o, s = 200) => Response.json(o, { status: s, headers: cors });
    if (q.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    try {
      if (P === '/confirmer') {
        if (q.method === 'GET') return page('Confirmer mes rappels', `<p>Clique pour recevoir un mail avant tes examens et tes dates importantes.</p><p lang="en">Click to get an email before your exams and important dates.</p><form method="post" action="/confirmer?j=${esc(j)}"><button>Je confirme / Confirm</button></form>`);
        const r = await env.DB.prepare('SELECT cle,email FROM abonnes WHERE jeton=?').bind(await sha(j)).first(); if (!r) return page('Lien expiré', "<p>Refais ton inscription depuis le site.</p>", 404);
        await env.DB.batch([env.DB.prepare('DELETE FROM abonnes WHERE email=? AND cle<>?').bind(r.email, r.cle), env.DB.prepare('UPDATE abonnes SET ok=1 WHERE cle=?').bind(r.cle)]);
        return page("C'est confirmé", `<p>Tu recevras un mail avant chaque date importante. Tu peux arrêter quand tu veux, en un clic.</p><a class="b" href="${env.SITE}">Retour au site</a>`);
      }
      if (P === '/arreter') {
        if (q.method === 'GET') return page('Arrêter les rappels', `<p>Tes rappels, ton adresse et tes dates seront effacés du serveur. Une lettre à toi-même déjà scellée reste prévue.</p><form method="post" action="/arreter?j=${esc(j)}"><button>Arrêter et effacer / Stop and erase</button></form>`);
        await env.DB.prepare('DELETE FROM abonnes WHERE stop=?').bind(j).run(); return page("C'est arrêté", '<p>Tu ne recevras plus de mail, et tes informations sont effacées.</p>');
      }
      /* lettre à soi-même : le lien reçu par mail sert à confirmer et à annuler */
      if (P === '/lettre-ok' || P === '/lettre-stop') {
        const oui = P === '/lettre-ok', h = await sha(j), a = await env.DB.prepare('SELECT d,lang,ok FROM lettres WHERE jeton=?').bind(h).first(), en = a?.lang === 'en';
        if (!a) return page('Lettre introuvable / Letter not found', '<p>Elle a déjà été envoyée ou annulée.</p><p lang="en">It was already sent or cancelled.</p>', 404);
        if (q.method === 'GET') return page(oui ? en ? 'Seal my letter' : 'Sceller ma lettre' : en ? 'Cancel my letter' : 'Annuler ma lettre', `<p>${oui ? en ? 'It will reach you on ' : 'Elle arrivera le ' : en ? 'It will be erased. It was due on ' : 'Elle sera effacée. Elle devait arriver le '}${beau(a.d, en)} ${a.d.slice(0, 4)}.</p><form method="post" action="${P}?j=${esc(j)}"><button>${oui ? en ? 'I confirm' : 'Je confirme' : en ? 'Cancel and erase' : 'Annuler et effacer'}</button></form>`);
        await env.DB.prepare(oui ? 'UPDATE lettres SET ok=1 WHERE jeton=?' : 'DELETE FROM lettres WHERE jeton=?').bind(h).run();
        return page(oui ? en ? 'Letter sealed' : 'Lettre scellée' : en ? 'Letter erased' : 'Lettre effacée', oui ? `<p>${en ? 'See you on ' : 'Rendez-vous le '}${beau(a.d, en)} ${a.d.slice(0, 4)}.</p><a class="b" href="${env.SITE}">${en ? 'Back to the site' : 'Retour au site'}</a>` : '');
      }
      if (q.headers.get('Origin') !== env.SITE) return J({ e: 'origine' }, 403);
      const brut = q.method === 'GET' || q.method === 'DELETE' ? '' : await q.text(); if (brut.length > (P === '/synchro' ? 9e5 : 40000)) return J({ e: 'trop long' }, 413); let b = {}; try { b = brut ? JSON.parse(brut) : {}; } catch { return J({ e: 'format' }, 400); }
      if (P === '/inscrire' && q.method === 'POST') {
        const email = String(b.email || '').trim().toLowerCase(); if (!bonMail(email)) return J({ e: 'email' }, 400); if (b.site) return J({ ok: 1, cle: alea() });
        const ip = q.headers.get('CF-Connecting-IP') || ''; if (!await compte(env, 'ip' + await sha(utc() + ip + env.RESEND_API_KEY), 6) || !await compte(env, 'em' + await sha(utc() + email), 3) || !await compte(env, 'confirmations', 40)) return J({ e: 'attendre' }, 429);
        const cle = alea(), jeton = alea(), c = propre(b);
        await env.DB.prepare('INSERT INTO abonnes (cle,email,jeton,stop,dates,jours,tz,lang,cree) VALUES (?,?,?,?,?,?,?,?,?)').bind(await sha(cle), email, await sha(jeton), alea(), c.dates, c.jours, c.tz, c.lang, Date.now()).run();
        const en = c.lang === 'en', l = `${env.ICI}/confirmer?j=${jeton}`;
        if (!await (en ? mail(env, email, 'Confirm your reminders', `<h1 style="font-size:20px;margin:0 0 8px">Confirm your reminders</h1><p>Someone asked for email reminders for this address on My organiser.</p>${bouton(l, 'Confirm')}<p style="font-size:13px;color:#7d6468">Not you? Ignore this email: nothing will be sent, and your address will be erased in two days.</p>`, `Confirm your reminders: ${l}\n\nNot you? Ignore this email.`, '', true) : mail(env, email, 'Confirme tes rappels', `<h1 style="font-size:20px;margin:0 0 8px">Confirme tes rappels</h1><p>Quelqu'un a demandé des rappels par mail pour cette adresse sur Mon organisation.</p>${bouton(l, 'Confirmer')}<p style="font-size:13px;color:#7d6468">Ce n'est pas toi ? Ignore ce mail : rien ne sera envoyé, et ton adresse sera effacée dans deux jours.</p>`, `Confirme tes rappels : ${l}\n\nCe n'est pas toi ? Ignore ce mail.`))) { await env.DB.prepare('DELETE FROM abonnes WHERE cle=?').bind(await sha(cle)).run(); return J({ e: 'envoi' }, 503); }
        return J({ ok: 1, cle });
      }
      /* lit le calendrier et le rend au navigateur ; le lien et son contenu ne sont ni gardés ni notés */
      if (P === '/agenda' && q.method === 'POST') {
        const u = lienCal(b.url); if (!u) return J({ e: 'lien' }, 400);
        if (!await compte(env, 'ag' + await sha(utc() + (q.headers.get('CF-Connecting-IP') || '') + env.RESEND_API_KEY), 150)) return J({ e: 'attendre' }, 429);
        let a; try { a = await fetch(u, { redirect: 'manual', headers: { Accept: 'text/calendar', 'User-Agent': 'calendar-reader/1.0' }, signal: AbortSignal.timeout(20000) }); } catch { return J({ e: 'site' }, 502); }
        if (!a.ok || +(a.headers.get('Content-Length') || 0) > 3e6) return J({ e: a.status >= 500 ? 'site' : 'refus' }, 502);
        const t = (await a.text()).replace(/^\uFEFF/, '').trimStart(); if (!t.startsWith('BEGIN:VCALENDAR') || t.length > 3e6) return J({ e: 'refus' }, 502);
        return new Response(t, { headers: { ...cors, 'Content-Type': 'text/calendar; charset=utf-8', 'X-Content-Type-Options': 'nosniff' } });
      }
      if (P === '/lettre' && q.method === 'POST') {
        const email = String(b.email || '').trim().toLowerCase(), texte = typeof b.texte === 'string' ? b.texte.trim().slice(0, 6000) : '', { tz, lang } = propre(b), en = lang === 'en', auj = ici(tz).jour;
        if (!bonMail(email)) return J({ e: 'email' }, 400); if (b.site) return J({ ok: 0, cle: alea() }); if (texte.length < 2) return J({ e: 'texte' }, 400); if (!isDate(b.d) || ecart(auj, b.d) < 1 || ecart(auj, b.d) > 1830) return J({ e: 'date' }, 400);
        if (!await compte(env, 'ip' + await sha(utc() + (q.headers.get('CF-Connecting-IP') || '') + env.RESEND_API_KEY), 6) || !await compte(env, 'le' + await sha(utc() + email), 3) || !await compte(env, 'confirmations', 40)) return J({ e: 'attendre' }, 429);
        if ((await env.DB.prepare('SELECT count(*) AS n FROM lettres WHERE email=?').bind(email).first()).n >= 10) return J({ e: 'attendre' }, 429);
        const moi = (q.headers.get('Authorization') || '').replace(/^Bearer /, ''), sur = moi && await env.DB.prepare('SELECT 1 AS x FROM abonnes WHERE cle=? AND email=? AND ok=1').bind(await sha(moi), email).first() ? 1 : 0, cle = alea(), jeton = alea(), hc = await sha(cle);
        await env.DB.prepare('INSERT INTO lettres (cle,email,texte,d,tz,lang,jeton,ok,cree) VALUES (?,?,?,?,?,?,?,?,?)').bind(hc, email, texte, b.d, tz, lang, await sha(jeton), sur, Date.now()).run();
        const l = `${env.ICI}/lettre-ok?j=${jeton}`, x = `${env.ICI}/lettre-stop?j=${jeton}`, le = beau(b.d, en) + ' ' + b.d.slice(0, 4), T = sur ? en ? 'Your letter is sealed' : 'Ta lettre est scellée' : en ? 'Confirm your letter' : 'Confirme ta lettre', p = sur ? en ? `It will reach you on ${le}.` : `Elle arrivera le ${le}.` : en ? `Someone wrote a letter to be sent to this address on ${le}. Confirm to seal it.` : `Quelqu'un a écrit une lettre à envoyer à cette adresse le ${le}. Confirme pour la sceller.`;
        if (!await mail(env, email, T, `<h1 style="font-size:20px;margin:0 0 8px">${T}</h1><p>${p}</p>${sur ? '' : bouton(l, en ? 'Confirm' : 'Confirmer')}<p style="font-size:13px;color:#7d6468">${sur ? en ? 'Keep this email if you may want to ' : 'Garde ce mail si tu veux pouvoir ' : en ? 'Not you? Ignore this email: the letter is erased in two days. You can also ' : "Ce n'est pas toi ? Ignore ce mail : la lettre sera effacée dans deux jours. Tu peux aussi "}<a href="${x}" style="color:#7d6468">${en ? 'cancel the letter' : 'annuler la lettre'}</a>.</p>`, `${T}\n${p}\n${sur ? '' : l + '\n'}\n${en ? 'Cancel the letter:' : 'Annuler la lettre :'} ${x}`, '', en)) { await env.DB.prepare('DELETE FROM lettres WHERE cle=?').bind(hc).run(); return J({ e: 'envoi' }, 503); }
        return J({ ok: sur, cle });
      }
      const cle = (q.headers.get('Authorization') || '').replace(/^Bearer /, ''); if (!/^[0-9a-f]{48}$/.test(cle)) return J({ e: 'cle' }, 401); const h = await sha(cle);
      if (P === '/lettre') { if (q.method === 'DELETE') { await env.DB.prepare('DELETE FROM lettres WHERE cle=?').bind(h).run(); return J({ ok: 1 }); } const r = await env.DB.prepare('SELECT ok,d FROM lettres WHERE cle=?').bind(h).first(); return r ? J(r) : J({ e: 'inconnu' }, 404); }
      /* synchronisation : le contenu arrive déjà chiffré, la clé ne quitte jamais les appareils */
      if (P === '/synchro') {
        const B = env.DB, abus = () => q.headers.get('CF-Connecting-IP') || '';
        if (q.method === 'DELETE') { await B.prepare('DELETE FROM synchros WHERE cle=?').bind(h).run(); return J({ ok: 1 }); }
        if (q.method === 'PUT') {
          const v = b.v; if (!Number.isInteger(v) || v < 0 || typeof b.d !== 'string' || !/^[A-Za-z0-9+/]{20,}={0,2}$/.test(b.d)) return J({ e: 'format' }, 400);
          if (!await compte(env, 'sy' + h, 3000)) return J({ e: 'attendre' }, 429);
          if (!v) {
            if (!await compte(env, 'si' + await sha(utc() + abus() + env.RESEND_API_KEY), 10) || !await compte(env, 'synchros', 200) || (await B.prepare('SELECT count(*) AS n FROM synchros').first()).n >= 1000) return J({ e: 'attendre' }, 429);
            const r = await B.prepare('INSERT INTO synchros (cle,v,d,maj) VALUES (?,1,?,?) ON CONFLICT(cle) DO NOTHING RETURNING v').bind(h, b.d, Date.now()).first(); return r ? J({ v: 1 }) : J({ e: 'conflit' }, 409);
          }
          const r = await B.prepare('UPDATE synchros SET v=v+1,d=?,maj=? WHERE cle=? AND v=? RETURNING v').bind(b.d, Date.now(), h, v).first(); if (r) return J({ v: r.v });
          return await B.prepare('SELECT 1 AS x FROM synchros WHERE cle=?').bind(h).first() ? J({ e: 'conflit' }, 409) : J({ e: 'inconnu' }, 404);
        }
        const r = await B.prepare('SELECT v,maj,CASE WHEN v=? THEN NULL ELSE d END AS d FROM synchros WHERE cle=?').bind(+u.searchParams.get('v') || 0, h).first(); if (!r) return J({ e: 'inconnu' }, 404);
        if (r.maj < Date.now() - 30 * JOUR) await B.prepare('UPDATE synchros SET maj=? WHERE cle=?').bind(Date.now(), h).run();
        return J({ v: r.v, d: r.d });
      }
      if (P === '/moi') {
        if (q.method === 'DELETE') { await env.DB.prepare('DELETE FROM abonnes WHERE cle=?').bind(h).run(); return J({ ok: 1 }); }
        if (q.method === 'PUT') { const c = propre(b), r = await env.DB.prepare('UPDATE abonnes SET dates=?,jours=?,tz=?,lang=? WHERE cle=? RETURNING ok').bind(c.dates, c.jours, c.tz, c.lang, h).first(); return r ? J({ ok: r.ok }) : J({ e: 'inconnu' }, 404); }
        const r = await env.DB.prepare('SELECT ok,email FROM abonnes WHERE cle=?').bind(h).first(); return r ? J(r) : J({ e: 'inconnu' }, 404);
      }
      return J({ e: 'rien ici' }, 404);
    } catch (e) { console.log('erreur', e?.message); return J({ e: 'serveur' }, 500); }
  },
  async scheduled(_, env) {
    await env.DB.batch([env.DB.prepare('DELETE FROM abonnes WHERE ok=0 AND cree<?').bind(Date.now() - 2 * JOUR), env.DB.prepare('DELETE FROM lettres WHERE ok=0 AND cree<?').bind(Date.now() - 2 * JOUR), env.DB.prepare('DELETE FROM synchros WHERE maj<?').bind(Date.now() - 400 * JOUR), env.DB.prepare('DELETE FROM compteurs WHERE jour<?').bind(utc())]);
    const { results } = await env.DB.prepare('SELECT cle,email,stop,dates,jours,tz,lang,fait FROM abonnes WHERE ok=1 AND fait<? ORDER BY fait LIMIT 400').bind(new Date(Date.now() + 14 * 36e5).toISOString().slice(0, 10)).all(); let n = 0;
    for (const a of results) {
      const T = ici(a.tz); if (T.h < 8 || T.h > 21 || a.fait >= T.jour) continue; const J = JSON.parse(a.jours);
      const L = JSON.parse(a.dates).map(e => ({ ...e, n: ecart(T.jour, e.d) })).filter(e => e.x ? J.includes(e.n) : e.n === 1).sort((x, y) => x.n - y.n || y.x - x.x);
      if (L.length) {
        if (n >= 40) break; const en = a.lang === 'en', f = L[0], s = `${quand(f.n, en).replace(/^./, c => c.toUpperCase())} : ${f.t}` + (L.length > 1 ? ` (+${L.length - 1})` : '');
        const ok = await mail(env, a.email, s, `<h1 style="font-size:20px;margin:0 0 12px">${en ? 'Your reminder' : 'Ton rappel'}</h1>${L.map(e => `<p style="margin:0 0 12px;padding:12px 14px;border-left:4px solid ${e.x ? '#c0392b' : '#a85c6c'};background:#fbf4f2;border-radius:8px"><b>${esc(e.t)}</b><br>${quand(e.n, en)}, ${beau(e.d, en)}${e.h ? en ? ' at ' + e.h : ' à ' + e.h.replace(':', ' h ') : ''}</p>`).join('')}${bouton(env.SITE, en ? 'Open my organiser' : 'Ouvrir mon organisation')}`, L.map(e => `${e.t} : ${quand(e.n, en)}, ${beau(e.d, en)}${e.h ? (en ? ' at ' : ' à ') + e.h : ''}`).join('\n') + `\n\n${env.SITE}`, a.stop, en);
        n++; if (!ok) continue;
      }
      await env.DB.prepare('UPDATE abonnes SET fait=? WHERE cle=?').bind(T.jour, a.cle).run();
    }
    /* lettres arrivées à leur date : envoyées une fois, puis effacées */
    const L = (await env.DB.prepare('SELECT * FROM lettres WHERE ok=1 AND d<=? ORDER BY d LIMIT 60').bind(new Date(Date.now() + 14 * 36e5).toISOString().slice(0, 10)).all()).results;
    for (const a of L) {
      const T = ici(a.tz); if (a.d > T.jour || a.d === T.jour && T.h < 8) continue; if (n >= 40) break; n++;
      const en = a.lang === 'en', du = ici(a.tz, new Date(a.cree)).jour, le = beau(du, en) + ' ' + du.slice(0, 4), S = en ? `A letter from you, written on ${le}` : `Une lettre de toi, écrite le ${le}`;
      if (await mail(env, a.email, S, `<p style="font-size:13px;color:#7d6468;margin:0 0 14px">${S}</p><div style="font:17px/1.7 Georgia,serif;white-space:pre-wrap">${esc(a.texte)}</div>${bouton(env.SITE + '/#vision', en ? 'Write the next one' : 'Écrire la prochaine')}`, S + '\n\n' + a.texte, '', en)) await env.DB.prepare('DELETE FROM lettres WHERE cle=?').bind(a.cle).run();
    }
  }
};
