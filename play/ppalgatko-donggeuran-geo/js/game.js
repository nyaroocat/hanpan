// 놀이의 흐름: 첫 화면 → 집 → 엄마 부탁 → 마을 → 가게 → 집에 와서 풀어 놓기 → 그림일기
{
const { E, B, $, pan, foot, over, shut, talk, toast, scene, hud, MARK, MODE } = UI, { ITEM, GROUP, BRAND, DISH, PLACE, CASH, J, won, cnt } = Data, { TIME, sum } = Plan, { V, PI, TAU } = K;
const KEY = 'errand-kid-3d-v1'; let save = { toys: [], n: 0, best: 0, arcade: 0, odd: 0, mute: false, learn: {} }; try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { } }; Sound.set(!save.mute);
let S = null, seq = 0; const newSeed = () => (Date.now() ^ (++seq * 7919) ^ Math.floor(Math.random() * 1e9)) >>> 0;
const clean = () => { Stops.halt(); Learn.halt(); Chat.halt(); Walk.stop(); Hot.clear(); for (const k in Folk.LIVE) { const a = Folk.LIVE[k]; a.root.scale.setScalar(1); a.root.visible = true; Bring.drop(a); a.up = 0; } if (Folk.LIVE.odd) Folk.LIVE.odd.root.visible = false; };
function start(mode, seed) { shut(); clean(); const p = Plan.make(seed == null ? newSeed() : seed, mode); S = Game.S = { mode, P: p, seed: p.seed0, t: 0, asked: false, looked: {}, purse: {}, pocket: 0, note: p.T.map(() => ({ dim: false, hint: '' })), did: {}, dog: false, sniff: 1, jj: 0, book: 0, tip: '', calls: 0, cart: [], bought: [], x: null, rnd: Plan.rng(p.seed ^ 0x5bd1e995), at: 'home', swap: [], shown: [], asks: 0, talked: [] }; Chat.plan(S, !save.odd); Shop.S = S; Home.S = S; Home.for = null; Home.clearTable && Home.sc && Home.clearTable(); go('home'); }
const go = k => { S.at = k; Walk.stop(); Hot.clear(); ({ home, ask, street, show, check, diary, sort })[k](); hud(S); };

