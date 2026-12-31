/* Voix française dans le navigateur (Piper, voix Siwis). Le texte ne quitte jamais l'appareil. Travaille à part pour ne pas bloquer la page. */
const J = 'https://cdn.jsdelivr.net/npm/', ORT = J + 'onnxruntime-web@1.20.1/dist/', PW = J + '@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize', M = 'https://huggingface.co/rhasspy/piper-voices/resolve/8d2c956a41f53fda9e69322732b123196795ab29/fr/fr_FR/siwis/medium/fr_FR-siwis-medium.onnx';
let ready, S, ort, cfg, phon, bins = {}, tour = 0;
async function get(url, on) {
  let c = null; try { c = await caches.open('voix-1'); const r = await c.match(url); if (r) return await r.arrayBuffer(); } catch {}
  const r = await fetch(url); if (!r.ok) throw Error('reseau'); const total = +r.headers.get('content-length') || 0, rd = r.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; on?.(n, total); }
  const b = new Blob(parts); try { await c?.put(url, new Response(b)); } catch {} return b.arrayBuffer();
}
const init = () => ready ??= (async () => {
  const say = (n, t) => postMessage({ k: 'charge', n, t: t || 63221984 });
  const [m, j, w, d] = await Promise.all([get(M, say), get(M + '.json'), get(PW + '.wasm'), get(PW + '.data')]);
  cfg = JSON.parse(new TextDecoder().decode(j)); bins = { wasm: URL.createObjectURL(new Blob([w], { type: 'application/wasm' })), data: URL.createObjectURL(new Blob([d])) };
  [ort, phon] = await Promise.all([import(ORT + 'ort.wasm.min.mjs'), import(J + '@mintplex-labs/piper-tts-web@1.0.5/dist/piper-o91UDS6e.js')]); ort = ort.default?.InferenceSession ? ort.default : ort;
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = ORT; S = await ort.InferenceSession.create(m, { executionProviders: ['wasm'] });
})().catch(e => { ready = null; throw e; });
const phonemes = text => new Promise(async (ok, no) => {
  try { const m = await phon.createPiperPhonemize({ print: d => { try { ok(JSON.parse(d).phonemes); } catch (e) { no(e); } }, printErr: () => {}, locateFile: u => u.endsWith('.wasm') ? bins.wasm : u.endsWith('.data') ? bins.data : u }); m.callMain(['-l', cfg.espeak.voice, '--input', JSON.stringify([{ text }]), '--espeak_data', '/espeak-ng-data']); } catch (e) { no(e); }
});
async function dire(text) {
  const P = cfg.phoneme_id_map, ids = [...P['^'], ...P['_']]; for (const p of await phonemes(text)) if (P[p]) ids.push(...P[p], ...P['_']); ids.push(...P['$']);
  const { noise_scale: a, length_scale: b, noise_w: c } = cfg.inference, r = await S.run({ input: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]), input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]), scales: new ort.Tensor('float32', Float32Array.from([a, b, c]), [3]) });
  return Float32Array.from(r.output.data);
}
const propre = t => t.replace(/[«»"*_#]/g, ' ').replace(/(\d+)\s*h\s*(\d\d)\b/g, (_, h, m) => `${h} heure${h > 1 ? 's' : ''} ${+m || ''}`).replace(/(\d+)\s*h\b/g, (_, h) => `${h} heure${h > 1 ? 's' : ''}`).replace(/(\d+)\s*min\b\.?/g, '$1 minutes').replace(/(\d+)\s*%/g, '$1 pour cent').replace(/\b1er\b/g, 'premier').replace(/\b(TP|TD|CM|DS|CV|CAF|ENT|PFE)\b/g, m => ({ CAF: 'caf' })[m] || [...m].map(c => ({ T: 'té', P: 'pé', D: 'dé', C: 'cé', M: 'ème', S: 'esse', V: 'vé', E: 'e', N: 'ène', F: 'effe' })[c]).join(' ')).replace(/\s+/g, ' ').trim();
onmessage = async ({ data: d }) => {
  if (d.k === 'stop') { tour++; return; }
  const moi = ++tour;
  try {
    await init(); if (d.k === 'installer') return postMessage({ k: 'pret' });
    const L = d.text.split(/(?<=[.!?…:])\s+|\n+/).map(propre).filter(x => /[\p{L}\d]/u.test(x)); for (let i = 0; i < L.length; i++) { if (moi !== tour) return; const pcm = await dire(L[i]); if (moi !== tour) return; postMessage({ k: 'son', id: d.id, pcm, rate: cfg.audio.sample_rate, fin: i === L.length - 1 }, [pcm.buffer]); }
  } catch (e) { postMessage({ k: 'erreur', id: d.id, m: String(e?.message || e).slice(0, 200) }); }
};
