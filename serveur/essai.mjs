/* Essai sans réseau : node essai.mjs */
import { DatabaseSync } from 'node:sqlite'; import { readFileSync } from 'node:fs'; import w from './worker.js'; import assert from 'node:assert';
const d = new DatabaseSync(':memory:'); d.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
const st = (s, a = []) => { const num = /\?\d/.test(s), run = m => { const q = d.prepare(s); return num ? q[m](Object.fromEntries(a.map((v, i) => [i + 1, v]))) : q[m](...a); }; return { bind: (...b) => st(s, b), first: async () => run('get') ?? null, all: async () => ({ results: run('all') }), run: async () => run('run') }; };
const env = { DB: { prepare: s => st(s), batch: async l => { for (const x of l) await x.run(); } }, SITE: 'https://site.fr', ICI: 'https://r.fr', DE: 'x', MAX_JOUR: '95', RESEND_API_KEY: 'k' };
const M = []; let casse = false; globalThis.fetch = async (u, o) => { M.push(JSON.parse(o.body)); return new Response('{}', { status: casse ? 500 : 200 }); };
const R = Date, fige = t => { globalThis.Date = class extends R { constructor(...a) { super(...(a.length ? a : [t])); } static now() { return new R(t).getTime(); } }; };
const req = (p, m = 'GET', b, cle, o = 'https://site.fr') => w.fetch(new Request('https://r.fr' + p, { method: m, headers: { ...(o ? { Origin: o } : {}), ...(cle ? { Authorization: 'Bearer ' + cle } : {}) }, body: b ? JSON.stringify(b) : undefined }), env);
const base = { email: 'Lina@Exemple.fr', tz: 'Europe/Paris', jours: [7, 3, 1], dates: [{ t: 'Examen <b>Automatique</b>', d: '2027-01-12', h: '09:00', x: 1 }, { t: 'Payer', d: '2027-01-10' }, { t: 'faux', d: 'demain' }] };
fige('2027-01-04T09:00:00Z');
assert.equal((await req('/inscrire', 'POST', base, null, 'https://autre.fr')).status, 403); assert.equal((await req('/inscrire', 'POST', { ...base, email: 'non' })).status, 400);
const { cle } = await (await req('/inscrire', 'POST', base)).json(); assert.equal(M.length, 1); assert(!/Automatique/.test(M[0].html)); const lien = M[0].text.match(/https:\/\/r\.fr(\S+)/)[1];
fige('2027-01-05T09:00:00Z'); await w.scheduled(0, env); assert.equal(M.length, 1, 'rien avant confirmation');
await req(lien); assert.equal((await (await req('/moi', 'GET', null, cle)).json()).ok, 0, 'ouvrir le lien ne confirme pas'); await req(lien, 'POST', null, null, null); assert.equal((await (await req('/moi', 'GET', null, cle)).json()).ok, 1);
const tour = async t => { const a = M.length; fige(t); await w.scheduled(0, env); return M.slice(a).map(m => m.subject); };
assert.deepEqual(await tour('2027-01-05T05:05:00Z'), [], 'pas avant 8 h'); casse = true; await tour('2027-01-05T07:05:00Z'); casse = false;
assert.deepEqual(await tour('2027-01-05T08:05:00Z'), ['Dans 7 jours : Examen <b>Automatique</b>'], 'réessaie après un échec'); assert(M.at(-1).html.includes('&#60;b&#62;')); assert(M.at(-1).headers['List-Unsubscribe']);
assert.deepEqual(await tour('2027-01-05T10:05:00Z'), [], 'une fois par jour'); assert.deepEqual(await tour('2027-01-06T09:05:00Z'), []); assert.deepEqual(await tour('2027-01-09T09:05:00Z'), ['Demain : Payer (+1)']);
await req('/moi', 'PUT', { ...base, dates: [{ t: 'Examen', d: '2027-01-13', x: 1 }] }, cle); assert.deepEqual(await tour('2027-01-11T09:05:00Z'), []); assert.deepEqual(await tour('2027-01-12T09:05:00Z'), ['Demain : Examen']);
const c2 = (await (await req('/inscrire', 'POST', base)).json()).cle; assert.equal((await (await req('/moi', 'GET', null, cle)).json()).ok, 1, 'une autre inscription ne casse rien'); await req(M.at(-1).text.match(/https:\/\/r\.fr(\S+)/)[1], 'POST', null, null, null); assert.equal((await req('/moi', 'GET', null, cle)).status, 404); assert.equal((await (await req('/moi', 'GET', null, c2)).json()).ok, 1);
await req('/inscrire', 'POST', base); await req('/inscrire', 'POST', base); assert.equal((await req('/inscrire', 'POST', base)).status, 429, 'limite par adresse');
await req('/arreter?j=' + d.prepare('SELECT stop FROM abonnes WHERE ok=1').get().stop, 'POST', null, null, null); assert.equal((await req('/moi', 'GET', null, c2)).status, 404); await tour('2027-01-20T09:00:00Z'); assert.equal(d.prepare('SELECT count(*) n FROM abonnes').get().n, 0, 'les non confirmés sont effacés');
fige('2027-02-01T09:00:00Z'); { const n = M.length; await req('/inscrire', 'POST', { ...base, email: 'a@b.fr', lang: 'en', dates: [{ t: 'Final', d: '2027-02-02', h: '09:00', x: 1 }] }); assert.equal(M[n].subject, 'Confirm your reminders'); await req(M[n].text.match(/https:\/\/r\.fr(\S+)/)[1], 'POST', null, null, null); assert.deepEqual(await tour('2027-02-01T09:05:00Z'), ['Tomorrow : Final']); assert(/tomorrow, Tuesday,? 2 February at 09:00/.test(M.at(-1).text), M.at(-1).text); }
console.log('Tout est bon,', M.length, 'mails simulés');
