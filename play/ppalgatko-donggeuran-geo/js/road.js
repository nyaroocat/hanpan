// 가게 앞 찻길과 횡단보도: 서다, 보다, 걷다. 판다 아저씨가 도와준다
{
const { T, PI, G, Kit, M, mesh, pic, flat, tex, lerp, cl, mixH } = K, { E, B, $, talk, hud, pin } = UI, O = [0, 0, 0];
const X = 43.6, HW = 1.4, LANE = .7, GATE = 1.95, Z0 = .1, STOP = 2.7; // 길 한가운데, 반폭, 차선, 기다리는 곳, 건널목 가운데, 차가 서는 줄
let cars = [], lamps = [], poles = {}, TX = null, sig = 'red', auto = true, st = 0, bl = 0, side = 1, held = false;
// 신호등 그림: 색만이 아니라 서 있는 사람과 걷는 사람 모양으로도 알 수 있다
const face = s => tex(128, 256, (x, w, h) => { x.fillStyle = '#2f3a42'; x.fillRect(0, 0, w, h); const man = (y, c, on, walk) => { x.fillStyle = on ? c : '#46525b'; x.beginPath(); x.arc(64, y, 54, 0, 7); x.fill(); x.strokeStyle = x.fillStyle = on ? '#fffdf4' : '#5d6a74'; x.lineWidth = 13; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.arc(64, y - 28, 10, 0, 7); x.fill(); const L = walk ? [[[64, y - 10], [62, y + 10]], [[62, y + 10], [44, y + 34]], [[62, y + 10], [78, y + 20], [84, y + 36]], [[62, y - 6], [42, y + 6]], [[64, y - 6], [84, y + 6]]] : [[[64, y - 10], [64, y + 10]], [[57, y + 8], [57, y + 36]], [[71, y + 8], [71, y + 36]], [[52, y - 8], [48, y + 12]], [[76, y - 8], [80, y + 12]]]; for (const l of L) { x.beginPath(); l.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); x.stroke(); } }; man(66, '#ef4a3a', s === 'red'); man(190, '#43b86a', s === 'green', 1); });
const set = s => { sig = s; st = 0; if (TX) for (const l of lamps) { l.material.map = TX[s === 'blink' ? 'green' : s]; } };
// 펠트 자동차 셋: 빨간 차, 노란 유치원 버스, 파란 짐차
const BODY = {
  red(k) { k.add(G.box(1.16, .46, 2.2, .2, 4), '#e5594a', [0, .47, 0]).add(G.box(1.0, .5, 1.15, .22, 4), '#e5594a', [0, .88, -.12]).add(G.box(1.02, .3, .8, .1, 3), '#dff1f7', [0, .92, -.12], O, 1, { g: .5 }).add(G.box(.8, .28, 1.18, .1, 3), '#dff1f7', [0, .92, -.12], O, 1, { g: .5 }); },
  bus(k) { k.add(G.box(1.24, 1.12, 2.7, .22, 4), '#ffc93f', [0, .82, 0]).add(G.box(1.26, .36, 2.1, .1, 3), '#dff1f7', [0, 1.06, -.1], O, 1, { g: .5 }).add(G.box(1.0, .42, 2.73, .1, 3), '#dff1f7', [0, 1.04, 0], O, 1, { g: .5 }).add(G.box(1.27, .09, 2.72, .03), '#4f9f5c', [0, .62, 0]); for (const e of [-1, 1]) k.add(G.ext(K.star(5, .15, .07), .03, .01), '#fffdf4', [e * .64, .42, .1], [0, e * PI / 2, 0]); },
  truck(k) { k.add(G.box(1.14, .84, .84, .2, 4), '#5aa7cf', [0, .72, .84]).add(G.box(.9, .32, .86, .1, 3), '#dff1f7', [0, .88, .85], O, 1, { g: .5 }).add(G.box(1.16, .28, .5, .1, 3), '#dff1f7', [0, .88, .86], O, 1, { g: .5 }).add(G.box(1.2, .2, 1.7, .06), '#8a6552', [0, .42, -.42]); for (const e of [-1, 1]) k.add(G.box(.08, .36, 1.6, .03), '#c98f58', [e * .55, .66, -.42]); k.add(G.box(1.1, .36, .08, .03), '#c98f58', [0, .66, -1.2]); for (let i = 0; i < 8; i++) k.add(G.ball(.2, 14, 10), i % 3 ? '#ff9a3d' : '#8fc750', [-.3 + (i % 3) * .3, .72 + (i > 5 ? .2 : 0), -.98 + Math.floor(i / 3) * .42]); },
};
const car = kind => { const g = new T.Group(), k = new Kit(); BODY[kind](k); const L = kind === 'red' ? 1.1 : kind === 'bus' ? 1.35 : 1.26; for (const e of [-1, 1]) for (const z of [-L * .6, L * .6]) k.add(G.cyl(.25, .25, .2, 20), '#4a4350', [e * .52, .25, z], [0, 0, PI / 2]).add(G.cyl(.12, .12, .23, 14), '#fff1d6', [e * .52, .25, z], [0, 0, PI / 2]); for (const e of [-1, 1]) k.add(G.ball(.1, 12, 9), '#fff3c4', [e * .36, .5, L], O, [1, 1, .5], { g: .6, e: 1.2 }).add(G.ball(.07, 10, 8), '#ff7a66', [e * .4, .5, -L], O, [1, 1, .5], { e: .6 }); k.add(G.box(1.1, .1, .1, .04), '#fff6e2', [0, .3, L]); for (const e of [-1, 1]) for (let i = 0; i < 9; i++) k.add(G.cap(.011, .1, 5), '#fff6e2', [e * (kind === 'bus' ? .622 : .585), .52, -L + .28 + i * (L * 2 - .56) / 8], [PI / 2, 0, 0]); g.half = L; mesh(k.geo(), M.std, { to: g }); return g; };
function make(sc) {
  const rd = tex(256, 256, (x, w, h) => { x.fillStyle = '#8f95a3'; x.fillRect(0, 0, w, h); const r = K.rnd(4); for (let i = 0; i < 40; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(40,46,70,.06)'; x.beginPath(); x.ellipse(r() * 256, r() * 256, 10 + r() * 22, 8 + r() * 14, r() * 3, 0, 7); x.fill(); } }, { rep: [1, 20] }), g = G.quad(HW * 2, 58, 3, 58); g.rotateX(-PI / 2); mesh(g, pic(rd, { big: 1, roughness: 1, envMapIntensity: .1 }), { to: sc, p: [X, .03, 8], cast: false });
  const k = new Kit(); for (let i = 0; i < 6; i++) k.add(G.box(.27, .02, 2.1, .008), '#fffdf4', [X - 1.17 + i * .468, .036, Z0]); for (const [z, x] of [[Z0 - STOP, X - LANE], [Z0 + STOP, X + LANE]]) k.add(G.box(1.2, .02, .16, .008), '#fffdf4', [x, .036, z]); for (let z = -20; z < 36; z += 1.5) if (Math.abs(z - Z0) > 2.1) k.add(G.box(.1, .016, .7, .006), '#ffe08a', [X, .034, z]);
  // 턱과 노란 점자 블록
  for (const e of [-1, 1]) { for (let z = -20.4; z < 36; z += 1.2) if (Math.abs(z - Z0) > 1.7) k.add(G.box(.2, .14, 1.18, .05, 2), Math.round(z / 1.2) % 2 ? '#e6dccb' : '#d8ccb8', [X + e * (HW + .08), .05, z]); k.add(G.box(.36, .05, 2.1, .02), '#ffc93f', [X + e * (HW + .22), .03, Z0]); for (let i = 0; i < 7; i++) for (const d of [-.09, .09]) k.add(G.ball(.045, 8, 5), '#f0b02a', [X + e * (HW + .22) + d, .055, Z0 - .87 + i * .29], O, [1, .5, 1]); }
  // 굴: 차가 언덕 속 굴에서 나온다
  k.add(G.ext((() => { const s = new T.Shape(); s.moveTo(-2.3, 0); s.lineTo(2.3, 0); s.lineTo(2.3, 1.6); s.absarc(0, 1.6, 2.3, 0, PI, false); s.lineTo(-2.3, 0); return s; })(), .7, .08, 16), '#cbbfae', [X, -.4, -20.6]).add(G.ext((() => { const s = new T.Shape(); s.moveTo(-1.6, 0); s.lineTo(1.6, 0); s.lineTo(1.6, 1.3); s.absarc(0, 1.3, 1.6, 0, PI, false); s.lineTo(-1.6, 0); return s; })(), .1, .01, 16), '#4a4350', [X, -.3, -20.2]).add(G.ball(1, 24, 14), '#86c985', [X, -1.4, -25], O, [11, 7.6, 4.6]);
  TX = { red: face('red'), green: face('green'), off: face('off') };
  // 신호등 둘: 건너는 사람이 길 건너편 것을 본다
  for (const e of [-1, 1]) { const x = X + e * (HW + .3), z = Z0 - 1.45, a = -e * 1.15; const pole = new T.Group(), q = new T.Group(); sc.add(pole); pole.add(q); poles[e] = pole; mesh(new Kit().add(G.vase([[.13, 0], [.12, .06], [.05, .13], [.045, 1.75]], 12), '#5a7a72', [x, 0, z]).geo(), M.std, { to: pole }); q.position.set(x, 2.1, z); q.rotation.y = e > 0 ? -PI / 2 + .35 : PI / 2 - .35; mesh(new Kit().add(G.box(.5, .92, .22, .08, 3), '#ffc93f', O).geo(), M.std, { to: q }); lamps.push(mesh(G.quad(.38, .76), flat(TX.red, { transparent: false }), { to: q, p: [0, 0, .125], cast: false, recv: false })); }
  sc.add(Props.slice(k.geo(), M.std)); cars = [['red', 1, -16], ['bus', 1, 6], ['truck', -1, 14], ['red', -1, -6]].map(([t, d, z], i) => { const g = car(t); g.rotation.y = d > 0 ? 0 : PI; g.position.set(X - d * LANE, .04, z); sc.add(g); return { g, d, v: 0, top: 3.6 + i % 2 * .5, half: g.half }; }); set('red');
}
// 차: 초록불이거나 사람이 건너면 줄 앞에 선다. 앞차와도 떨어진다
const END = [-20, 30];
function drive(dt) {
  const stop = sig !== 'red' || held; for (const c of cars) { const z = c.g.position.z, nose = z + c.d * c.half, line = Z0 - c.d * (STOP + .12); let room = 99; if (stop && c.d * (line - nose) > -.25) room = Math.min(room, c.d * (line - nose)); for (const o of cars) if (o !== c && o.d === c.d) { const gap = c.d * (o.g.position.z - z); if (gap > 0) room = Math.min(room, gap - o.half - c.half - .7); } if (c.wait) room = 0; const want = room < 4 ? Math.max(0, room) * 1.5 : c.top; c.v += cl(Math.min(want, c.top) - c.v, -dt * 9, dt * 3.4); if (c.v < .03) c.v = 0; c.g.position.z += c.d * c.v * dt; c.g.rotation.z = Math.sin(c.g.position.z * 5) * .006 * c.v; if (c.d > 0 && c.g.position.z > END[1]) c.g.position.z = END[0]; if (c.d < 0 && c.g.position.z < END[0]) c.g.position.z = END[1]; }
}
const near = d => cars.filter(c => c.d === d && d * (Z0 - d * STOP - c.g.position.z) > -.2).sort((a, b) => b.d * b.g.position.z - a.d * a.g.position.z)[0];
const car1 = d => near(d) || cars.find(c => c.d === d);
function tick(dt, S, me) {
  drive(dt); st += dt; bl += dt; if (sig === 'blink') { const on = bl % .8 < .5; for (const l of lamps) l.material.map = TX[on ? 'green' : 'off']; }
  if (auto) { if (sig === 'red' && st > 13) set('green'); else if (sig === 'green' && st > 6) set('blink'); else if (sig === 'blink' && st > 3) set('red'); }
  if (S && S.at === 'street' && me && Folk.LIVE.panda) { const s = me.x < X ? -1 : 1; if (s !== side && Math.abs(me.x - X) > 9) post(S, s); }
}
// 판다 아저씨 자리
const post = (S, s) => { side = s; const a = Folk.get('panda'); Village.put(a, X + s * (HW + .75), Z0 - 1.25, s * -.5); a.mood('smile'); if (!a.flag) { a.flag = mesh(new Kit().add(G.cyl(.03, .03, 1.5, 8), '#c98f58', [0, .1, 0]).add(G.box(.86, .56, .05, .02), '#ffc93f', [.45, .62, 0]).add(G.box(.62, .13, .07, .01), '#e5483b', [.45, .62, 0]).geo(), M.std, { to: a.hand[0], p: [0, -.05, .1], r: [1.35, 0, 0] }); } a.hold = 1; };
const signs = () => !!poles[1], gate = p => Math.abs(p.x - X) < GATE - .06;

// ── 건너기
const big = s => { const b = $('.big'); b && b.remove(); if (s) $('#scene').append(E(`<div class="big" data-side="t">${s}</div>`)); };
const ASK = [
  { s: 'red', q: '어서 오렴! 지금은 <b>빨간불</b>이야. 어떻게 할까?', a: ['멈춰 서서 기다려요', '차가 없으면 뛰어가요'], y: '맞아! 첫째, <b>서다</b>. 노란 선 뒤에 서서 초록불을 기다리자.', n: '앗, 잠깐! 차는 갑자기 나타날 수 있어. 첫째는 <b>서다</b>야. 노란 선 뒤에서 기다리자.' },
  { s: 'blink', q: '어라, 초록불이 <b>깜빡깜빡</b>하네. 지금 건널까?', a: ['다음 초록불을 기다려요', '얼른 뛰어가요'], y: '그렇지! 건너는 동안 빨간불로 바뀔 수 있거든. <b>서다</b>, 잘했어!', n: '안 돼, 안 돼! 건너다가 빨간불이 되면 위험하단다. <b>서서</b> 다음 초록불을 기다리자.' },
  { s: 'red', q: '만약에 말이야, 네 공이 <b>찻길로 굴러가면</b> 어떻게 할래?', a: ['멈추고 어른을 불러요', '얼른 주우러 가요'], y: '똑똑하구나! 공은 또 사면 되지만 너는 하나뿐이거든.', n: '아이고, 안 돼! 공은 또 살 수 있지만 너는 하나뿐이야. 멈추고 어른을 부르렴.' },
];
function cross(S) {
  const goal = Walk.goal; Village.pause(); Chat.halt(); S.at = 'road'; UI.scene(); Hot.clear(); const me = Folk.get('me'), p = me.root.position, e = p.x < X ? 1 : -1, x0 = X - e * GATE, x1 = X + e * GATE, pd = Folk.get('panda'), n = S.cross || 0, Q = ASK[n], off = Math.abs(p.z - Z0) > 1.25, tl = UI.tall(); S.x = [p.x, p.z, 0]; auto = false; held = false; S.cross = n + 1; post(S, -e); pd.yaw = -e * .9; me.mood('smile'); me.look = 0;
  for (const w of ['pig', 'sheep', 'duck']) if (Folk.LIVE[w] && !(w === 'pig' && S.esc) && Math.abs(Folk.LIVE[w].root.position.x - X) < 7) Folk.LIVE[w].root.visible = false; Village.clear(true); poles[-e].visible = false;
  const ok = () => S.at === 'road' && Game.S === S, L = -1, say = (text, btns, o = {}) => talk({ name: '판다 아저씨', text, btns, ...o }), spend = m => { S.t += m; S.big = 1; hud(S); };
  // 뒤에서 앞을 보면 왼쪽은 왼쪽, 오른쪽은 오른쪽이다
  const cam = w => Cam.to({ c: [x0 + e * (w ? 1.5 : 1.7), w ? .75 : 1.05, Z0 + e * (w || 0) * (w < 0 ? 3.3 : 2.7)], w: tl ? 3.4 : 5.6, h: tl ? 3.2 : 2.9, yaw: -e * (PI / 2 + (w || 0) * .42), pitch: .2, max: 260 }, { rate: 3.4 });
  Chat.walk(me, x0, Z0, 3.6, () => { me.yaw = e * PI / 2; }); if (S.dog) Chat.walk(Folk.get('dog'), x0 - e * .55, Z0 + .75, 4, () => { Folk.get('dog').yaw = e * PI / 2; }); if (S.esc) Chat.walk(Folk.get('pig'), x0 - e * .9, Z0 - .7, 4, () => { Folk.get('pig').yaw = e * PI / 2; }); cam(0); set(Q ? Q.s : 'red'); Sound.fx('pop'); pd.nod();
  if (Q) { const right = B(Q.a[0], () => { S.roadOK = (S.roadOK || 0) + 1; answer(true); }, 'ans'), bad = B(Q.a[1], () => answer(false), 'ans'); say((off ? '찻길은 <b>횡단보도</b>로 건너야지! ' : '') + Q.q, S.rnd() < .5 ? [right, bad] : [bad, right]); } else { say('또 왔구나! 이제 잘 알지? <b>서다, 보다, 걷다!</b>', [B('네!', green, 'main')]); }
  function answer(y) { const go = () => say(y ? Q.y : Q.n, [B('네, 기다릴게요!', green, 'main')]); if (y) { Sound.fx('good'); me.nod(); pd.mood('joy'); pd.nod(); } else { Sound.fx('horn'); big('빵빵!'); me.mood('wow'); pd.mood('wow'); pd.up = 1; UI.wait(1300).then(() => { if (ok()) { pd.up = 0; pd.mood('smile'); big(''); } }); } go(); }
  // 초록불: 그래도 양쪽을 보고
  const seen = {}; function green() {
    big(''); pd.up = 0; me.mood('smile'); if (sig === 'blink') set('red'); say('초록불을 기다리는 중…', [], { focus: false }); UI.wait(900).then(() => { if (!ok()) return; set('green'); Sound.fx('good'); held = true; for (const d of [e, -e]) { const q = car1(d), z = Z0 - d * (STOP + q.half + (d === e ? 6.4 : 3)); if (d * (z - q.g.position.z) > 0 || near(d) !== q) { q.g.position.z = z; q.v = 0; } if (d === e) { q.wait = 1; q.v = 0; } } see(); });
  }
  const see = t => { const both = seen[-1] && seen[1]; say(t || '<b class="gr">초록불</b>이다! 바로 가지 말고 둘째, <b>보다</b>. 차가 정말 멈췄는지 양쪽을 다 보자.', [arrow(-1), arrow(1), B('손 들고 건너기', walk, 'main')]); const b = document.querySelectorAll('#talk .btns .b'); b[0].disabled = !!seen[-1]; b[1].disabled = !!seen[1]; b[2].disabled = !both; UI.focus([...b].find(q => !q.disabled)); };
  const arrow = w => { const nm = w < 0 ? '왼쪽 보기' : '오른쪽 보기', i = seen[w] ? Wax.img('yes', 'ar') : ''; return B(w < 0 ? (i || Wax.img('left', 'ar')) + nm : nm + (i || Wax.img('right', 'ar')), () => peek(w), 'sky'); };
  // w: 왼쪽 -1, 오른쪽 1. 왼쪽에서 오는 차가 먼저 지나는 차선이다
  function peek(w) { cam(w); me.look = -w * .75; const c = car1(w < 0 ? e : -e), wd = w < 0 ? '왼쪽' : '오른쪽'; let n = 0; const mv = c.wait; c.wait = 0; if (mv) c.v = c.top; const wait = () => { if (!ok()) return; if (c.v > .05 && n++ < 60) { if (n === 1) { say(`${wd}을 보니, 어? 차가 <b>아직 온다!</b> 초록불이어도 멈출 때까지 기다리자.`, [], { focus: false }); me.mood('wow'); } return UI.wait(120).then(() => { if (!UI.speed) Loop.step(1 / 20); wait(); }); } seen[w] = 1; me.mood('smile'); me.nod(); Sound.fx('pop'); const both = seen[-1] && seen[1]; see(both ? `${wd} 차도 멈췄다. 셋째, <b>걷다</b>! 뛰지 말고, 손을 들고 걸어가자.` : `${wd} 차가 <b>멈췄다.</b> 이제 ${w < 0 ? '오른쪽' : '왼쪽'}도 보자.`); if (both) UI.wait(700).then(() => { if (ok() && S.at === 'road' && me.up !== 1) { me.look = 0; cam(0); } }); }; UI.wait(500).then(wait); }
  function walk() {
    me.look = 0; me.up = 1; me.hold = 1; me.mood('joy'); talk({ text: '손을 높이 들고, 하나 둘, 하나 둘…', btns: [] }); Cam.to(() => Cam.fit({ c: [p.x + e * .3, .95, Z0 - .2], w: tl ? 3.4 : 6, h: 2.8, yaw: -e * .35, pitch: .22, max: 260 })(), { rate: 2.6 }); const dog = Folk.get('dog'), pg = Folk.get('pig'); if (S.dog) Chat.walk(dog, x1 - e * .5, Z0 + .8, 2.5); if (S.esc) Chat.walk(pg, x1 - e * .7, Z0 - .75, 2.5); Chat.walk(pd, X + e * (HW + .75), Z0 - 1.25, 2.6, () => { pd.yaw = e * -.5; }); Chat.walk(me, x1, Z0, 2.3, end);
  }
  function end() { me.up = 0; held = false; set('blink'); auto = true; side = e; spend(Plan.TIME.road); Learn.got(S, 'road', n ? '' : '서다, 보다, 걷다! 참 잘 건넜어요'); pd.mood('joy'); Village.clear(false); poles[-e].visible = true; Chat.done(S, goal && goal !== 'x' ? goal : null); }
}
window.Road = { X, HW, GATE, make, tick, gate, cross, post, set, get sig() { return sig; }, get cars() { return cars; }, reset() { for (const e in poles) poles[e].visible = true; if (signs()) Village.clear(false); auto = true; held = false; for (const c of cars) c.wait = 0; } };
}
