// 3D 연장통: 모양 만들기, 한 덩이로 합치기, 붓칠 같은 빛
{
const T = THREE, PI = Math.PI, TAU = PI * 2, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
T.ColorManagement.legacyMode = false;
const lin1 = c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }, HC = {};
const rgb = h => HC[h] || (HC[h] = (n => [n >> 16 & 255, n >> 8 & 255, n & 255])(parseInt(h.slice(1), 16))), hex = h => rgb(h).map(lin1), mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], mixH = (a, b, t) => '#' + mix(rgb(a), rgb(b), t).map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const rnd = s => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
// 부드러운 3차원 얼룩
const hsh = (x, y, z) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0; n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, z) => { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z); let u = x - a, v = y - b, w = z - c; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); w *= w * (3 - 2 * w); const q = (i, j) => lerp(hsh(a, b + i, c + j), hsh(a + 1, b + i, c + j), u); return lerp(lerp(q(0, 0), q(1, 0), v), lerp(q(0, 1), q(1, 1), v), w); };

// ── 겉면 식 (눈고양이와 같은 방법)
const ell = (x, y, z, a, b, c) => { const u = Math.hypot(x / a, y / b, z / c), v = Math.hypot(x / a / a, y / b / b, z / c / c); return v < 1e-6 ? -Math.min(a, b, c) : u * (u - 1) / v; };
const cone = (x, y, z, A, B, r0, r1) => { const bx = B[0] - A[0], by = B[1] - A[1], bz = B[2] - A[2], t = cl(((x - A[0]) * bx + (y - A[1]) * by + (z - A[2]) * bz) / (bx * bx + by * by + bz * bz)); return Math.hypot(x - A[0] - bx * t, y - A[1] - by * t, z - A[2] - bz * t) - lerp(r0, r1, t); };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
// 겉면 식 → 이음새 없는 한 덩어리
const iso = (f, lo, hi, s) => { const nx = Math.ceil((hi[0] - lo[0]) / s) + 1, ny = Math.ceil((hi[1] - lo[1]) / s) + 1, nz = Math.ceil((hi[2] - lo[2]) / s) + 1, G = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], I = [], e = s * .25, sx = 1, sy = nx, sz = nx * ny;
  for (let l = 0, o = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) G[o++] = f(lo[0] + i * s, lo[1] + j * s, lo[2] + l * s);
  const g3 = (x, y, z) => { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), L = Math.hypot(a, b, c) || 1; return [a / L, b / L, c / L, L / 2 / e]; }, E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]], OF = [0, sx, sy, sx + sy, sz, sx + sz, sy + sz, sx + sy + sz], q = new Float32Array(8);
  for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const o = i + nx * (j + ny * l); let m = 0; for (let c = 0; c < 8; c++) { q[c] = G[o + OF[c]]; if (q[c] < 0) m |= 1 << c; } if (m === 0 || m === 255) continue; let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of E) { if ((q[a] < 0) === (q[b] < 0)) continue; const t = q[a] / (q[a] - q[b]); x += lerp(a & 1, b & 1, t); y += lerp(a >> 1 & 1, b >> 1 & 1, t); z += lerp(a >> 2, b >> 2, t); n++; } x = lo[0] + (i + x / n) * s; y = lo[1] + (j + y / n) * s; z = lo[2] + (l + z / n) * s; let g = g3(x, y, z); const d = cl(f(x, y, z) / Math.max(.4, g[3]), -s * .5, s * .5); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; g = g3(x, y, z); id[o] = P.length / 3; P.push(x, y, z); N.push(g[0], g[1], g[2]); }
  const quad = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; fl ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
  for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = i + nx * (j + ny * l), a = G[o] < 0; if (a !== G[o + sx] < 0) quad(id[o - sy - sz], id[o - sz], id[o], id[o - sy], a); if (a !== G[o + sy] < 0) quad(id[o - sx - sz], id[o - sx], id[o], id[o - sz], a); if (a !== G[o + sz] < 0) quad(id[o - sx - sy], id[o - sy], id[o], id[o - sx], a); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; };

