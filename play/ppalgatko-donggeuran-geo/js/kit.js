// 3D 연장통: 모양 만들기, 한 덩이로 합치기, 재질, 둥근 땅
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
const G = {
  // 모서리가 둥근 상자
  box(w, h, d, r = .06, n = 3) { r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4); const g = new T.BoxGeometry(1, 1, 1, 2 * n + 1, 2 * n + 1, 2 * n + 1), P = g.attributes.position, N = g.attributes.normal, D = [w / 2 - r, h / 2 - r, d / 2 - r], k = 2 * n + 1, v = V(); for (let i = 0; i < P.count; i++) { const q = [P.getX(i), P.getY(i), P.getZ(i)].map(t => Math.round((t + .5) * k)), s = q.map(t => t <= n ? (t / n - 1) : ((t - n - 1) / n)), c = q.map((t, a) => t <= n ? -D[a] : D[a]); v.set(...s.map(t => Math.tan(t * PI / 4))).normalize(); P.setXYZ(i, c[0] + v.x * r, c[1] + v.y * r, c[2] + v.z * r); N.setXYZ(i, v.x, v.y, v.z); } return g; },
  ball: (r = 1, u = 18, v = 12) => new T.SphereGeometry(r, u, v),
  cyl: (a, b, h, n = 20, open = false) => new T.CylinderGeometry(a, b, h, n, 1, open),
  cap: (r, h, n = 12) => new T.CapsuleGeometry(r, h, 5, n),
  // 물레: [반지름, 높이] 줄
  lathe: (L, n = 24) => new T.LatheGeometry(up(L).map(p => new T.Vector2(Math.max(0, p[0]), p[1])), n),
  // 물레 모양을 매끈한 곡선으로
  vase: (L, n = 24, m = 28) => new T.LatheGeometry(new T.SplineCurve(up(L).map(p => new T.Vector2(...p))).getPoints(m).map(p => (p.x = Math.max(0, p.x), p)), n),
  // 굵기가 바뀌는 굽은 관
  tube(P, r, n = 20, m = 10) { const cv = new T.CatmullRomCurve3(P.map(p => V(...p))), g = new T.TubeGeometry(cv, n, 1, m, false), A = g.attributes.position, c = V(), v = V(), R = typeof r === 'function' ? r : () => r; for (let i = 0; i <= n; i++) { cv.getPointAt(i / n, c); const q = Math.max(1e-4, R(i / n)); for (let j = 0; j <= m; j++) { const a = i * (m + 1) + j; v.fromBufferAttribute(A, a).sub(c).multiplyScalar(q).add(c); A.setXYZ(a, v.x, v.y, v.z); } } return g; },
  // 납작한 모양을 도톰하게
  ext(pts, d, b = .02, curve = 6) { const s = Array.isArray(pts) ? new T.Shape(pts.map(p => new T.Vector2(...p))) : pts, g = new T.ExtrudeGeometry(s, { depth: Math.max(.001, d - b * 2), bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: curve }); g.translate(0, 0, -(d - b * 2) / 2); return g; },
  ring: (R, r, n = 24, m = 8, arc = TAU) => new T.TorusGeometry(R, r, m, n, arc),
  disc: (r, n = 24) => new T.CircleGeometry(r, n),
  quad: (w, h, a = 1, b = 1) => new T.PlaneGeometry(w, h, a, b),
  // 잎사귀 한 장
  leaf(l = .3, w = .12, bend = .2) { const g = new T.PlaneGeometry(1, 1, 2, 6), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getY(i) + .5, x = P.getX(i) * 2, k = Math.sin(PI * Math.pow(u, .8)) * (1 - .15 * u) + (u < .02 ? .1 : 0); P.setXYZ(i, x * w * k, u * l, Math.sin(u * PI * .5) * bend * l + (1 - x * x) * -.0 + x * x * w * .35 * k); } g.computeVertexNormals(); return g; },
  // 울퉁불퉁한 덩이
  lump(r, k = .12, s = 1, u = 16, v = 12, fr = 1.6) { const g = new T.SphereGeometry(1, u, v), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), q = r * (1 + k * 2 * (noise(x * fr + s * 9.7, y * fr + s * 3.1, z * fr + s * 5.3) - .5)); P.setXYZ(i, x * q, y * q, z * q); } g.computeVertexNormals(); const N = g.attributes.normal; for (let j = 0; j <= v; j++) { const a = j * (u + 1), b = a + u, n = V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, n.x, n.y, n.z); N.setXYZ(b, n.x, n.y, n.z); } return g; },
};
// 별·꽃 같은 납작한 테두리
const star = (n, R, r, o = PI / 2) => [...Array(n * 2)].map((_, i) => { const a = o + i * PI / n, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; });

