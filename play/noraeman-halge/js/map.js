// 들판의 생김새: 높낮이, 길, 풀 종류, 부딪히는 것. 그림을 전혀 모르며 브라우저와 node 양쪽에서 쓴다
(root => {
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const h2 = (x, y) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const n2 = (x, y) => { const a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(h2(a, b), h2(a + 1, b), u), lerp(h2(a, b + 1), h2(a + 1, b + 1), u), v); };
const fb = (x, y) => n2(x, y) * .55 + n2(x * 2.1 + 7, y * 2.1 + 3) * .3 + n2(x * 4.3 + 1, y * 4.3 + 9) * .15;
const rnd = s => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const LIM = 50, WATER = -.36;
const Z = { camp: { x: 0, z: 34, r: 9, n: '노을 야영지' }, grove: { x: -30, z: 4, r: 15, n: '북버섯 숲' }, brook: { x: 25, z: 7, r: 14, n: '실로폰 시내' }, pink: { x: 25, z: -29, r: 14, n: '분홍 억새 언덕' }, lute: { x: -25, z: -29, r: 14, n: '누운 류트' }, mound: { x: 0, z: -13, r: 7.2, n: '이상한 언덕' } };
const seg = (px, pz, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = cl(((px - a[0]) * dx + (pz - a[1]) * dz) / (dx * dx + dz * dz)); return Math.hypot(px - a[0] - dx * t, pz - a[1] - dz * t); };
// 부드러운 길: 점들을 곡선으로 잘게 나눈다
const curve = (P, n = 8) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t, q = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3); o.push([q(0), q(1)]); } } o.push(P[P.length - 1]); return o; };
const PATHS = [[[0, 44], [0, 33], [3, 24], [-1, 14], [0, 3], [0, -4]], [[-1, 13], [-10, 11], [-19, 6], [-29, 5]], [[0, 12], [9, 11], [18, 7], [27, 6], [36, 5], [44, 2]], [[4, 4], [11, -6], [15, -18], [23, -27]], [[-3, 4], [-11, -5], [-15, -17], [-21, -24]]].map(p => curve(p));
const BROOK = curve([[58, -30], [44, -16], [33, -8], [31, 6], [36, 20], [46, 30], [60, 40]], 10);
const near = (L, x, z) => { let d = 1e9; for (let i = 0; i < L.length - 1; i++) { const q = seg(x, z, L[i], L[i + 1]); if (q < d) d = q; } return d; };
const pathD = (x, z) => { let d = 1e9; for (const p of PATHS) d = Math.min(d, near(p, x, z)); return d; }, brookD = (x, z) => x < 20 ? 99 : near(BROOK, x, z);
const dz = (q, x, z) => Math.hypot(x - q.x, z - q.z);
const H = (x, z) => { const r = Math.hypot(x, z), f = fb(x / 21 + 40, z / 21 + 40) - .5; let h = f * 4.2; h += 3.4 * Math.exp(-((dz(Z.pink, x, z) / 11) ** 2)) + 1.6 * Math.exp(-((dz(Z.lute, x, z) / 12) ** 2));
  h = lerp(h, .1, sm(13, 6, dz(Z.camp, x, z)) * .9); h = lerp(h, .2, sm(15, 8, dz(Z.mound, x, z)));
  const b = brookD(x, z); h = lerp(h, .12, sm(12, 5, b)); h = lerp(h, -.78, sm(3.5, 1.3, b));
  const e = sm(47, 74, r) * (1 - .97 * sm(9, 3.5, b)); return h + e * e * 9 * (.55 + fb(x / 13, z / 13)); };