// 아래에서 위로 가는 줄이어야 겉이 바깥을 본다
const up = L => L[L.length - 1][1] < L[0][1] ? L.slice().reverse() : L;
// ── 기본 모양. 모두 [위치, 결, 차례]만 있으면 합칠 수 있다
// 웹에서 가볍게 돌도록 둥근 모양을 나누는 수를 한곳에서 줄인다
const sg = (n, lo) => n <= lo ? n : Math.max(lo, Math.round(n * .62));
const G = {
  // 모서리가 둥근 상자
  box(w, h, d, r = .06, n = 3) { n = Math.max(1, Math.round(n * .6)); r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4); const g = new T.BoxGeometry(1, 1, 1, 2 * n + 1, 2 * n + 1, 2 * n + 1), P = g.attributes.position, N = g.attributes.normal, D = [w / 2 - r, h / 2 - r, d / 2 - r], k = 2 * n + 1, v = V(); for (let i = 0; i < P.count; i++) { const q = [P.getX(i), P.getY(i), P.getZ(i)].map(t => Math.round((t + .5) * k)), s = q.map(t => t <= n ? (t / n - 1) : ((t - n - 1) / n)), c = q.map((t, a) => t <= n ? -D[a] : D[a]); v.set(...s.map(t => Math.tan(t * PI / 4))).normalize(); P.setXYZ(i, c[0] + v.x * r, c[1] + v.y * r, c[2] + v.z * r); N.setXYZ(i, v.x, v.y, v.z); } return g; },
  ball: (r = 1, u = 18, v = 12) => new T.SphereGeometry(r, sg(u, 6), sg(v, 4)),
  cyl: (a, b, h, n = 20, open = false) => new T.CylinderGeometry(a, b, h, sg(n, 6), 1, open),
  cap: (r, h, n = 12) => new T.CapsuleGeometry(r, h, 5, n),
  // 물레: [반지름, 높이] 줄
  lathe: (L, n = 24) => new T.LatheGeometry(up(L).map(p => new T.Vector2(Math.max(0, p[0]), p[1])), sg(n, 8)),
  // 물레 모양을 매끈한 곡선으로
  vase: (L, n = 24, m = 28) => new T.LatheGeometry(new T.SplineCurve(up(L).map(p => new T.Vector2(...p))).getPoints(sg(m, 7)).map(p => (p.x = Math.max(0, p.x), p)), sg(n, 9)),
  // 굵기가 바뀌는 굽은 관
  tube(P, r, n = 20, m = 10) { n = sg(n, 5); m = sg(m, 5); const cv = new T.CatmullRomCurve3(P.map(p => V(...p))), g = new T.TubeGeometry(cv, n, 1, m, false), A = g.attributes.position, c = V(), v = V(), R = typeof r === 'function' ? r : () => r; for (let i = 0; i <= n; i++) { cv.getPointAt(i / n, c); const q = Math.max(1e-4, R(i / n)); for (let j = 0; j <= m; j++) { const a = i * (m + 1) + j; v.fromBufferAttribute(A, a).sub(c).multiplyScalar(q).add(c); A.setXYZ(a, v.x, v.y, v.z); } } return g; },
  // 납작한 모양을 도톰하게
  ext(pts, d, b = .02, curve = 6) { const s = Array.isArray(pts) ? new T.Shape(pts.map(p => new T.Vector2(...p))) : pts, g = new T.ExtrudeGeometry(s, { depth: Math.max(.001, d - b * 2), bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 1, curveSegments: curve }); g.translate(0, 0, -(d - b * 2) / 2); return g; },
  ring: (R, r, n = 24, m = 8, arc = TAU) => new T.TorusGeometry(R, r, sg(m, 4), sg(n, 10), arc),
  disc: (r, n = 24) => new T.CircleGeometry(r, n),
  quad: (w, h, a = 1, b = 1) => new T.PlaneGeometry(w, h, a, b),
  // 잎사귀 한 장
  leaf(l = .3, w = .12, bend = .2) { const g = new T.PlaneGeometry(1, 1, 2, 6), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getY(i) + .5, x = P.getX(i) * 2, k = Math.sin(PI * Math.pow(u, .8)) * (1 - .15 * u) + (u < .02 ? .1 : 0); P.setXYZ(i, x * w * k, u * l, Math.sin(u * PI * .5) * bend * l + (1 - x * x) * -.0 + x * x * w * .35 * k); } g.computeVertexNormals(); return g; },
  // 울퉁불퉁한 덩이
  lump(r, k = .12, s = 1, u = 16, v = 12, fr = 1.6) { u = sg(u, 8); v = sg(v, 6); const g = new T.SphereGeometry(1, u, v), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), q = r * (1 + k * 2 * (noise(x * fr + s * 9.7, y * fr + s * 3.1, z * fr + s * 5.3) - .5)); P.setXYZ(i, x * q, y * q, z * q); } g.computeVertexNormals(); const N = g.attributes.normal; for (let j = 0; j <= v; j++) { const a = j * (u + 1), b = a + u, n = V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, n.x, n.y, n.z); N.setXYZ(b, n.x, n.y, n.z); } return g; },
};
// 주름 잡힌 치마: 아래로 갈수록 주름이 깊어진다
G.pleat = (L, n = 10, amp = .06, seg = 72, m = 18) => { const g = G.vase(L, seg, m); seg = sg(seg, 9); m = sg(m, 7); const P = g.attributes.position, y = L.map(p => p[1]), lo = Math.min(...y), hi = Math.max(...y); for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), a = Math.atan2(z, x), v = 1 - cl((P.getY(i) - lo) / (hi - lo)), k = 1 + amp * v * v * Math.sin(a * n + v * 1.2) + amp * .4 * v * Math.sin(a * n * 2 + 1); P.setX(i, x * k); P.setZ(i, z * k); } g.computeVertexNormals(); const N = g.attributes.normal, c = m + 1; for (let j = 0; j < c; j++) { const a = j, b = seg * c + j, n2 = V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, n2.x, n2.y, n2.z); N.setXYZ(b, n2.x, n2.y, n2.z); } return g; };
// 별·꽃 같은 납작한 테두리
const star = (n, R, r, o = PI / 2) => [...Array(n * 2)].map((_, i) => { const a = o + i * PI / n, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; });

