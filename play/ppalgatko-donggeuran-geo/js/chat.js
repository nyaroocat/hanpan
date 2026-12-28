// 길에서 만난 이웃과 이야기하기, 그리고 낯선 사람. 대답마다 시간이 걸린다
{
const { E, B, $, talk, hud, pin } = UI, { ITEM, GROUP, BRAND, DISH, J } = Data, { PI, lerp } = K;
const NAME = { pig: '돼지 아주머니', sheep: '양 아주머니', duck: '오리 뒤뚱이', boss: '오락실 곰', odd: '처음 보는 아저씨', gramp: '염소 할아버지' };
const pick = (S, a) => a[Math.floor(S.rnd() * a.length)], mix = (S, a) => { a = a.slice(); for (let i = a.length; i-- > 1;) { const j = Math.floor(S.rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// 아직 실마리가 없는 부탁 한 줄
const blur = S => { const hard = S.mode === 'hard', c = S.P.T.map((t, i) => i).filter(i => !S.note[i].dim && !S.note[i].hint && !S.note[i].ok && (hard || S.P.T[i].brand)); return c.length ? c[0] : -1; };
const helpLine = S => { const i = blur(S); if (i < 0) return '쪽지에 다 적혀 있네. 그대로만 사면 되겠구나!'; const t = S.P.T[i], it = ITEM[t.id]; if (S.mode === 'hard') { S.note[i].hint = it.h; return `‘${GROUP[it.g].d}’? 아, 그거 혹시 <b>${it.h}</b> 말하는 거 아닐까?`; } S.note[i].hint = BRAND[t.brand].n + ' 거'; return `너희 엄마가 지난번에 <b>${BRAND[t.brand].n}</b> ${J(it.n, '을/를')} 고르시던데?`; };
const BYE = (t, r) => ({ t, r, m: 1 });
// a: 아이의 대답. t 대답, r 돌아오는 말, m 걸리는 시간, f 일어나는 일, d 일기에 남는 말
const TOPIC = {
  pig: [
    { on: S => !S.bought.length, say: () => '어머, 어디 가니? 혼자 심부름 가는 거야?', a: [{ t: '네! 가게에 가요', m: 2, r: '기특해라! 가게 할아버지는 셈이 가끔 느리시단다. 거스름돈은 꼭 세어 보렴.', d: '돼지 아주머니가 기특하다고 하셨다.' }, { t: '뭘 살지 헷갈려요', m: 4, r: helpLine, d: '돼지 아주머니가 쪽지를 같이 봐 주셨다.' }, BYE('바빠요, 안녕히 계세요!', '그래그래, 조심해서 다녀오렴!')] },
    { on: S => !S.bought.length, say: () => '킁킁, 너희 집에서 맛있는 냄새가 나더라. 오늘 저녁은 뭐니?', a: S => { const d = S.P.dish.id, o = pick(S, Object.keys(DISH).filter(k => k !== d)), need = DISH[d].need.map(i => ITEM[i].n).join(', '), A = (k, ok) => ({ t: J(DISH[k].n, '이요!/요!'), m: 3, r: ok ? `어머, 맛있겠다! ${J(DISH[d].n, '은/는')} ${need}, 이렇게 셋이 들어가야 제맛이지.` : `그래? 내 코에는 ${DISH[d].n} 냄새 같던데? ${need} 냄새가 났거든.`, d: '돼지 아주머니랑 저녁 이야기를 했다.' }); return [...mix(S, [A(d, 1), A(o, 0)]), BYE('잘 모르겠어요', '호호, 집에 가 보면 알겠지. 맛있게 먹으렴!')]; } },
    { on: S => S.bought.length, say: () => '벌써 다 샀구나! 장바구니가 무겁지 않니?', a: [{ t: '하나도 안 무거워요!', m: 2, r: '힘도 세구나! 그래도 넘어지지 않게 조심조심 가렴.', d: '돼지 아주머니가 나보고 힘이 세다고 하셨다.' }, { t: '조금 무거워요', m: 4, r: '그럼 여기서 잠깐 쉬었다 가렴. 자, 어깨도 주물러 줄게. 조물조물!', d: '돼지 아주머니가 어깨를 주물러 주셨다.', f: (S, me) => me.mood('joy') }, BYE('얼른 가야 해요!', '그래, 엄마가 기다리시겠다!')] }],
  sheep: [
    { on: () => 1, say: () => '얘야, 내 털실 공이 또르르 굴러가 버렸단다. 같이 찾아 줄래?', a: [{ t: '네, 찾아 드릴게요!', m: 5, r: '아, 풀숲에 있었구나! 고맙다. 너는 마음이 털실처럼 포근하구나.', d: '양 아주머니 털실을 찾아 드렸다.', f: (S, me, w) => { me.cheer(); w.cheer(); } }, BYE('지금 심부름 가요', '아이고, 그렇구나. 심부름이 먼저지! 이름이 비슷한 회사를 조심하렴.')] },
    { on: () => 1, say: () => '바람이 참 폭신하지? 너는 어느 계절이 제일 좋으니?', a: [{ t: '봄! 꽃이 피어요', m: 2, r: '나도 봄이 좋단다. 털이 보송보송해지거든.', d: '양 아주머니도 봄이 좋다고 하셨다.' }, { t: '여름! 수박 먹어요', m: 2, r: '여름엔 털을 깎아서 시원하지. 수박은 나도 한 통 다 먹는단다!', d: '양 아주머니는 수박을 한 통 다 드신다.' }, { t: '겨울! 눈이 와요', m: 2, r: '겨울엔 내가 장갑을 떠 줄게. 무슨 색이 좋은지 생각해 두렴.', d: '양 아주머니가 장갑을 떠 준다고 하셨다.' }] },
    { on: S => !S.bought.length, say: () => '가게에 가는구나. 집에서 쓰던 회사 이름은 잘 봐 두었니?', a: [{ t: '네, 다 외웠어요!', m: 2, r: '똑똑하구나! 이름이 똑같아 보여도 한 글자가 다른 회사가 있더라. 잘 보렴.', d: '양 아주머니가 회사 이름을 잘 보라고 하셨다.' }, { t: '하나 까먹었어요', m: 4, r: S => { const c = S.P.T.filter(t => t.brand), t = c.length ? pick(S, c) : null; return t ? `어디 보자. 지난번에 너희 엄마 장바구니에 <b>${BRAND[t.brand].n}</b> 물건이 들어 있던걸?` : '괜찮아. 회사 이름이 없는 물건도 많단다.'; }, d: '양 아주머니가 까먹은 걸 알려 주셨다.' }, BYE('다녀올게요!', '그래, 천천히 가렴.')] }],
  duck: [
    { on: () => 1, say: S => { const g = S.quiz = GROUP[ITEM[pick(S, S.P.T).id].g].of, id = S.quizA = pick(S, g); return `꽥! 수수께끼 낼게. <b>‘${ITEM[id].h}’</b>! 뭐게?`; }, a: S => mix(S, mix(S, S.quiz.filter(i => i !== S.quizA)).slice(0, 2).concat(S.quizA)).map(i => ({ t: ITEM[i].n, m: 2, r: i === S.quizA ? '딩동댕! 너 진짜 똑똑하다. 꽥꽥!' : `땡! 답은 ${J(ITEM[S.quizA].n, '이야/야')}. 다음엔 맞혀 봐!`, d: i === S.quizA ? '뒤뚱이 수수께끼를 맞혔다.' : '뒤뚱이 수수께끼를 틀렸다.', f: (S, me, w) => { if (i === S.quizA) { me.cheer(); w.cheer(); } else me.mood('wow'); } })) },
    { on: () => 1, say: () => '꽥! 나랑 한 발로 누가 오래 서 있나 시합할래?', a: [{ t: '좋아, 시작!', m: 3, r: '흔들흔들… 풍덩! 내가 졌다. 너 진짜 잘한다!', d: '뒤뚱이랑 한 발 서기 시합에서 이겼다.', f: (S, me, w) => { me.hop(); w.hop(); } }, BYE('오늘은 안 돼', '알았어. 다음에 꼭 하자, 꽥!')] },
    { on: S => S.bought.length, say: () => '꽥! 장바구니에 뭐 들었어? 나도 보여 줘!', a: [{ t: '자, 봐 봐!', m: 2, r: S => { const g = Shop.find(S.bought[0].k); return `우아, ${J(ITEM[g.id].n, '이다/다')}! 나도 우리 엄마 심부름 하고 싶다.`; }, d: '뒤뚱이한테 장바구니를 보여 줬다.' }, { t: '비밀이야!', m: 1, r: '치, 냄새로 다 알거든! 킁킁, 꽥!', d: '' }] }],
};
// 이 판에서 누가 언제 말을 거는지
const plan = (S, first) => { S.met = {}; S.want = { pig0: 1, sheep0: S.rnd() < .8, duck0: S.rnd() < .8, pig1: S.rnd() < .5, sheep1: S.rnd() < .5, duck1: S.rnd() < .5 }; S.odd = { on: first || S.rnd() < .6 ? 1 : 0, leg: S.rnd() < .5 ? 0 : 1, x: pick(S, [13.4, 30.4, 36.3]) }; S.pals = []; };
const leg = S => S.bought.length ? 1 : 0, ready = (S, id) => S.want && !(S.lastX != null && Math.abs(Folk.get('me').root.position.x - S.lastX) < 3.2) && S.want[id + leg(S)] && !S.met[id + leg(S)];
let mv = [], live = false;
// 걸어서 제자리로. 끝나면 하고 싶은 일을 한다
const walk = (a, x, z, v, f) => { mv = mv.filter(m => m.a !== a); mv.push({ a, x, z, v, f }); if (!live) { live = true; Loop.add(tick); } }, halt = () => { for (const m of mv) m.a.spd = 0; mv = []; live = false; Loop.del(tick); }, tick = dt => { for (const m of [...mv]) { const p = m.a.root.position, dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz), s = m.v * dt; if (d <= s || d < .02) { p.x = m.x; p.z = m.z; m.a.spd = 0; mv.splice(mv.indexOf(m), 1); m.f && m.f(); } else { p.x += dx / d * s; p.z += dz / d * s; m.a.spd = Math.min(1, m.v / 4.6); m.a.yaw = Math.atan2(dx, dz); } } if (!mv.length) halt(); };
const begin = S => { const goal = Walk.goal; Village.pause(); S.at = 'chat'; UI.scene(); pin(S); Hot.clear(); halt(); const me = Folk.get('me'), p = me.root.position; S.x = [p.x, p.z, 0]; return { me, p, goal }; };
const done = (S, goal) => { halt(); S.x = [Folk.get('me').root.position.x, Folk.get('me').root.position.z, Folk.get('me').root.rotation.y]; S.lastX = S.x[0]; Game.go('street'); if (goal) Village.go(goal); };
const val = (v, S) => typeof v === 'function' ? v(S) : v, spend = (S, m) => { S.t += m; S.big = 1; hud(S); };
const shotAt = (x, z, w = 4.2) => Cam.to({ c: [x, .92, z], w: UI.tall() ? 2.7 : w, h: 2.25, pitch: .17, max: 330 }, { rate: 4.5 });

// ── 이웃
function meet(S, id) {
  const a = Folk.get(id), key = id + leg(S), { me, p, goal } = begin(S), q = a.root.position, side = q.x >= p.x ? 1 : -1, x = p.x + side * 1.25, z = Math.min(2.2, p.z + .02); S.met[key] = 1; for (const w of ['pig', 'sheep', 'duck']) if (w !== id && Folk.LIVE[w] && Math.abs(Folk.LIVE[w].root.position.x - p.x) < 3.4) Folk.LIVE[w].root.visible = false;
  walk(a, x, z, 3.4, () => { a.yaw = -side * 1.05; a.wave(); }); me.spd = 0; me.yaw = side * 1.05; me.mood('smile'); a.mood('smile'); shotAt(p.x + side * .62, p.z); Sound.fx('pop');
  const nth = Object.keys(S.met).length, ck = !S.clk && !S.quizT && (nth > 1 || S.rnd() < .55), pool = TOPIC[id].filter((o, i) => val(o.on, S) && !S.pals.includes(id + i)), T = ck ? (S.quizT = Learn.clockTopic(S, id)) : pick(S, pool.length ? pool : TOPIC[id].filter(o => val(o.on, S))); S.pals.push(id + TOPIC[id].indexOf(T)); const text = val(T.say, S), A = val(T.a, S);
  talk({ name: NAME[id], text, pic: T.pic, btns: A.map(o => { const b = B(o.t, () => { spend(S, o.m); const r = val(o.r, S); o.f && o.f(S, me, a); if (o.m > 1) { a.mood('joy'); me.nod(); if (o.d) (S.talked = S.talked || []).push(o.d); } a.nod(); UI.pin(S); talk({ name: NAME[id], text: r, pic: T.pic, btns: [B(o.m > 1 ? '안녕히 계세요!' : '꾸벅', () => { a.mood(id === 'sheep' ? 'joy' : 'smile'); done(S, goal); }, 'main')] }); }, 'ans', T.pic ? '' : o.m + '분'); return b; }) });
}

// ── 낯선 사람: 어떤 대답을 해도 마을 어른들이 달려온다
const LURE = { 0: ['꼬마야, 심부름 가니? 아저씨가 도와줄게. <b>돈을 주면</b> 금방 사다 줄게.', '가게까지 멀지? 아저씨가 <b>지름길</b>을 알아. 저쪽 숲으로 같이 가자.'], 1: ['아이고, 무겁겠다. 아저씨가 들어다 줄게. <b>장바구니 이리 줘 봐.</b>', '너희 엄마가 아저씨한테 <b>데려오라고 했어.</b> 자, 같이 가자.'] };
const COAX = ['에이, 아저씨 착한 사람이야. <b>사탕</b>도 줄게. 이리 와 봐.', '괜찮아, 괜찮아. <b>엄마한테는 비밀</b>로 하고 같이 가자.'];
function stranger(S) {
  const { me, p, goal } = begin(S), l = leg(S), o = Folk.get('odd'), x0 = p.x, z0 = Math.max(-1.0, Math.min(1.2, p.z)); S.odd.on = 0; S.odd.met = 1; S.odd.said = 0; const was = Folk.get('sheep').root.position.x; for (const w of ['pig', 'sheep', 'duck']) if (Folk.LIVE[w]) Folk.LIVE[w].root.visible = false; if (Math.abs(z0 - p.z) > .05) walk(me, x0, z0, 3, () => { me.yaw = 1.05; });
  Village.put(o, x0 + 5.2, z0 - .1, -PI / 2); o.mood('smile'); me.yaw = 1.05; me.mood('smile'); shotAt(x0 + .7, z0, 4.6); const face = () => { o.yaw = -1.05; }; walk(o, x0 + 1.5, z0, 2.6, face);
  const say = (text, btns) => talk({ name: NAME.odd, text, btns }), shout = () => { S.odd.said = 1; Sound.fx('push'); me.up = 1; me.mood('sad'); big('“도와주세요!”'); UI.wait(650).then(() => { me.up = 0; rescue(); }); talk({ name: '나', text: '도와주세요! 모르는 사람이에요!', btns: [] }); };
  const no = t => { S.odd.said = 1; me.mood('sad'); talk({ name: '나', text: t, btns: [] }); UI.wait(700).then(rescue); }, stuck = () => { me.mood('sad'); walk(o, x0 + 1.12, z0, 1.2, face); say('옳지, 착하구나. 그럼 저쪽으로…', []); UI.wait(800).then(rescue); };
  const hush = () => B('(어떡하지…)', stuck, 'ans');
  UI.wait(500).then(() => { if (S.at !== 'chat' || Game.S !== S) return; me.mood('wow'); }); say(pick(S, LURE[l]), [B('괜찮아요. 제가 할 거예요!', () => { S.odd.said = 1; me.mood('think'); walk(o, x0 + 1.25, z0, 1.2, face); say(pick(S, COAX), [B('싫어요! 안 가요!', () => no('싫어요! 안 가요! 모르는 사람은 안 따라가요!'), 'ans'), B('도와주세요!', shout, 'ans')]); }, 'ans'), B('도와주세요!', shout, 'ans'), hush()]);
  // 어른들이 달려와 사이를 막아선다
  function rescue() {
    if (S.at !== 'chat' || Game.S !== S) return; big('잠깐! 거기 누구세요?'); Sound.fx('bark'); const pg = Folk.get('pig'), bo = Folk.get('boss'), sh = Folk.get('sheep'), dog = Folk.get('dog'); Village.put(pg, x0 - 4.4, z0 + .5, PI / 2); Village.put(bo, x0 - 5.4, z0 - .7, PI / 2); Village.put(sh, x0 - 4.8, z0 - .3, PI / 2); for (const a of [pg, bo, sh]) a.mood('sad'); o.mood('wow'); const tl = UI.tall(); walk(o, x0 + (tl ? 2.05 : 2.35), z0, 2.4, face); mv.at(-1).a.yaw = -1.2;
    walk(pg, x0 + 1.05, z0 + .3, 7, () => { pg.yaw = 1.3; pg.up = 1; }); walk(bo, x0 + .72, z0 - .75, 7, () => { bo.yaw = 1.25; bo.hop(); }); walk(sh, x0 - (tl ? .72 : 1.0), z0 - (tl ? .5 : .15), 6, () => { sh.yaw = 1.0; }); if (S.dog) { dog.yaw = 1.4; dog.hop(); dog.mood('think'); } Cam.to({ c: [x0 + (tl ? .66 : .55), 1.0, z0], w: tl ? 4.2 : 5.6, h: 2.5, pitch: .17 }, { rate: 5 }); UI.wait(300).then(() => { if (S.at === 'chat') me.mood('wow'); });
    talk({ name: NAME.pig, text: '처음 보는 사람이 왜 우리 마을 아이를 데려가려고 해요? <b>수상한 사람이다!</b>', btns: [B('아주머니!', flee, 'main')] });
  }
  function flee() { big(''); Sound.fx('boom'); o.mood('sad'); walk(o, x0 > 34 ? x0 + 5.4 : x0 + 11, z0 + .4, 8.5, () => { o.root.visible = false; }); const pg = Folk.get('pig'), bo = Folk.get('boss'); bo.nod(); talk({ name: NAME.boss, text: '“어, 어이쿠!” 도망가 버렸네! 경찰에 알려야겠다. 경찰은 <b>몇 번</b>이더라?', btns: mix(S, ['112', '119', '114']).map(n => B(n, () => police(n), 'ans')) }); }
  function police(n) { const y = n === '112', bo = Folk.get('boss'), pg = Folk.get('pig'); Sound.fx(y ? 'good' : 'miss'); y ? me.hop() : me.mood('think'); bo.nod(); Learn.got(S, 'safe'); talk({ name: NAME.boss, text: y ? '맞다, <b>112!</b> 바로 알릴게. 무서운 일이 생기면 누구나 112에 전화할 수 있단다. 다친 데는 없니?' : (n === '119' ? '119는 <b>불이 났거나 다쳤을 때</b> 부르는 번호란다. ' : '114는 <b>전화번호를 물어보는</b> 번호란다. ') + '경찰은 <b>112!</b> 바로 알릴게. 다친 데는 없니?', btns: [B('네, 괜찮아요', () => { pg.up = 0; for (const a of [pg, Folk.get('sheep'), bo]) a.mood('smile'); pg.yaw = -1.0; bo.yaw = -.9; me.mood('smile'); me.yaw = .5; big(''); teach(); }, 'main')] }); }
  function teach() { talk({ name: NAME.sheep, text: (S.odd.said ? '싫다고 크게 말하다니 정말 <b>씩씩하구나!</b> ' : '무서우면 말이 안 나올 수도 있어. <b>네 잘못이 아니란다.</b> ') + '모르는 사람은 착해 보여도 따라가지 말고, 소리치면서 우리한테 달려오렴.', btns: [B('네, 알겠어요!', () => { spend(S, 5); S.esc = 1; me.mood('joy'); Sound.fx('good'); talk({ name: NAME.pig, text: l ? '집 앞까지 아줌마가 같이 가 줄게. 자, 가자!' : '가게까지 아줌마가 같이 가 줄게. 자, 가자!', btns: [B('고맙습니다!', () => { for (const id of ['boss', 'sheep']) { const a = Folk.get(id); a.up = 0; a.mood(id === 'sheep' ? 'joy' : 'smile'); } o.root.visible = false; Folk.get('sheep').root.position.x = was; Folk.get('pig').mood('joy'); done(S, goal); }, 'main')] }); }, 'main', '5분')] }); }
}
const big = s => { const b = $('.big'); b && b.remove(); if (s) $('#scene').append(E(`<div class="big" data-side="t">${s}</div>`)); };
window.Chat = { done, plan, ready, meet, stranger, leg, NAME, TOPIC, walk, halt };
}