// ── 첫 화면: 집 앞에 앉은 아기 고양이와 콩떡이
let logo = null; const LOGO = () => logo || (logo = Wax.word([{ t: '빨갛고', c: ['#e5483b'] }, { t: '동그란 거', c: ['#f0842a', '#4f9f5c', '#4a97c4', '#e0a010', '#d9568a'] }], { z: 190, lh: 1.12 }).toDataURL());
function title() {
  clean(); S = Game.S = null; hud(null); talk(null); shut(); Sound.tune('home'); const { me, dog } = Village.porch(); me.wave && setTimeout(() => !Game.S && me.nod(), 900);
  const pk = (m, h, t, i, c) => { const b = B(`<i>${i}</i><h2>${h}</h2><span>${t}</span>`, () => start(m), c); b.id = m; return b; }, d = E(`<div class="title"><div class="r"><h1><img alt="빨갛고 동그란 거: 동물 마을" src="${LOGO()}"></h1><div class="low" style="display:grid;gap:14px"><p>엄마 심부름을 다녀오자. 가기 전에 우리 집이 어느 회사 걸 먹고 쓰는지 잘 봐 두기!</p><div class="pick"></div><div class="more"></div></div></div></div>`);
  d.querySelector('.pick').append(pk('easy', MODE.easy + '<small>쉬움</small>', '“사과 두 개랑 요구르트 사다 줄래?”', Items.thumb('apple') + Items.thumb('yogurt', 'fox'), ''), pk('hard', MODE.hard + '<small>어려움</small>', '“그거 있잖아, 빨갛고 동그란 거.”', Items.thumb('apple') + Items.thumb('tomato') + Items.thumb('pome'), 'hd'));
  d.querySelector('.more').append(B('어떻게 해요?', how), B(`장난감 ${save.toys.length}/${Props.TOY.length}`, toys, 'sky'), B(`배움 도장 ${Learn.total()}`, Learn.panel, 'sun'), ...(save.n ? [E(`<span>심부름 ${save.n}번, 참 잘했어요 ${save.best}번</span>`)] : [])); scene(d); if (UI.tall()) { d.querySelector('h1').dataset.side = 't'; d.querySelector('.low').dataset.side = 'b'; } UI.focus(d.querySelector('.pick .b'));
  Cam.to(() => { const tall = UI.tall(); return Cam.fit(tall ? { c: [.12, .98, -1.75], w: 2.5, h: 1.95, pitch: .1, yaw: .05, max: 230 } : { c: [1.75, 1.32, -1.7], w: 5.6, h: 3.4, pitch: .1, yaw: .05 })(); }, { snap: 1 });
}
function how() { const p = pan('어떻게 해요?', '', shut); p.querySelector('.body').innerHTML = `<div class="how">
<div>${Items.thumb('milk', 'owl')}<p>먼저 집을 둘러본다. 무엇이 떨어졌는지, 어느 회사 것인지 잘 봐 둔다.</p></div>
<div>${Items.thumb('tomato')}<p>엄마의 부탁을 듣는다. 유치원에서는 생김새만 말해 준다. 헷갈리면 집에 있는 걸 들고 가서 “엄마, 이거 맞아?” 하고 물어보자.</p></div>
<div><img alt="" src="${Props.toy(6)}"><p>길에는 콩떡이, 놀이터, 문구점, 오락실이 있고 이웃이 말을 건다. 놀고 대답하는 만큼 시간이 간다. 저녁은 일곱 시!</p></div>
<div><span class="im" style="display:grid;place-items:center">${UI.cash(500)}</span><p>가게에서 맞는 것을 골라 돈을 내고, 거스름돈을 세어 본다. 엄마 돈은 모자라지 않는다.</p></div>
<div>${Wax.img('sig', '', 84)}<p>찻길은 횡단보도로! 서다, 보다, 걷다. 시계 읽기, 거스름돈 셈, 분리배출, 틀린 글자 찾기도 하면서 배움 도장을 모은다. 틀려도 괜찮다.</p></div>
<div>${Wax.img('safe', '', 84)}<p>모르는 사람이 도와준다고 하면 따라가지 말고 크게 “싫어요!” 하자. 마을 어른들이 달려온다.</p></div>
<p>가고 싶은 곳을 누르거나, 누른 채 끌면 걷는다. 글쇠는 <kbd>← ↑ ↓ →</kbd>나 <kbd>W A S D</kbd>로 걷고 <kbd>Enter</kbd>로 고르기, <kbd>Tab</kbd> 단추 옮기기, <kbd>N</kbd> 쪽지, <kbd>Esc</kbd> 닫기. 소리로만 알려 주는 것은 없다.</p></div>`; over(p); }
function toys() { const p = pan('모은 장난감', '', shut); p.querySelector('.body').innerHTML = `<div class="toys">${Props.TOY.map((t, i) => `<div>${save.toys.includes(i) ? `<img alt="" src="${Props.toy(i)}">${t.n}` : '<span class="no">?</span>아직'}</div>`).join('')}</div>`; foot(p, `문구점 뽑기와 오락실 상품으로 모은다.${save.arcade ? ` 과일 대작전 최고 ${save.arcade}점` : ''}`); over(p); }
function quit() { if (!S) return title(); const p = pan('그만할까?', 'xs', shut); foot(p, '지금 하던 심부름은 사라진다.', [B('계속하기', shut, 'main'), B('처음으로', () => { shut(); Stops.halt && Stops.halt(); title(); }, 'sky')]); p.querySelector('.body').remove(); over(p); }