// ── 여러 조각을 색 입혀 한 덩이로. 색은 '#rrggbb' 또는 (x,y,z,nx,ny,nz) → [r,g,b](0~255)
class Kit {
  constructor() { this.P = []; this.N = []; this.C = []; this.S = []; this.I = []; this.M = new T.Matrix4(); this.stack = []; }
  push(p = [0, 0, 0], r = [0, 0, 0], s = 1) { this.stack.push(this.M.clone()); this.M.multiply(mat(p, r, s)); return this; }
  pop() { this.M = this.stack.pop(); return this; }
  add(g, c = '#ffffff', p = [0, 0, 0], r = [0, 0, 0], s = 1, o = {}) {
    const m = this.M.clone().multiply(mat(p, r, s)), nm = new T.Matrix3().getNormalMatrix(m), A = g.attributes.position, B = g.attributes.normal, TC = g.attributes.tc, b = this.P.length / 3, v = V(), n = V(), f = typeof c === 'function', k = f ? null : hex(c), flip = m.determinant() < 0, gl = o.g || 0, em = o.e || 0, fl = typeof o.f === 'function' ? o.f : null, fv = fl ? 0 : (o.f || 0);
    for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i); n.fromBufferAttribute(B, i); const q = f ? c(v.x, v.y, v.z, n.x, n.y, n.z, TC ? TC.getX(i) : 0).map(lin1) : k; v.applyMatrix4(m); n.applyMatrix3(nm).normalize(); this.P.push(v.x, v.y, v.z); this.N.push(n.x, n.y, n.z); this.C.push(q[0], q[1], q[2]); this.S.push(gl, em, fl ? fl(A.getX(i), A.getY(i), A.getZ(i), B.getZ(i), B.getY(i)) : fv); }
    const X = g.index; if (X) for (let i = 0; i < X.count; i += 3) { const a = X.getX(i) + b, d = X.getX(i + 1) + b, e = X.getX(i + 2) + b; flip ? this.I.push(a, e, d) : this.I.push(a, d, e); } else for (let i = 0; i < A.count; i += 3) flip ? this.I.push(b + i, b + i + 2, b + i + 1) : this.I.push(b + i, b + i + 1, b + i + 2);
    return this; }
  // 바닥에 가까울수록 살짝 어둡게
  ao(y0 = 0, h = 1, k = .25) { for (let i = 0; i < this.P.length; i += 3) { const q = 1 - k * (1 - sm(y0, y0 + h, this.P[i + 1])); this.C[i] *= q; this.C[i + 1] *= q; this.C[i + 2] *= q; } return this; }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.C, 3)); g.setAttribute('aS', new T.Float32BufferAttribute(this.S, 3)); g.setIndex(this.I); return g; }
  mesh(o = {}) { return mesh(this.geo(), o.mat || M.std, o); }
}
const mat = (p, r, s) => new T.Matrix4().compose(V(...p), new T.Quaternion().setFromEuler(new T.Euler(r[0], r[1], r[2], 'YXZ')), Array.isArray(s) ? V(...s) : V(s, s, s));
const mesh = (g, m, o = {}) => { const q = new T.Mesh(g, m); q.castShadow = o.cast !== false; q.receiveShadow = o.recv !== false; if (o.p) q.position.set(...o.p); if (o.r) q.rotation.set(...o.r); if (o.s) Array.isArray(o.s) ? q.scale.set(...o.s) : q.scale.setScalar(o.s); if (o.to) o.to.add(q); return q; };
// 한 가지 색으로 된 모양에 색·윤기 붙이기
const paint = (g, c, gl = 0, em = 0) => new Kit().add(g, c, [0, 0, 0], [0, 0, 0], 1, { g: gl, e: em }).geo();

