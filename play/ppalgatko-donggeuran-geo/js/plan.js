// 한 판 짜기: 엄마의 부탁, 집 안 물건, 가게 진열, 값, 가진 돈. 짠 뒤에는 꼭 스스로 풀어 본다
(root => {
const D = root.Data || require('./data.js'), { ITEM, GROUP, BRAND, REAL, DISH, PLACE, CASH } = D;
const rng = s => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// 시간표(분). 다섯 시에 나서서 일곱 시가 저녁. 놀다 가도 될 만큼 넉넉하다
const TIME = { dinner: 120, bring: 2, walk: 10, shop: 5, look: 2, dog: 8, play: 12, paper: 5, arcade: 12, call: 5, road: 2, sort: 3 };
const sum = p => CASH.reduce((s, c) => s + c * (p[c] || 0), 0);
const coins = n => { const o = {}; for (const c of CASH) { const k = Math.floor(n / c); if (k) o[c] = k; n -= k * c; } return o; };

function draft(seed, mode) {
  const R = rng(seed), hard = mode === 'hard', pick = a => a[Math.floor(R() * a.length)], mix = a => { a = a.slice(); for (let i = a.length; i-- > 1;) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, int = (a, b) => a + Math.floor(R() * (b - a + 1));
  const n = hard ? 4 : 3, T = [];
  // 1. 오늘 저녁거리. 어려움에서는 셋에 둘은 재료 하나가 빠져 있다
  const dk = pick(Object.keys(DISH)), dish = { id: dk, need: DISH[dk].need.slice(), ready: DISH[dk].need.slice(), miss: null };
  if (R() < (hard ? .68 : .4)) { dish.miss = pick(dish.need); dish.ready = dish.need.filter(i => i !== dish.miss); T.push({ id: dish.miss, via: 'recipe', at: 'kitchen' }); }
  // 2. 나머지 부탁. 묶음이 겹치지 않고, 도마에 이미 있는 것은 부탁하지 않는다
  const used = new Set(T.map(t => ITEM[t.id].g)), raws = () => T.filter(t => ITEM[t.id].raw).length;
  for (const g of mix(Object.keys(GROUP))) {
    if (T.length >= n) break; if (used.has(g)) continue;
    const c = GROUP[g].of.filter(i => !dish.ready.includes(i)); if (!c.length) continue;
    const id = pick(c); if (ITEM[id].raw && raws() >= (hard ? 2 : 1)) continue;
    if (!ITEM[id].raw && T.length - raws() >= n - 1) continue;
    used.add(g); T.push({ id, via: 'spent', at: ITEM[id].at });
  }
  if (T.length < n) return null;
  // 3. 우리 집이 쓰는 회사
  const fav = {}; for (const i in ITEM) if (!ITEM[i].raw) fav[i] = pick(REAL);
  for (const t of T) { const it = ITEM[t.id]; t.brand = it.raw ? null : fav[t.id]; t.q = it.raw && it.p < 1500 ? int(1, hard ? 4 : 3) : R() < .2 && it.p < 3000 ? 2 : 1; }
  const order = mix(T);
  // 4. 집 안: 부탁받은 것은 거의 다 떨어졌고, 닮은 것들은 넉넉하거나 아예 없다
  const home = { fridge: [], kitchen: [], table: [], bath: [] }, has = new Set(dish.need), put = (id, st) => { const p = ITEM[id].at; if (home[p].length >= PLACE[p].cap || has.has(id)) return; has.add(id); home[p].push({ id, brand: fav[id] || null, st }); };
  for (const t of T) if (t.via === 'spent') put(t.id, 'spent');
  for (const t of T) for (const m of mix(GROUP[ITEM[t.id].g].of)) if (m !== t.id && R() < (hard ? .72 : .5)) put(m, 'full');
  const rest = mix(Object.keys(ITEM).filter(i => !used.has(ITEM[i].g)));
  if (hard) { const d = rest.find(i => !has.has(i)); if (d) put(d, 'spent'); }        // 떨어졌지만 오늘은 부탁하지 않은 것
  for (const i of rest) { const p = ITEM[i].at; if (home[p].length < (p === 'fridge' ? 6 : p === 'kitchen' ? 4 : 4)) put(i, 'full'); }
  for (const p in home) home[p] = mix(home[p]);
  // 5. 가게: 묶음 속 물건은 모두 있고, 회사 것은 여러 가지
  const shop = { veg: [], cold: [], dry: [], live: [] }, rate = {}, cut = (x, u = 50) => Math.max(u, Math.round(x / u) * u);
  for (const b of REAL) rate[b] = .84 + R() * .36;
  const kinds = new Set(), stock = (id, bs) => {
    if (kinds.has(id)) return; kinds.add(id); const it = ITEM[id], day = .85 + R() * .35, seen = new Set();
    for (const b of bs) { let p = cut(it.p * day * (b ? (BRAND[b].fake ? rate[BRAND[b].fake] * .82 : rate[b]) : 1)); while (seen.has(p)) p += 50; seen.add(p); shop[it.sec].push({ k: id + (b ? '.' + b : ''), id, brand: b, price: p }); }
  };
  const others = (b, k) => mix(REAL.filter(x => x !== b)).slice(0, k);
  const twin = hard ? pick(T.filter(t => t.brand)) : null;
  for (const t of T) stock(t.id, t.brand ? mix(t === twin ? [t.brand, t.brand + '2', ...others(t.brand, 1)] : [t.brand, ...others(t.brand, hard ? 2 : 1)]) : [null]);
  for (const t of T) for (const m of GROUP[ITEM[t.id].g].of) stock(m, ITEM[m].raw ? [null] : mix(others(null, hard ? 2 : 1)));
  for (const i of mix(Object.keys(ITEM))) { const s = ITEM[i].sec, L = shop[s].length; if (L < (s === 'veg' ? 9 : 8)) stock(i, ITEM[i].raw ? [null] : mix(others(null, R() < .5 ? 2 : 1))); }
  for (const s in shop) { const ks = mix([...new Set(shop[s].map(x => x.id))]); shop[s] = ks.flatMap(k => shop[s].filter(x => x.id === k)); }
  // 오늘만 싸게: 부탁받은 물건의 다른 회사 것에 붙어 눈길을 끈다
  if (R() < .65) { const t = pick(T.filter(t => t.brand)), c = t && shop[ITEM[t.id].sec].filter(x => x.id === t.id && x.brand !== t.brand); if (c && c.length) { const x = pick(c); x.was = x.price; x.price = cut(x.price * .6); } }
  // 6. 엄마가 준 돈: 늘 모자라지 않는다
  const cost = T.reduce((s, t) => s + t.q * shop[ITEM[t.id].sec].find(x => x.id === t.id && x.brand === t.brand).price, 0), style = pick(['bills', 'big', 'coins', 'mix']); let money;
  if (style === 'big') { const u = cost > 5000 ? 10000 : 5000; money = { [u]: Math.ceil(cost / u) }; }
  else if (style === 'bills') money = coins((Math.ceil(cost / 1000) + int(0, 2)) * 1000);
  else {
    let m = cost + int(style === 'coins' ? 0 : 4, style === 'coins' ? 14 : 40) * 50, c = Math.min(m, style === 'coins' ? 4000 + m % 1000 : 1500 + m % 1000); c -= (m - c) % 1000 ? -((m - c) % 1000) : 0; money = coins(m - c);
    const add = (k, q) => { if (q > 0) money[k] = (money[k] || 0) + q; }; const f = Math.floor(c / 500) - (c >= 1000 ? 1 : 0); add(500, f); c -= f * 500; const h = Math.floor(c / 100); add(100, h); c -= h * 100; add(50, c / 50);
  }
  const pocket = int(8, 20) * 100;
  // 7. 어려움에서는 할아버지가 거스름돈을 가끔 잘못 센다
  const slip = hard && R() < .6 ? { d: pick([-1000, -500, -100, 500, 1000]) } : null;
  // 8. 놀이터 친구가 해 주는 말
  const tt = hard ? pick(T) : pick(T.filter(t => t.brand)), tip = { id: tt.id, brand: tt.brand, kind: hard ? 'what' : 'brand' };
  return { seed, mode, T: order, dish, home, shop, money, cost, pocket, slip, tip };
}
// 집에서 본 것만 가지고 풀어 보기. 부탁 한 줄마다 답이 딱 하나여야 한다
function solve(P) {
  const seen = [], short = new Set(), brand = {};
  for (const p in P.home) for (const h of P.home[p]) { seen.push(h); if (h.st === 'spent') short.add(h.id); if (h.brand) brand[h.id] = h.brand; }
  for (const i of P.dish.need) if (!P.dish.ready.includes(i)) short.add(i);
  return P.T.map(t => { const c = P.mode === 'hard' ? GROUP[ITEM[t.id].g].of.filter(i => short.has(i)) : [t.id]; return { c, id: c.length === 1 ? c[0] : null, brand: c.length === 1 ? brand[c[0]] || null : null, q: t.q }; });
}
function check(P) {
  const bad = [], all = Object.values(P.shop).flat(), A = solve(P); let cost = 0;
  A.forEach((a, i) => { const t = P.T[i];
    if (a.id !== t.id) bad.push(`답이 하나가 아님 ${t.id}: ${a.c}`); if (a.brand !== t.brand) bad.push(`회사를 알 수 없음 ${t.id}`);
    const s = all.filter(x => x.id === t.id && x.brand === t.brand); if (s.length !== 1) bad.push(`가게에 없음 ${t.id}`); else cost += s[0].price * t.q;
    if (P.mode === 'hard' && GROUP[ITEM[t.id].g].of.some(m => !all.some(x => x.id === m))) bad.push(`헷갈릴 후보가 가게에 없음 ${t.id}`);
    if (t.brand && all.filter(x => x.id === t.id).length < 2) bad.push(`회사가 하나뿐 ${t.id}`); });
  if (cost !== P.cost) bad.push('값 계산'); if (sum(P.money) < cost) bad.push('돈이 모자람');
  if (new Set(P.T.map(t => ITEM[t.id].g)).size !== P.T.length) bad.push('묶음이 겹침');
  if (new Set(all.map(x => x.k)).size !== all.length) bad.push('진열이 겹침');
  for (const s in P.shop) if (P.shop[s].length < 5) bad.push('진열대가 빔 ' + s);
  for (const p in P.home) if (P.home[p].length < 3 || P.home[p].length > PLACE[p].cap) bad.push('집이 비거나 넘침 ' + p);
  for (const x of all) if (!(x.price > 0) || x.price % 50) bad.push('이상한 값 ' + x.k);
  if (Object.values(P.money).some(v => !Number.isInteger(v) || v < 1)) bad.push('이상한 돈'); if (CASH.reduce((s, c) => s + (P.money[c] || 0), 0) > 24) bad.push('돈이 너무 많은 조각');
  if (TIME.walk * 2 + TIME.shop > TIME.dinner) bad.push('시간');
  return bad;
}
function make(seed, mode) { for (let i = 0; i < 400; i++) { const P = draft((seed + i * 7919) >>> 0, mode); if (P && !check(P).length) { P.seed0 = seed; P.tries = i + 1; return P; } } throw Error('판을 짜지 못함 ' + seed); }
root.Plan = { make, draft, solve, check, sum, coins, TIME, rng };
if (typeof module !== 'undefined') module.exports = root.Plan;
})(typeof window !== 'undefined' ? window : globalThis);