// ── 집
function home() {
  Sound.tune('home'); scene(); const n = Object.keys(S.looked).length; Home.S = S; Home.room({ look });
  if (S.asked) UI.pin(S);
  if (!S.asked) talk({ name: '엄마', text: n > 3 ? '다 봤니? 그럼 이제 심부름을 부탁할게.' : n ? '천천히 봐. 무엇이 떨어졌는지, 어느 회사 것인지!' : '엄마가 살 걸 생각하는 동안 집을 둘러보렴. 우리가 어느 회사 걸 먹고 쓰는지 봐 두면 좋아.', btns: [B('엄마, 뭐 사 올까요?', () => go('ask'), n > 3 ? 'main' : '')], focus: n > 3 });
  else talk({ text: S.mode === 'hard' ? `헷갈리면 집에 있는 걸 골라서 <b>“엄마, 이거 맞아?”</b> 하고 물어보자. 들여다보기도, 물어보기도 ${TIME.look}분씩 걸린다.` : `가기 전에 헷갈리면 다시 열어 봐도 된다. <b>한 번에 ${TIME.look}분</b>씩 걸린다.`, btns: S.sorted ? [B('다녀오겠습니다!', out, 'main')] : [B('그냥 다녀올게요', out, 'sky'), B('빈 통 들고 나가기', () => { Sound.fx('open'); go('sort'); }, 'main', TIME.sort + '분')] });
  if (!S.asked && n < 4) UI.focus($('.rm:not(.seen)'));
}
const out = () => { S.x = null; Sound.fx('open'); go('street'); }, sort = () => { Sound.tune('street'); Learn.sort(S, () => go('street')); };
const has = h => { const it = ITEM[h.id], b = h.brand ? BRAND[h.brand].n : '', use = it.sec === 'live' ? '써서' : '먹어서', brand = b ? ` 우리 집은 <b>${b}</b> ${it.sec === 'live' ? '걸 쓴다' : '걸 먹는다'}.` : ''; return h.st === 'spent' ? (it.raw ? `${J(it.n, '이/가')} 조금밖에 안 남았다. <b>이게 끝!</b>` : `${it.n}. 다 ${use} <b>텅 비었다.</b>${brand}`) : it.raw ? `${it.n}. 아직 넉넉하게 있다.` : `${it.n}. 아직 많이 있다.${brand}`; };
const desc = () => { const d = DISH[S.P.dish.id], nn = i => ITEM[i].n, r = S.P.dish.ready.map(nn); return { item: has, pot: `보글보글. 오늘 저녁은 <b>${J(d.n, '이다/다')}</b>.`, book: `요리 공책이다. ${J(d.n, '에는/에는')} ${d.need.map(nn).join(', ')}, 이렇게 셋이 들어간다.`, board: `도마 위에 ${J(r.join(', '), '이/가')} 있다. ${r.length < 3 ? '공책이랑 견주어 볼까?' : '재료가 다 모였다.'}` }; };
const head = k => k === 'kitchen' ? '맛있는 냄새가 난다. 하나씩 눌러 보자.' : '하나씩 눌러 보자.';
function look(k) { if (S.asked) { S.t += TIME.look; S.big = 1; } S.looked[k] = 1; Sound.fx('open'); hud(S); scene(); Home.panel(k, desc(), () => { home(); UI.focus(S.asked || Object.keys(S.looked).length > 3 ? $('#talk .main') : $('.rm:not(.seen)')); }, head(k), S.asked && S.mode === 'hard' ? bring : null); }
// 집에 있는 걸 들고 엄마한테 간다
function bring(h) { S.at = 'bring'; scene(E(`<div class="side ask" data-side="${UI.tall() ? 't' : 'r'}">${UI.memo(S)}</div>`)); Hot.clear(); const a = stage2(); a.me.at(1.5, 0, 1.25, -1.35); Bring.hold(a.me, h.id, h.brand); Chat.walk(a.me, -.15, 1.0, 3.2, () => { a.me.yaw = -1.25; }); Cam.to(NEAR, { rate: 4 }); Bring.carry(S, a, h, null, r => [B(r.m === 'y' ? '네, 알겠어요!' : '다시 찾아볼게요', () => { Bring.drop(a.me); go('home'); }, 'main')], () => { $('.ask').innerHTML = UI.memo(S); }); }
const NEAR = { c: [-.78, .72, .7], w: 2.5, h: 1.75, pitch: .1, yaw: .05, max: 420 };
// 그림 수첩으로 집을 떠올린다
const peek = (k, cb) => { Sound.fx('paper'); Home.enter(S); Home.sc.live.clear(); Home.panel(k, desc(), cb, '그림 수첩을 펼치니 집이 떠오른다. ' + head(k)); Cam.snap(); };