// ── 붓으로 칠한 듯한 빛. 밝은 쪽은 노을빛, 그늘은 푸른 보랏빛, 경계는 물건에 붙은 붓결을 따라 갈라진다
// aS = (윤기, 스스로 빛남, 털 길이)
const N = 256, tile = (() => { const g = (n, s) => { const r = rnd(s), a = Float32Array.from({ length: n * n }, r); return (x, y) => { x *= n / N; y *= n / N; const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const q = (p, o) => a[((o % n + n) % n) * n + (p % n + n) % n]; return lerp(lerp(q(i, j), q(i + 1, j), u), lerp(q(i, j + 1), q(i + 1, j + 1), u), v); }; };
  const O = [[4, 1], [8, 2], [16, 3], [32, 4], [64, 5]].map(q => g(...q)), F = [g(16, 7), g(64, 8), g(128, 9)], w = [.42, .27, .16, .1, .05], d = new Uint8Array(N * N * 4), r = rnd(5);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; let a = 0; for (let k = 0; k < 5; k++) a += O[k](x, y) * w[k]; const b = F[0](x, y * .25 + 0) * .3 + F[1](x * 1, y * .25) * .4 + F[2](x, y * .5) * .3; d[i] = cl((a - .5) * 1.7 + .5) * 255; d[i + 1] = cl((b - .5) * 1.5 + .5) * 255; d[i + 2] = r() * 255; d[i + 3] = cl((O[2](x, y) * .5 + O[3](x, y) * .3 + O[4](x, y) * .2 - .5) * 1.8 + .5) * 255; }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; })();
