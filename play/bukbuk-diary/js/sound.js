// 소리: 엘피에서 흐르는 재즈 피아노(직접 쓴 곡), 종이 찢는 소리, 펜이 사각이는 소리. 손이 움직이는 동안에는 음악이 한 걸음 물러난다
{
let ac = null, out, mus, fxg, B = {}, on = true, want = false, rec = null, sel = {}, playing = false; const KEY = 'nyrsound', M = .5, listeners = new Set();
try { on = localStorage.getItem(KEY) !== '0'; } catch (e) { }
const env = (t, a, v, d, to) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0004, t + a + d); g.connect(to); return g; };
const osc = (y, hz, t, d, to, h2) => { const o = ac.createOscillator(); o.type = y; o.frequency.setValueAtTime(hz, t); if (h2) o.frequency.exponentialRampToValueAtTime(h2, t + d); o.connect(to); o.start(t); o.stop(t + d + .05); };
// ── 재료 소리: 섬유가 한 올씩 끊기는 소리를 수백 개 쌓아 '북'을 만든다
const buf = (sec, f) => { const n = ac.sampleRate * sec | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); f(d, n, ac.sampleRate); let p = 0; for (const v of d) p = Math.max(p, Math.abs(v)); if (p) for (let i = 0; i < n; i++) d[i] /= p; return b; }, R = Math.random;
const snaps = (d, n, sr, rate, amp, lo, hi) => { // rate: 1초에 끊기는 올 수, lo~hi: 올마다 다른 높이
  for (let t = 0; t < n;) { t += -Math.log(1 - R()) / rate(t / n) * sr; const i0 = t | 0; if (i0 >= n) break; const a = amp(i0 / n) * (.15 + .85 * R() ** 3), f = lo * (hi / lo) ** R() * (.8 + .5 * i0 / n), w = 6.2832 * f / sr, L = Math.min(n - i0, sr * (.0012 + .0045 * R()) | 0), ph = R() * 6; for (let i = 0; i < L; i++) d[i0 + i] += a * Math.exp(-5 * i / L) * Math.sin(w * i + ph) * (1 - Math.exp(-i / 3)); } };