// ── 엄마의 부탁
const SAY = { easy: [(n, q) => `${n} ${q} 사다 줄래?`, (n, q) => `그리고 ${n} ${q}.`, (n, q) => `참, ${n}도 ${q} 필요해.`, (n, q) => `${n}도 ${q}!`], hard: [(d, q) => `그거 있잖아, 그거. ${d}! ${q}만 사 와.`, (d, q) => `음… 이름이 뭐더라. ${d}. ${q}.`, (d, q) => `아참, ${J(d, '도/도')}! ${q} 필요해.`, (d, q) => `그리고 저기, 왜… ${d}. 알지? ${q}.`] };
function stage2() { Home.enter(S); Home.sc.live.clear(); const mom = Home.actor('mom', -1.35, .55, .35), me = Home.actor('me', -.15, 1.0, -1.35); me.yaw = -1.25; mom.yaw = .75; return { mom, me }; }
function ask() {
  Sound.tune('home'); const hard = S.mode === 'hard', n = S.P.T.length, { mom, me } = stage2(); let i = 0; const d = E(`<div class="side ask" data-side="${UI.tall() ? 't' : 'r'}"></div>`); scene(d); Cam.to(NEAR, { rate: 4 }); let tried = [];
  // 방금 들은 것과 닮은 걸 집에서 골라 본다
  const offer = (t, next) => { const c = Bring.alike(S, ITEM[t.id].g).filter(h => !tried.includes(h.id)); talk({ text: `${GROUP[ITEM[t.id].g].d}… 집에 비슷한 게 있다. 뭘 들고 가 볼까?`, btns: [...c.map(h => Bring.chip(h, () => { tried.push(h.id); Bring.carry(S, { mom, me }, h, null, r => [r.m !== 'y' && c.length > 1 && B('다른 거 가져올게요', () => offer(t, next), 'sun'), B(r.m === 'y' ? '네!' : '음… 알겠어요', next, 'main')], () => { d.innerHTML = UI.memo(S, i); }); }, TIME.bring + '분')), B('그냥 들을래요', next, 'main')] }); };
  const step = () => { Bring.drop(me); tried = []; mom.mood(i >= n ? 'joy' : hard ? ['think', 'think', 'wow', 'think'][i % 4] : 'smile'); mom.think = hard && i < n && i % 2 === 0 ? 1 : 0; me.mood(hard && i ? 'wow' : 'smile'); me.nod(); d.innerHTML = UI.memo(S, Math.min(i + 1, n)); Sound.fx(i ? 'paper' : 'pop');
    if (i < n) { const t = S.P.T[i], s = SAY[S.mode][i](hard ? GROUP[ITEM[t.id].g].d : ITEM[t.id].n, hard ? UI.HOW[t.q] : cnt(t.q, t.id)); i++; return talk({ name: '엄마', text: s, btns: [hard && Bring.alike(S, ITEM[t.id].g).length > 0 && B('이거 말이에요?', () => offer(t, step), 'sun'), B(i < n ? '네!' : hard ? '어… 네!' : '네, 알겠어요!', step, 'main', `${i}/${n}`)] }); }
    d.insertAdjacentHTML('beforeend', `<div class="give">${UI.coins(S.P.money)}</div>`); S.purse = { ...S.P.money }; S.pocket = S.P.pocket; mom.wave();
    talk({ name: '엄마', text: `회사가 있는 건 우리 집에서 쓰던 걸로 부탁해. 여기 ${won(sum(S.purse))}, 다 사고도 남을 거야. 심부름값 ${won(S.pocket)}은 네 용돈! 나가는 길에 <b>빈 통</b>도 버려 주면 고맙고. 저녁은 일곱 시까지야!`, btns: [B('돈 챙기기', () => { S.asked = true; Sound.fx('coin'); go('home'); }, 'main')] }); };
  step();
}

// ── 마을과 들르는 곳
function street() { Sound.tune('street'); Village.build(S); }
function enter(k) {
  const back = () => go('street'); S.big = 1; Sound.fx('open');
  if (k === 'home') return S.bought.length ? go(S.mode === 'hard' ? 'show' : 'check') : go('home'); if (k === 'shop') { Shop.open(S); return hud(S); }
  S.at = k; if (k === 'dog') { S.did.dog = 1; S.t += TIME.dog; } if (k === 'play') { S.did.play = 1; S.t += TIME.play; } if (k === 'arcade') { S.did.arcade = 1; S.t += TIME.arcade; } if (k === 'paper' && !S.did.paper) { S.did.paper = 1; S.t += TIME.paper; } hud(S); Stops[k](S, back);
}

