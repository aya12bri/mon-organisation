/* QR code du site : version 5, niveau L, 106 caractères au plus. Rend un tableau de 37 lignes de 0 et 1. */
window.qr = texte => {
  const B = [...new TextEncoder().encode(texte)], N = 37; if (B.length > 106) throw Error('trop long');
  const bits = [], add = (v, n) => { while (n--) bits.push(v >> n & 1); };
  add(4, 4); add(B.length, 8); B.forEach(b => add(b, 8)); add(0, Math.min(4, 864 - bits.length)); while (bits.length % 8) bits.push(0);
  const D = []; for (let i = 0; i < bits.length; i += 8) D.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let p = 0; D.length < 108; p ^= 1) D.push(p ? 17 : 236);
  /* correction d'erreurs (Reed-Solomon, 26 octets) */
  const E = [], L = []; for (let i = 0, x = 1; i < 255; i++) { E[i] = x; L[x] = i; x = x << 1 ^ (x > 127 ? 285 : 0); }
  const mul = (a, b) => a && b ? E[(L[a] + L[b]) % 255] : 0; let G = [1];
  for (let i = 0; i < 26; i++) { const n = [...G, 0]; G.forEach((g, k) => { n[k + 1] ^= mul(g, E[i]); }); G = n; }
  const R = [...D, ...Array(26).fill(0)]; for (let i = 0; i < 108; i++) { const f = R[i]; if (f) G.forEach((g, k) => { R[i + k] ^= mul(g, f); }); }
  const M = [], F = []; for (let i = 0; i < N; i++) { M.push(Array(N).fill(0)); F.push(Array(N).fill(0)); }
  const set = (y, x, v) => { if (y >= 0 && x >= 0 && y < N && x < N) { M[y][x] = +v; F[y][x] = 1; } };
  for (const [a, b] of [[3, 3], [3, N - 4], [N - 4, 3]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(a + y, b + x, d !== 2 && d !== 4); }
  for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(30 + y, 30 + x, Math.max(Math.abs(x), Math.abs(y)) !== 1);
  for (let i = 8; i < N - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const format = m => { const d = 8 | m; let r = d << 10; for (let i = 14; i > 9; i--) if (r >> i & 1) r ^= 1335 << i - 10; const f = (d << 10 | r) ^ 21522;
    for (let i = 0; i < 15; i++) { const v = f >> i & 1; if (i < 6) set(i, 8, v); else if (i < 8) set(i + 1, 8, v); else set(N - 15 + i, 8, v); if (i < 8) set(8, N - 1 - i, v); else if (i < 9) set(8, 7, v); else set(8, 14 - i, v); } set(N - 8, 8, 1); };
  format(0); const S = []; R.forEach((b, i) => { const v = i < 108 ? D[i] : b; for (let k = 7; k >= 0; k--) S.push(v >> k & 1); });
  const P = []; let up = true; for (let x = N - 1; x > 0; x -= 2) { if (x === 6) x--; for (let k = 0; k < N; k++) { const y = up ? N - 1 - k : k; for (const c of [x, x - 1]) if (!F[y][c]) P.push([y, c]); } up = !up; }
  const K = [(y, x) => (x + y) % 2, y => y % 2, (y, x) => x % 3, (y, x) => (x + y) % 3, (y, x) => ((y >> 1) + Math.floor(x / 3)) % 2, (y, x) => x * y % 2 + x * y % 3, (y, x) => (x * y % 2 + x * y % 3) % 2, (y, x) => (x * y % 3 + (x + y) % 2) % 2];
  /* le masque le plus facile à lire */
  const note = () => { let n = 0, noir = 0; for (const T of [M, M[0].map((_, i) => M.map(r => r[i]))]) for (const r of T) { const s = r.join(''); for (const g of s.match(/0{5,}|1{5,}/g) || []) n += g.length - 2; for (let i = 0; i < N - 10; i++) if (/^(10111010000|00001011101)/.test(s.slice(i, i + 11))) n += 40; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { noir += M[y][x]; if (y && x && M[y][x] === M[y - 1][x] && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x - 1]) n += 3; } return n + Math.floor(Math.abs(noir / N / N * 20 - 10)) * 10; };
  let best = 0, min = Infinity; const pose = m => { format(m); P.forEach(([y, x], i) => { M[y][x] = (S[i] || 0) ^ +(K[m](y, x) === 0); }); };
  for (let m = 0; m < 8; m++) { pose(m); const n = note(); if (n < min) { min = n; best = m; } } pose(best); return M;
};