const lin = h => V(...hex(h)), v4 = () => new T.Vector4(0, 0, -99, 0);
const U = { uT: { value: 0 }, uSun: { value: V(-.66, .52, -.54).normalize() }, uSunC: { value: V(1.16, 1.02, .83) }, uShade: { value: V(.45, .5, .74) }, uBounce: { value: V(.2, .19, .08) }, uAirA: { value: lin('#a9b9dd') }, uAirB: { value: lin('#ffd3a0') }, uAirD: { value: .0084 }, uRip: { value: [v4(), v4(), v4(), v4()] }, uRipC: { value: [V(), V(), V(), V()] }, uNoise: { value: tile }, uGlow: { value: 1 }, uSway: { value: 1 } };
const HEAD = 'uniform float uT,uAirD,uGlow,uSway;uniform vec3 uSun,uSunC,uShade,uBounce,uAirA,uAirB;uniform vec4 uRip[4];uniform vec3 uRipC[4];uniform sampler2D uNoise;\n' + String.raw`
float cloudy(vec2 p){ return smoothstep(.27,.46,texture2D(uNoise,p*.0072+uT*vec2(.0013,.0008)).r); }
float gust(vec2 p){ float a=texture2D(uNoise,p*.0125-uT*uSway*vec2(.013,.005)).r, b=texture2D(uNoise,p*.034-uT*uSway*vec2(.026,.012)).a; return a*.65+b*.35; }
vec4 ripple(vec2 p){ vec4 o=vec4(0.); for(int i=0;i<4;i++){ float d=length(p-uRip[i].xy)-uRip[i].z; float k=exp(-d*d*.75)*uRip[i].w*.52+max(0.,uRip[i].w)*.05*step(d,0.)*exp(d*.12); o+=vec4(uRipC[i]*k,k); } return o; }
`;
const AIR = String.raw`
vec3 air(vec3 c, vec3 w){ vec3 q=w-cameraPosition; float d=length(q); q/=d; float f=1.-exp(-pow(d*uAirD,2.1)); f*=mix(1.,.72,smoothstep(0.,40.,w.y)); float s=pow(max(dot(q,normalize(uSun*vec3(1.,.35,1.))),0.),3.); return mix(c,mix(uAirA,uAirB,s),f); }
vec4 brush3(vec3 p,vec3 n){ vec3 w=pow(abs(n),vec3(4.)); w/=w.x+w.y+w.z; return texture2D(uNoise,p.zy+.31)*w.x+texture2D(uNoise,p.xz+.17)*w.y+texture2D(uNoise,p.xy)*w.z; }
`;
const TOON = String.raw`
#ifndef BR
#define BR .55
#endif
#ifndef BAND
#define BAND .5
#endif
vec3 toon(vec3 al,vec3 dir,vec3 nW,vec3 vW2,float sh2){ const vec3 K=vec3(.3,.56,.14); float a=dot(al,K)+.004; float d=dot(dir,K)/a; vec3 lc=mix(vec3(1.),dir/(al+.004)/max(d,.03),smoothstep(.02,.2,d)); lc/=max(.5,dot(lc,K));
 vec4 b=brush3(vOP*BR,normalize(vON)); float n1=(b.a-.5)*.24+(b.g-.5)*.2; float lit=smoothstep(.13,.3,d+n1*.8), hi=smoothstep(.66,.8,d+n1);
 vec3 shd=al*uShade+al*uBounce*(.6-.4*nW.y); shd=mix(vec3(dot(shd,K)),shd,1.3);
#ifdef HAI
 shd=mix(shd,al*vec3(1.06,.93,.95),.9);
#endif
#ifdef SKN
 shd=mix(shd,al*vec3(.86,.6,.66),.72);
#endif

 vec3 lt=al*uSunC*lc*mix(.94,1.1,hi); float t=lit*(1.-smoothstep(.3,.62,d)); vec3 c=mix(shd,lt,lit); c+=al*al*vec3(.34,.12,.03)*t*BAND;
 c*=1.+(b.g-.5)*.1+(b.a-.5)*.06;
 float f=1.-max(dot(nW,vW2),0.); vec3 sf=normalize(uSun*vec3(1.,.5,1.)); float rim=smoothstep(.55,.82,f)*smoothstep(-.25,.55,dot(nW,sf)); c+=(al*.55+.16)*uSunC*rim*mix(.35,1.,lit)*RIM; c+=al*vec3(.3,.42,.7)*smoothstep(.6,.95,f)*.35*(1.-lit)*max(nW.y+.3,0.);
 return c; }
`;
const VH = 'varying vec3 vOP,vON,vWP;\n#ifdef SS\nattribute vec3 aS;varying vec3 vS;\n#endif\n';
// o: v 꼭짓점 더하기, h 머리 글, c 색 더하기, z 마지막 색 손보기, S aS 쓰는지, own 빛 계산을 통째로 바꿀 때
const hook = (m, o = {}) => { const D = m.defines || (m.defines = {}); if (o.S !== false) D.SS = ''; if (D.RIM === undefined) D.RIM = '.8'; const key = o.key || 'k' + (hook.n = (hook.n || 0) + 1);
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U, o.u || {}); const W = o.world ? 'vec4 wq=vec4(transformed,1.);' : '\n#ifdef USE_INSTANCING\nvec4 wq=modelMatrix*instanceMatrix*vec4(transformed,1.);\n#else\nvec4 wq=modelMatrix*vec4(transformed,1.);\n#endif\n';
    s.vertexShader = HEAD + VH + (o.vh || '') + s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (o.vn || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;vON=normal;\n#ifdef SS\nvS=aS;\n#endif\n' + (o.v || '')).replace('#include <project_vertex>', '#include <project_vertex>\n' + W + 'vWP=wq.xyz;\n' + (o.vz || ''));
    s.fragmentShader = HEAD + VH.replace('attribute vec3 aS;', '') + (o.fh || '') + AIR + s.fragmentShader.replace('void main() {', TOON + 'void main() {').replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.c || '')).replace('#include <output_fragment>', String.raw`{ vec3 al=diffuseColor.rgb, nW=normalize(inverseTransformDirection(normal,viewMatrix)), vv=normalize(cameraPosition-vWP); vec3 dir=reflectedLight.directDiffuse; float cs=cloudy(vWP.xz); dir*=mix(.42,1.,cs);
    ` + (o.own || 'vec3 c=toon(al,dir,nW,vv,cs);') + String.raw`
    #ifdef SS
    { vec3 hf=normalize(uSun+vv); float sp=max(dot(nW,hf),0.); float g=min(vS.x,1.); c+=g*(smoothstep(.93,.965,sp)*.75+pow(sp,14.)*.16)*uSunC*step(vS.x,1.5); c+=g*step(vS.x,1.5)*al*.35*pow(max(reflect(-vv,nW).y,0.),2.);
      if(vS.x>.78&&vS.x<1.5){ vec3 rf=reflect(-vv,nW); float hz=texture2D(uNoise,vec2(atan(rf.x,rf.z)*.16,rf.y*.1)).a; vec3 ev=mix(vec3(.34,.24,.2),mix(vec3(1.5,1.15,.8),vec3(.75,.9,1.15),smoothstep(.1,.75,rf.y)),smoothstep(-.12,.1,rf.y+(hz-.5)*.25)); ev+=vec3(1.4,1.,.55)*pow(max(dot(rf,uSun),0.),8.); c=mix(c,al*ev*1.15,(vS.x-.55)*1.3); }
      if(vS.x>1.5){ float y=nW.y+(texture2D(uNoise,vOP.xz*1.7).g-.5)*.34; float k=smoothstep(.4,.52,y)*smoothstep(.72,.58,y); c+=(al*.5+.12)*k*.6; }
      c=mix(c,al*1.18+.04,clamp(vS.y,0.,1.)*uGlow); c+=al*max(vS.y-1.,0.)*uGlow; }
    #endif
    { vec4 r=ripple(vWP.xz); c+=r.rgb*(.3+.5*pow(1.-max(dot(nW,vv),0.),2.))*RIP; }
    ` + (o.z || '') + 'outgoingLight=air(c,vWP);}\n#include <output_fragment>'); if (o.post) o.post(s); };
  if (D.RIP === undefined) D.RIP = '.45'; m.customProgramCacheKey = () => key; return m; };