// ── 집에 와서 풀어 놓기
function judge() {
  const B0 = S.bought.map(b => ({ ...b, ...Shop.find(b.k), q: b.q })), used = new Set(), R = S.P.T.map((t, i) => {
    const same = B0.filter(b => b.id === t.id), ex = same.find(b => b.brand === t.brand), q = same.reduce((a, b) => a + b.q, 0); same.forEach(b => used.add(b.k)); let r = { t, i, st: 'none' };
    if (same.length) r.st = q !== t.q ? (q < t.q ? 'few' : 'many') : ex && ex.q === t.q ? 'ok' : 'brand', r.got = ex && r.st !== 'brand' ? ex : same.find(b => b.brand !== t.brand) || same[0], r.brandOK = same.every(b => b.brand === t.brand); else r.brandOK = !t.brand; return r; });
  for (const r of R) if (r.st === 'none') { const m = B0.find(b => !used.has(b.k) && ITEM[b.id].g === ITEM[r.t.id].g); if (m) { used.add(m.k); r.st = 'mix'; r.got = m; } }
  const extra = B0.filter(b => !used.has(b.k)), kind = R.every(r => r.st === 'ok' || r.st === 'brand') && !extra.length, brand = R.every(r => r.brandOK), time = S.t <= TIME.dinner + .001; return { R, extra, kind, brand, time, n: [kind, brand, time].filter(Boolean).length };
}
const clue = t => { const it = ITEM[t.id]; return t.via === 'recipe' ? `요리 공책에는 있는데 도마에는 ${J(it.n, '이/가')} 없었다.` : `${PLACE[t.at].n}에 ${it.raw ? `${J(it.n, '이/가')} 거의 안 남아 있었다.` : `빈 ${BRAND[t.brand].n} ${J(it.n, '이/가')} 있었다.`}`; };
const table = () => { Home.enter(S); Home.sc.live.clear(); Home.hideTable(true); Home.clearTable(); const mom = Home.actor('mom', .35, -.75, .45), me = Home.actor('me', 2.35, -.7, -.5); mom.mood('smile'); me.mood('joy'); for (const a of [mom, me]) { a.root.scale.setScalar(1.18); Bring.drop(a); } return { mom, me }; }, untable = (...A) => { Home.hideTable(false); Home.clearTable(); for (const q of A) { q.root.scale.setScalar(1); Bring.drop(q); } };
// 유치원: 사 온 것을 하나씩 들고 “엄마, 이거 맞아?”
function show() {
  Sound.tune('home'); const a = table(), { mom, me } = a, L = S.bought.map(b => ({ ...Shop.find(b.k), q: b.q })); scene(); hud(S); Cam.to({ c: [1.35, .92, .1], w: 3.4, h: 2.0, pitch: .42, yaw: .04 }, { rate: 4 }); L.forEach((g, i) => Home.lay(g.id, g.brand, i, L.length));
  const menu = first => { const left = L.filter(g => !S.shown.includes(g.k)); Bring.drop(me); talk({ name: '엄마', text: first ? (S.t > TIME.dinner ? '이제 오니! 많이 기다렸어. 다 사 왔니?' : '어서 와! 다 사 왔니?') : S.swap.length ? '바꾸러 가도 되고, 그냥 이걸로 해도 괜찮아.' : left.length ? '또 궁금한 거 있니?' : '이제 다 봤네!', btns: [left.length > 0 && B('엄마, 이거 맞아?', () => talk({ text: '무엇을 보여 드릴까?', btns: left.map(g => Bring.chip(g, () => { S.shown.push(g.k); Bring.carry(S, a, g, g.q, r => [B(r.swap ? '앗, 정말요?' : '네!', () => menu(), 'main')], r => { if (r.swap) S.swap.push(g.k); }); }, TIME.bring + '분')) }), 'sun'), S.swap.length > 0 && B('바꾸러 갈래요!', () => { untable(mom, me); S.shown = []; S.x = null; go('street'); }, 'sky'), B(S.swap.length ? '이걸로 할래요' : '다 사 왔어요!', () => { S.swap = []; go('check'); }, 'main')] }); };
  menu(true);
}
function check() {
  Sound.tune('end'); const J0 = S.J = judge(), hard = S.mode === 'hard', d = E(`<div class="side rows" data-side="${UI.tall() ? 't' : 'r'}"></div>`), at = S, { mom, me } = table();
  const say = r => { const t = r.t, it = ITEM[t.id], q = cnt(t.q, t.id), w = g => (g.brand ? BRAND[g.brand].n + ' ' : '') + ITEM[g.id].n; if (r.st === 'ok') return ['y', `${w(r.got)} ${q}`, hard ? '맞아, 바로 이거야!' : '고마워, 딱 맞게 사 왔네!']; if (r.st === 'brand') return ['m', `${it.n} ${q}`, `어머, 이건 ${BRAND[r.got.brand].n} 거네. 우리 집은 ${BRAND[t.brand].n} 걸 ${it.sec === 'live' ? '쓰는데' : '먹는데'}.`]; if (r.st === 'few' || r.st === 'many') return ['m', w(r.got), `${r.st === 'few' ? '조금 모자라네' : '많이도 사 왔네'}. ${q} 부탁했는데.`]; if (r.st === 'mix') return ['x', it.n + (hard ? '였는데' : ''), `어머, ${J(ITEM[r.got.id].n, '을/를')} 사 왔네? 엄마가 말한 건 ${J(it.n, '이야/야')}.`]; return ['x', it.n, `${J(it.n, '은/는')} 못 사 왔구나.`]; };
  scene(d); hud(S); Cam.to({ c: [1.35, .95, .1], w: UI.tall() ? 3 : 3.6, h: 2.0, pitch: .42, yaw: .04 }, { rate: 4 }); let i = 0; const list = [...J0.R.map(r => { const [m, a, b] = say(r); return { m, id: r.t.id, br: r.t.brand, got: r.got, a, b, c: clue(r.t) }; }), ...J0.extra.map(g => ({ m: 'm', id: g.id, br: g.brand, got: g, a: ITEM[g.id].n, b: '이건 부탁하지 않은 건데?', c: '' }))];
  const add = (o, i) => { d.append(E(`<div class="row">${Items.thumb(o.id, o.br)}<p><b>${o.a}</b>${o.b}${o.c ? `<small>${o.c}</small>` : ''}</p>${MARK[o.m]}</div>`)); if (o.got) Home.lay(o.got.id, o.got.brand, i, list.length); Sound.fx(o.m === 'y' ? 'good' : 'miss'); mom.mood(o.m === 'y' ? 'joy' : o.m === 'm' ? 'think' : 'wow'); me.mood(o.m === 'y' ? 'joy' : o.m === 'm' ? 'smile' : 'wow'); o.m === 'y' ? me.hop() : mom.nod(); d.scrollTop = d.scrollHeight; };
  const end = () => { const n = J0.n; mom.mood(n === 3 ? 'joy' : n ? 'smile' : 'think'); if (n === 3) { me.cheer(); mom.cheer(); } me.mood(n ? 'joy' : 'smile'); const a = [n === 3 ? '우아, 하나도 안 틀렸네! 저녁 맛있게 해 줄게.' : J0.kind && J0.brand ? '다 맞게 사 왔구나. 그런데 늦어서 걱정했어.' : J0.kind ? '필요한 건 다 있네. 다음엔 회사 이름도 잘 봐 줘.' : '먼 길 다녀오느라 고생했어. 있는 걸로 맛있게 해 먹자!']; if (S.odd.met) a.push(S.odd.said ? '이웃 아주머니한테 들었어. 싫다고 크게 말했다며? 정말 장하다!' : '이웃 아주머니한테 들었어. 많이 무서웠지? 이리 와, 꼭 안아 줄게.'); if (S.gap < 0) a.push(`그런데 거스름돈이 ${won(-S.gap)} 모자라네?`); if (S.gap > 0) a.push(`어라, 할아버지가 거스름돈을 ${won(S.gap)} 더 주셨구나. 내일 돌려 드리자.`); talk({ name: '엄마', text: a.join(' '), btns: [B('그림일기 쓰기', () => { untable(mom, me); go('diary'); }, 'main')] }); };
  const step = () => { if (S !== at || S.at !== 'check' || !d.isConnected) return; if (i < list.length) { add(list[i], i); i++; UI.wait(800).then(step); } else end(); };
  talk({ name: '엄마', text: hard ? '그럼 식탁에 다 꺼내 볼까?' : S.t > TIME.dinner ? '이제 오니! 많이 기다렸어. 어디, 뭘 사 왔나 볼까?' : '어서 와! 어디, 뭘 사 왔나 볼까?', btns: [] }); UI.wait(700).then(step);
}