const hiss = (d, n, amp, k1, k2) => { let y = 0, z = 0; for (let i = 0; i < n; i++) { const x = R() * 2 - 1; y += (x - y) * k1; z += (y - z) * k2; d[i] += (y - z) * amp(i / n); } };
const loopFix = (d, n, k) => { for (let i = 0; i < k; i++) d[n - k + i] = d[n - k + i] * (1 - i / k) + d[i] * i / k; };
const make = () => {
  B.tear = buf(2.4, (d, n, sr) => { snaps(d, n, sr, () => 1100, () => 1, 700, 7600); snaps(d, n, sr, () => 160, () => 1.5, 260, 900); hiss(d, n, () => .5, .7, .16); loopFix(d, n, 1500); });
  B.rip = [0, 1, 2, 3].map(k => buf(.34 + k * .07, (d, n, sr) => { const e = u => Math.min(1, u * 9) * (u < .8 ? .55 + .6 * u : 1.05 * (1 - (u - .8) / .2) ** .7); snaps(d, n, sr, u => 900 + 1500 * u, e, 800, 8200); snaps(d, n, sr, () => 190, u => e(u) * 1.7, 220, 900); hiss(d, n, u => e(u) * .55, .75, .14); }));
  B.pencil = buf(2, (d, n, sr) => { hiss(d, n, () => .8, .62, .3); let g = 0, y = 0; for (let i = 0; i < n; i++) { if (i % 90 === 0) g = R() ** 1.6; y += (g - y) * .03; d[i] *= .25 + 1.3 * y; } snaps(d, n, sr, () => 420, () => .5, 2200, 7200); loopFix(d, n, 1500); });
  B.brush = buf(2, (d, n) => { hiss(d, n, () => 1, .24, .05); let g = 0, y = 0; for (let i = 0; i < n; i++) { if (i % 260 === 0) g = R(); y += (g - y) * .012; d[i] *= .4 + y; } loopFix(d, n, 1500); });
  B.mark = buf(2, (d, n, sr) => { hiss(d, n, () => .8, .5, .22); for (let i = 0; i < n; i++) d[i] *= .7 + .3 * Math.sin(i / sr * 6.2832 * 58) * Math.sin(i / sr * 6.2832 * 9); loopFix(d, n, 1500); });
  // 엘피 바늘 소리: 낮은 웅, 얇은 쉬, 이따금 톡
  B.vinyl = buf(9, (d, n, sr) => { hiss(d, n, () => .05, .5, .2); hiss(d, n, () => .16, .012, .002); snaps(d, n, sr, () => 13, () => .22, 1200, 6500); snaps(d, n, sr, () => .9, () => 1, 900, 3600); loopFix(d, n, 3000); });
};
const shot = (b, t, v, rate = 1, to = fxg) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g); g.connect(to); s.start(t); return s; };
const nz = (t, d, v, hz, q = 1, y = 'bandpass', a = .003) => { const n = ac.createBufferSource(), b = ac.createBiquadFilter(); n.buffer = B.nb; b.type = y; b.frequency.value = hz; b.Q.value = q; n.connect(b); b.connect(env(t, a, v, d, fxg)); n.start(t, R() * .8); n.stop(t + d + a + .05); };
const duck = (sec = .4) => { if (!ac || !on) return; const g = mus.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.setTargetAtTime(M * .36, t, .035); g.setTargetAtTime(M, t + sec, .5); };
const FX = {
  tap: t => { nz(t, .03, .3, 1900, .8); osc('sine', 210, t, .05, env(t, .001, .2, .05, fxg), 130); },
  no: t => { osc('sine', 190, t, .12, env(t, .003, .25, .12, fxg), 130); }, good: t => [63, 67, 70, 74].forEach((m, i) => { const h = 440 * 2 ** ((m + 12 - 69) / 12); osc('sine', h, t + i * .09, .8, env(t + i * .09, .003, .13, .8, fxg)); osc('sine', h * 3, t + i * .09, .2, env(t + i * .09, .002, .03, .18, fxg)); }),
  done: t => { FX.good(t); osc('sine', 77.8, t, 1.1, env(t, .006, .22, 1, fxg)); },
  rip: (t, v = 1) => { duck(.7); shot(B.rip[R() * 4 | 0], t, .95 * v, .82 + R() * .36 - (v - .8) * .3); },
  crk: (t, v = 1) => { duck(.3); shot(B.rip[R() * 4 | 0], t, .3 * v, 1.7 + R() * .5); },
  stick: t => { osc('sine', 150, t, .07, env(t, .002, .34, .07, fxg), 80); nz(t, .07, .3, 1100, .7); nz(t + .03, .09, .12, 3200, .6); }, flip: t => { duck(.4); nz(t, .16, .4, 2100, .5, 'bandpass', .06); nz(t + .15, .12, .32, 1300, .6); }, snip: t => { nz(t, .03, .5, 5200, 2); nz(t + .08, .04, .55, 4200, 2); osc('sine', 2100, t + .08, .05, env(t + .08, .001, .05, .05, fxg)); },
};
// 문지르는 동안 이어지는 소리. 부르지 않으면 곧 사그라든다
const rub = (k, sp) => { if (!ac || !on || ac.state !== 'running') return; let r = sel[k]; const t = ac.currentTime; if (!r) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = B[k]; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(fxg); s.start(t, R() * 1.5); r = sel[k] = { s, g }; } const v = Math.min(1, .3 + sp * .7) * { tear: .8, pencil: .75, brush: .7, mark: .6 }[k]; r.g.gain.cancelScheduledValues(t); r.g.gain.setTargetAtTime(v, t, .012); r.g.gain.setTargetAtTime(0, t + .055, .03); r.s.playbackRate.setTargetAtTime(.75 + sp * .6, t, .03); if (!(r.d > t)) { r.d = t + .25; duck(.45); } };
const needle = async () => { if (!ac || playing) return; playing = true; const v = ac.createBufferSource(), vg = ac.createGain(); v.buffer = B.vinyl; v.loop = true; vg.gain.value = .2; v.connect(vg); vg.connect(mus); osc('sine', 70, ac.currentTime, .16, env(ac.currentTime, .004, .5, .16, mus), 46); nz(ac.currentTime, .05, .1, 1500, .7); v.start(); try { if (!rec) rec = await ac.decodeAudioData(await (await fetch('audio/jazz.mp3')).arrayBuffer()); const s = ac.createBufferSource(); s.buffer = rec; s.loop = true; s.connect(mus); s.start(ac.currentTime + .5); } catch (e) { } };
window.Snd = {
  start() { if (ac) { if (ac.state === 'suspended' && !document.hidden) ac.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { ac = new A(); out = ac.createDynamicsCompressor(); out.threshold.value = -8; out.ratio.value = 5; out.attack.value = .002; out.release.value = .12; out.connect(ac.destination); mus = ac.createGain(); fxg = ac.createGain(); mus.gain.value = on ? M : 0; fxg.gain.value = 1; mus.connect(out); fxg.connect(out); B.nb = buf(1, d => { for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; }); make(); if (want && on) needle(); listeners.forEach(f => f()); } catch (e) { ac = null; } },
  fx(n, v) { if (ac && on && ac.state === 'running' && FX[n]) FX[n](ac.currentTime + .004, v); }, rub,
  music() { want = true; if (ac && on) needle(); }, get on() { return on; }, get live() { return on && !!ac; }, onlive(f) { listeners.add(f); },
  set(v) { on = v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { } if (v) this.start(); if (mus) { mus.gain.cancelScheduledValues(ac.currentTime); mus.gain.setTargetAtTime(v ? M : 0, ac.currentTime, .08); } if (v && want && ac) needle(); listeners.forEach(f => f()); },
  get level() { return { ac, mus, fxg, B, out }; },
};
addEventListener('pointerdown', () => Snd.start(), true); addEventListener('keydown', () => Snd.start(), true); addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
}
