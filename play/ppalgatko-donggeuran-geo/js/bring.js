// "엄마, 이거 맞아?" 물건을 들고 가서 물어보기 (유치원 모드)
{
const { E, B, $, talk, hud, MARK } = UI, { ITEM, GROUP, BRAND, J, cnt } = Data;
const drop = me => { if (me.prop) { me.prop.parent && me.prop.parent.remove(me.prop); me.prop = null; } me.carry = 0; me.hand && me.hand.forEach(h => { h.visible = true; }); }, hold = (me, id, br) => { drop(me); const o = Items.one(id, br); o.scale.setScalar(1.05); o.position.set(0, -1.12, .92); me.body.add(o); me.prop = o; me.carry = 1; me.hold = 0; me.hand.forEach(h => { h.visible = false; }); };
const eat = it => it.sec === 'live' ? '써' : '먹어', two = (S, r) => { S.t += Plan.TIME.bring; S.big = 1; S.asks = (S.asks || 0) + 1; hud(S); };
// 엄마의 대답. q는 사 온 개수(집 물건이면 없음)
function reply(S, id, br, q) {
  const T = S.P.T, it = ITEM[id], i = T.findIndex(t => t.id === id), g = T.findIndex(t => ITEM[t.id].g === it.g);
  if (i >= 0) { const t = T[i], n = S.note[i]; n.dim = false; n.ok = 1; if (t.brand && br !== t.brand) return { m: 'm', swap: 1, text: `응, ${J(it.n, '은/는')} 맞아! 그런데 우리 집은 <b>${BRAND[t.brand].n}</b> 걸 ${eat(it)}. 이건 ${BRAND[br].n} 거네.` }; if (q != null && q < t.q) return { m: 'm', text: `맞아, 그거야! 그런데 <b>${cnt(t.q, id)}</b> 부탁했는데 ${cnt(q, id)}만 샀네.` }; if (q != null) return { m: 'y', text: q > t.q ? '맞아, 바로 그거야! 조금 많이 사 왔지만 괜찮아.' : '그래, <b>딱 맞아!</b> 아주 잘 사 왔네.' }; return { m: 'y', text: `그래, <b>맞아!</b> 바로 그거야. ${it.n} ${cnt(t.q, id)}!${t.brand ? ` 회사도 이거랑 똑같이 <b>${BRAND[t.brand].n}</b> 걸로.` : ''}` }; }
  if (g >= 0) { const t = T[g], n = S.note[g], w = ITEM[t.id]; n.dim = false; n.no = [...new Set([...(n.no || []), id])]; if (n.no.length > 1) { n.hint = w.h; return { m: 'x', swap: 1, text: `아니, 그건 ${J(it.n, '이잖아/잖아')}. 왜 그거 있잖아, <b>${w.h}</b>!` }; } return { m: 'x', swap: 1, text: `아니야, 그건 ${J(it.n, '이잖아/잖아')}. 비슷한데, <b>${GROUP[it.g].d}</b>가 하나 더 있잖아.`.replace('거</b>가', '게</b>') }; }
  return { m: 'm', swap: 1, text: q != null ? `어머, ${J(it.n, '은/는')} 부탁하지 않았는데? 도로 갖다 드려도 돼.` : `${J(it.n, '은/는')} 오늘 안 사도 된단다.` };
}
// 들고 가서 묻고 대답을 듣는다. btns(대답)로 다음 단추를 정한다
function carry(S, { mom, me }, h, q, btns, say) {
  const at = S.at; two(S); hold(me, h.id, h.brand); me.mood('smile'); me.nod(); mom.think = 0; mom.mood('wow'); talk({ name: '나', text: '엄마, 이거 맞아?', btns: [] });
  UI.wait(950).then(() => { if (Game.S !== S || S.at !== at) return; const r = reply(S, h.id, h.brand, q); mom.mood(r.m === 'y' ? 'joy' : r.m === 'm' ? 'think' : 'smile'); r.m === 'y' ? (me.mood('joy'), me.hop()) : me.mood(r.m === 'x' ? 'wow' : 'think'); mom.nod(); Sound.fx(r.m === 'y' ? 'good' : 'miss'); say && say(r); talk({ name: '엄마', text: r.text, pic: MARK[r.m].replace('class="mk"', 'class="mk bigmk"'), btns: btns(r) }); });
}
// 집에 있는, 엄마 말과 닮은 것들
const alike = (S, g) => Object.values(S.P.home).flat().filter(h => ITEM[h.id].g === g), chip = (h, fn, s) => B(Items.thumb(h.id, h.brand) + ITEM[h.id].n, fn, 'sky', s);
window.Bring = { carry, reply, drop, hold, alike, chip };
}