// ── 그림일기 (글과 그림은 diary.js)
const STAMP = n => { const a = [['고생', '했어요'], ['애썼', '어요'], ['잘했', '어요'], ['참 잘', '했어요']][n], c = '#e5483b', f = []; for (let i = 0; i < 16; i++) { const g = i * PI / 8; f.push(`<circle cx="${84 + Math.cos(g) * 68}" cy="${84 + Math.sin(g) * 68}" r="14"/>`); } const t = (s, y) => `<text x="84" y="${y}" font-size="36" text-anchor="middle" fill="${c}" font-family="Jua,sans-serif">${s}</text>`; return `<svg class="stamp" viewBox="0 0 168 168" role="img" aria-label="${a.join(' ')} 도장"><g fill="${c}">${f.join('')}</g><circle cx="84" cy="84" r="66" fill="#fffdf6"/><circle cx="84" cy="84" r="59" fill="none" stroke="${c}" stroke-width="4"/>${t(a[0], 78)}${t(a[1], 116)}</svg>`; };
let pageCv = null;
// 일기 한 칸. 고친 글자는 빨간 색연필로
const cell = (k, i, H) => { if (!k || k.c === ' ') return '<i></i>'; const y = k.s != null && H.got.includes(k.s), ch = y ? k.k : k.c; return `<button type="button" tabindex="-1" data-i="${i}" class="${k.fix ? 'fix ' : ''}${k.red || y && k.k !== k.c ? 'red ' : ''}${k.s != null && k.s === H.hint && !y ? 'hint' : ''}"><b style="transform:translate(${k.x.toFixed(1)}px,${k.y.toFixed(1)}px) rotate(${k.r.toFixed(0)}deg) scale(${k.flip ? '-' : ''}${k.s2.toFixed(2)},${k.s2.toFixed(2)})">${ch}</b></button>`; };
// 틀린 글자 찾기: 소리 나는 대로 쓴 글자를 눌러 고친다
function hunt(d, kd) {
  const H = S.hunt, box = d.querySelector('.hunt'), C = d.querySelector('.cells'), n = H.got.length, end = n >= H.need, re = i => { const e = C.children[i], t = document.createElement('template'); t.innerHTML = cell(kd[i], i, H); e.replaceWith(t.content.firstElementChild); }, all = s => kd.forEach((k, i) => k.s === s && re(i));
  box.replaceChildren(E(`<p>${Wax.img('pencil')}<span>${end ? `<b>다 찾았다!</b> 소리는 똑같아도 적는 글자가 다를 때가 있다.` : `<b>틀린 글자 찾기</b> 소리 나는 대로 쓴 글자를 눌러서 고쳐 보자.`}</span><em>${n}/${H.need}</em></p>`)); if (!end) box.append(B('힌트', () => { const s = kd.slips.findIndex((_, i) => !H.got.includes(i)); H.hint = s; all(s); }, 'sun'));
  C.onclick = e => { const b = e.target.closest('button'); if (!b || H.got.length >= H.need) return; const k = kd[+b.dataset.i]; if (k.flip) { k.flip = false; k.red = 1; re(+b.dataset.i); UI.focus(C.children[+b.dataset.i]); Sound.fx('good'); if (k.s == null || H.got.includes(k.s)) return toast(`거울처럼 뒤집힌 ‘${k.c}’를 바로 썼다`, 2000); } if (k.s == null || H.got.includes(k.s)) { if (/[가-힣]/.test(k.c)) { Sound.fx('tap'); toast(k.s == null ? `‘${k.c}’, 이 글자는 맞다` : '벌써 고친 글자다', 1500); } return; } H.got.push(k.s); all(k.s); const q = kd.slips[k.s]; Sound.fx('good'); toast(`고쳤다! ${q.b} → ${q.a}`, 2400); if (H.got.length >= H.need) { UI.wait(1500).then(() => { if (S && S.hunt === H) { Learn.got(S, 'word'); const r = document.querySelector('.fin .lrn'); r && r.replaceWith(E(Learn.row(S))); } }); } hunt(d, kd); UI.focus(C.children[+b.dataset.i]); };
}
function diary() {
  const n = S.J.n, w = Diary.words(S), kd = Diary.kid(w, S), cols = UI.tall() ? 11 : 16, rows = Math.ceil(kd.length / cols), hn = S.hunt = S.hunt || { got: [], need: Math.min(S.mode === 'hard' ? 3 : 2, kd.slips.length), hint: -1 }, row = (ok, a, b) => `<div>${ok ? MARK.y : MARK.m}<p>${a}<small>${b}</small></p></div>`; if (!S.saved) { S.saved = 1; save.n++; if (n === 3) save.best++; if (S.odd.met) save.odd = 1; keep(); Sound.fx('done'); setTimeout(() => Sound.fx('stamp'), 620); pageCv = document.createElement('canvas'); pageCv.width = 1280; pageCv.height = 680; pageCv.setAttribute('role', 'img'); pageCv.setAttribute('aria-label', '색연필로 그린 그림. 우리 집 앞에 엄마와 내가 있다'); clean(); Diary.draw(pageCv, S); } talk(null); Village.porch({ t: S.t, bought: S.bought }); Cam.to({ c: [0, 1.6, -2], w: 7, h: 4, pitch: .12, full: 1 }, { snap: 1 });
  const late = Math.max(0, Math.ceil(S.t - TIME.dinner)), d = E(`<div class="dia" style="--r:${rows}"><article class="page"><div class="hd"><span>제목: ${S.mode === 'hard' ? '알쏭달쏭 심부름' : '엄마 심부름'}</span><span>날씨: ${S.t > TIME.dinner ? '별 총총' : '맑음'}</span></div><div class="cells" style="--n:${cols}" role="group" aria-label="${w}">${[...Array(rows * cols)].map((_, i) => cell(kd[i], i, S.hunt)).join('')}</div><div class="hunt"></div></article><section class="lb fin"><h2>${n === 3 ? '심부름 대장!' : n === 2 ? '아주 잘 다녀왔다' : n ? '그래도 다녀왔다' : '다음엔 더 잘할 거야'}</h2><div class="stk">${row(S.J.kind, S.J.kind ? '부탁한 물건을 모두 맞게 샀다' : '다르게 산 물건이 있다', '물건과 개수')}${row(S.J.brand, S.J.brand ? '모두 우리 집에서 쓰던 회사다' : S.J.R.some(r => !r.brandOK && r.got && r.st !== 'mix') ? '다른 회사 것이 있다' : '빠뜨린 회사 물건이 있다', '회사 이름')}${row(S.J.time, S.J.time ? '저녁 먹기 전에 돌아왔다' : `저녁보다 ${late}분 늦었다`, `${UI.hm(S.t)[0]}에 도착`)}${S.sharp ? `<div>${MARK.s}<p>${S.sharp === 'more' ? '더 받은 거스름돈을 돌려드렸다' : '모자란 거스름돈을 찾아냈다'}<small>덤으로 받은 별</small></p></div>` : ''}${S.odd.met ? `<div>${MARK.s}<p>${S.odd.said ? '모르는 사람에게 “싫어요!” 했다' : '모르는 사람을 따라가지 않았다'}<small>마을 어른들이 준 별</small></p></div>` : ''}</div>${Learn.row(S)}<div class="btns"></div></section></div>`);
  const pw = E('<div class="pic"></div>'); pw.innerHTML = STAMP(n); pw.prepend(pageCv); d.querySelector('.hd').after(pw); const m = S.mode, sd = S.seed, b = d.querySelector('.btns'); b.append(B('새 심부름 가기', () => start(m), 'main')); if (n < 3) b.append(B('같은 심부름 다시', () => start(m, sd), 'sun')); else b.append(B(MODE[m === 'easy' ? 'hard' : 'easy'] + ' 해 보기', () => start(m === 'easy' ? 'hard' : 'easy'), 'sun')); b.append(B('처음으로', title, 'sky')); hunt(d, kd); scene(d); UI.focus(b.firstChild);
}
// 화면이 눕거나 서면 글 칸을 다시 놓는다
const shape = () => UI.tall() ? 't' : UI.low() ? 'l' : 'w'; let was = shape(); addEventListener('resize', () => { const n = shape(); if (S) UI.hud(S); if (n === was) return; was = n; if (!S) return $('#over').hidden && title(); if (S.at === 'street') UI.pin(S); else if (/shop|pay|change/.test(S.at)) $('#over').hidden && Shop.redraw(); else if (S.at === 'diary') diary(); else if (S.at === 'home' && Walk.on) home(); else if (S.at === 'show') show(); });
window.Game = { start, go, show, title, enter, quit, peek, look, judge, get save() { return save; }, keep, S: null };
Label.ready().then(() => { if (!View.R) { const l = $('#load'); l.querySelector('span').innerHTML = '이 브라우저에서는 3D 그림(WebGL)을 그릴 수 없어요.<br>다른 브라우저로 열어 주세요.'; return; } setTimeout(() => { title(); Game.ready = 1; setTimeout(() => { const l = $('#load'); l.classList.add('off'); setTimeout(() => l.remove(), 450); }, 60); }, 30); });
}
