/* Charge un personnage (fichier .bin de perso/) : maillage, squelette, clignement et sourire. Modèles : VALID avatars, licence MIT. */
window.Humain = async function (T, url) {
  const r = await fetch(url); if (!r.ok) throw Error(url);
  const buf = await r.arrayBuffer(), hl = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), o = 4 + hl;
  const A = (K, [p, n]) => new K(buf, o + p, n), root = new T.Group(), B = {};
  const tex = async (q, srgb) => { const u = URL.createObjectURL(new Blob([A(Uint8Array, q)], { type: 'image/webp' })), i = new Image(); await new Promise((ok, no) => { i.onload = ok; i.onerror = no; i.src = u; }); URL.revokeObjectURL(u); const t = new T.Texture(i); t.flipY = false; t.anisotropy = 4; if (srgb) t.encoding = T.sRGBEncoding; t.needsUpdate = true; return t; };
  /* silhouette : les modèles ont presque tous le même tronc, on le dessine ici (femme : taille et hanches, homme : épaules et torse) */
  const femme = /\/f\d\.bin/.test(url), J = n => h.b.find(q => q.n === n)?.x || [0, 0, 0], ep = J('LeftArm'), co = J('LeftForeArm'), ya = ep[1], xa = ep[0], bosse = (y, c, l) => Math.exp(-(((y / ya - c) / l) ** 2));
  const larg = y => femme ? 1 - .17 * bosse(y, .775, .085) + .13 * bosse(y, .635, .085) - .05 * bosse(y, 1, .07) : 1 + .085 * bosse(y, .97, .13) - .05 * bosse(y, .76, .08) - .03 * bosse(y, .64, .08), prof = y => femme ? 1 - .13 * bosse(y, .775, .08) + .07 * bosse(y, .635, .07) : 1 + .1 * bosse(y, .92, .11) - .07 * bosse(y, .76, .08);
  /* a : part du bras (0 à 1), il suit l'épaule sans s'étirer */
  const forme = (x, y, z, a, os) => { const g = x < 0 ? -1 : 1, px = Math.min(Math.abs(x), xa * 1.15) * g, cou = y > ya * 1.035 ? Math.max(0, 1 - (y / ya - 1.035) / .05) : 1, tx = px * (larg(y) - 1) * cou, bx = g * xa * (larg(ya) - 1); let nx = x + tx * (1 - a) + bx * a, ny = y, nz = z; if (os) return [nx, y, z];
    nz += (z - .055) * (prof(y) - 1) * cou * (1 - a); if (femme) { const d = (Math.abs(x) - .068) / .058; nz += .02 * bosse(y, .893, .05) * Math.exp(-d * d) * Math.max(0, Math.min(1, (z - .07) / .05)) * (1 - a); }
    if (a) { const k = a * (femme ? -.05 : .06) * Math.max(0, Math.min(1, (J('LeftHand')[0] - Math.abs(x)) / .08)), t = Math.max(0, Math.min(1, (Math.abs(x) - xa) / (co[0] - xa))); ny += (y - (ya + (co[1] - ya) * t)) * k; nz += (z - (ep[2] + (co[2] - ep[2]) * t)) * k; } return [nx, ny, nz]; };
  const estBras = h.b.map(q => /^(Left|Right)(Arm|ForeArm|Hand)/.test(q.n) ? 1 : 0); h.b.forEach((q, i) => { q.x = forme(...q.x, estBras[i], true); });
  /* déplace les points, puis corrige la lumière sans marquer les coutures */
  const sculpte = (P, N, I, si, sw, n) => { const cle = new Map(), id = new Uint32Array(n); for (let i = 0; i < n; i++) { const k = Math.round(P[i * 3] * 5e3) + ',' + Math.round(P[i * 3 + 1] * 5e3) + ',' + Math.round(P[i * 3 + 2] * 5e3); let v = cle.get(k); if (v === undefined) cle.set(k, v = cle.size); id[i] = v; }
    const norm = () => { const Q = new Float32Array(cle.size * 3); for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], q = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; for (const e of [I[t], I[t + 1], I[t + 2]]) for (let j = 0; j < 3; j++) Q[id[e] * 3 + j] += q[j]; } for (let i = 0; i < Q.length; i += 3) { const l = Math.hypot(Q[i], Q[i + 1], Q[i + 2]) || 1; Q[i] /= l; Q[i + 1] /= l; Q[i + 2] /= l; } return Q; };
    const av = norm(); for (let i = 0; i < n; i++) { let a = 0, s = 0; for (let j = 0; j < 4; j++) { const w = sw[i * 4 + j]; s += w; a += w * estBras[si[i * 4 + j]]; } const q = forme(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], s ? a / s : 0); P[i * 3] = q[0]; P[i * 3 + 1] = q[1]; P[i * 3 + 2] = q[2]; }
    const ap = norm(); for (let i = 0; i < n; i++) { const k = id[i] * 3, x = N[i * 3] + ap[k] - av[k], y = N[i * 3 + 1] + ap[k + 1] - av[k + 1], z = N[i * 3 + 2] + ap[k + 2] - av[k + 2], l = Math.hypot(x, y, z) || 1; N[i * 3] = x / l; N[i * 3 + 1] = y / l; N[i * 3 + 2] = z / l; } };
  const bones = h.b.map(q => { const b = new T.Bone(); b.name = q.n; B[q.n] = b; return b; });
  h.b.forEach((q, i) => { const p = q.p < 0 ? [0, 0, 0] : h.b[q.p].x; bones[i].position.set(q.x[0] - p[0], q.x[1] - p[1], q.x[2] - p[2]); (q.p < 0 ? root : bones[q.p]).add(bones[i]); });
  root.updateMatrixWorld(true); const sk = new T.Skeleton(bones), meshes = []; let body = null, zones = null, own = null, X0;
  for (const m of h.m) {
    const g = new T.BufferGeometry(), hair = m.mat === 'Hair';
    const P = Float32Array.from(A(Int16Array, m.pos), v => v / 15000), N = Float32Array.from(A(Int8Array, m.nor), v => v / 127); sculpte(P, N, A(Uint32Array, m.idx), A(Uint8Array, m.si), A(Uint8Array, m.sw), m.n);
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3));
    g.setAttribute('uv', new T.BufferAttribute(A(Float32Array, m.uv), 2)); g.setAttribute('skinIndex', new T.BufferAttribute(Uint16Array.from(A(Uint8Array, m.si)), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(Float32Array.from(A(Uint8Array, m.sw), v => v / 255), 4)); g.setIndex(new T.BufferAttribute(A(Uint32Array, m.idx), 1));
    if (m.bl.i[1]) { g.morphAttributes.position = [m.bl, m.sm].map(s => { const a = new Float32Array(m.n * 3), I = A(Uint32Array, s.i), D = A(Int16Array, s.d); I.forEach((k, j) => { for (let c = 0; c < 3; c++) a[k * 3 + c] = D[j * 3 + c] / 2e5; }); return new T.BufferAttribute(a, 3); }); g.morphTargetsRelative = true; }
    const mat = new T.MeshStandardMaterial({ map: m.map ? await tex(m.map, true) : null, normalMap: m.nm ? await tex(m.nm) : null, roughness: hair ? .72 : .78, metalness: 0, skinning: true, morphTargets: !!m.bl.i[1], side: hair ? T.DoubleSide : T.FrontSide, alphaTest: hair ? .35 : 0 }); mat.normalScale.set(.8, -.8);
    if (m.mat === '_Body') body = { mat, base: mat.map, idx: A(Uint32Array, m.idx), uv: A(Float32Array, m.uv), si: A(Uint8Array, m.si), sw: A(Uint8Array, m.sw), n: m.n };
    const s = new T.SkinnedMesh(g, mat); s.receiveShadow = true; s.frustumCulled = false; root.add(s); s.bind(sk, new T.Matrix4()); if (m.bl.i[1]) meshes.push(s);
  }
  const ecart = femme ? 1.27 : 1.34;
  const set = (n, x, y, z, ord = 'XYZ') => { const b = B[n]; if (b) b.rotation.set(x, y, z, ord); };
  const X = { root, B, set, morph(blink, smile) { for (const m of meshes) { m.morphTargetInfluences[0] = blink; m.morphTargetInfluences[1] = smile; } },
    /* ph : pas, w : marche 0..1, hi : salut 0..1, t : temps */
    pose(ph, w, hi, t) {
      const s = Math.sin(ph) * w, c = Math.cos(ph), br = Math.sin(t * 1.5) * .012;
      set('LeftUpLeg', -s * .5, 0, .03 * (1 - w)); set('RightUpLeg', s * .5, 0, -.03 * (1 - w)); set('LeftLeg', w * (.12 + Math.max(0, c) * .8), 0, 0); set('RightLeg', w * (.12 + Math.max(0, -c) * .8), 0, 0); set('LeftFoot', -w * .1, 0, 0); set('RightFoot', -w * .1, 0, 0);
      set('Spine', w * .04, s * .06, 0); set('Spine1', br, 0, 0); set('LeftArm', s * .42 + .05, 0, -ecart - br); set('LeftShoulder', 0, 0, -.07); set('RightShoulder', 0, 0, .07 * (1 - hi)); set('LeftForeArm', 0, -.32 - w * .25, -.05);
      const k = 1 - hi; set('RightArm', (-s * .42 + .05) * k, 0, ecart * k + br - .1 * hi, 'XYZ'); set('RightForeArm', -.6 * hi, (.32 + w * .25) * k, .05 * k + hi * (-1.45 + Math.sin(t * 9) * .25), 'ZYX'); set('RightHand', -.6 * hi, 0, 0);
      set('Neck', 0, 0, 0); set('Head', Math.sin(t * .6) * .02, Math.sin(t * .37) * .12, Math.sin(t * .5) * .02);
    } };
  /* zones de la texture : corps, bras, visage, trouvées par les morceaux reliés du maillage */
  function zone() {
    const N = body.n, par = Uint32Array.from({ length: N }, (_, i) => i), f = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }, I = body.idx, cnt = {};
    for (let i = 0; i < I.length; i += 3) { const a = f(I[i]); par[f(I[i + 1])] = a; par[f(I[i + 2])] = a; }
    for (let i = 0; i < N; i++) { let k = 0; for (let j = 1; j < 4; j++) if (body.sw[i * 4 + j] > body.sw[i * 4 + k]) k = j; const n = h.b[body.si[i * 4 + k]].n, z = /Leg$|Spine|Hips/.test(n) ? 'c' : /ForeArm|Hand/.test(n) ? 'b' : /^Head$|Neck/.test(n) ? 'v' : ''; if (z) { const q = cnt[f(i)] ??= { c: 0, b: 0, v: 0 }; q[z]++; } }
    const kind = {}; for (const k in cnt) { const q = cnt[k], t = q.c + q.b + q.v; if (t < 250) continue; kind[k] = q.c > t * .6 ? 1 : q.b > t * .6 ? 2 : q.v > t * .6 && t > 900 ? 3 : 0; }
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d', { willReadFrequently: true }); g.lineWidth = 2;
    for (const z of [1, 2, 3]) { g.beginPath(); for (let i = 0; i < I.length; i += 3) { if (kind[f(I[i])] !== z) continue; for (let j = 0; j < 3; j++) { const v = I[i + j]; g[j ? 'lineTo' : 'moveTo'](body.uv[v * 2] * 1024, body.uv[v * 2 + 1] * 1024); } g.closePath(); } g.fillStyle = g.strokeStyle = ['', '#f00', '#0f0', '#00f'][z]; g.fill(); g.stroke(); }
    const d = g.getImageData(0, 0, 1024, 1024).data, out = new Uint8Array(1024 * 1024); for (let i = 0; i < out.length; i++) out[i] = d[i * 4] > 127 ? 1 : d[i * 4 + 1] > 127 ? 2 : d[i * 4 + 2] > 127 ? 3 : 0; return out;
  }
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  X0 = o => {
    if (!body) return; o = o || {}; if (own) { own.dispose(); own = null; }
    if (!['haut', 'bas', 'manches', 'jambes', 'levres', 'joues', 'yeux', 'trait', 'iris'].some(k => o[k])) { body.mat.map = body.base; body.mat.needsUpdate = true; return; }
    zones ??= zone(); const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(body.base.image, 0, 0, 1024, 1024);
    const im = g.getImageData(0, 0, 1024, 1024), d = im.data, W = /f2\.bin$/.test(url) ? 640 : 710, L = i => d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11, cloth = i => d[i] - d[i + 2] < 18, k = new Uint8Array(zones.length);
    /* 1 haut, 2 bas, 3 peau à couvrir en haut, 4 peau à couvrir en bas */
    for (let y = 0, q = 0; y < 1024; y++) for (let x = 0; x < 1024; x++, q++) { const z = zones[q], i = q * 4; if (z === 1 && y > 460) k[q] = x >= W ? 1 : x > 316 ? (d[i] - d[i + 2] > 34 && d[i] > d[i + 1] * 1.16 ? 4 : 2) : 0; else if (z === 2) k[q] = y > 300 && cloth(i) && (x < 300 ? y > 900 : true) ? 1 : (x > 500 ? y > 172 : y > 792) ? 3 : 0; else if (z === 3 && y > 420 && cloth(i)) k[q] = 1; }
    const S = [0, 1, 2, 3, 4].map(() => [0, 0, 0, 0, 0]); for (let q = 0; q < k.length; q += 3) if (k[q]) { const a = S[k[q]], i = q * 4; a[0]++; a[1] += L(i); a[2] += d[i]; a[3] += d[i + 1]; a[4] += d[i + 2]; }
    const M = S.map(a => a[0] ? a.slice(1).map(v => v / a[0]) : [128, 128, 128, 128]), top = o.haut ? hex(o.haut) : M[1].slice(1), low = o.bas ? hex(o.bas) : M[2].slice(1);
    for (let q = 0; q < k.length; q++) { const z = k[q]; if (!z || (z === 1 && !o.haut) || (z === 2 && !o.bas) || (z === 3 && !o.manches) || (z === 4 && !o.jambes)) continue; const i = q * 4, t = z & 1 ? top : low; let e = L(i) / M[z][0]; e = z > 2 ? .96 + (e - 1) * .3 + ((q * 7919 >> 3) % 17 - 8) * .004 : .3 + .7 * e; e = Math.max(.42, Math.min(1.45, e)); for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, t[j] * e + (z < 3 ? 10 * (e - 1) : 0)); }
    g.putImageData(im, 0, 0);
    /* maquillage : bords doux par ombre portée */
    const soft = (col, a, blur, op, path) => { g.save(); g.globalCompositeOperation = op; g.globalAlpha = a; g.shadowColor = col; g.shadowBlur = blur; g.shadowOffsetX = 3000; g.translate(-3000, 0); g.fillStyle = g.strokeStyle = '#000'; path(); g.restore(); };
    const lips = () => { g.beginPath(); g.moveTo(273, 369); g.bezierCurveTo(292, 358, 312, 347, 322, 350); g.quadraticCurveTo(333, 354, 344, 350); g.bezierCurveTo(354, 347, 374, 358, 393, 368); g.bezierCurveTo(378, 388, 356, 397, 333, 397); g.bezierCurveTo(308, 397, 288, 388, 273, 369); g.fill(); };
    if (o.levres) { soft(o.levres, .8, 5, 'color', lips); soft(o.levres, .5, 5, 'multiply', lips); soft(o.levres, .3, 5, 'source-over', lips); }
    if (o.joues) for (const x of [196, 470]) soft(o.joues, .42, 60, 'source-over', () => { g.beginPath(); g.ellipse(x, 318, 26, 17, x < 300 ? -.35 : .35, 0, 7); g.fill(); });
    if (o.yeux) for (const x of [268, 398]) { const f = () => { g.beginPath(); g.ellipse(x, 207, 36, 14, x < 300 ? -.08 : .08, 0, 7); g.fill(); }; soft(o.yeux, .55, 16, 'source-over', f); }
    if (o.trait) for (const s of [-1, 1]) { const x = 333 + s * 65; soft('#0d0a0c', .95, 2, 'source-over', () => { g.lineWidth = 4.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - s * 26, 221); g.quadraticCurveTo(x, 211, x + s * 28, 219); g.lineTo(x + s * 42, 209); g.stroke(); }); }
    if (o.iris) for (const x of [147, 522]) { g.save(); g.beginPath(); g.arc(x, 59, 17, 0, 7); g.arc(x, 59, 7, 0, 7, true); g.clip(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = .62; g.fillStyle = o.iris; g.fillRect(x - 20, 39, 40, 40); g.restore(); }
    own = new T.CanvasTexture(c); own.flipY = false; own.anisotropy = 4; own.encoding = T.sRGBEncoding; body.mat.map = own; body.mat.needsUpdate = true;
  };
  X.style = X0;
  for (const n in B) { const m = /^(Left|Right)Hand(Index|Middle|Ring|Pinky)([123])$/.exec(n); if (m) B[n].rotation.z = (m[1] === 'Left' ? -1 : 1) * (.16 + .05 * m[3]); }
  X.pose(0, 0, 0, 0); X.morph(0, .5); return X;
};
