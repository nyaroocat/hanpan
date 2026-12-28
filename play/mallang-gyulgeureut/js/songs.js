// 노래 셋과 악보 만들기. 가락의 음 하나하나가 그대로 누를 자리다. *는 늘, +는 셋째 손님부터, #은 마지막 손님에게만
{
const CH = { C: [36, 60, 64, 67], F: [41, 60, 65, 69], G: [43, 59, 62, 67], Am: [45, 60, 64, 69], Dm: [38, 62, 65, 69], E: [40, 59, 64, 68], Em: [40, 59, 64, 67] };
const SONG = [
  { n: '조물조물 행진', sw: 0, lead: 'mar',
    soft: ['C|0 76 1*,1 79 1*,2 76 .5*,2.5 74 .5+,3 72 1*', 'F|0 81 1*,1 79 1*,2 77 .5*,2.5 76 .5#,3 77 1*', 'G|0 74 1*,1 79 1*,2 77 .5*,2.5 74 .5+,3 71 1*', 'C|0 72 .5*,.5 74 .5#,1 76 1*,2 79 1.5*', 'Am|0 84 1*,1 81 .5*,1.5 79 .5+,2 81 1*,3 76 1*', 'G|0 79 1*,1 81 .5*,1.5 79 .5+,2 83 1.5*'],
    b1: 'G|0 83 .5,.5 81 .5,1 79 .5,1.5 77 .5,2 74 1', lid: ['F|0 81 2,2 84 1,3 81 1', 'C|0 79 2,2 76 1', 'Dm|0 77 2,2 81 1,3 77 1', 'G|0 79 2,2 74 1'], b2: 'C|0 84 .5,.5 84 .5,1 86 1,2 84 1', pull: ['Am', 'G'], b3: 'C|1 79 .5,1.5 81 .5,2 83 .5,2.5 84 .5',
    fill: ['C|0 76 .5*,.5 76 .5+,1 79 1*,2 76 .5*,2.5 74 .5#,3 72 1*', 'F|0 81 .5*,.5 81 .5+,1 84 1*,2 81 1*,3 79 1*', 'G|0 83 .5*,.5 83 .5+,1 81 1*,2 79 .5*,2.5 77 .5+,3 74 1*', 'C|0 76 1*,1 72 1*,2 79 1.5*', 'Am|0 84 .5*,.5 84 .5+,1 83 .5*,1.5 81 .5#,2 76 1*,3 81 1*', 'F|0 77 .5*,.5 81 .5+,1 84 1*,2 81 .5*,2.5 79 .5+,3 77 1*', 'G|0 79 .5*,.5 81 .5#,1 83 1*,2 86 .5*,2.5 83 .5+,3 79 1*', 'C|0 84 1*,1 79 1*,2 84 1.5*'], end: 'C|0 84 .5,.5 84 .5,1 88 1' },
  { n: '살금살금 귤', sw: .12, lead: 'piz',
    soft: ['Am|0 69 .5*,1 72 .5*,2 76 1*,3 75 .5*,3.5 76 .5#', 'Dm|0 77 1*,1 74 .5*,1.5 74 .5+,2 69 1*,3 74 1*', 'E|0 71 .5*,1 76 .5*,2 80 1*,3 76 1*', 'Am|0 81 1*,1 76 .5*,1.5 75 .5#,2 76 1.5*', 'F|0 77 1*,1 81 1*,2 84 .5*,2.5 81 .5+,3 77 1*', 'E|0 80 1*,1 83 .5*,1.5 80 .5+,2 76 1.5*'],
    b1: 'E|0 88 .5,.5 86 .5,1 83 .5,1.5 80 .5,2 76 1', lid: ['F|0 84 3,3 81 1', 'C|0 79 2,2 76 1', 'Dm|0 77 3,3 81 1', 'E|0 80 2,2 76 1'], b2: 'Am|0 81 .5,1 84 .5,2 88 1', pull: ['Dm', 'E'], b3: 'Am|1 76 .5,1.5 77 .5,2 80 .5,2.5 81 .5',
    fill: ['Am|0 81 .5*,.5 76 .5+,1 81 .5*,2 84 1*,3 81 1*', 'Dm|0 77 .5*,.5 74 .5#,1 77 1*,2 81 1*,3 77 .5*,3.5 74 .5+', 'G|0 79 .5*,1 83 .5*,1.5 81 .5+,2 79 1*,3 74 1*', 'C|0 76 1*,1 79 .5*,1.5 76 .5+,2 84 1.5*', 'F|0 81 .5*,.5 79 .5+,1 77 1*,2 81 .5*,2.5 84 .5#,3 81 1*', 'Dm|0 77 1*,1 81 .5*,1.5 77 .5+,2 74 1*,3 69 1*', 'E|0 80 .5*,.5 76 .5+,1 83 1*,2 80 .5*,2.5 83 .5+,3 88 1*', 'Am|0 81 1*,1 76 1*,2 81 1.5*'], end: 'Am|0 81 .5,.5 76 .5,1 81 1' },
  { n: '귤밭 잔치', sw: 0, lead: 'mar', fest: 1,
    soft: ['C|0 72 1*,1 76 .5*,1.5 79 1+,3 79 1*', 'Em|0 83 1*,1 79 .5*,1.5 76 1+,3 76 1*', 'F|0 77 1*,1 81 .5*,1.5 84 1+,3 84 1*', 'G|0 83 .5*,.5 81 .5#,1 79 1*,2 74 1.5*', 'Am|0 84 1*,1 81 .5*,1.5 76 1+,3 72 1*', 'G|0 74 .5*,.5 76 .5#,1 79 1*,2 83 1.5*'],
    b1: 'G|0 86 .5,.5 83 .5,1 79 .5,1.5 83 .5,2 86 1', lid: ['Am|0 84 2,2 88 2', 'Em|0 83 3', 'F|0 81 2,2 84 2', 'G|0 83 3'], b2: 'C|0 84 .5,.5 88 .5,1 91 1,2 88 1', pull: ['F', 'G'], b3: 'C|1 79 .5,1.5 83 .5,2 84 .5,2.5 88 .5',
    fill: ['C|0 79 .5*,.5 79 .5+,1 84 .5*,1.5 79 1#,3 76 1*', 'Am|0 81 .5*,.5 81 .5+,1 84 1*,2 88 1*,3 84 1*', 'F|0 86 .5*,.5 84 .5#,1 81 1*,2 77 .5*,2.5 81 .5+,3 84 1*', 'G|0 83 1*,1 79 .5*,1.5 83 .5+,2 86 1.5*', 'Em|0 88 .5*,.5 86 .5+,1 83 1*,2 79 .5*,2.5 83 .5#,3 88 1*', 'Am|0 84 .5*,.5 83 .5+,1 81 1*,2 84 1*,3 88 1*', 'G|0 86 .5*,.5 83 .5+,1 86 .5*,1.5 83 .5#,2 79 1*,3 83 1*', 'C|0 84 1*,1 88 1*,2 84 1.5*'], end: 'C|0 84 .5,.5 86 .5,1 88 1' },
];
// 토막이 시작되는 박
const AT = { soft: 4, b1: 28, lid: 32, b2: 48, pull: 52, b3: 60, fill: 64, end: 96, over: 100 }, HOLD = [null, [[0, 6], [8, 14]], [[0, 6], [8, 14]], [[0, 3], [4, 7], [8, 14]], [[0, 3], [4, 7], [8, 11], [12, 15]], [[0, 3], [4, 7], [8, 11], [12, 15]]], NEED = [0, 12, 13, 14, 15, 16];
const parse = s => { const [c, m] = s.split('|'); return { c, m: (m || '').split(',').filter(Boolean).map(q => { const f = /[*+#]$/.exec(q), a = q.replace(/[*+#]$/, '').split(' ').map(Number); return { b: a[0], m: a[1], l: a[2], f: f ? f[0] : '' }; }) }; };
const use = (f, b, lv) => f === '*' ? lv > 1 || b % 4 !== 3 : f === '+' ? lv >= 3 : f === '#' ? lv >= 5 : false;
// 악보 한 장. ev는 연주할 소리, notes는 누를 자리
const chart = ({ song = 0, bpm = 100, lv = 1, key = 0, want = ['corn'], junk = [], seed = 1 }) => {
  const S = SONG[song], B = 60 / bpm, r = K.rnd(seed), sw = b => { const q = b - Math.floor(b); return (Math.floor(b) + (Math.abs(q - .5) < .01 ? .5 + S.sw : q)) * B; }, ev = [], notes = [], E = (b, k, ...a) => ev.push({ t: sw(b), k, a });
  for (let i = 0; i < 4; i++) E(i, 'stick', i === 3 ? 1 : 0);
  const bar = (b0, s, o) => { const { c, m } = parse(s), [root, ...v] = CH[c]; for (const n of m) { E(b0 + n.b, o.lead, n.m + key, n.l * B, o.v || 1); if (o.kind && use(n.f, n.b, lv)) notes.push({ k: o.kind, b: b0 + n.b, t: sw(b0 + n.b), m: n.m + key }); }
    E(b0, 'bas', root + key, B * .9); E(b0 + 2, 'bas', root + 7 + key - (root > 40 ? 12 : 0), B * .8); if (o.fest) E(b0 + 1.5, 'bas', root + key, B * .4);
    for (const q of o.comp) for (const x of v) E(b0 + q, o.pad || 'uke', x + key, B * .4); for (const q of o.kick || []) E(b0 + q, 'kick'); for (const q of o.clap || []) E(b0 + q, 'clap'); for (const q of o.hat || []) E(b0 + q, 'hat', q % 1 ? .6 : 1); for (const q of o.wood || []) E(b0 + q, 'wood', q % 2 ? 1 : 0); };
  const f = S.fest, soft = { lead: S.lead, kind: 'tap', fest: f, comp: f ? [.5, 1.5, 2.5, 3] : [1, 3], kick: f ? [0, 1.5, 2] : [0, 2], wood: [0, 1, 2, 3], hat: [.5, 1.5, 2.5, 3.5] }, br = { lead: S.lead, comp: [0, 1, 2], kick: [0, 1, 2], clap: [2.5, 3, 3.5] }, lid = { lead: 'flu', v: .9, comp: [0, .5, 1, 1.5, 2, 2.5, 3, 3.5], pad: 'harp', kick: [0], wood: [1, 3] }, fill = { lead: S.lead, kind: 'item', fest: f, comp: f ? [.5, 1, 2.5, 3] : [.5, 1.5, 2.5, 3.5], kick: f ? [0, 1.5, 2, 3.5] : [0, 2], clap: [1, 3], hat: [0, .5, 1, 1.5, 2, 2.5, 3, 3.5] };
  S.soft.forEach((s, i) => bar(AT.soft + i * 4, s, soft)); bar(AT.b1, S.b1, br); S.lid.forEach((s, i) => bar(AT.lid + i * 4, s, lid)); bar(AT.b2, S.b2, br);
  HOLD[lv].forEach(([a, b]) => notes.push({ k: 'hold', b: AT.lid + a, t: sw(AT.lid + a), e: sw(AT.lid + b) }));
  // 뽕: 북이 점점 빨라지며 부풀다가, 한 박 쉬고 터진다
  S.pull.forEach((c, i) => { const [root, ...v] = CH[c]; for (let q = 0; q < 4; q++) { if (i && q === 3) break; E(AT.pull + i * 4 + q, 'bas', root + key, B * .4); E(AT.pull + i * 4 + q + .5, 'bas', root + 12 + key, B * .3); for (const x of v) E(AT.pull + i * 4 + q, 'uke', x + key, .1); } }); for (let q = 0; q < 28; q++) ev.push({ t: (AT.pull + q / 4) * B, k: 'roll', a: [.25 + q / 28 * .75] }); notes.push({ k: 'mash', b: AT.pull, t: AT.pull * B, e: (AT.pull + 7) * B, need: NEED[lv], c: 0 });
  E(AT.b3, 'cym'); bar(AT.b3, S.b3, { lead: S.lead, comp: [0], kick: [0], clap: [2, 2.5, 3, 3.5] }); S.fill.forEach((s, i) => bar(AT.fill + i * 4, s, fill)); bar(AT.end, S.end, { lead: S.lead, comp: [0, 1], kick: [0, .5, 1], clap: [1] }); E(AT.end + 1, 'cym');
  // 담을 것과 뺄 것 나누기
  const L = notes.filter(n => n.k === 'item'); let w = 0, run = 0; const pj = junk.length ? [0, .16, .24, .3, .33, .36][lv] : 0; L.forEach((n, i) => { const last = i > L.length - 4; n.want = i < 2 || last || run >= 2 || r() > pj; run = n.want ? 0 : run + 1; n.s = n.want ? want[w++ % want.length] : junk[r() * junk.length | 0]; });
  notes.sort((a, b) => a.t - b.t); ev.sort((a, b) => a.t - b.t); return { ev, notes, B, bpm, lv, name: S.n, at: k => AT[k] * B, len: AT.over * B, nWant: L.filter(n => n.want).length }; };
// 첫 화면에서 되풀이할 토막
const loop = () => { const c = chart({ song: 0, bpm: 92, lv: 1 }), a = c.at('fill'), b = c.at('end'); return { ev: c.ev.filter(e => e.t >= a - .001 && e.t < b - .001 && !/clap|kick|hat/.test(e.k)).map(e => ({ ...e, t: e.t - a + .1 })), len: b - a }; };
window.Songs = { chart, loop, SONG, AT };
}
