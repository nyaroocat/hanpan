// 결: 나무·무명·비단·짚·대나무·가죽·쇠·돌·새끼줄처럼 물건 겉에 입히는 무늬. 그림 파일 없이 짜임새와 나뭇결의 규칙을 계산해 그린다.
// 모든 결은 한 묶음 그림(층)에 들어 있고, 겉면의 점마다 (무늬 자리, 무늬 번호와 세기)를 적어 두므로 한 덩이로 합친 물건도 부위마다 다른 결을 가진다.
// 결은 색을 바꾸지 않는다: 평균 밝기가 1인 곱하기 그림이라 물건 색은 그대로고 겉면만 살아난다
{
const T3 = THREE, N = 256, PI = Math.PI, fl = Math.floor, fr = x => x - fl(x), cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, md = (a, n) => ((a % n) + n) % n;
const hs = (x, y, s) => { let h = Math.imul(x + 1, 374761393) + Math.imul(y + 1, 668265263) + Math.imul(s + 1, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
// 이음매 없이 되풀이되는 얼룩: 가로 p칸, 세로 q칸
const ns = (x, y, p, q, s = 0) => { x *= p; y *= q; const a = fl(x), b = fl(y), u = x - a, v = y - b, f = u * u * (3 - 2 * u), g = v * v * (3 - 2 * v), h = (i, j) => hs(md(a + i, p), md(b + j, q), s); return (h(0, 0) * (1 - f) + h(1, 0) * f) * (1 - g) + (h(0, 1) * (1 - f) + h(1, 1) * f) * g; };
const fb = (x, y, p, q, s, n = 3) => { let v = 0, a = .5, t = 0; for (let i = 0; i < n; i++) { v += a * ns(x, y, p << i, q << i, s + i * 7); t += a; a *= .5; } return v / t; };
// 조약돌처럼 나뉜 칸: 가장 가까운 씨앗까지, 둘째까지, 씨앗에서의 방향
const cell = (x, y, n, s) => { const a = fl(x * n), b = fl(y * n); let d1 = 9, d2 = 9, vx = 0, vy = 0, id = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = md(a + i, n), cy = md(b + j, n), px = a + i + .15 + .7 * hs(cx, cy, s), py = b + j + .15 + .7 * hs(cx, cy, s + 1), dx = x * n - px, dy = y * n - py, d = Math.hypot(dx, dy); if (d < d1) { d2 = d1; d1 = d; vx = dx; vy = dy; id = hs(cx, cy, s + 2); } else if (d < d2) d2 = d; } return [d1, d2, vx, vy, id]; };
// 층마다: (x, y) → 밝기, 또는 [밝기, 따뜻함]. 세로(y)가 결 방향
const PAINT = {
  // 나무: 나이테가 세로로 흐르고, 옹이 둘레로 휘고, 가는 섬유와 물관이 박힌다
  wood: (x, y) => { let t = x * 6 + 1.5 * fb(x, y, 3, 1, 1, 2) + .25 * fb(x, y, 10, 3, 5, 2); for (const [kx, ky, r] of [[.3, .62, 1], [.82, .2, .7]]) { const dx = (fr(x - kx + .5) - .5) * 7, dy = (fr(y - ky + .5) - .5) * 2.6, d = dx * dx + dy * dy; t += r * 1.2 * Math.exp(-d) * (dx > 0 ? 1 : -1) * Math.min(1, Math.abs(dx) * 1.4); } const r = fr(t), fi = ns(x, y, 110, 5, 9), po = ns(x, y, 128, 14, 12); const v = 1.13 - .46 * r ** 2.6 * (1 - sm(.93, 1, r) * .8) + .2 * (fi - .5) - .22 * sm(.8, .95, po) + .12 * (fb(x, y, 2, 1, 21, 2) - .5); return [v, .1 * r]; },
  // 무명·삼베: 씨실과 날실이 한 올씩 오르내린다
  weave: (x, y) => { const n = 16, X = x * n, Y = y * n, a = fl(X), b = fl(Y), u = fr(X) * 2 - 1, v = fr(Y) * 2 - 1, up = (a + b) % 2, h = up ? (1 - .62 * u * u) * (1 - .4 * v * v) : (1 - .62 * v * v) * (1 - .4 * u * u), th = up ? hs(a, 7, 3) : hs(b, 11, 4), fi = up ? ns(x, y, 128, 16, 6) : ns(x, y, 16, 128, 8); return .5 + .72 * h + .16 * (th - .5) + .12 * (fi - .5); },
  // 비단: 가는 씨줄, 번지는 윤기, 은은한 꽃살 무늬
  silk: (x, y) => { const rib = .035 * Math.sin(y * PI * 2 * 48), sh = .1 * Math.sin(PI * 2 * (x + .12 * Math.sin(y * PI * 2))), q = Math.abs(Math.cos(PI * x * 4) * Math.cos(PI * y * 4)), p = sm(.5, .62, q) * (1 - sm(.8, .9, q)) + .8 * sm(.95, .98, q), l = 1 - sm(0, .1, Math.min(Math.abs(fr(x * 4 + y * 4) - .5), Math.abs(fr(x * 4 - y * 4) - .5))); return 1 + rib + sh + .15 * p + .1 * l * (1 - p) + .05 * (ns(x, y, 128, 4, 3) - .5); },
  // 짚: 가로로 돌려 엮은 줄, 줄마다 비스듬한 짚 가닥
  straw: (x, y) => { const m = 6, Y = y * m, b = fl(Y), v = fr(Y) * 2 - 1, S = x * 26 + v * (b % 2 ? 1 : -1) * .75 + hs(1, b, 2) * 3, k = md(fl(S), 26), u = fr(S) * 2 - 1; return [(1.06 - .6 * v * v * v * v) * (.82 + .32 * (1 - u * u)) + .34 * (hs(k, b, 5) - .5) - .3 * sm(.86, 1, Math.abs(v)), .1 * (hs(k, b, 9) - .5)]; },
  // 대오리: 넓고 얇은 대쪽을 두 칸씩 건너 엮는다
  bamboo: (x, y) => { const n = 12, X = x * n, Y = y * n, a = fl(X), b = fl(Y), u = fr(X) * 2 - 1, v = fr(Y) * 2 - 1, up = md(a + b, 4) < 2, p = up ? u : v, q = up ? md(a + b, 4) + fr(Y) : md(a + b, 4) - 2 + fr(X), id = up ? hs(a, 3, 1) : hs(b, 5, 2), fi = up ? ns(x, y, 128, 6, 3) : ns(x, y, 6, 128, 4), e = sm(.72, .98, Math.abs(p)); return [(up ? 1.1 : .96) + .26 * (id - .5) + .16 * (fi - .5) - .46 * e - .2 * (1 - sm(0, .3, Math.min(q, 2 - q))), .06 * (id - .5)]; },
  // 가죽: 잔주름으로 나뉜 돌기와 손때
  leather: (x, y) => { const c = cell(x + .02 * ns(x, y, 9, 9, 3), y, 20, 4), w = sm(.02, .26, c[1] - c[0]); return .74 + .32 * w + .1 * (c[4] - .5) - .07 * (c[2] + c[3]) * w + .3 * (fb(x, y, 3, 3, 8) - .5); },
  // 두드린 쇠: 망치 자국마다 한쪽이 밝고 한쪽이 어둡다. 가는 긁힘
  metal: (x, y) => { const c = cell(x, y, 8, 6), r = Math.min(1, c[0] * 1.5); return 1 - .24 * (c[2] * .6 + c[3] * .8) * r + .12 * sm(.0, .14, c[1] - c[0]) + .16 * (c[4] - .5) + .1 * (ns(x, y, 7, 128, 2) - .5) - .16 * sm(.9, .97, ns(x, y, 6, 110, 13)); },
  // 말총: 가는 그물
  net: (x, y) => { const n = 22, a = Math.abs(fr(x * n) - .5) * 2, b = Math.abs(fr(y * n) - .5) * 2, c = Math.abs(fr((x + y) * n / 2) - .5) * 2; return .62 + .9 * Math.max(sm(.62, .95, a), sm(.62, .95, b)) + .35 * sm(.8, 1, c); },
  // 돌: 굵은 얼룩과 잔 알갱이
  stone: (x, y) => { const g = ns(x, y, 90, 90, 2), g2 = ns(x, y, 60, 60, 5); return 1 + .36 * (fb(x, y, 4, 4, 3, 4) - .5) + .16 * (g - .5) - .28 * sm(.84, .93, g2) + .22 * sm(.87, .95, g); },
  // 새끼줄: 비스듬히 꼬인 두 가닥
  rope: (x, y) => { const S = x * 2 + y * 8, u = fr(S) * 2 - 1, k = md(fl(S), 10); return [.5 + .7 * Math.pow(1 - u * u, .6) + .22 * (ns(fr(S / 10), fr(x - y * 2), 60, 4, 3) - .5) + .1 * (hs(k, 2, 4) - .5), .03]; },
  // 칠한 나무: 붓 자국과 밑에서 비치는 나뭇결
  paint: (x, y) => { const t = fr(x * 5 + 1.2 * fb(x, y, 3, 1, 14, 2)); return 1.04 - .2 * t ** 3 + .17 * (ns(x, y, 80, 3, 4) - .5) + .12 * (fb(x, y, 3, 2, 6) - .5) - .12 * sm(.84, .95, ns(x, y, 110, 9, 17)); },
  // 모직·솜: 보송한 털
  felt: (x, y) => { const a = ns(x + .03 * ns(x, y, 20, 20, 2), y, 80, 34, 5), b = ns(x, y + .03 * ns(x, y, 20, 20, 7), 34, 80, 6); return 1 + .26 * (a - .5) + .26 * (b - .5) + .16 * (fb(x, y, 6, 6, 9) - .5); },
  // 사기그릇: 유약에 간 가는 금
  glaze: (x, y) => { const c = cell(x, y, 7, 3); return 1.02 - .22 * (1 - sm(.01, .05, c[1] - c[0])) + .08 * (fb(x, y, 2, 2, 5) - .5); },
  // 풀잎·깃: 세로로 뻗은 가는 맥
  vein: (x, y) => 1 + .16 * Math.sin(x * PI * 2 * 9) + .12 * (ns(x, y, 60, 3, 5) - .5) + .12 * (fb(x, y, 3, 3, 8) - .5),
};
const KEY = Object.keys(PAINT);
// 결마다 한 무늬의 크기(머리 너비가 약 1.5), 세기
const SET = { wood: [1.1, .85], weave: [.95, .8], silk: [.9, .75], straw: [.62, .9], bamboo: [1.0, .85], leather: [1.1, .85], metal: [1.0, .85], net: [.9, .85], stone: [1.0, .8], rope: [.42, .9], paint: [1.3, .85], felt: [.8, .85], glaze: [1.1, .8], vein: [.5, .8] };
let TX; const OK = typeof WebGL2RenderingContext !== 'undefined' && !!T3.DataArrayTexture;
function tex() { if (TX) return TX; const D = new Uint8Array(N * N * 4 * KEY.length); KEY.forEach((k, L) => { const f = PAINT[k], V = new Float32Array(N * N), W = new Float32Array(N * N); let s = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = f((i + .5) / N, (j + .5) / N), a = j * N + i; if (q.length) { V[a] = q[0]; W[a] = q[1]; } else V[a] = q; s += V[a]; } s /= N * N; for (let a = 0; a < N * N; a++) { const v = V[a] / s, w = W[a], o = (L * N * N + a) * 4; D[o] = cl(v * (1 + w) * 128, 0, 255); D[o + 1] = cl(v * 128, 0, 255); D[o + 2] = cl(v * (1 - w) * 128, 0, 255); D[o + 3] = 255; } }); const t = TX = new T3.DataArrayTexture(D, N, N, KEY.length); t.format = T3.RGBAFormat; t.type = T3.UnsignedByteType; t.wrapS = t.wrapT = T3.RepeatWrapping; t.magFilter = T3.LinearFilter; t.minFilter = T3.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; }
// 셰이더에 결을 얹는다. gr = (무늬 자리 셋, 무늬 번호+1+세기×.9). 번호가 음수면 무늬 자리를 펴 놓지 않은 덩이라, 면이 향한 쪽에서 비춰 입힌다
const FR = '\n{vec3 gd=vGr.xyz;vec2 gq=gd.xy;if(vGr.w<0.){vec3 gn=cross(dFdx(gd),dFdy(gd));gn=abs(gn)/(length(gn)+1e-12);gq=gn.x>.75?gd.zy:gn.y>.8?gd.xz:gd.xy;}float gw=abs(vGr.w),gl=max(floor(gw)-1.,0.);vec3 gt=texture(grT,vec3(gq,gl)).rgb*2.;diffuseColor.rgb*=mix(vec3(1.),gt,clamp(fract(gw)/.9,0.,1.)*step(1.,gw));}';
const hook = s => { if (!OK) return; s.uniforms.grT = { value: tex() }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 gr;varying vec4 vGr;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGr=gr;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vGr;uniform highp sampler2DArray grT;').replace('#include <color_fragment>', '#include <color_fragment>' + FR); };
// 재질에 결 켜기 (찰흙 느낌의 toon 재질은 userData.hook 으로, 나머지는 바로)
const on = m => { if (m.userData.grOn) return m; m.userData.grOn = 1; if (m.isMeshToonMaterial) { const h = m.userData.hook; m.userData.hook = s => { h && h(s); hook(s); }; m.userData.key = (m.userData.key || '') + 'gr'; } else m.onBeforeCompile = hook; return m; };
// 모양에 무늬 자리를 적는다(둥근 것은 한 바퀴 돌아 이음매가 맞게). k 결 이름, st 세기(곱), S 무늬 크기(곱), sc 물건을 늘인 정도
function coat(g, [k, st = 1, S = 1], sc = [1, 1, 1]) {
  if (g.attributes.gr || !OK) return g; const L = KEY.indexOf(k), [s0, a0] = SET[k], P = g.attributes.position, U = g.attributes.uv, n = P.count, A = new Float32Array(n * 4), w = L + 1 + cl(a0 * st, .02, 1) * .9, Z = s0 * S, ty = g.type, ix = g.index, X = (i, j) => P.array[i * 3 + j] * sc[j];
  if (!U) { for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) A[i * 4 + j] = X(i, j) / Z; A[i * 4 + 3] = -w; } } else {
    const hard = /Box|Extrude|Plane|Circle/.test(ty), tot = ix ? ix.count : n, G = /Box|Cylinder|Cone|Extrude/.test(ty) && g.groups.length ? g.groups : [{ start: 0, count: tot }], id = i => ix ? ix.getX(i) : i;
    for (const { start, count } of G) { let a = 0, lu = 0, lv = 0, u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; const e = Math.min(tot, start + count), st = Math.max(3, 3 * fl((e - start) / 1800)); for (let i = start; i + 2 < e; i++) { const q = id(i); u0 = Math.min(u0, U.getX(q)); u1 = Math.max(u1, U.getX(q)); v0 = Math.min(v0, U.getY(q)); v1 = Math.max(v1, U.getY(q)); } for (let i = start; i + 2 < e; i += st) { const p = id(i), q = id(i + 1), r = id(i + 2), d1 = U.getX(q) - U.getX(p), e1 = U.getY(q) - U.getY(p), d2 = U.getX(r) - U.getX(p), e2 = U.getY(r) - U.getY(p), det = d1 * e2 - d2 * e1; if (Math.abs(det) < 1e-9) continue; let su = 0, sv = 0; for (let j = 0; j < 3; j++) { const a1 = X(q, j) - X(p, j), a2 = X(r, j) - X(p, j); su += ((a1 * e2 - a2 * e1) / det) ** 2; sv += ((a2 * d1 - a1 * d2) / det) ** 2; } const ar = Math.abs(det) * Math.sqrt(su * sv); a += ar; lu += Math.sqrt(su) * ar; lv += Math.sqrt(sv) * ar; }
      if (!a) continue; let mu = lu / a / Z, mv = lv / a / Z, swap = hard && mu * (u1 - u0) > mv * (v1 - v0); if (/Torus/.test(ty)) { swap = true; mu = Math.max(1, Math.round(mu)); mv = Math.max(1, Math.round(mv)); } else if (!hard && !g.userData.open && (mu > .75 || k === 'rope' || k === 'straw')) mu = Math.max(1, Math.round(mu)); const o = hs(n, count, 3); for (let i = start; i < e; i++) { const q = id(i), u = U.getX(q) * mu, v = U.getY(q) * mv; A[q * 4] = (swap ? v : u) + (hard ? o : 0); A[q * 4 + 1] = (swap ? u : v) + o; A[q * 4 + 3] = w; } } }
  g.setAttribute('gr', new T3.BufferAttribute(A, 4)); return g; }
window.Grain = { KEY, SET, OK, tex, hook, on, coat, FR };
}