// ── 여러 조각을 색 입혀 한 덩이로. 색은 '#rrggbb' 또는 (x,y,z,nx,ny,nz) → [r,g,b](0~255)
class Kit {
  constructor() { this.P = []; this.N = []; this.C = []; this.S = []; this.I = []; this.M = new T.Matrix4(); this.stack = []; }
  push(p = [0, 0, 0], r = [0, 0, 0], s = 1) { this.stack.push(this.M.clone()); this.M.multiply(mat(p, r, s)); return this; }
  pop() { this.M = this.stack.pop(); return this; }
  add(g, c = '#ffffff', p = [0, 0, 0], r = [0, 0, 0], s = 1, o = {}) {
    const m = this.M.clone().multiply(mat(p, r, s)), nm = new T.Matrix3().getNormalMatrix(m), A = g.attributes.position, B = g.attributes.normal, b = this.P.length / 3, v = V(), n = V(), f = typeof c === 'function', k = f ? null : hex(c), flip = m.determinant() < 0, gl = o.g || 0, em = o.e || 0;
    for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i); n.fromBufferAttribute(B, i); const q = f ? c(v.x, v.y, v.z, n.x, n.y, n.z).map(lin1) : k; v.applyMatrix4(m); n.applyMatrix3(nm).normalize(); this.P.push(v.x, v.y, v.z); this.N.push(n.x, n.y, n.z); this.C.push(q[0], q[1], q[2]); this.S.push(gl, em); }
    const X = g.index; if (X) for (let i = 0; i < X.count; i += 3) { const a = X.getX(i) + b, d = X.getX(i + 1) + b, e = X.getX(i + 2) + b; flip ? this.I.push(a, e, d) : this.I.push(a, d, e); } else for (let i = 0; i < A.count; i += 3) flip ? this.I.push(b + i, b + i + 2, b + i + 1) : this.I.push(b + i, b + i + 1, b + i + 2);
    return this; }
  // 바닥에 가까울수록 살짝 어둡게
  ao(y0 = 0, h = 1, k = .25) { for (let i = 0; i < this.P.length; i += 3) { const q = 1 - k * (1 - sm(y0, y0 + h, this.P[i + 1])); this.C[i] *= q; this.C[i + 1] *= q; this.C[i + 2] *= q; } return this; }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.C, 3)); g.setAttribute('aS', new T.Float32BufferAttribute(this.S, 2)); g.setIndex(this.I); return g; }
  mesh(o = {}) { return mesh(this.geo(), o.mat || M.std, o); }
}
const mat = (p, r, s) => new T.Matrix4().compose(V(...p), new T.Quaternion().setFromEuler(new T.Euler(r[0], r[1], r[2], 'YXZ')), Array.isArray(s) ? V(...s) : V(s, s, s));
const mesh = (g, m, o = {}) => { const q = new T.Mesh(g, m); q.castShadow = o.cast !== false; q.receiveShadow = o.recv !== false; if (o.p) q.position.set(...o.p); if (o.r) q.rotation.set(...o.r); if (o.s) Array.isArray(o.s) ? q.scale.set(...o.s) : q.scale.setScalar(o.s); if (o.to) o.to.add(q); return q; };
// 한 가지 색으로 된 모양에 색·윤기 붙이기
const paint = (g, c, gl = 0, em = 0) => new Kit().add(g, c, [0, 0, 0], [0, 0, 0], 1, { g: gl, e: em }).geo();

