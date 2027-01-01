/* La chambre en 3D : chaque objet ouvre une partie de la vie. Nécessite three.js r128. */
window.Room = function (cv, tags, api) {
  const T = window.THREE;
  if (!T) return null;
  let R;
  try { R = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'low-power' }); } catch { return null; }
  let calm = api.calm();
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  R.outputEncoding = T.sRGBEncoding;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 1, 90), PI = Math.PI;

  /* outils */
  const col = c => new T.Color(c).convertSRGBToLinear(), mats = {};
  const M = (c, r = .85, m = 0) => mats[c + r + m] ??= new T.MeshStandardMaterial({ color: col(c), roughness: r, metalness: m });
  const rb = (w, h, d, r = .06) => {
    r = Math.min(r, w / 2.05, h / 2.05, d / 2.05); const e = .0001, s = new T.Shape();
    s.absarc(e, e, e, -PI / 2, -PI, true); s.absarc(e, h - r * 2, e, PI, PI / 2, true);
    s.absarc(w - r * 2, h - r * 2, e, PI / 2, 0, true); s.absarc(w - r * 2, e, e, 0, -PI / 2, true);
    const g = new T.ExtrudeGeometry(s, { depth: d - r * 2, bevelEnabled: true, bevelSegments: 4, steps: 1, bevelSize: r - e, bevelThickness: r, curveSegments: 4 });
    g.center(); return g;
  };
  const add = (p, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new T.Mesh(geo, typeof mat === 'string' ? M(mat) : mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; p.add(m); return m;
  };
  const box = (p, w, h, d, c, x, y, z, r = .05, ry = 0) => add(p, rb(w, h, d, r), c, x, y, z, 0, ry, 0);
  const cyl = (p, a, b, h, c, x, y, z, rx = 0, rz = 0) => add(p, new T.CylinderGeometry(a, b, h, 28), c, x, y, z, rx, 0, rz);
  const ball = (p, r, c, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = add(p, new T.SphereGeometry(r, 28, 20), c, x, y, z); m.scale.set(sx, sy, sz); return m; };
  const paint = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
  const blob = paint(128, 128, g => { const q = g.createRadialGradient(64, 64, 6, 64, 64, 64); q.addColorStop(0, 'rgba(50,32,16,.55)'); q.addColorStop(1, 'rgba(50,32,16,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
  const under = (p, w, d, x, z, y = .012, o = .8) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: blob, transparent: true, opacity: o, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(x, y, z); p.add(m); };

  const lathe0 = (a, n = 40) => new T.LatheGeometry(a.map(p => new T.Vector2(...p)), n);
  /* matières */
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, ga = (x, s) => Math.exp(-(x * x) / (s * s));
  const rep = (t, a, b = a) => { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(a, b); return t; };
  const std = o => { const { color, ...q } = o; return new T.MeshStandardMaterial({ ...(color ? { color: col(color) } : {}), ...q }); };
  const grain = (base, dk, n = 90) => paint(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const x = rnd() * w, a = 6 + rnd() * 16; g.strokeStyle = dk; g.globalAlpha = .05 + rnd() * .2; g.lineWidth = .6 + rnd() * 2.6; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + a, h * .3, x - a, h * .65, x, h); g.stroke(); } g.globalAlpha = 1; });
  const fuzz = paint(256, 256, g => { const d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = 90 + rnd() * 165; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); g.filter = 'blur(1.3px)'; g.drawImage(g.canvas, 0, 0); });
  const marbleT = rep(paint(1024, 1024, (g, w, h) => { g.fillStyle = '#f1eeea'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { let x = rnd() * w, y = rnd() * h, a = .6 + rnd() * .5; const big = i < 6; for (let k = 0; k < 60; k++) { g.strokeStyle = big ? '#8f8a86' : '#b9b3ac'; g.globalAlpha = big ? .25 : .16; g.lineWidth = (big ? 5 : 1.6) * (.4 + rnd()); g.beginPath(); g.moveTo(x, y); a += (rnd() - .5) * .5; x += Math.cos(a) * 24; y += Math.sin(a) * 24; g.lineTo(x, y); g.stroke(); } } g.globalAlpha = 1; }), .4);
  /* troisième style, bleu et gris : couleur correspondant à chaque couleur du style girly */
  const BL = { '#e2a48e': '#aeb6bf', '#e6cbc5': '#1a1d22', '#e6c3c5': '#6d8299', '#dba9b0': '#263c56', '#e8c8c8': '#262a31', '#c9a5aa': '#2a2d33', '#f0d3d4': '#7d8b9a', '#ead6d1': '#1b1e23', '#e6bfb6': '#54789c', '#f6dcdc': '#bcc7d3', '#fbeeec': '#dfe6ec', '#fff3ef': '#54789c', '#f2d8d8': '#8b99a8', '#fff6f2': '#dfe4ea', '#c8aebb': '#1f2329', '#eab5a0': '#54789c', '#fbe3e4': '#eef1f4', '#cf98a2': '#3b4b5e', '#d8c3dc': '#5d6b7a' };
  const TH = [], tn = (m, g) => { TH.push([m, { color: m.color.clone(), map: m.map }, g]); return m; };
  const walT = rep(grain('#6f4a31', '#2c190d'), .7), oakT = rep(grain('#b08b66', '#6d4c30'), .7);
  const paleT = rep(grain('#f4e9e4', '#dcc4bc', 60), .7), walnut = tn(std({ map: walT, roughness: .42 }), { map: paleT, b: { map: rep(grain('#474d56', '#1f2328', 80), .7) } }), marble = std({ map: marbleT, roughness: .14 }), brass = tn(std({ color: '#d0a55c', metalness: 1, roughness: .24 }), { color: '#e2a48e' }), black = tn(std({ color: '#191a1c', metalness: .55, roughness: .36 }), { color: '#e6cbc5' }), chrome = std({ color: '#d5d8da', metalness: 1, roughness: .16 });
  const fab = (c, k = 3, b = .012) => { const t = fuzz.clone(); t.needsUpdate = true; rep(t, k); return std({ color: c, roughness: .96, bumpMap: t, bumpScale: b }); };
  const furT0 = c => fab(c, 5, .03);
  const wool = fab('#ece6da', 3, .03), linen = fab('#f6f3ed', 6), taupe = tn(fab('#a99a88', 4), { color: '#e6c3c5' }), choc = tn(fab('#5b4335', 4, .02), { color: '#dba9b0' }), leather = std({ color: '#7a4a2d', roughness: .42, bumpMap: rep(fuzz.clone(), 5), bumpScale: .004 }); leather.bumpMap.needsUpdate = true; tn(leather, { color: '#e8c8c8' }); tn(M('#17332b'), { color: '#dba9b0' }); tn(M('#2a2b2d'), { color: '#c9a5aa' }); tn(M('#8b5a33'), { color: '#f0d3d4' }); tn(M('#2b1d14'), { color: '#ead6d1' }); tn(M('#b9854a'), { color: '#e6bfb6' });
  const glow = c => { const m = new T.MeshBasicMaterial({ color: col(c) }); m.toneMapped = false; return m; }, LED = glow('#ffdfa6');
  const pil = (w, h, d, e = .55, wr = .02) => { const g = new T.SphereGeometry(1, 56, 36), p = g.attributes.position, f = v => Math.sign(v) * Math.pow(Math.abs(v), e); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = Math.sin(x * 7 + z * 5) * Math.sin(z * 9 - x * 4) * wr; p.setXYZ(i, f(x) * w / 2, (f(y) + n * 3) * h / 2, f(z) * d / 2); } g.computeVertexNormals(); return g; };
  const pillow = (p, w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0, e, wr) => add(p, pil(w, h, d, e, wr), m, x, y, z, rx, ry, rz);

  /* pièce : baie vitrée sur la ville */
  const room = new T.Group(); S.add(room);
  const herring = paint(1024, 1024, (g, w, h) => { const C = ['#8f7560', '#89705b', '#957b66', '#846b57', '#917863']; g.fillStyle = '#87705b'; g.fillRect(0, 0, w, h); const L = 256, B = 64; for (let r = -2; r < 20; r++) for (let c = -2; c < 6; c++) for (let s = 0; s < 2; s++) { g.save(); g.translate(c * L + (s ? L / 2 : 0), r * B * 1.414); g.rotate(s ? -PI / 4 : PI / 4); g.beginPath(); g.rect(0, 0, L * .707, B); g.clip(); const k = Math.abs(((r + 12) % 12 * 7 + ((c + 4) % 4) * 3 + s * 2)) % 5; g.fillStyle = C[k]; g.fillRect(0, 0, L, B); for (let i = 0; i < 7; i++) { g.strokeStyle = '#4d3420'; g.globalAlpha = .08 + rnd() * .14; g.lineWidth = 1 + rnd(); const y = rnd() * B; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(60, y + 7, 120, y - 7, 190, y + 3); g.stroke(); } g.globalAlpha = .4; g.strokeStyle = '#4a3a2c'; g.lineWidth = 2; g.strokeRect(0, 0, L * .707, B); g.restore(); } });
  const floorM = tn(std({ map: rep(herring, 11, 11), roughness: .3 }), { rgb: [1.75, 1.6, 1.62], b: { rgb: [1.02, 1.12, 1.34] } }); add(room, new T.BoxGeometry(40, .02, 40), floorM, 15, 0, 16);
  const plaster = std({ color: '#d9d1c5', roughness: .94, bumpMap: rep(fuzz.clone(), 14, 5), bumpScale: .006 }); plaster.bumpMap.needsUpdate = true; tn(plaster, { color: '#f6dcdc' });
  add(room, new T.BoxGeometry(.3, 14.4, 44), plaster, -5.15, 6.85, 17.7);
  const X0 = -.75, X1 = 5.75, Y0 = .3, Y1 = 4.75, wall = (a, b, c, d) => add(room, new T.BoxGeometry(b - a, d - c, .3), plaster, (a + b) / 2, (c + d) / 2, -4.15);
  wall(-5.3, X0, -.35, 14); wall(X1, 35, -.35, 14); wall(X0, X1, -.35, Y0); wall(X0, X1, Y1, 14);
  [X0, 1.42, 3.58, X1].forEach(x => box(room, .08, Y1 - Y0, .16, black, x, (Y0 + Y1) / 2, -4.02, .01)); [Y0, Y1].forEach(y => box(room, X1 - X0 + .08, .08, .16, black, (X0 + X1) / 2, y, -4.02, .01));
  { const m = new T.Mesh(new T.PlaneGeometry(X1 - X0, Y1 - Y0), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .07, roughness: .04, metalness: 0, depthWrite: false })); m.position.set((X0 + X1) / 2, (Y0 + Y1) / 2, -4.05); room.add(m); }
  const skyC = document.createElement('canvas'); skyC.width = 2048; skyC.height = 912; const skyT = new T.CanvasTexture(skyC); skyT.encoding = T.sRGBEncoding; skyT.anisotropy = 8;
  { const mm = new T.MeshBasicMaterial({ map: skyT }); mm.toneMapped = false; const m = new T.Mesh(new T.PlaneGeometry(20, 8.9), mm); m.position.set(.6, .75, -6.4); room.add(m); }
  { const sheer = (x, w) => { const g = new T.PlaneGeometry(w, Y1 + .35, 70, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 24) * .075 + Math.sin(p.getX(i) * 9) * .03); g.computeVertexNormals(); const m = add(room, g, tn(std({ color: '#efe8dc', roughness: 1, side: T.DoubleSide, transparent: true, opacity: .93 }), { color: '#fbeeec' }), x, (Y1 + .4) / 2, -3.72); return m; }; sheer(X0 + .1, 1.0); sheer(X1 + .1, 1.1); const q = cyl(room, .03, .03, 8.2, brass, 2.5, Y1 + .32, -3.72, 0, PI / 2); q.castShadow = false; }
  box(room, .06, .2, 40, '#cfc6b8', -4.97, .1, 16, .015); box(room, 4.4, .2, .06, '#cfc6b8', -3, .1, -3.97, .015); box(room, 29, .2, .06, '#cfc6b8', 20.4, .1, -3.97, .015);
  for (let i = 0; i < 24; i++) box(room, .075, 14, .09, walnut, -4.9 + i * .127, 7, -3.93, .012); box(room, 3.05, 14, .03, '#2b1d14', -3.43, 7, -3.985, .005); 
  let TABM = null;
  { const f = (z, y, w, h, fn) => { const g = new T.Group(); g.position.set(-4.96, y, z); g.rotation.y = PI / 2; room.add(g); box(g, w, h, .07, brass, 0, 0, 0, .012); const m = new T.Mesh(new T.PlaneGeometry(w - .06, h - .06), tn(std({ map: paint(420, 560, fn), roughness: .85 }), { b: { map: paint(420, 560, (g, w, h) => { g.fillStyle = '#e9edf1'; g.fillRect(0, 0, w, h); g.fillStyle = '#263c56'; g.beginPath(); g.arc(170, 210, 105, 0, 7); g.fill(); g.fillStyle = '#7f98b2'; g.fillRect(190, 250, 150, 210); g.strokeStyle = '#1a1d22'; g.lineWidth = 5; g.beginPath(); g.moveTo(60, 470); g.lineTo(360, 120); g.stroke(); }) }, map: paint(420, 560, (g, w, h) => { g.fillStyle = '#fbeceb'; g.fillRect(0, 0, w, h); [[210, 200, 1, '#e3aeb6'], [130, 330, .72, '#f1d0d2'], [295, 340, .8, '#dba9b0']].forEach(([x, y, k, c]) => { for (let q = 0; q < 3; q++) for (let i = 0; i < 7 - q; i++) { g.save(); g.translate(x, y); g.rotate(i * 6.283 / (7 - q) + q * .4); g.globalAlpha = .55; g.fillStyle = c; g.beginPath(); g.ellipse(0, -48 * k * (1 - q * .28), 34 * k * (1 - q * .25), 52 * k * (1 - q * .28), 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#e8b45c'; g.beginPath(); g.arc(x, y, 13 * k, 0, 7); g.fill(); }); g.strokeStyle = '#7d9b7c'; g.lineWidth = 5; [[210, 290], [140, 390], [285, 405]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x, 470, 212, 530); g.stroke(); }); }) })); m.position.z = .042; m.receiveShadow = true; m.userData.k = 'vision'; TABM = m.material; g.add(m); };
    f(4.5, 3.0, 1.75, 2.35, (g, w, h) => { g.fillStyle = '#ede6d9'; g.fillRect(0, 0, w, h); [['#23392f', 150, 200, 120, 170], ['#b9854a', 250, 330, 130, 110], ['#d9c7ab', 150, 420, 150, 80]].forEach(([c, x, y, a, b]) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, .5, 0, 7); g.fill(); }); g.strokeStyle = '#1b1a18'; g.lineWidth = 4; g.beginPath(); g.moveTo(60, 480); g.bezierCurveTo(140, 90, 330, 520, 370, 90); g.stroke(); }); }
  box(room, 2.1, 5, .1, walnut, 8.1, 2.5, -3.96, .02); box(room, .05, 1.1, .07, brass, 7.35, 2.2, -3.86, .02);

  /* objets : un groupe par domaine */
  const O = {}, G = (k, x, z, y = 2) => { const g = new T.Group(); g.position.set(x, 0, z); g.userData.k = k; room.add(g); O[k] = { g, at: new T.Vector3(x, y, z), up: 0 }; return g; };
  const dark = '#2a2b2d', cream = '#f5efe2';
  const lampS = []; const orb = (p, x, y, z, q = .15) => { const m = add(p, new T.SphereGeometry(q, 28, 20), glow('#ffe6b8'), x, y, z); m.castShadow = false; lampS.push(m); };

  let g = G('perso', -3.4, -2.0, 2.75); /* lit capitonné */
  under(g, 3.9, 4.8, 0, .1); box(g, 2.95, .22, 3.75, walnut, 0, .3, .05, .05); box(g, 2.5, .16, 3.2, '#17120e', 0, .1, .05, .02); { const l = add(g, new T.BoxGeometry(2.8, .02, 3.6), LED, 0, .185, .05); l.castShadow = false; }
  for (let i = 0; i < 8; i++) pillow(g, .385, 1.75, .3, taupe, -1.3 + i * .372, 1.25, -1.82, 0, 0, 0, .38, 0);
  box(g, 2.6, .42, 3.5, linen, 0, .6, .08, .14); pillow(g, 2.86, .46, 2.75, linen, 0, .82, .5, 0, 0, 0, .3, .05); pillow(g, 2.9, .2, .75, taupe, 0, 1.0, -.72, 0, 0, 0, .34, .04); pillow(g, 2.94, .3, .95, choc, 0, .95, 1.12, 0, 0, 0, .32, .07);
  [-.64, .64].forEach(x => { pillow(g, 1.12, .36, .74, linen, x, 1.14, -1.36, .75, 0, 0, .6, .03); pillow(g, .92, .32, .6, taupe, x * .95, 1.18, -1.1, .85, 0, 0, .6, .03); }); pillow(g, .84, .24, .42, tn(std({ color: '#a8763b', roughness: .6 }), { color: '#fff3ef' }), 0, 1.16, -.86, .8, 0, 0, .6, .02);
  { cyl(g, .3, .3, .06, marble, 1.86, .92, -1.45); cyl(g, .035, .035, .9, brass, 1.86, .46, -1.45); cyl(g, .22, .24, .04, brass, 1.86, .03, -1.45); cyl(g, .07, .09, .03, brass, 1.86, .97, -1.45); orb(g, 1.86, 1.15, -1.45, .17); }

  const cat = new T.Group(); cat.position.set(.62, 1.06, .35); cat.rotation.y = -.5; cat.userData.k = 'cat'; g.add(cat); /* chat endormi */
  const furT = c => fab(c, 5, .03), fur = furT('#8d8781'), fur2 = furT('#6d6762'), body = ball(cat, .36, fur, 0, .13, 0, 1.28, .62, .92); ball(cat, .22, fur, -.24, .16, .02, 1.2, .8, 1.2); ball(cat, .165, fur, .4, .15, .2, 1.05, .85, 1); ball(cat, .07, furT('#e8e2da'), .52, .11, .27, 1, .7, .9);
  [[.33, .31, -.25], [.47, .15, .25]].forEach(([x, z, r]) => add(cat, new T.ConeGeometry(.055, .12, 14), fur2, x, .31, z, .1, 0, r)); { const t2 = add(cat, new T.TorusGeometry(.37, .05, 12, 40, 2.7), fur2, .02, .07, .06, PI / 2, 0, .1); t2.scale.set(1.12, .95, 1); } ball(cat, .07, fur2, .3, .05, .36, 1.6, .7, 1);

  g = G('pro', 1.5, -2.95, 2.05); O.pro.at.set(.1, .75, -2.1); /* bureau en marbre */
  under(g, 4.6, 2.7, 0, .25); box(g, 3.9, .1, 1.5, marble, 0, 1.36, 0, .02); box(g, 3.84, .05, 1.44, brass, 0, 1.29, 0, .01);
  [-1.72, 1.72].forEach(x => { [-.62, .62].forEach(z => box(g, .07, 1.28, .07, brass, x, .64, z, .01)); box(g, .07, .07, 1.3, brass, x, .05, 0, .01); }); box(g, 1.15, .32, 1.2, walnut, 1.05, 1.1, 0, .02); box(g, .3, .03, .04, brass, 1.05, 1.1, .62, .008);
  box(g, 1.7, .012, .72, leather, -.2, 1.416, .22, .004);
  { const l = new T.Group(); l.position.set(-.2, 1.41, -.28); l.rotation.y = .1; g.add(l); box(l, .55, .02, .36, chrome, 0, .012, 0, .008); box(l, .1, .5, .03, chrome, 0, .27, -.1, .01); box(l, 1.65, .98, .045, black, 0, .86, -.05, .015);
    const scr = paint(1024, 600, (c, w, h) => { const q = c.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#f7f5f1'); q.addColorStop(1, '#e9e4da'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = '#17332b'; c.fillRect(0, 0, 190, h); c.fillStyle = '#ffffff30'; for (let i = 0; i < 6; i++) c.fillRect(30, 60 + i * 62, 120 - i % 3 * 22, 16); for (let i = 0; i < 3; i++) { c.fillStyle = '#fff'; c.fillRect(230 + i * 258, 50, 236, 150); c.fillStyle = ['#17493b', '#b9854a', '#b3261e'][i]; c.fillRect(250 + i * 258, 150, 110 + i * 25, 14); c.fillStyle = '#d6d0c5'; c.fillRect(250 + i * 258, 78, 140, 16); } c.fillStyle = '#fff'; c.fillRect(230, 230, 752, 320); for (let i = 0; i < 6; i++) { c.fillStyle = ['#17493b', '#7fa38b', '#b9854a', '#7fa38b', '#b3261e', '#17493b'][i]; c.fillRect(260 + i * 60 + (i % 2) * 40, 258 + i * 46, 250 + (i * 71) % 190, 24); } });
    const p = new T.Mesh(new T.PlaneGeometry(1.59, .92), (() => { const m = new T.MeshBasicMaterial({ map: scr }); m.toneMapped = false; return m; })()); p.position.set(0, .86, -.024); l.add(p); }
  box(g, .72, .02, .24, chrome, -.2, 1.43, .32, .008); pillow(g, .12, .05, .19, std({ color: '#f3f3f1', roughness: .3 }), .4, 1.44, .34, 0, 0, 0, .8, 0);
  box(g, .52, .06, .7, leather, 1.0, 1.44, .22, .015, .15); box(g, .46, .05, .62, std({ color: '#17332b', roughness: .5 }), 1.02, 1.495, .22, .012, -.08); { const c = cyl(g, .012, .012, .34, brass, 1.0, 1.53, .24, PI / 2); c.rotation.z = .5; }
  cyl(g, .1, .085, .2, std({ color: '#f7f5f1', roughness: .25 }), .52, 1.51, .3); cyl(g, .086, .086, .006, '#3a2114', .52, 1.605, .3);
  { cyl(g, .17, .19, .04, black, -1.5, 1.43, -.3); const a = cyl(g, .018, .018, 1.05, brass, -1.5, 1.95, -.3); a.rotation.z = -.1; const b = cyl(g, .016, .016, .8, brass, -1.1, 2.55, -.3); b.rotation.z = -1.3; cyl(g, .05, .16, .16, black, -.72, 2.6, -.3); const d = cyl(g, .13, .13, .01, LED, -.72, 2.515, -.3); d.castShadow = false; }
  { const c = new T.Group(); c.position.set(-.1, 0, 1.6); c.rotation.y = 2.75; g.add(c); under(c, 1.8, 1.8, 0, 0); for (let i = 0; i < 5; i++) { const a = i * 1.257; box(c, .52, .05, .07, chrome, Math.cos(a) * .27, .15, -Math.sin(a) * .27, .02, a); ball(c, .055, black, Math.cos(a) * .5, .06, -Math.sin(a) * .5); } cyl(c, .045, .045, .6, chrome, 0, .46, 0);
    pillow(c, 1.0, .24, .96, leather, 0, .86, .02, 0, 0, 0, .4, .01); for (let i = 0; i < 6; i++) pillow(c, .92 - Math.max(0, i - 4) * .1, .27, .2, leather, 0, 1.12 + i * .225, -.44 - i * .035, -.14, 0, 0, .45, 0); [-.54, .54].forEach(x => { pillow(c, .11, .09, .56, leather, x, 1.24, -.05, 0, 0, 0, .5, 0); box(c, .04, .38, .05, chrome, x, 1.03, -.05, .01); box(c, .04, .04, .4, chrome, x, .85, -.05, .01); }); }

  g = G('univ', -4.62, .85, 3.75); /* bibliothèque éclairée */
  box(g, .08, 2.35, 2.7, walnut, -.3, 2.75, 0, .015); [1.62, 2.4, 3.18, 3.9].forEach(y => box(g, .66, .055, 2.7, walnut, .02, y, 0, .012)); [-1.33, 1.33].forEach(z => box(g, .66, 2.33, .055, walnut, .02, 2.76, z, .012)); [2.36, 3.14, 3.86].forEach(y => { const l = add(g, new T.BoxGeometry(.03, .018, 2.55), LED, -.2, y, 0); l.castShadow = false; });
  const B = ['#17332b', '#8b5a33', '#d8cfbe', '#2a2b2d', '#b9854a', '#efe9dd', '#5b2e26', '#46555a'], BM = B.map((c, i) => tn(std({ color: c, roughness: .65 }), { color: ['#dba9b0', '#f2d8d8', '#fff6f2', '#c8aebb', '#eab5a0', '#fbe3e4', '#cf98a2', '#d8c3dc'][i] })), books = (y, z, n, o = 0) => { for (let i = 0; i < n; i++) { const h = .44 + ((i * 7 + o) % 5) * .045, w = .065 + ((i * 3 + o) % 4) * .02; box(g, .4, h, w, BM[(i * 3 + o) % 8], .04, y + .03 + h / 2, z, .01); z += w + .006; } };
  books(1.62, -1.22, 12); books(2.4, .05, 12, 3); books(3.18, -1.22, 9, 5); box(g, .42, .06, .56, '#efe9dd', .04, 1.68, .75, .01); box(g, .38, .06, .5, '#17332b', .04, 1.74, .75, .01, .15); ball(g, .12, brass, .04, 1.89, .75);
  { const e = paint(512, 256, c => { c.fillStyle = '#23495a'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#c4a673'; [[80, 80, 52, 36], [116, 168, 28, 48], [260, 80, 40, 28], [276, 144, 36, 48], [372, 80, 80, 40], [428, 184, 32, 18]].forEach(q => { c.beginPath(); c.ellipse(q[0], q[1], q[2], q[3], .3, 0, 7); c.fill(); }); }); cyl(g, .13, .15, .04, brass, .04, 2.45, -.75); cyl(g, .014, .014, .14, brass, .04, 2.53, -.75); O.globe = add(g, new T.SphereGeometry(.21, 32, 24), std({ map: e, roughness: .35 }), .04, 2.78, -.75); add(g, new T.TorusGeometry(.24, .011, 8, 40, PI), brass, .04, 2.78, -.75, 0, PI / 2, -PI / 2 + .3); }
  add(g, lathe0([[0, 0], [.1, 0], [.17, .14], [.15, .32], [.06, .44], [.075, .52], [.055, .52], [.045, .44], [0, .42]]), std({ color: '#efe9dd', roughness: .35, side: T.DoubleSide }), .04, 3.21, .5); add(g, lathe0([[0, 0], [.07, 0], [.12, .1], [.05, .26], [.06, .3], [0, .28]]), std({ color: '#2a2b2d', roughness: .3 }), .04, 3.21, .92);

  g = G('loisir', -4.35, 2.55, 2.45); /* guitare sur pied */
  { under(g, 1.3, 1.3, .1, 0); const q = new T.Group(); q.position.set(.05, .28, 0); q.rotation.order = 'YXZ'; q.rotation.set(-.16, PI / 2 - .25, 0); g.add(q); const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.5, 0, .52, .5, .3, .62); s.bezierCurveTo(.24, .68, .28, .74, .31, .82); s.bezierCurveTo(.38, 1.1, .16, 1.14, 0, 1.1); s.bezierCurveTo(-.16, 1.14, -.38, 1.1, -.31, .82); s.bezierCurveTo(-.28, .74, -.24, .68, -.3, .62); s.bezierCurveTo(-.52, .5, -.5, 0, 0, 0);
    const eg = new T.ExtrudeGeometry(s, { depth: .17, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 3, curveSegments: 30 }); add(q, eg, [std({ map: rep(grain('#c98d4e', '#7d4b1f'), 1.2), roughness: .22 }), std({ color: '#5a2f17', roughness: .25 })], 0, 0, -.085); cyl(q, .115, .115, .012, '#120b07', 0, .7, .104, PI / 2); add(q, new T.TorusGeometry(.13, .012, 8, 36), '#e6d3a8', 0, .7, .104); box(q, .3, .045, .03, '#24140b', 0, .32, .112, .01); box(q, .085, 1.12, .045, '#24140b', 0, 1.32, .085, .012); box(q, .15, .3, .04, '#5a2f17', 0, 2.0, .07, .02); for (let i = 0; i < 6; i++) { const t2 = cyl(q, .0025, .0025, 1.6, chrome, -.03 + i * .012, 1.12, .118); t2.castShadow = false; } [1.92, 2.0, 2.08].forEach(y => [-.1, .1].forEach(x => ball(q, .02, brass, x, y, .07))); [-.22, .22].forEach(z => { const l = cyl(g, .02, .02, .62, black, .2, .24, z); l.rotation.z = .75; }); cyl(g, .02, .02, .9, black, -.08, .45, 0); }

  g = G('sante', -4.1, 3.95, 1.35); /* sport */
  under(g, 1.9, 1.7, .1, 0); { const m = fab('#46555a', 3); cyl(g, .19, .19, 1.35, m, -.5, .68, .1); [.35, 1.02].forEach(y => cyl(g, .195, .195, .05, leather, -.5, y, .1)); }
  { const b = ball(g, .34, std({ color: '#b85a26', roughness: .75, bumpMap: rep(fuzz.clone(), 6), bumpScale: .015 }), .55, .34, .35), K = M('#1b1513'); b.material.bumpMap.needsUpdate = true; [[0, 0], [PI / 2, 0], [0, PI / 2]].forEach(([x, y]) => add(b, new T.TorusGeometry(.339, .007, 6, 60), K, 0, 0, 0, x, y, 0)); }
  { box(g, .5, .05, 1.0, black, .05, .3, -.5, .01); box(g, .5, .05, 1.0, black, .05, .72, -.5, .01); [-.95, -.05].forEach(z => box(g, .45, .75, .04, black, .05, .38, z, .01)); [.42, .84].forEach((y, r) => [-.78, -.5, -.22].forEach(z => { const k = r ? .8 : 1; cyl(g, .022, .022, .42, chrome, .05, y, z, 0, PI / 2); [-.17, .17].forEach(x => cyl(g, .1 * k, .1 * k, .12, black, .05 + x, y, z, 0, PI / 2)); })); }

  g = G('admin', 4.75, -3.25, 2.0); /* enfilade à dossiers */
  under(g, 2.6, 1.7, 0, .1); box(g, 1.9, .78, .85, walnut, 0, .72, 0, .02); box(g, 1.96, .05, .9, marble, 0, 1.14, 0, .01); [-.47, .47].forEach(x => { box(g, .9, .7, .03, walnut, x, .72, .43, .01); box(g, .025, .34, .03, brass, x + (x < 0 ? .36 : -.36), .72, .46, .006); }); [[-.85, .33], [.85, .33], [-.85, -.33], [.85, -.33]].forEach(([x, z]) => box(g, .05, .34, .05, brass, x, .17, z, .008));
  ['#17332b', '#8b5a33', '#d8cfbe', '#2a2b2d', '#b9854a'].forEach((c, i) => { box(g, .15, .6, .46, BM[i], -.75 + i * .16, 1.47, -.08, .012); box(g, .09, .16, .008, '#f7f5f1', -.75 + i * .16, 1.56, .154, .003); }); box(g, .5, .07, .36, leather, .45, 1.2, .05, .01); box(g, .3, .004, .42, '#ffffff', .45, 1.24, .05, .001, .2);

  g = G('maison', 4.6, -.7, 3.15); /* figuier */
  under(g, 2, 2, 0, 0); { const p = []; for (let i = 0; i <= 14; i++) p.push([.36 + i * .008 + (i % 2) * .012, i * .055]); add(g, lathe0([[0, 0], ...p, [.44, .77], [.42, .7], [0, .7]]), std({ color: '#efeae1', roughness: .6, side: T.DoubleSide }), 0, 0, 0); cyl(g, .42, .42, .02, '#33241a', 0, .71, 0); }
  const leaves = []; { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.16, .08, .2, .3, .27, .55); s.bezierCurveTo(.3, .85, .12, .98, 0, 1); s.bezierCurveTo(-.12, .98, -.3, .85, -.27, .55); s.bezierCurveTo(-.2, .3, -.16, .08, 0, 0); const L = new T.ShapeGeometry(s, 16), p = L.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, -y * y * .3 + Math.abs(x) * .3 + Math.sin(y * 14) * .012); } L.computeVertexNormals(); const LM = ['#2c5a35', '#38703f', '#23492c'].map(c => std({ color: c, side: T.DoubleSide, roughness: .38 }));
    [[0, 0, 0], [.16, .12, 1.4], [-.14, .1, 3.6]].forEach(([tx, tz, o]) => { const c = new T.CatmullRomCurve3([[0, .7, 0], [tx * .4, 1.3, tz * .4], [tx, 2.0, tz], [tx * 2.2, 2.75, tz * 2]].map(q => new T.Vector3(...q))); add(g, new T.TubeGeometry(c, 20, .028, 8), '#5d4632'); for (let i = 0; i < 15; i++) { const u = .28 + i / 15 * .74, q = c.getPoint(Math.min(1, u)), h = new T.Group(); h.position.copy(q); h.rotation.y = o + i * 2.4; g.add(h); const k = .5 + ((i * 5) % 4) * .07; const l = add(h, L, LM[i % 3], 0, 0, .02, 1.15 - u * .75); l.scale.set(k, k, k); leaves.push(h); } }); }
  { const w = new T.Group(); w.position.set(-.85, 0, .5); w.rotation.y = 2.6; g.add(w); under(w, .9, .7, 0, 0); cyl(w, .15, .19, .34, brass, 0, .18, 0); const s2 = cyl(w, .014, .03, .62, brass, .36, .33, 0); s2.rotation.z = -.8; add(w, new T.TorusGeometry(.17, .015, 8, 28, 3.6), brass, -.15, .3, 0, 0, 0, 1.2); }

  g = G('plan', -1.32, -3.95, 3.95); /* écran mural : le mois */
  { const d = new Date(), y = d.getFullYear(), m = d.getMonth(), f = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
    const t2 = paint(512, 720, (c, w, h) => { c.fillStyle = '#12211c'; c.fillRect(0, 0, w, h); c.fillStyle = '#f5efe2'; c.font = '600 128px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(d.getDate(), 38, 110); c.font = '500 40px sans-serif'; c.fillStyle = '#d6ab63'; c.fillText(d.toLocaleDateString(window.LOC || 'fr-FR', { month: 'long' }), 40, 208); c.textAlign = 'center'; c.font = '500 30px sans-serif'; for (let i = 1; i <= n; i++) { const p = f + i - 1, x = 58 + (p % 7) * 66, Y = 300 + Math.floor(p / 7) * 72; if (i === d.getDate()) { c.fillStyle = '#b3261e'; c.beginPath(); c.arc(x, Y, 29, 0, 7); c.fill(); c.fillStyle = '#fff'; } else c.fillStyle = i < d.getDate() ? '#7d8a84' : '#f5efe2'; c.fillText(i, x, Y + 2); } });
    box(g, .92, 1.3, .06, black, 0, 2.95, .02, .015); const mm = new T.MeshBasicMaterial({ map: t2 }); mm.toneMapped = false; const p = new T.Mesh(new T.PlaneGeometry(.86, 1.22), mm); p.position.set(0, 2.95, .056); g.add(p); }

  let TABT = null; const cadre = () => { if (TABM && TABT) { TABM.map = TABT; TABM.color.setRGB(1, 1, 1); TABM.needsUpdate = true; } };
  const CD = new T.Group(), GD = new T.Group(); room.add(CD, GD);
  { const room = CD, rug = rb(4.6, .06, 3.3, .025), t2 = paint(920, 660, (g2, w, h) => { g2.fillStyle = '#e7dfd1'; g2.fillRect(0, 0, w, h); g2.strokeStyle = '#b9854a'; g2.lineWidth = 5; g2.globalAlpha = .75; for (let i = 0; i < 3; i++) { g2.beginPath(); g2.arc(w * .3, h * .55, 130 + i * 70, 0, 7); g2.stroke(); } g2.fillStyle = '#c9bca8'; g2.beginPath(); g2.arc(w * .74, h * .3, 120, 0, 7); g2.fill(); g2.globalAlpha = .16; g2.drawImage(fuzz.image, 0, 0, w, h); g2.globalAlpha = 1; }); under(room, 5.6, 4.2, -.1, 1.2, .012, .5); add(room, rug, wool, -.1, .035, 1.2); const p = new T.Mesh(new T.PlaneGeometry(4.5, 3.2), tn(std({ map: t2, roughness: 1, bumpMap: wool.bumpMap, bumpScale: .03 }), { b: { map: paint(920, 660, (c, w, h) => { c.fillStyle = '#5f6d7c'; c.fillRect(0, 0, w, h); c.fillStyle = '#33475d'; c.fillRect(0, 0, w * .34, h); c.fillStyle = '#8a98a7'; c.fillRect(w * .34, h * .62, w * .66, h * .38); c.globalAlpha = .16; c.drawImage(fuzz.image, 0, 0, w, h); c.globalAlpha = 1; }) } })); p.rotation.x = -PI / 2; p.position.set(-.1, .069, 1.2); p.receiveShadow = true; room.add(p); }
  /* décor girly */
  { const heart = k => { const s = new T.Shape(); s.moveTo(0, -.9 * k); s.bezierCurveTo(-.35 * k, -.55 * k, -1.05 * k, -.15 * k, -1.0 * k, .4 * k); s.bezierCurveTo(-.95 * k, .98 * k, -.2 * k, 1.05 * k, 0, .45 * k); s.bezierCurveTo(.2 * k, 1.05 * k, .95 * k, .98 * k, 1.0 * k, .4 * k); s.bezierCurveTo(1.05 * k, -.15 * k, .35 * k, -.55 * k, 0, -.9 * k); return s; };
    const ex = (k, d, b) => { const g = new T.ExtrudeGeometry(heart(k), { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 6, curveSegments: 40 }); g.center(); return g; };
    under(GD, 5.6, 5, 0, 1.2, .012, .45); const fl = fab('#f7cdd3', 1.6, .09); add(GD, ex(2.05, .03, .05), fl, 0, .06, 1.2, -PI / 2, 0, PI / 4);
    const pts = heart(.5).getPoints(40).map(p => new T.Vector3(p.x, p.y, 0)), n = add(GD, new T.TubeGeometry(new T.CatmullRomCurve3(pts.slice(0, -1), true, 'catmullrom', .2), 160, .026, 10, true), glow('#ffb9c8'), -3.43, 3.45, -3.8); n.castShadow = false; const hl = new T.PointLight(col('#ffb3c0'), .7, 4, 2); hl.position.set(-3.43, 3.4, -3.3); GD.add(hl);
    const bulb = new T.SphereGeometry(.032, 10, 8), bm = glow('#ffe0b0'), wire = std({ color: '#f3d9cf', roughness: .7 }); [[-4.85, -3.4], [-3.4, -1.95]].forEach(([a, b]) => { const f = u => new T.Vector3(a + (b - a) * u, 4.75 - Math.sin(u * PI) * .42, -3.82), c = new T.CatmullRomCurve3([0, .2, .4, .6, .8, 1].map(f)); add(GD, new T.TubeGeometry(c, 30, .006, 5), wire).castShadow = false; for (let i = 0; i <= 11; i++) { const p = c.getPoint(i / 11), m = add(GD, bulb, bm, p.x, p.y - .04, p.z); m.castShadow = false; } });
    add(GD, ex(.36, .1, .09), fab('#dfa0aa', 3), -3.3, 1.42, -2.55, -.55, .15, 0);
    const bq = (x, y, z, k) => { const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(k); GD.add(g); add(g, lathe0([[0, 0], [.1, 0], [.15, .1], [.11, .26], [.13, .32], [.11, .32], [.09, .26], [0, .24]]), std({ color: '#fff5f2', roughness: .2, side: T.DoubleSide })); const PT = [], C = ['#eeb7c0', '#f6d6d8', '#fff0ee', '#dc9ba6'].map(c => std({ color: c, roughness: .8, side: T.DoubleSide })), pe = new T.SphereGeometry(.062, 12, 7, 0, PI * 2, 0, 1.25); for (let i = 0; i < 19; i++) { const a = i * 2.4, q = Math.sqrt(i / 19) * .25, f = new T.Group(); f.position.set(Math.cos(a) * q, .5 - q * .55, Math.sin(a) * q); f.rotation.set(Math.sin(a) * q * 3, 0, -Math.cos(a) * q * 3); g.add(f); for (let r = 0; r < 3; r++) for (let j = 0; j < 5; j++) { const m = new T.Object3D(); m.rotation.y = j * 1.257 + r * .6; f.add(m); (PT[i % 4] ??= []).push(m); m.scale.setScalar(1 - r * .24); m.rotation.order = 'YXZ'; m.rotation.x = .75 - r * .3; m.translateZ(.03 * (1 - r * .3)); } } g.updateMatrixWorld(true); const inv = new T.Matrix4().copy(g.matrixWorld).invert(), mt = new T.Matrix4(); PT.forEach((L, c) => { const q = new T.InstancedMesh(pe, C[c], L.length); L.forEach((m, i) => q.setMatrixAt(i, mt.multiplyMatrices(inv, m.matrixWorld))); q.frustumCulled = false; g.add(q); }); for (let i = 0; i < 6; i++) { const l = ball(g, .1, '#6f9a72', Math.cos(i * 1.05) * .22, .33, Math.sin(i * 1.05) * .22, 1, .25, .55); l.rotation.y = -i * 1.05; } };
    bq(2.95, .75, 2.55, 1); bq(3.05, 1.41, -3.2, 1.05); bq(5.35, 1.165, -3.2, .85);
    const tb = new T.Group(); tb.position.set(4.12, 1.0, 1.95); tb.rotation.y = -2.0 + PI + PI; tb.scale.setScalar(.95); GD.add(tb); const f1 = furT0('#d9a88a'), f2 = furT0('#f7e3d6'); ball(tb, .24, f1, 0, .24, 0, 1, 1.1, .9); ball(tb, .16, f2, 0, .23, .1, 1, 1.1, .8); ball(tb, .19, f1, 0, .62, .02); ball(tb, .085, f2, 0, .58, .16, 1.1, .85, .9); ball(tb, .025, '#3a2320', 0, .61, .235); [-1, 1].forEach(q => { ball(tb, .075, f1, q * .15, .78, 0, 1, 1, .6); ball(tb, .02, '#1d1210', q * .07, .67, .18); ball(tb, .085, f1, q * .25, .33, .08, .8, 1.5, .8).rotation.z = q * .6; ball(tb, .1, f1, q * .15, .08, .22, .9, .9, 1.5); ball(tb, .06, fl, q * .07, .445, .17, 1.3, .8, .5); });
  }
  { const c = new T.Group(); c.position.set(4.25, 0, 2.0); c.rotation.y = -2.0; room.add(c); under(c, 2.6, 2.6, 0, 0); cyl(c, .62, .62, .1, black, 0, .1, 0); pillow(c, 1.55, .62, 1.5, wool, 0, .45, 0, 0, 0, 0, .5, .01); const s = add(c, new T.TorusGeometry(.72, .27, 22, 50, 3.9), wool, 0, .92, -.05, PI / 2, 0, PI - .38); s.scale.set(1, 1, 1.45); pillow(c, 1.1, .3, 1.05, wool, 0, .8, .12, 0, 0, 0, .55, .01); pillow(c, .62, .5, .22, choc, .1, 1.12, -.3, -.3, .1, .1, .6, .03); }
  { const c = new T.Group(); c.position.set(2.75, 0, 2.75); room.add(c); under(c, 1.5, 1.5, 0, 0); cyl(c, .5, .5, .06, marble, 0, .72, 0); cyl(c, .06, .06, .68, brass, 0, .36, 0); cyl(c, .3, .32, .04, brass, 0, .03, 0); box(c, .42, .04, .3, '#efe9dd', -.08, .775, .05, .008, .4); ball(c, .09, std({ color: '#17332b', roughness: .2 }), .25, .82, -.15); }

  /* personnage aux proportions réalistes */
  const pill = (q, l) => { const p = []; for (let i = 0; i <= 8; i++) { const a = -PI / 2 + i * PI / 16; p.push([Math.max(0, Math.cos(a) * q), Math.sin(a) * q - l / 2]); } for (let i = 0; i <= 8; i++) { const a = i * PI / 16; p.push([Math.max(0, Math.cos(a) * q), Math.sin(a) * q + l / 2]); } return lathe0(p, 20); };
  const loft = (R0, n = 72, fn) => { const rows = fn ? 130 : 46, c = [1, 2, 3].map(k => new T.CatmullRomCurve3(R0.map(q => new T.Vector3(q[0], q[k] || 0, 0)))), P2 = [], UV = [], I = [], C2 = []; for (let j = 0; j <= rows; j++) { const u = j / rows, a = c[0].getPoint(u), b = c[1].getPoint(u), z0 = c[2].getPoint(u).y; for (let i = 0; i <= n; i++) { const t2 = i / n * PI * 2, x = Math.sin(t2) * a.y, z = Math.cos(t2) * b.y + z0; P2.push(x, a.x, z); UV.push(i / n * 3, a.x * 1.5); if (fn) C2.push(...fn(x, a.x, z)); } } for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; I.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P2, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); if (fn) g.setAttribute('color', new T.Float32BufferAttribute(C2, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  const av = G('av', .1, 1.15, 3), av2 = G('av2', 1.75, 1.75, 3), pet = new T.Group(); pet.userData.k = 'cat'; room.add(pet); pet.position.set(-1, 0, 1.6);
  const actor = (g, k, hx, hz) => ({ g, at: O[k].at, k, home: [hx, hz], P: null, want: '', wave: 0, walk: 0, hi: 0, goal: null, idle: 6, spd: 0 });
  const A1 = actor(av, 'av', .1, 1.15), A2 = actor(av2, 'av2', 1.75, 1.75); av2.visible = false; A2.idle = 11; let petKind = 'chat';
  const wipe = g => { g.traverse(o => o.geometry?.dispose()); while (g.children.length) g.remove(g.children[0]); };
  function face(p, y, z, w, k = 1) { return [-w, w].map(x => { const m = ball(p, .05 * k, std({ color: '#17110d', roughness: .1 }), x, y, z, 1, 1.1, .6); ball(m, .014 * k, glow('#ffffff'), .016 * k, .02 * k, .046 * k); return m; }); }
  function person(A, id) {
    if (A.want === id) return; A.want = id; if (!id) { A.P = null; A.g.visible = false; dirty = true; wake(); return; }
    window.Humain(T, 'perso/' + id + '.bin').then(h => {
      if (A.want !== id) return; A.g.traverse(o => { if (o.isSkinnedMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.normalMap?.dispose(); o.material.dispose(); } }); while (A.g.children.length) A.g.remove(A.g.children[0]); under(A.g, 1.3, 1.3, 0, 0, .075, .75); h.root.scale.setScalar(1.88); A.g.add(h.root); if (A === A1) h.style(A.st); A.at.y = (id[0] === 'h' ? 1.83 : 1.75) * 1.88 + .3; A.P = h; if (A === A2) A.wave = 1.8; look(); dirty = true; wake();
    }).catch(() => { if (A.want !== id) return; A.want = ''; if (A === A1) api.fail?.(); });
  }
  function animal(k) {
    wipe(pet); petKind = k; setTimeout(() => pet.traverse(o => { o.castShadow = false; })); cat.visible = k === 'chat'; pet.visible = k !== 'chat' && k !== 'aucun'; if (!pet.visible) return; under(pet, 1.1, 1.3, 0, 0, .075, .7);
    if (k === 'chien') { const c = furT('#c79a63'), w = furT('#efe2cb'), d = furT('#8d6237'), bd = add(pet, loft([[-.62, .1, .1], [-.5, .2, .21], [-.1, .195, .2, -.01], [.25, .235, .27, .02], [.42, .15, .17]], 36), c, 0, .66, 0, PI / 2); [[-.13, .26], [.13, .26], [-.14, -.42], [.14, -.42]].forEach(([x, z]) => { add(pet, loft([[.02, .05, .055], [.3, .06, .07], [.62, .09, .11]], 18), c, x, .02, z); ball(pet, .07, w, x, .05, z + .04, 1, .7, 1.4); }); add(pet, loft([[0, .15, .16], [.3, .12, .13]], 24), c, 0, .8, .34, .7); ball(pet, .2, c, 0, 1.12, .56, .95, .92, 1.05); add(pet, loft([[0, .11, .1], [.2, .075, .07], [.25, .05, .045]], 24), w, 0, 1.07, .66, PI / 2 + .1); ball(pet, .04, std({ color: '#17110d', roughness: .2 }), 0, 1.08, .92); [-1, 1].forEach(s => { const e = ball(pet, .12, d, s * .18, 1.08, .5, .35, 1.35, .8); e.rotation.z = s * .15; }); face(pet, 1.17, .725, .085, .62); add(pet, new T.TorusGeometry(.155, .022, 8, 30), leather, 0, .93, .44, .85); const q = add(pet, loft([[0, .05, .05], [.25, .06, .06], [.5, .02, .02]], 16), c, 0, .82, -.58, -.75); q.name = 'q'; }
    if (k === 'lapin') { const c = furT('#d9cfc2'), w = furT('#f5f0e8'); ball(pet, .28, c, 0, .29, -.08, .92, .95, 1.25); ball(pet, .18, c, 0, .55, .22, .9, .95, 1.1); [-1, 1].forEach(s => { add(pet, loft([[0, .035, .02], [.2, .06, .022], [.42, .015, .012]], 18), c, s * .07, .68, .14, -.2, 0, s * -.14); ball(pet, .08, w, s * .12, .06, .22, .8, .7, 1.6); }); face(pet, .58, .385, .1, .66); ball(pet, .02, '#c98279', 0, .54, .425); const q = ball(pet, .09, w, 0, .3, -.42); q.name = 'q'; }
    if (k === 'robot') { const c = std({ color: '#f1f0ec', roughness: .18, metalness: .1 }); pillow(pet, .52, .55, .46, c, 0, .42, 0, 0, 0, 0, .7, 0); pillow(pet, .62, .48, .5, c, 0, .96, 0, 0, 0, 0, .6, 0); pillow(pet, .52, .34, .2, std({ color: '#0d1112', roughness: .08 }), 0, .96, .19, 0, 0, 0, .55, 0); [-.11, .11].forEach(x => ball(pet, .045, glow('#8ff5d0'), x, .97, .285, 1, 1.3, .25)); [-.24, .24].forEach(x => cyl(pet, .14, .14, .09, black, x, .14, 0, 0, PI / 2)); cyl(pet, .012, .012, .16, brass, 0, 1.25, 0); const q = ball(pet, .04, brass, 0, 1.35, 0); q.name = 'q'; }
  }
  const SPOT = [[.1, 1.15], [-2.6, 2.5], [-2.3, .9], [2.6, .6], [.6, -.2]], turn = (g, a, k) => { let d = (a - g.rotation.y) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; g.rotation.y += d * k; };
  function act(A, B, dt) {
    if (!A.P) return; const g = A.g, p = g.position, h = A.home;
    if (zoom && !A.goal && Math.hypot(p.x - h[0], p.z - h[1]) > .1) A.goal = h;
    A.idle -= dt; if (!A.goal && !calm && !zoom && A.idle < 0 && A.wave <= 0) { const q = B.goal || [B.g.position.x, B.g.position.z], l = SPOT.filter(s => !B.P || Math.hypot(s[0] - q[0], s[1] - q[1]) > 1.2); A.goal = l[Math.floor(Math.random() * l.length)]; A.idle = 7 + Math.random() * 8; }
    if (A.goal && calm) { p.x = A.goal[0]; p.z = A.goal[1]; A.goal = null; R.shadowMap.needsUpdate = true; }
    if (A.goal) { const dx = A.goal[0] - p.x, dz = A.goal[1] - p.z, d = Math.hypot(dx, dz); if (d < .06) { A.goal = null; A.spd = 0; } else { A.spd = zoom ? 2.6 : 1.35; const m = Math.min(d, A.spd * dt); p.x += dx / d * m; p.z += dz / d * m; if (B.P && !zoom) { const ex = p.x - B.g.position.x, ez = p.z - B.g.position.z, e = Math.hypot(ex, ez); if (e < .95) { const n = 1.8 * dt / d; p.x += -dz * n; p.z += dx * n; } } turn(g, Math.atan2(dx, dz), .2); } } else turn(g, PI / 4 + az, calm ? 1 : .12);
    const tt = t + (A === A2 ? 1.7 : 0), ph = tt * (A.spd * 2.6 + 2.4); A.walk += ((A.goal ? 1 : 0) - A.walk) * (calm ? 1 : .15); A.wave = Math.max(0, A.wave - dt); A.hi += ((A.wave > 0 && !calm ? 1 : 0) - A.hi) * (calm ? 1 : .12); A.P.pose(ph, A.walk, A.hi, tt); A.P.root.position.y = -A.walk * .03 + A.walk * Math.abs(Math.cos(ph)) * .03; A.P.morph(!calm && tt % 4.1 < .13 ? 1 : 0, .4 + A.hi * .5);
    A.at.x = p.x; A.at.z = p.z;
  }
  function live(dt) {
    av2.visible = !!A2.P && !zoom; act(A1, A2, dt); act(A2, A1, dt); if (!A1.P) return; const p = av.position, goal = A1.goal, spd = A1.spd;
    if (pet.visible) { const a = av.rotation.y, tx = goal ? p.x - Math.sin(a) * 1.25 : p.x - Math.cos(a) * 1.0, tz = goal ? p.z - Math.cos(a) * 1.25 : p.z + Math.sin(a) * 1.0, dx = tx - pet.position.x, dz = tz - pet.position.z, d = Math.hypot(dx, dz); if (calm) { pet.position.set(tx, 0, tz); turn(pet, PI / 4 + az, 1); } else if (d > .12) { const m = Math.min(d, (spd || 1.2) * 1.15 * dt); pet.position.x += dx / d * m; pet.position.z += dz / d * m; pet.position.y = petKind === 'robot' ? 0 : Math.abs(Math.sin(t * 9)) * (petKind === 'lapin' ? .2 : .05); turn(pet, Math.atan2(dx, dz), .2); } else { pet.position.y = 0; turn(pet, PI / 4 + az, .12); } const q = pet.getObjectByName('q'); if (q) q.rotation.z = Math.sin(t * 8) * .35; }
  }

  /* neige, pétales, pluie autour de la chambre */
  const N = 260, pos = new Float32Array(N * 3), sd = Array.from({ length: N }, () => [Math.random(), Math.random(), Math.random(), Math.random()]);
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3));
  const dot = paint(64, 64, c => { const q = c.createRadialGradient(32, 32, 4, 32, 32, 31); q.addColorStop(0, '#fff'); q.addColorStop(.6, '#fff'); q.addColorStop(1, '#fff0'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); });
  const pm = new T.PointsMaterial({ map: dot, transparent: true, depthWrite: false, size: .16 }), pts = new T.Points(pg, pm); pts.frustumCulled = false; room.add(pts);

  /* reflets, lumières, ville */
  { const e = new T.Scene(), bx = (c, k, x, y, z, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); e.add(m); }; e.add(new T.Mesh(new T.BoxGeometry(20, 12, 20), new T.MeshBasicMaterial({ color: 0x8d857a, side: T.BackSide }))); bx('#ffffff', 5, 2, 1, -9.5, 11, 7, .2); bx('#fff1d8', 4, 0, 5.8, 2, 9, .1, 5); bx('#ffd9a0', 2, -9.7, 1, 3, .1, 4, 6); bx('#5a4636', 1, 0, -5.9, 0, 20, .1, 20); const pg2 = new T.PMREMGenerator(R); S.environment = pg2.fromScene(e, .03).texture; pg2.dispose(); }
  R.toneMapping = T.ACESFilmicToneMapping;
  const hemi = new T.HemisphereLight(0xffffff, col('#b08d6c'), .3), key = new T.DirectionalLight(0xffffff, .5), sun = new T.DirectionalLight(0xffffff, 2), P1 = (c, i, d, x, y, z) => { const l = new T.PointLight(col(c), i, d, 2); l.position.set(x, y, z); S.add(l); return l; };
  const shad = (l, n, q) => { l.castShadow = true; l.shadow.mapSize.set(n, n); l.shadow.radius = q; l.shadow.bias = -.0005; l.shadow.normalBias = .035; Object.assign(l.shadow.camera, { left: -9, right: 9, top: 9, bottom: -8, near: 1, far: 34 }); };
  key.position.set(7, 11, 9); shad(key, 2048, 7); sun.position.set(5.5, 8.5, -10); sun.target.position.set(0, 0, 0); shad(sun, 2048, 3); S.add(hemi, key, sun, sun.target);
  const bed = P1('#ffc988', 1, 6, -1.4, 1.5, -3.2), desk = P1('#ffcf94', 1, 5, .8, 2.4, -3.1), lib = P1('#ffc988', 1, 5, -3.9, 2.9, .85), top = P1('#ffd9a8', 1, 9, -3.2, 5, -3.0);
  const LOOK = { printemps: ['#9fcdea', '#f3ece6', '#e9b3c4', '#f7a9c4', .16], ete: ['#5fb0e6', '#e4f1f8', '#5f9a58', '#fff3b8', .08], automne: ['#a9b6bd', '#f0dcc0', '#c8752f', '#d9803c', .16], hiver: ['#a3bccf', '#eceff2', '#eef2f5', '#ffffff', .12] };
  let sea = 'hiver', night = false, style = '';
  function city(c, L) {
    const W = 2048, H = 912, hz = 320; seed = 41; let q = c.createLinearGradient(0, 0, 0, hz + 60); q.addColorStop(0, night ? '#0b1430' : L[0]); q.addColorStop(1, night ? '#4b4a78' : L[1]); c.fillStyle = q; c.fillRect(0, 0, W, H);
    if (night) { c.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { c.globalAlpha = rnd(); c.fillRect(rnd() * W, rnd() * 230, 2, 2); } c.globalAlpha = 1; c.fillStyle = '#fdf3d6'; c.beginPath(); c.arc(1180, 90, 26, 0, 7); c.fill(); }
    const lay = [[hz + 40, 130, 46, night ? '#2a2f55' : '#b4c3cf'], [hz + 150, 250, 70, night ? '#1c2142' : '#8ea1b0'], [hz + 330, 330, 74, night ? '#11152d' : '#66798a']];
    lay.forEach(([base, mh, w0, f], k) => { for (let x = -40; x < W;) { const w = w0 * (.6 + rnd() * .8), h = mh * (.35 + rnd() * .75), y = base - h; q = c.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, f); q.addColorStop(.55, f); q.addColorStop(1, night ? '#0a0d1e' : ['#a2b4c1', '#768a9a', '#4c5e6e'][k]); c.fillStyle = q; c.fillRect(x, y, w, H); if (rnd() < .3) c.fillRect(x + w * .4, y - 30 * (k + 1) * .6, 4 + k * 2, 40 * (k + 1)); const sx = 5 + k * 2.6, sy = 6 + k * 3; for (let a = x + 5; a < x + w - 5; a += sx) for (let b = y + 8; b < Math.min(base + 40, H); b += sy) { const v = rnd(); if (night) { if (v > .55) continue; c.fillStyle = v < .4 ? '#ffd58a' : '#cfe3ff'; c.globalAlpha = .35 + rnd() * .6; } else { c.fillStyle = v < .5 ? '#e9f2f8' : '#3f5262'; c.globalAlpha = .22 + k * .06; } c.fillRect(a, b, sx * .55, sy * .55); } c.globalAlpha = 1; x += w + 3 + rnd() * 12 * (k + 1); } if (!night) { c.fillStyle = L[1]; c.globalAlpha = .22 - k * .05; c.fillRect(0, 0, W, H); c.globalAlpha = 1; } });
    for (let i = 0; i < 520; i++) { const y = hz + 300 + rnd() * 300, z = .5 + (y - hz - 300) / 300; c.fillStyle = L[2]; c.beginPath(); c.arc(rnd() * W, y, 16 + z * 20 * rnd() + 6, 0, 7); c.fill(); c.fillStyle = night ? '#0a1020' : i % 2 ? '#00000014' : '#ffffff20'; c.globalAlpha = night ? .72 : 1; c.fill(); c.globalAlpha = 1; } if (night) for (let i = 0; i < 70; i++) { const x = rnd() * W, y = hz + 320 + rnd() * 270; q = c.createRadialGradient(x, y, 0, x, y, 17); q.addColorStop(0, '#ffe2a6'); q.addColorStop(1, '#ffb95000'); c.fillStyle = q; c.fillRect(x - 17, y - 17, 34, 34); }
  }
  function look() {
    const h = new Date().getHours(), gold = h >= 17 && h < 19 || h >= 7 && h < 9; night = h >= 19 || h < 7; const L = LOOK[sea]; city(skyC.getContext('2d'), L); skyT.needsUpdate = true;
    pm.color.copy(col(L[3])); pm.size = L[4] * 1; R.toneMappingExposure = night ? 1.0 : .98;
    hemi.intensity = night ? .34 : .36; hemi.color.copy(col(night ? '#e2dcea' : '#ffffff')); key.intensity = night ? .5 : .55; key.color.copy(col(night ? '#ffe9cf' : '#fff6ea')); sun.intensity = night ? .35 : sea === 'hiver' ? 2.1 : 2.6; sun.color.copy(col(night ? '#9fb4ff' : gold ? '#ffb870' : '#fff0d6'));
    bed.intensity = night ? 1.5 : .35; desk.intensity = night ? 1.3 : .25; lib.intensity = night ? 1.1 : .3; top.intensity = night ? .9 : .2;
    const ev = night ? .42 : .62; S.traverse(o => { for (const m of [].concat(o.material || [])) if (m.isMeshStandardMaterial) m.envMapIntensity = ev; }); R.shadowMap.needsUpdate = true;
  }

  /* étiquettes */
  const NAMES = { pro: 'Travail', univ: 'Études', loisir: 'Loisirs', sante: 'Sport', maison: 'Maison', admin: 'Papiers', perso: 'Moi', plan: 'Planning', av: 'Mon personnage', av2: 'Binôme', ...api.names }; for (const k in NAMES) if (api.only ? !api.only.includes(k) : k === 'av2') delete NAMES[k];
  const TB = {}, size = {}, measure = () => { for (const k in TB) size[k] = TB[k].offsetWidth; }; for (const k in NAMES) { const b = document.createElement('button'); b.id = 'tag-' + k; if (k === 'av') b.dataset.a = 'look'; else if (k === 'av2') { b.dataset.a = 'mate'; b.hidden = true; } else b.dataset.go = api.link(k); tags.append(b); TB[k] = b; }
  const cb = document.createElement('button'); cb.id = 'cat3'; cb.dataset.a = 'cat'; cb.setAttribute('aria-label', 'Caresser ton animal'); tags.append(cb);

  /* caméra */
  let W = 0, H = 0, dist = 26, ox = 0, oy = 0, az = 0, el = 0, taz = 0, tel = 0, on = false, raf = 0, last = 0, t = 0, hov = null, drag = null, dirty = true;
  let zoom = false, near = false, zn = 0, wide = false, z = 0, gx = 0, gy = 0;
  const C0 = new T.Vector3(-.1, 1.75, -.1), C = C0.clone(), F = new T.Vector3(), v = new T.Vector3(), corners = []; for (const x of [-5, 5.1]) for (const y of [0, 4]) for (const q of [-4, 3.6]) if (!(x > 0 && q > 0) && !(x < 0 && q > 0 && y > 0)) corners.push(new T.Vector3(x, y, q)); corners.push(new T.Vector3(-5, 1.6, 4.7), new T.Vector3(5.9, 4.3, -4), new T.Vector3(2.4, 0, 3.2));
  const aim = () => { const a = PI / 4 + az, e = .56 + el - .36 * z; const D = dist * (1 - z * .6 - zn * .27); cam.position.set(C.x + D * Math.cos(e) * Math.sin(a), C.y + D * Math.sin(e), C.z + D * Math.cos(e) * Math.cos(a)); cam.lookAt(C); cam.updateMatrixWorld(); };
  function fit() {
    measure(); W = innerWidth; H = innerHeight; if (!W || !H) return; R.setSize(W, H, false); cam.aspect = W / H; cam.clearViewOffset(); cam.updateProjectionMatrix();
    const sm = W <= 860, r = sm ? { l: 6, r: W - 6, t: 128, b: H * .5 } : { l: wide ? 24 : 456, r: W - 10, t: 74, b: H - 70 }, a0 = az, e0 = el, z0 = z; az = el = z = 0; C.copy(C0); let b;
    for (let i = 0; i < 5; i++) { aim(); b = [1e9, 1e9, -1e9, -1e9]; for (const c of corners) { v.copy(c).project(cam); const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H; b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; } dist *= Math.max((b[2] - b[0]) / (r.r - r.l), (b[3] - b[1]) / (r.b - r.t)); }
    ox = (r.l + r.r) / 2 - (b[0] + b[2]) / 2; oy = (r.t + r.b) / 2 - (b[1] + b[3]) / 2; gx = (r.l + r.r) / 2 - W / 2; gy = (r.t + r.b) / 2 - H / 2; az = a0; el = e0; z = z0; dirty = true;
  }
  const spot = (b, x, y) => { b.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; };
  function frame() {
    F.set(av.position.x, O.av.at.y * (.5 + .31 * zn), av.position.z); C.lerpVectors(C0, F, z); const vx = ox + (gx - ox) * z, vy = oy + (gy - oy) * z; cam.setViewOffset(W, H, -vx, -vy, W, H); aim(); body.scale.y = .62 + .025 * Math.sin(t * 1.6); if (O.globe) O.globe.rotation.y = t * .25; leaves.forEach((l, i) => l.rotation.z = Math.sin(t * .8 + i) * .02);
    for (const k in NAMES) { const o = O[k], w = hov === k ? .14 : 0; o.up += (w - o.up) * (calm ? 1 : .2); o.g.position.y = o.up; }
    const wet = sea === 'automne', sp = { printemps: .035, ete: .012, automne: .05, hiver: .045 }[sea], n = sea === 'ete' ? 50 : N;
    for (let i = 0; i < N; i++) { const s = sd[i], y = 5 - ((s[1] + t * sp * 1.4 * (.6 + s[3])) % 1) * 7, sw = Math.sin(t * .7 + s[3] * 9) * (wet || sea === 'printemps' ? .3 : .12); pos[i * 3] = -3.5 + s[0] * 9.5 + sw; pos[i * 3 + 1] = i < n ? y : -99; pos[i * 3 + 2] = -6.1 + s[2] * 1.6; } pg.attributes.position.needsUpdate = true;
    R.render(S, cam);
    const L = []; for (const k in TB) { v.copy(O[k].at); v.y += O[k].up; v.project(cam); const w = size[k] || 0; L.push({ k, w, x: Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, (v.x + 1) / 2 * W)), y: (1 - v.y) / 2 * H }); }
    const hh = W <= 860 ? 39 : 47; for (let n = 0; n < 8; n++) for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) { const a = L[i], b = L[j], d = hh - Math.abs(a.y - b.y); if (a.w && b.w && d > 0 && Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 4) { const q = (a.y < b.y ? -d : d) / 2; a.y += q; b.y -= q; } }
    for (const a of L) spot(TB[a.k], a.x, a.y);
    (petKind === 'chat' ? cat : pet).getWorldPosition(v); v.y += petKind === 'chat' ? .15 : .6; cb.hidden = petKind === 'aucun'; v.project(cam); spot(cb, (v.x + 1) / 2 * W, (1 - v.y) / 2 * H);
  }
  function loop(ms) {
    raf = 0; if (!on || document.hidden) return; const dt = ms - last;
    if (dt > 30) { last = ms; const mv = Math.abs(taz - az) + Math.abs(tel - el) > .0005; az += (taz - az) * .12; el += (tel - el) * .12; const mz = Math.abs((zoom ? 1 : 0) - z) > .002; z = calm ? (zoom ? 1 : 0) : z + ((zoom ? 1 : 0) - z) * .09; const nn = near && zoom ? 1 : 0, mn = Math.abs(nn - zn) > .002; zn = calm ? nn : zn + (nn - zn) * .12; if (mn) dirty = true; if (!calm) t += Math.min(.05, dt / 1000); live(Math.min(.05, dt / 1000)); if (!calm || mv || mz || dirty) { frame(); dirty = false; } }
    raf = requestAnimationFrame(loop);
  }
  const wake = () => { if (on && !raf) raf = requestAnimationFrame(loop); };
  const ray = new T.Raycaster(), pt = new T.Vector2();
  const pick = e => { pt.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(pt, cam); const h = ray.intersectObjects(room.children, true)[0]; for (let o = h?.object; o; o = o.parent) if (o.userData.k) return o.userData.k; return null; };
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, a: taz, e: tel, m: false }; });
  addEventListener('pointermove', e => {
    if (!on) return;
    if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 6) drag.m = true; if (drag.m) { taz = Math.max(-.6, Math.min(.6, drag.a - dx * .004)); tel = Math.max(-.28, Math.min(.5, drag.e + dy * .003)); } return; }
    if (e.pointerType === 'mouse') { const k = e.target === cv ? pick(e) : e.target.id?.startsWith('tag-') ? e.target.id.slice(4) : null; if (k !== hov) { hov = k; dirty = true; } cv.style.cursor = k ? 'pointer' : 'grab'; }
  });
  addEventListener('pointerup', e => { const d = drag; drag = null; if (!d || d.m || !on) return; const k = pick(e); if (k === 'cat') api.cat(cb); else if (k === 'av') { A1.wave = 1.8; api.hello(TB.av); wake(); } else if (k === 'av2') { A2.wave = 1.8; api.mate?.(TB.av2); wake(); } else if (NAMES[k] || k === 'vision') api.open(k); });
  addEventListener('pointercancel', () => { drag = null; });
  addEventListener('resize', () => { if (on) { fit(); wake(); } });
  document.addEventListener('visibilitychange', wake);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); on = false; api.lost?.(); });

  return {
    dress(a) { const k = JSON.stringify(a.st || {}); if (k !== A1.sk) { A1.sk = k; A1.st = a.st; if (A1.want === a.p) A1.P?.style(a.st); } person(A1, a.p); if (a.room !== style) { style = a.room; const g = style === 'girly'; CD.visible = !g; GD.visible = g; for (const [m, b, q] of TH) { const c = g ? q : style === 'bleu' ? q.b || { color: BL[q.color] } : {}; m.color.copy(c.rgb ? new T.Color(...c.rgb) : c.color ? col(c.color) : b.color); if (b.map) m.map = c.map || b.map; } cadre(); } if (a.pet !== petKind || !this.pk) animal(a.pet); this.pk = 1; look(); R.shadowMap.needsUpdate = true; measure(); dirty = true; wake(); },
    calm(v) { calm = v; dirty = true; wake(); },
    wave() { A1.wave = 1.8; wake(); },
    duo(p, name) { person(A2, p || ''); const b = TB.av2; if (b) { b.hidden = !p; b.textContent = name || ''; b.setAttribute('aria-label', 'Où en est ' + (name || '')); measure(); dirty = true; } },
    mode(zm, wd) { if (zm !== zoom) { zoom = zm; if (zm) A1.wave = 1.8; } if (wd !== wide) { wide = wd; if (on) fit(); } dirty = true; wake(); },
    tableau(c) { TABT?.dispose(); TABT = null; if (c) { TABT = new T.CanvasTexture(c); TABT.encoding = T.sRGBEncoding; TABT.anisotropy = 4; } if (TABT) cadre(); else { style = ''; this.dress(api.avt()); } dirty = true; wake(); },
    near(v) { near = !!v; wake(); },
    ciel() { look(); dirty = true; wake(); },
    show(v) { if (v === on) return; on = v; if (v) { fit(); look(); wake(); } },
    set(info, s) {
      if (s !== sea || !this.ok) { sea = s; look(); this.ok = true; } dirty = true;
      for (const k in TB) { if (k === 'av') { TB.av.textContent = api.name() || 'Moi'; continue; } if (k === 'av2') continue; const i = info[k] || {}, b = TB[k]; b.innerHTML = NAMES[k] + (i.n ? `<b>${i.n}</b>` : ''); b.className = i.late ? 'red' : i.n ? '' : 'none'; b.setAttribute('aria-label', NAMES[k] + (i.n ? `, ${i.n} à faire` : '') + (i.late ? `, ${i.late} en retard` : '')); } measure();
    }
  };
};
