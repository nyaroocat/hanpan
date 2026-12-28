// 소리. 가락과 효과음 모두 여기서 계산해 만든다. 꺼도 놀이에는 지장이 없다
{
let ac = null, out, mus, fxg, nb, on = true, scene = '', bar = 0, next = 0, timer = 0;
const f = m => 440 * 2 ** ((m - 69) / 12);
// 화음 [베이스, 셋소리]와 가락 [박, 음, 길이]
const CH = [[43, 59, 62, 67], [40, 59, 64, 67], [36, 60, 64, 67], [38, 57, 62, 66], [43, 59, 62, 67], [40, 59, 64, 67], [45, 60, 64, 69], [43, 59, 62, 67], [36, 60, 64, 67], [43, 59, 62, 67], [45, 60, 64, 69], [40, 59, 64, 67], [36, 60, 64, 67], [43, 59, 62, 67], [45, 61, 64, 67], [38, 57, 62, 66]];
const MEL = ['0 74 .5,.5 79 .5,1 83 1,2 81 .5,2.5 79 .5,3 74 1', '0 76 .5,.5 79 .5,1 83 1,2 81 1,3 79 1', '0 76 .5,.5 79 .5,1 84 1,2 83 .5,2.5 81 .5,3 79 1', '0 81 1.5,1.5 78 .5,2 74 1.5', '0 74 .5,.5 79 .5,1 83 1,2 86 .5,2.5 83 .5,3 79 1', '0 76 .5,.5 79 .5,1 83 1,2 81 .5,2.5 79 .5,3 76 1', '0 81 .5,.5 81 .5,1 84 .5,1.5 83 .5,2 81 .5,2.5 78 .5,3 74 .5,3.5 78 .5', '0 79 2', '0 84 1,1 84 .5,1.5 83 .5,2 81 1,3 79 1', '0 83 1,1 79 .5,1.5 81 .5,2 83 2', '0 81 1,1 81 .5,1.5 79 .5,2 76 1,3 72 1', '0 79 1,1 78 .5,1.5 76 .5,2 76 2', '0 84 .5,.5 86 .5,1 88 1,2 86 .5,2.5 84 .5,3 79 1', '0 83 .5,.5 84 .5,1 86 1,2 83 1,3 79 1', '0 81 .5,.5 83 .5,1 85 1,2 88 1,3 85 1', '0 86 2,2 78 1,3 74 1'].map(s => s.split(',').map(x => x.split(' ').map(Number)));
const SET = { home: { bpm: 88, tone: 'box', v: .16 }, street: { bpm: 116, tone: 'pluck', v: .17, drum: 1 }, shop: { bpm: 102, tone: 'organ', v: .1, drum: 2 }, end: { bpm: 96, tone: 'box', v: .16, drum: 2 } };
const env = (t, a, v, d, to) => { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0006, t + a + d); g.connect(to); return g; };
const osc = (type, hz, t, d, to, hz2) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(hz, t); if (hz2) o.frequency.exponentialRampToValueAtTime(hz2, t + d); o.connect(to); o.start(t); o.stop(t + d + .05); };
const noise = (t, d, v, hz, to, q = 1, type = 'bandpass') => { const n = ac.createBufferSource(), b = ac.createBiquadFilter(); n.buffer = nb; b.type = type; b.frequency.value = hz; b.Q.value = q; n.connect(b); b.connect(env(t, .003, v, d, to)); n.start(t, Math.random() * .5); n.stop(t + d + .05); };
const note = (tone, m, t, d, v) => { if (tone === 'box') { osc('sine', f(m), t, 1.4, env(t, .003, v, .9 + d * .4, mus)); osc('sine', f(m) * 4.02, t, .3, env(t, .001, v * .2, .16, mus)); } else if (tone === 'pluck') { const g = env(t, .004, v, .16 + d * .28, mus); osc('triangle', f(m), t, .7, g); osc('sine', f(m) * 2, t, .3, env(t, .002, v * .28, .12, mus)); } else { const lp = ac.createBiquadFilter(), g = ac.createGain(); lp.frequency.value = 1900; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.setValueAtTime(v, t + d * .75); g.gain.linearRampToValueAtTime(.0001, t + d * .95); lp.connect(g); g.connect(mus); osc('square', f(m), t, d, lp); osc('sine', f(m) * 2, t, d, lp); } };
function play() {
  const s = SET[scene]; if (!ac || !s || !on || ac.state !== 'running') return; const b = 60 / s.bpm; if (next < ac.currentTime) next = ac.currentTime + .08;
  while (next < ac.currentTime + .5) { const [r, ...c] = CH[bar], t = next;
    for (const [q, m, l] of MEL[bar]) note(s.tone, m, t + q * b, l * b, s.v);
    osc('triangle', f(r), t, .5, env(t, .008, .2, .42, mus)); osc('triangle', f(r + 7), t + 2 * b, .5, env(t + 2 * b, .008, .16, .38, mus));
    for (const q of s.tone === 'box' ? [1, 3] : [.5, 1.5, 2.5, 3.5]) for (const m of c) osc('triangle', f(m), t + q * b, .3, env(t + q * b, .004, .035, .18, mus));
    if (s.drum) for (let q = 0; q < 8; q++) { const x = t + q * b / 2; if (s.drum === 1 ? q % 4 === 2 || q === 7 : q % 4 === 2) osc('sine', 1250, x, .05, env(x, .001, .07, .05, mus), 1000); noise(x, .03, q % 2 ? .02 : .034, 6500, mus, .8, 'highpass'); }
    next += 4 * b; bar = (bar + 1) % 16; }
}
const FX = {
  tap: t => osc('triangle', 520, t, .07, env(t, .002, .16, .07, fxg), 700), pop: t => osc('sine', 340, t, .1, env(t, .002, .3, .1, fxg), 820), open: t => { noise(t, .16, .22, 900, fxg, .8); osc('sine', 180, t + .02, .12, env(t + .02, .004, .24, .12, fxg), 120); }, paper: t => { noise(t, .1, .14, 3200, fxg, .6); noise(t + .09, .13, .12, 2400, fxg, .6); },
  coin: t => { osc('sine', 2100, t, .3, env(t, .001, .12, .26, fxg)); osc('sine', 3170, t + .05, .3, env(t + .05, .001, .1, .24, fxg)); }, good: t => [72, 76, 79, 84].forEach((m, i) => osc('triangle', f(m), t + i * .08, .3, env(t + i * .08, .003, .19, .26, fxg))), bad: t => { osc('triangle', 233, t, .2, env(t, .004, .2, .18, fxg), 208); osc('triangle', 196, t + .17, .3, env(t + .17, .004, .2, .26, fxg), 165); },
  bark: t => [0, .19].forEach(d => { osc('sawtooth', 420, t + d, .11, env(t + d, .006, .13, .1, fxg), 210); noise(t + d, .08, .12, 900, fxg, 1); }), step: t => noise(t, .035, .07, 420, fxg, 1.2), stamp: t => { osc('sine', 130, t, .16, env(t, .002, .5, .16, fxg), 60); noise(t, .06, .25, 700, fxg, .7); }, push: t => { noise(t, .3, .13, 700, fxg, .7); osc('sine', 300, t, .28, env(t, .02, .1, .26, fxg), 640); }, miss: t => osc('sine', 260, t, .14, env(t, .003, .16, .13, fxg), 190),
  boom: t => { noise(t, .35, .35, 300, fxg, .5); osc('square', 180, t, .3, env(t, .003, .12, .3, fxg), 50); }, horn: t => [0, .2].forEach(d => { for (const h of [392, 494]) osc('square', h, t + d, .13, env(t + d, .006, .05, .13, fxg)); }), blip: t => osc('square', 880, t, .06, env(t, .001, .07, .06, fxg), 1320), ring: t => [0, .5].forEach(d => { for (let i = 0; i < 8; i++) osc('sine', i % 2 ? 1320 : 1100, t + d + i * .045, .045, env(t + d + i * .045, .002, .1, .045, fxg)); }), done: t => [[67, 0], [71, .12], [74, .24], [79, .36], [83, .36], [86, .36]].forEach(([m, d]) => osc('triangle', f(m), t + d, .8, env(t + d, .004, .15, .75, fxg))),
};
window.Sound = {
  start() { if (ac) { if (ac.state === 'suspended') ac.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { ac = new A(); out = ac.createDynamicsCompressor(); out.connect(ac.destination); mus = ac.createGain(); fxg = ac.createGain(); mus.gain.value = .5; fxg.gain.value = .8; mus.connect(out); fxg.connect(out); nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; timer = setInterval(play, 120); } catch (e) { ac = null; } },
  fx(n) { if (ac && on && ac.state === 'running' && FX[n]) FX[n](ac.currentTime + .005); },
  // 동물 말소리: 글자 수만큼 짧은 음을 오르내린다
  say(p, n) { if (!ac || !on || ac.state !== 'running') return; const t0 = ac.currentTime + .02, k = Math.min(16, Math.ceil(n * .55)); let q = 7; for (let i = 0; i < k; i++) { q = (q * 31 + n * 7 + i * 13) % 97; const t = t0 + i * .062, h = 300 * p * (1 + (q % 7 - 3) * .055) * (i === k - 1 ? 1.12 : 1), lp = ac.createBiquadFilter(); lp.type = 'bandpass'; lp.frequency.value = 700 + q * 9; lp.Q.value = 1.1; lp.connect(env(t, .008, .1, .05, fxg)); osc('sawtooth', h, t, .05, lp, h * 1.06); } },
  tune(s) { if (s !== scene) { scene = s; bar = 0; if (ac) next = Math.max(next, ac.currentTime + .1); } },
  set(v) { on = v; if (mus) mus.gain.value = v ? .5 : 0; if (v) this.start(); }, get on() { return on; }, get ac() { return ac; },
};
addEventListener('visibilitychange', () => { if (!ac) return; document.hidden ? ac.suspend() : ac.resume(); });
}