// ── 재질. aS = (윤기, 저녁 불빛)
const wt = Wax.tile(), waxT = new T.DataTexture(wt, Wax.N, Wax.N, T.RGBAFormat); waxT.wrapS = waxT.wrapT = T.RepeatWrapping; waxT.magFilter = T.LinearFilter; waxT.minFilter = T.LinearMipmapLinearFilter; waxT.generateMipmaps = true; waxT.anisotropy = 4; waxT.needsUpdate = true;
// cr: 1만큼의 길이에 결 무늬가 몇 번 들어가나. lit: 그 무대의 밝은 곳 밝기
const U = { glow: { value: 0 }, time: { value: 0 }, bend: { value: 1 }, wax: { value: waxT }, cr: { value: .95 }, lit: { value: 1 } };
const BENDV = `vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
{ float bd=max(0.,-mvPosition.z-9.); vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); mvPosition.xyz-=up*bd*bd*.005*uBend; }
gl_Position = projectionMatrix * mvPosition;`;
// 양모 펠트. 물건에 붙은 자리(vW)를 따라 세 방향에서 털 결을 입힌다. 카메라가 움직여도 결은 물건에 그대로 붙어 있고, 멀어지면 스르르 사라진다
const WAXV = `#include <begin_vertex>
vNW=normal; vW=position*length(modelMatrix[0].xyz);`, WAXF = `
vec4 wx3(vec3 p,vec3 n){vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;return texture2D(uWax,p.zy+.31)*w.x+texture2D(uWax,p.xz+.17)*w.y+texture2D(uWax,p.xy)*w.z;}
vec3 felt(vec3 al,vec3 li,vec3 n,vec3 v){ const vec3 K=vec3(.3,.56,.14); vec3 q=normalize(vNW),p=vW*uCr; vec4 k=wx3(p,q); float e=k.r-wx3(p+vec3(.0022,.0034,.0018),q).r;
 float a=dot(al,K)+.012, l=dot(li,K)/a, r=l/uLit; vec3 h=li/(al+.012)/max(l,.02); h=mix(vec3(1.),h,.8);
 // 털은 빛을 머금어 그늘이 부드럽다
 float s=smoothstep(.1,1.08,r), hi=smoothstep(1.35,2.4,r); vec3 c=al*h; c=max(vec3(0.),mix(vec3(dot(c,K)),c,1.03));
 vec3 o=c*mix(vec3(.47,.43,.53),vec3(1.02),s);
 o*=1.+GAP*(.46*(k.r-.5)+.85*e+.13*(k.g-.5));
 // 가장자리에 보송한 털
 float f=1.-clamp(abs(dot(n,v)),0.,1.); o=mix(o,o*1.18+.045*h,GAP*f*f*f*(.5+.5*s)); o=mix(o,vec3(1.),hi*.55);
 return o*uLit*uVal; }
`;
const waxIn = s => { Object.assign(s.uniforms, { uWax: U.wax, uCr: U.cr, uLit: U.lit, uVal: U.val }); s.vertexShader = 'varying vec3 vW,vNW;\n' + s.vertexShader.replace('#include <begin_vertex>', WAXV); s.fragmentShader = 'uniform sampler2D uWax;uniform float uCr,uLit,uVal;\n#ifndef GAP\n#define GAP 1.\n#endif\nvarying vec3 vW,vNW;\n' + WAXF + s.fragmentShader; };
const waxOut = s => { s.fragmentShader = s.fragmentShader.replace('#include <output_fragment>', 'outgoingLight=felt(diffuseColor.rgb,outgoingLight-totalEmissiveRadiance,normal,normalize(vViewPosition))+totalEmissiveRadiance;\n#include <output_fragment>'); };
U.val = { value: .9 };
const hook = (m, key, f) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, { uGlow: U.glow, uTime: U.time, uBend: U.bend }); s.vertexShader = 'uniform float uBend;\n' + s.vertexShader; s.vertexShader = s.vertexShader.replace('#include <project_vertex>', BENDV); f && f(s); }; m.customProgramCacheKey = () => key; return m; };
const SV = 'attribute vec2 aS;varying vec2 vS;varying vec3 vO;\n', SV2 = '#include <begin_vertex>\nvS=aS;vO=position;\n';
const stdHook = extra => s => { s.vertexShader = SV + 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', SV2 + (extra && extra.v || '')); s.fragmentShader = 'uniform float uGlow;varying vec2 vS;varying vec3 vO;\nfloat h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + (extra && extra.c || '')).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.93,.2,vS.x);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vS.y*uGlow;').replace('#include <output_fragment>', (extra && extra.o || '') + '\n#include <output_fragment>'); };
const mk = (o, key, extra, bend) => { const wax = !o.transparent; const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, metalness: 0, envMapIntensity: .3, ...o }); return hook(m, key, s => { stdHook(extra)(s); if (wax) { s.fragmentShader = s.fragmentShader.replace('mix(.93,.2,vS.x)', 'mix(.97,vS.x>.92?.16:.7,vS.x)'); waxIn(s); waxOut(s); } }); };
const GRAIN = null;
// 바람에 흔들리는 잎
const LEAFY = { v: `{ vec3 wp=position;
#ifdef USE_INSTANCING
wp=(instanceMatrix*vec4(position,1.)).xyz;
#endif
float w=smoothstep(.1,2.4,position.y); transformed.x+=sin(uTime*1.3+wp.x*.7+wp.z)*.05*w; transformed.z+=cos(uTime*1.1+wp.x)*.03*w; }`, };
// 솜털: 가장자리가 보송하게 밝고, 겉에 고운 털결
const FUZZ = null;
const M = {
  std: mk({}, 'std', GRAIN), out: mk({}, 'out', GRAIN, 1), leaf: mk({ side: T.DoubleSide }, 'leaf', LEAFY, 1), fur: mk({ envMapIntensity: .13, defines: { GAP: '1.15' } }, 'fur', FUZZ), furB: mk({ envMapIntensity: .13, defines: { GAP: '1.15' } }, 'furb', FUZZ, 1),
  glass: mk({ transparent: true, opacity: .28, roughness: .08, envMapIntensity: 1.4, depthWrite: false }, 'glass'), glassB: mk({ transparent: true, opacity: .34, envMapIntensity: 1.2, depthWrite: false }, 'glassb', null, 1),
};
// 그림이 붙은 재질
const pic = (map, o = {}) => { const { bend, glow, big, ...q } = o, m = new T.MeshStandardMaterial({ map, roughness: .75, envMapIntensity: .25, ...q }); m.defines.GAP = big ? '1.' : '.4'; return hook(m, 'pic' + (glow ? 'g' : ''), s => { waxIn(s); waxOut(s); if (glow) s.fragmentShader = 'uniform float uGlow;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uGlow*' + glow.toFixed(2) + ';'); }); };
// 빛을 받지 않는 그림
const flat = (map, o = {}) => { const { bend, ...q } = o, m = new T.MeshBasicMaterial({ map, transparent: true, ...q }); return hook(m, 'flat'); };
// 그림판 → 그림 재질용 텍스처
const tex = (w, h, f, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; if (o.rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...o.rep); } return t; };
// 저해상도 부드러운 하늘빛 반사
const envMap = R => { const s = new T.Scene(), g = new T.SphereGeometry(10, 24, 16), P = g.attributes.position, C = []; for (let i = 0; i < P.count; i++) { const y = P.getY(i) / 10; C.push(...mix(mix([.5, .42, .34], [.9, .93, .95], sm(-.5, .1, y)), [.72, .86, 1], sm(.1, .9, y))); } g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }))); for (const [x, y, z, a] of [[4, 7, 5, 2.4], [-6, 5, 3, 1.4], [0, 8, -4, 1.6]]) { const m = new T.Mesh(new T.CircleGeometry(a, 20), new T.MeshBasicMaterial({ color: new T.Color(4, 4, 3.8), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); } const p = new T.PMREMGenerator(R), t = p.fromScene(s, .03).texture; p.dispose(); return t; };
window.K = { T, PI, TAU, cl, lerp, sm, rgb, hex, mix, mixH, rnd, V, noise, ell, cone, smin, iso, G, star, Kit, mat, mesh, paint, M, U, pic, flat, tex, envMap, lin1 };
}