// 풀: g 키, p 분홍 억새, y 금빛 보리
const kind = (x, z) => { const w = (fb(x / 7 + 3, z / 7) - .5) * 9, pd = pathD(x, z) + (n2(x * .9, z * .9) - .5) * 1.1, bd = brookD(x, z); let g = sm(1.0, 2.2, pd) * sm(2.3, 3.6, bd) * sm(5, 7.5, dz(Z.camp, x, z)); g *= sm(5.0, 6.2, dz(Z.mound, x, z)) ; const p = sm(12.5, 9.5, dz(Z.pink, x, z) + w * .55), y = sm(13, 10, dz(Z.lute, x, z) + w * .55), m = sm(17, 11, dz(Z.grove, x, z) + w * .4); g *= .55 + .75 * fb(x / 5 + 9, z / 5 + 2); return { g: g * (1 - m * .35), p: p * (1 - y), y, m, pd, bd }; };

// 부딪히는 것: 나무, 바위, 큰 버섯, 천막
const solid = [], put = (k, x, z, r, o = {}) => { const q = { k, x, z, r, ...o }; solid.push(q); return q; }, R = rnd(77);
const free = (x, z, r) => pathD(x, z) > r + 1.5 && brookD(x, z) > r + 3.4 && dz(Z.camp, x, z) > 10 + r && dz(Z.mound, x, z) > 13 + r && !solid.some(s => Math.hypot(s.x - x, s.z - z) < s.r + r + 1.1);
put('mound', Z.mound.x, Z.mound.z, 5.4); put('tent', -4.6, 38.4, 2.1); put('fire', 0, 36.4, .75); put('lute', -26, -34, 4.6);
for (let i = 0; i < 400 && solid.filter(s => s.k === 'cap').length < 17; i++) { const a = R() * 6.283, d = 3 + R() * 15, x = Z.grove.x + Math.cos(a) * d, z = Z.grove.z + Math.sin(a) * d, s = .7 + R() ** 2 * 1.5; if (free(x, z, s * .5 + .8)) put('cap', x, z, .42 * s + .1, { s, a: R() * 6.28, c: R() }); }
for (let i = 0; i < 1500 && solid.filter(s => s.k === 'tree').length < 74; i++) { const a = R() * 6.283, d = R() < .72 ? 41 + R() * 21 : 14 + R() * 27, x = Math.cos(a) * d, z = Math.sin(a) * d; if (dz(Z.pink, x, z) < 12 || dz(Z.lute, x, z) < 14 || dz(Z.grove, x, z) < 15 || (z > 40 && Math.abs(x) < 4)) continue; if (free(x, z, d > 40 ? 1 : 2.4)) put('tree', x, z, .5, { s: .8 + R() * .6, a: R() * 6.28, c: R(), t: R() < .24 ? 1 : 0 }); }
for (let i = 0; i < 900 && solid.filter(s => s.k === 'rock').length < 26; i++) { const x = (R() - .5) * 92, z = (R() - .5) * 92; if (Math.hypot(x, z) < 48 && free(x, z, 1)) { const s = .5 + R() ** 2 * 1.1; put('rock', x, z, s * .8, { s, a: R() * 6.28, c: R() }); } }
// 걸을 수 있는 자리로 밀어내기
const slide = (p, r) => { for (const s of solid) { const dx = p.x - s.x, dz2 = p.z - s.z, q = s.r + r; if (Math.abs(dx) > q || Math.abs(dz2) > q) continue; const d = Math.hypot(dx, dz2); if (d < q) { const k = d > 1e-4 ? q / d : 1; p.x = s.x + (d > 1e-4 ? dx : 1) * k; p.z = s.z + dz2 * k; } } const l = Math.hypot(p.x, p.z), m = LIM - r; if (l > m) { p.x *= m / l; p.z *= m / l; } return p; };
const Map2 = { cl, lerp, sm, n2, fb, rnd, H, kind, pathD, brookD, PATHS, BROOK, Z, LIM, WATER, solid, slide, dz };
if (typeof module !== 'undefined' && module.exports) module.exports = Map2; else root.Field = Map2;
})(typeof window !== 'undefined' ? window : globalThis);