const lam = (p = {}, o = {}) => { const { defines, ...q } = p, m = new T.MeshLambertMaterial({ vertexColors: true, ...q }); m.defines = { ...(m.defines || {}), ...(defines || {}) }; return hook(m, o); };
const M = { std: lam({}, { key: 'std' }), two: lam({ side: T.DoubleSide }, { key: 'two' }), skin: lam({ defines: { BR: '.12', RIM: '.6', BAND: '.7', SKN: '' } }, { key: 'skin' }), hair: lam({ side: T.DoubleSide, defines: { BR: '.9', RIM: '1.', BAND: '.3', HAI: '' } }, { key: 'hair' }) };
// 겉선: 같은 모양을 뒤집어 조금 부풀린다. 색은 제 색을 짙게 물들인 것(검은 선이 아니다). 굵기는 화면에서 거의 일정하다
const LINE = new T.ShaderMaterial({ side: T.BackSide, vertexColors: true, uniforms: { ...U, uW: { value: 1 } }, vertexShader: HEAD + `varying vec3 vC,vW; attribute vec3 aS; uniform float uW; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*normal); float d=clamp(-p.z,1.5,16.); p.xyz+=n*d*.00165*uW*step(aS.y,.5); p.z-=.004; vC=color; vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*p; }`, fragmentShader: HEAD + AIR + `varying vec3 vC,vW; void main(){ float l=dot(vC,vec3(.3,.56,.14)); vec3 c=mix(vC*vC*.5,vC*.2,.45)*vec3(1.05,.8,.95)+vec3(.012,.006,.016); gl_FragColor=vec4(air(c,vW),1.);
#include <encodings_fragment>
}` });
const outline = m => { const q = new T.Mesh(m.geometry, LINE); q.castShadow = q.receiveShadow = false; q.userData.line = 1; m.add(q); return q; };
// 뼈 하나에 조각 묶음 하나
const bone = (k, to, o = {}) => { const m = k.mesh ? k.mesh({ mat: o.mat || M.std, to, ...o }) : mesh(k, o.mat || M.std, { to, ...o }); if (o.line !== false) outline(m); return m; };
const grp = (to, p, r) => { const g = new T.Group(); if (p) g.position.set(...p); if (r) g.rotation.set(...r); if (to) to.add(g); return g; };
// 그림판 → 텍스처
const tex = (w, h, f, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; if (o.rep) { t.wrapS = t.wrapT = T.RepeatWrapping; } return t; };
// 겉면 식에 꼭짓점 색 입히기
const tint = (g, f, gl = 0, fu = 0, em = 0) => { const P = g.attributes.position, Q = g.attributes.normal, C = new Float32Array(P.count * 3), S = new Float32Array(P.count * 3), F = typeof fu === 'function', E = typeof gl === 'function'; for (let i = 0; i < P.count; i++) { const a = [P.getX(i), P.getY(i), P.getZ(i), Q.getZ(i), Q.getY(i), Q.getX(i)], c = f(...a); C[i * 3] = lin1(c[0]); C[i * 3 + 1] = lin1(c[1]); C[i * 3 + 2] = lin1(c[2]); S[i * 3] = E ? gl(...a) : gl; S[i * 3 + 1] = typeof em === 'function' ? em(...a) : em; S[i * 3 + 2] = F ? fu(...a) : fu; } g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('aS', new T.BufferAttribute(S, 3)); return g; };
window.K = { T, PI, TAU, cl, lerp, sm, rgb, hex, mix, mixH, rnd, V, noise, hsh, ell, cone, smin, iso, G, star, Kit, mat, mesh, paint, M, U, lam, hook, HEAD, AIR, LINE, outline, bone, grp, tex, tint, lin, lin1, tile };
}
