// 하늘 소리: rain_thunder.js(삐랑이 BGM 만들기에서 만든 비와 천둥, 전기음 15%·공간음)를 이 게임에 맞게 다듬는다.
// 화면이 멈칫하지 않게 뒤 일꾼(Worker)에서 미리 셈한다. 같은 파일을 그대로 불러도 된다: Sky.make('near1') → [왼쪽, 오른쪽]
(G => { 'use strict';
if (typeof document === 'undefined' && typeof importScripts === 'function') importScripts('rain_thunder.js');
const SR = 44100, TAU = Math.PI * 2, LIST = ['rain', 'near1', 'far1', 'near2', 'near3', 'far2'];
let sd = 1; const R = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
const lp1 = (x, f) => { const k = 1 - Math.exp(-TAU * f / SR); let a = 0; for (let i = 0; i < x.length; i++) x[i] = a += (x[i] - a) * k; return x; };
const two = n => [new Float32Array(n), new Float32Array(n)];
// 봉우리만 잠깐 낮춰 c를 넘지 않게 한다(찌그러뜨리지 않음). 3ms 앞을 내다본다
function lim(S, c) { const n = S[0].length, Q = 32, m = Math.ceil(n / Q), K = new Float32Array(m + 2).fill(1); for (let b = 0; b < m; b++) { let p = 0; for (let i = b * Q, e = Math.min(n, i + Q); i < e; i++) p = Math.max(p, Math.abs(S[0][i]), Math.abs(S[1][i])); if (p > c) { K[b] = Math.min(K[b], c / p); K[b + 1] = c / p; } } for (let b = 1; b <= m; b++) K[b] = Math.min(K[b], K[b - 1] + .012); for (let b = m - 1; b >= 0; b--) K[b] = Math.min(K[b], K[b + 1] + .15); S.forEach(x => { for (let i = 0; i < n; i++) { const b = i / Q | 0, u = i / Q - b; x[i] *= K[b] + (K[b + 1] - K[b]) * u; } }); return S; }
// 여기서 더하는 마른 소리에 입히는 공간: 좌우로 흩어져 잦아드는 되울림. ring이면 끝이 처음으로 이어진다
function space(D, sec, amt, ring) { const n = D[0].length, W = two(n), src = lp1(Float32Array.from(D[0], (v, i) => (v + D[1][i]) * .5), 3200), N = 30; for (let k = 0; k < N; k++) { const t = .017 + sec * .62 * Math.pow((k + R()) / N, 1.35), g = amt * Math.exp(-6.9 * t / sec) * (R() < .5 ? -1 : 1), p = R() * Math.PI / 2, gl = g * Math.cos(p), gr = g * Math.sin(p), o = t * SR | 0; for (let i = 0; i < n; i++) { const v = src[i]; if (v === 0) continue; let j = i + o; if (j >= n) { if (!ring) break; j -= n; } W[0][j] += v * gl; W[1][j] += v * gr; } } D.forEach((x, c) => { const w = lp1(W[c], 2600); for (let i = 0; i < n; i++) x[i] += w[i]; }); return D; }
// 가까운 천둥: 가슴으로 느끼는 낮은 울림(옛 천둥의 120→42Hz 한 덩이와 40~80Hz 우르릉)을 터지는 순간에 맞춰 섞는다.
// 낮은 몸통만 눌러 키우고, 전기가 튀는 높은 소리는 갈라 두었다가 몸통과의 비율(15%) 그대로 얹는다. 함께 누르면 낮은 울림에 밀려 뭉개진다
function near(i) {
  const S = G.RainThunder.thunder(SR, 'near', { seed: i }), n = S[0].length; sd = 500 + i;
  const w = SR * .02 | 0; let mx = 0, at = 0; for (let a = 0; a + w < Math.min(n, SR * .6); a += w >> 2) { let e = 0; for (let j = a; j < a + w; j++) e += S[0][j] ** 2 + S[1][j] ** 2; if (e > mx) { mx = e; at = a; } } at = Math.min(at, .14 * SR | 0);
  // 천둥이 다시 부풀 때 낮은 울림도 같이 부풀도록 세기를 따라간다
  const ev = new Float32Array(n); let v = 0; for (let j = 0; j < n; j++) { const u = (Math.abs(S[0][j]) + Math.abs(S[1][j])) / 2; v += (u - v) * (u > v ? .0012 : .00012); ev[j] = v; }
  const lo = new Float32Array(n); for (let j = 0; j < n; j++) lo[j] = R() * 2 - 1; lp1(lp1(lp1(lo, 62), 62), 90); { const c = new Float32Array(lo); lp1(c, 34); for (let j = 0; j < n; j++) lo[j] -= c[j]; } let lm = 0; for (const x of lo) lm = Math.max(lm, Math.abs(x));
  const B = S.map(x => lp1(lp1(Float32Array.from(x), 2400), 2400)), H = S.map((x, c) => x.map((q, j) => q - B[c][j])), sum = (a, b) => { let e = 0; for (let j = at; j < at + SR; j += 3) e += a[0][j] ** 2 + a[1][j] ** 2; return Math.sqrt(e); }, b0 = sum(B);
  // 터지는 순간이 가장 또렷하게: 첫머리는 몸통이 자리를 내주고(give), 그 뒤 1초쯤은 조금 가라앉았다가 되돌아온다(sag)
  const give = t => t < 0 ? 1 : 1 - .4 * Math.exp(-t / .04), sag = t => t < .15 ? 1 : 1 - .3 * (1 - Math.exp(-(t - .15) / .4)) / (1 + Math.max(0, t - 1.4) ** 2), snap = t => t < -.02 ? 1 : 1 + .9 * Math.exp(-Math.max(0, t) / .09);
  const tail = new Float32Array(n); let ph = 0; for (let j = 0; j < n; j++) { const t = (j - at) / SR; let d = lo[j] / lm * ev[j] * 4.2; if (t >= 0 && t < 3) { ph += TAU * (42 + 78 * Math.exp(-t / .045)) / SR; d += Math.sin(ph) * Math.exp(-t / .75) * Math.min(1, t / .003) * 2.2; } tail[j] = Math.min(1, (n - j) / (SR * .9)) / (1 + Math.max(0, (t - 1.8) / 2.6) ** 2); lo[j] = d; }
  // 처음 1초의 크기가 옛 천둥(-4.8dB)과 같아질 때까지 몸통을 눌러 키운다
  const top = .95; let k = 1; for (; k < 8; k *= 1.08) { let e = 0, c = 0; for (let j = 0; j < SR; j += 7) { const m = (Math.tanh((B[0][j] * 1.12 + lo[j]) * k) + Math.tanh((B[1][j] * 1.12 + lo[j]) * k)) / 2 * top; e += m * m; c++; } if (Math.sqrt(e / c) > .7) break; }
  B.forEach(x => { for (let j = 0; j < n; j++) { const t = (j - at) / SR; x[j] = Math.tanh((x[j] * 1.12 + lo[j]) * k) * top * tail[j] * give(t) * sag(t); } });
  // 높은 소리의 세기는 몸통의 가운데 소리(160Hz 위)가 커진 만큼만 따라 키운다
  const mid = X => X.map(x => { const y = Float32Array.from(x), z = lp1(lp1(Float32Array.from(x), 160), 160); for (let j = 0; j < n; j++) y[j] -= z[j]; return y; }), src = S.map((x, c) => x.map((q, j) => q - H[c][j])), hg = sum(mid(B)) / sum(mid(src));
  // 터질 때의 또렷한 갈라짐: 짧은 소리 열두 번을 좌우로 흩뿌리고 공간을 입힌다
  const C = two(n); for (let c = 0; c < 12; c++) { const o = at + (Math.pow(R(), 1.8) * .4 - .04) * SR | 0, T = .01 + R() * .025, a = (.3 + R() * .7) * .8, p = R() * Math.PI / 2, m = T * 6 * SR | 0; let u = 0, b = 0; for (let j = 0; j < m; j++) { const z = R() * 2 - 1; u += (z - u) * .55; b += (u - b) * .07; const y = (u - b) * Math.exp(-j / SR / T) * a; if (o + j >= 0 && o + j < n) { C[0][o + j] += y * Math.cos(p); C[1][o + j] += y * Math.sin(p); } } } space(C, 2.4, .3);
  B.forEach((x, c) => { for (let j = 0; j < n; j++) x[j] += H[c][j] * hg * tail[j] * snap((j - at) / SR) + C[c][j]; });
  // 터지는 0.1초쯤은 다 함께 눌러 꽉 채우고(쾅), 전기음이 이어지는 뒤쪽은 봉우리만 다듬어 깨끗하게 둔다
  const F = B.map(x => x.map(q => Math.tanh(q * 2.4) * .97)); lim(B, .97); B.forEach((x, c) => { for (let j = 0; j < n; j++) { const t = (j - at) / SR, m = Math.exp(t < 0 ? t / .015 : -t / .13); x[j] += (F[c][j] - x[j]) * m; } }); return B; }
const far = i => G.RainThunder.thunder(SR, 'far', { seed: i });
// 비: 크기를 옛 비에 맞추고, 떨어지는 게 또렷하도록 굵은 방울을 좌우에 조금 더한다. 방울에도 같은 공간을 입힌다
function rain() {
  const S = G.RainThunder.rain(SR, 12), n = S[0].length, D = two(n); sd = 77;
  for (let t = 0; t < 12; t += -Math.log(1 - R()) / 11) { const a = Math.pow(R(), 1.6), g = .08 + .24 * a, p = R() * Math.PI / 2, f1 = 360 + R() * 280, o = t * SR | 0, m = .1 * SR | 0; let ph = 0, q = 0, h = 0; for (let j = 0; j < m; j++) { const u = j / SR; ph += TAU * (f1 + 420 * Math.exp(-u / .012)) / SR; q += ((R() * 2 - 1) - q) * .5; h += (q - h) * .12; const y = (Math.sin(ph) * Math.exp(-u / .02) * Math.min(1, u / .001) + (q - h) * 1.5 * Math.exp(-u / .005)) * g, k = (o + j) % n; D[0][k] += y * Math.cos(p); D[1][k] += y * Math.sin(p); } }
  space(D, 2.2, .21, 1); S.forEach((x, c) => { for (let i = 0; i < n; i++) x[i] = x[i] * .72 + D[c][i]; }); return S; }
G.Sky = { SR, LIST, make: k => k === 'rain' ? rain() : k.startsWith('near') ? near(+k.slice(4)) : far(+k.slice(3)) };
if (typeof document === 'undefined' && typeof postMessage === 'function' && typeof importScripts === 'function') for (const k of LIST) { const S = G.Sky.make(k); postMessage({ k, S }, S.map(x => x.buffer)); }
})(typeof self === 'undefined' ? globalThis : self);
