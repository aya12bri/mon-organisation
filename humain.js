/* Charge un personnage (fichier .bin de perso/) : maillage, squelette, clignement et sourire. Modèles : VALID avatars, licence MIT. */
window.Humain = async function (T, url) {
  const r = await fetch(url); if (!r.ok) throw Error(url);
  const buf = await r.arrayBuffer(), hl = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), o = 4 + hl;
  const A = (K, [p, n]) => new K(buf, o + p, n), root = new T.Group(), B = {};
  const tex = async (q, srgb) => { const u = URL.createObjectURL(new Blob([A(Uint8Array, q)], { type: 'image/webp' })), i = new Image(); await new Promise((ok, no) => { i.onload = ok; i.onerror = no; i.src = u; }); URL.revokeObjectURL(u); const t = new T.Texture(i); t.flipY = false; t.anisotropy = 4; if (srgb) t.encoding = T.sRGBEncoding; t.needsUpdate = true; return t; };
  const bones = h.b.map(q => { const b = new T.Bone(); b.name = q.n; B[q.n] = b; return b; });
  h.b.forEach((q, i) => { const p = q.p < 0 ? [0, 0, 0] : h.b[q.p].x; bones[i].position.set(q.x[0] - p[0], q.x[1] - p[1], q.x[2] - p[2]); (q.p < 0 ? root : bones[q.p]).add(bones[i]); });
  root.updateMatrixWorld(true); const sk = new T.Skeleton(bones), meshes = [];
  for (const m of h.m) {
    const g = new T.BufferGeometry(), hair = m.mat === 'Hair';
    g.setAttribute('position', new T.BufferAttribute(Float32Array.from(A(Int16Array, m.pos), v => v / 15000), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(A(Int8Array, m.nor), v => v / 127), 3));
    g.setAttribute('uv', new T.BufferAttribute(A(Float32Array, m.uv), 2)); g.setAttribute('skinIndex', new T.BufferAttribute(Uint16Array.from(A(Uint8Array, m.si)), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(Float32Array.from(A(Uint8Array, m.sw), v => v / 255), 4)); g.setIndex(new T.BufferAttribute(A(Uint32Array, m.idx), 1));
    if (m.bl.i[1]) { g.morphAttributes.position = [m.bl, m.sm].map(s => { const a = new Float32Array(m.n * 3), I = A(Uint32Array, s.i), D = A(Int16Array, s.d); I.forEach((k, j) => { for (let c = 0; c < 3; c++) a[k * 3 + c] = D[j * 3 + c] / 2e5; }); return new T.BufferAttribute(a, 3); }); g.morphTargetsRelative = true; }
    const mat = new T.MeshStandardMaterial({ map: m.map ? await tex(m.map, true) : null, normalMap: m.nm ? await tex(m.nm) : null, roughness: hair ? .72 : .78, metalness: 0, skinning: true, morphTargets: !!m.bl.i[1], side: hair ? T.DoubleSide : T.FrontSide, alphaTest: hair ? .35 : 0 }); mat.normalScale.set(.8, -.8);
    const s = new T.SkinnedMesh(g, mat); s.receiveShadow = true; s.frustumCulled = false; root.add(s); s.bind(sk, new T.Matrix4()); if (m.bl.i[1]) meshes.push(s);
  }
  const set = (n, x, y, z, ord = 'XYZ') => { const b = B[n]; if (b) b.rotation.set(x, y, z, ord); };
  const X = { root, B, set, morph(blink, smile) { for (const m of meshes) { m.morphTargetInfluences[0] = blink; m.morphTargetInfluences[1] = smile; } },
    /* ph : pas, w : marche 0..1, hi : salut 0..1, t : temps */
    pose(ph, w, hi, t) {
      const s = Math.sin(ph) * w, c = Math.cos(ph), br = Math.sin(t * 1.5) * .012;
      set('LeftUpLeg', -s * .5, 0, .03 * (1 - w)); set('RightUpLeg', s * .5, 0, -.03 * (1 - w)); set('LeftLeg', w * (.12 + Math.max(0, c) * .8), 0, 0); set('RightLeg', w * (.12 + Math.max(0, -c) * .8), 0, 0); set('LeftFoot', -w * .1, 0, 0); set('RightFoot', -w * .1, 0, 0);
      set('Spine', w * .04, s * .06, 0); set('Spine1', br, 0, 0); set('LeftArm', s * .42 + .05, 0, -1.4 - br); set('LeftShoulder', 0, 0, -.07); set('RightShoulder', 0, 0, .07 * (1 - hi)); set('LeftForeArm', 0, -.32 - w * .25, -.05);
      const k = 1 - hi; set('RightArm', (-s * .42 + .05) * k, 0, 1.4 * k + br - .1 * hi, 'XYZ'); set('RightForeArm', -.6 * hi, (.32 + w * .25) * k, .05 * k + hi * (-1.45 + Math.sin(t * 9) * .25), 'ZYX'); set('RightHand', -.6 * hi, 0, 0);
      set('Neck', 0, 0, 0); set('Head', Math.sin(t * .6) * .02, Math.sin(t * .37) * .12, Math.sin(t * .5) * .02);
    } };
  for (const n in B) { const m = /^(Left|Right)Hand(Index|Middle|Ring|Pinky)([123])$/.exec(n); if (m) B[n].rotation.z = (m[1] === 'Left' ? -1 : 1) * (.16 + .05 * m[3]); }
  X.pose(0, 0, 0, 0); X.morph(0, .5); return X;
};
