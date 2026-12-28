// 물건, 회사, 엄마가 하는 말, 저녁거리. 그림은 art.js에 있다.
(root => {
// raw: 회사 없이 낱개로 파는 것. at: 집에서 두는 곳. sec: 가게 진열대. h: 전화로 물어보면 엄마가 덧붙이는 말
const ITEM = {
  apple: { n: '사과', u: '개', p: 1200, at: 'table', sec: 'veg', raw: 1, h: '껍질을 돌돌 깎아 먹는 거' },
  tomato: { n: '토마토', u: '개', p: 800, at: 'fridge', sec: 'veg', raw: 1, h: '꼭지가 초록 별처럼 생긴 거' },
  pome: { n: '석류', u: '개', p: 2900, at: 'table', sec: 'veg', raw: 1, h: '쪼개면 빨간 알이 와르르 나오는 거' },
  banana: { n: '바나나', u: '송이', p: 3400, at: 'table', sec: 'veg', raw: 1, h: '원숭이가 좋아하는 거' },
  corn: { n: '옥수수', u: '개', p: 1300, at: 'table', sec: 'veg', raw: 1, h: '알이 줄줄이 박혀 있는 거' },
  cuke: { n: '오이', u: '개', p: 900, at: 'fridge', sec: 'veg', raw: 1, h: '오돌토돌하고 아삭한 거' },
  zuke: { n: '애호박', u: '개', p: 1700, at: 'fridge', sec: 'veg', raw: 1, h: '동글동글 썰어서 전 부쳐 먹는 거' },
  scallion: { n: '대파', u: '단', p: 2400, at: 'fridge', sec: 'veg', raw: 1, h: '밑동은 하얗고 뿌리가 달린 거' },
  onion: { n: '양파', u: '개', p: 700, at: 'kitchen', sec: 'veg', raw: 1, h: '까면 눈물이 나는 거' },
  garlic: { n: '마늘', u: '통', p: 600, at: 'kitchen', sec: 'veg', raw: 1, h: '여러 쪽으로 쪼개지는 거' },
  egg: { n: '달걀', u: '줄', p: 3600, at: 'fridge', sec: 'cold', raw: 1, h: '닭이 낳은 거' },
  potato: { n: '감자', u: '개', p: 600, at: 'kitchen', sec: 'veg', raw: 1, h: '포슬포슬 쪄서 소금 찍어 먹는 거' },
  spud: { n: '고구마', u: '개', p: 900, at: 'kitchen', sec: 'veg', raw: 1, h: '겨울에 구워 먹는 달콤한 거' },
  carrot: { n: '당근', u: '개', p: 850, at: 'fridge', sec: 'veg', raw: 1, h: '토끼가 좋아하는 거' },
  milk: { n: '우유', u: '팩', p: 2600, at: 'fridge', sec: 'cold', h: '젖소가 주는 거' },
  yogurt: { n: '요구르트', u: '줄', p: 1500, at: 'fridge', sec: 'cold', h: '조그만 병이 나란히 붙은 거' },
  soymilk: { n: '두유', u: '팩', p: 1300, at: 'fridge', sec: 'cold', h: '콩으로 만든 거' },
  tofu: { n: '두부', u: '모', p: 1800, at: 'fridge', sec: 'cold', h: '찌개에 퐁당 넣는 말랑한 거' },
  radish: { n: '단무지', u: '봉지', p: 1900, at: 'fridge', sec: 'cold', h: '김밥에 넣는 새콤한 거' },
  cola: { n: '콜라', u: '병', p: 1900, at: 'fridge', sec: 'cold', h: '마시면 코가 찡한 거' },
  cider: { n: '사이다', u: '병', p: 1800, at: 'fridge', sec: 'cold', h: '투명한데 마시면 톡 쏘는 거' },
  soy: { n: '간장', u: '병', p: 3900, at: 'kitchen', sec: 'dry', h: '만두 찍어 먹는 짭짤한 거' },
  salt: { n: '소금', u: '봉지', p: 1600, at: 'kitchen', sec: 'dry', h: '달걀 찍어 먹는 짠 거' },
  sugar: { n: '설탕', u: '봉지', p: 2300, at: 'kitchen', sec: 'dry', h: '달고나 만드는 거' },
  flour: { n: '밀가루', u: '봉지', p: 2200, at: 'kitchen', sec: 'dry', h: '물에 풀어서 부침개 만드는 거' },
  ketchup: { n: '케첩', u: '통', p: 2700, at: 'fridge', sec: 'dry', h: '달걀말이에 뿌리는 빨간 거' },
  mayo: { n: '마요네즈', u: '통', p: 3100, at: 'fridge', sec: 'dry', h: '샐러드에 넣는 하얀 거' },
  tuna: { n: '참치', u: '캔', p: 2400, at: 'kitchen', sec: 'dry', h: '바닷물고기가 들어 있는 거' },
  corncan: { n: '콘 통조림', u: '캔', p: 1700, at: 'kitchen', sec: 'dry', h: '노란 알갱이가 가득 든 거' },
  cat: { n: '고양이 밥', u: '캔', p: 1500, at: 'kitchen', sec: 'dry', h: '골목 야옹이 주는 거' },
  gochu: { n: '고추장', u: '통', p: 4800, at: 'fridge', sec: 'dry', h: '떡볶이에 넣는 매운 거' },
  jam: { n: '딸기잼', u: '병', p: 3700, at: 'table', sec: 'dry', h: '식빵에 발라 먹는 달콤한 거' },
  sauce: { n: '토마토소스', u: '병', p: 3500, at: 'kitchen', sec: 'dry', h: '피자랑 스파게티에 바르는 거' },
  ramen: { n: '라면', u: '봉지', p: 950, at: 'kitchen', sec: 'dry', h: '꼬불꼬불한 거' },
  noodle: { n: '국수', u: '봉지', p: 2100, at: 'kitchen', sec: 'dry', h: '잔칫날 먹는 하얗고 가는 거' },
  spag: { n: '스파게티', u: '봉지', p: 2600, at: 'kitchen', sec: 'dry', h: '포크로 돌돌 말아 먹는 거' },
  glass: { n: '당면', u: '봉지', p: 2900, at: 'kitchen', sec: 'dry', h: '잡채 만드는 거' },
  gim: { n: '김', u: '봉지', p: 1400, at: 'table', sec: 'dry', h: '까맣고 밥 싸 먹는 거' },
  chip: { n: '감자칩', u: '봉지', p: 1500, at: 'table', sec: 'dry', h: '봉지 뜯으면 바람이 푸슉 나오는 거' },
  cereal: { n: '시리얼', u: '상자', p: 4900, at: 'table', sec: 'dry', h: '아침에 우유에 말아 먹는 거' },
  soap: { n: '비누', u: '개', p: 1200, at: 'bath', sec: 'live', h: '손 씻을 때 문지르는 거' },
  tissue: { n: '갑휴지', u: '상자', p: 1900, at: 'table', sec: 'live', h: '코 풀 때 한 장씩 뽑는 거' },
  bean: { n: '검은콩 샴푸', u: '통', p: 6900, at: 'bath', sec: 'live', h: '아빠 머리 감는 거' },
  det: { n: '가루세제', u: '상자', p: 5900, at: 'bath', sec: 'live', h: '빨래할 때 넣는 거' },
  tooth: { n: '치약', u: '개', p: 2300, at: 'bath', sec: 'live', h: '이 닦을 때 쓰는 거' },
  roll: { n: '두루마리 휴지', u: '묶음', p: 5900, at: 'bath', sec: 'live', h: '화장실에 걸어 두는 거' },
  towel: { n: '키친타월', u: '묶음', p: 3900, at: 'kitchen', sec: 'live', h: '프라이팬 기름 닦는 거' },
  foil: { n: '은박지', u: '개', p: 2600, at: 'kitchen', sec: 'live', h: '김밥 쌀 때 쓰는 반짝이는 거' },
  shampoo: { n: '샴푸', u: '통', p: 6200, at: 'bath', sec: 'live', h: '네 머리 감겨 주는 거' },
  dish: { n: '주방 세제', u: '통', p: 3200, at: 'kitchen', sec: 'live', h: '그릇 닦는 거' },
};
// 엄마가 생김새로만 말하는 묶음. 묶음끼리는 물건이 겹치지 않는다
const GROUP = {
  red: { d: '빨갛고 동그란 거', of: ['apple', 'tomato', 'pome'] },
  wsq: { d: '하얗고 네모난 거', of: ['tofu', 'soap', 'tissue'] },
  ylo: { d: '노랗고 길쭉한 거', of: ['banana', 'corn', 'radish'] },
  grn: { d: '초록색이고 길쭉한 거', of: ['cuke', 'zuke', 'scallion'] },
  blk: { d: '까만 물이 든 병', of: ['soy', 'cola', 'bean'] },
  pow: { d: '하얀 가루', of: ['salt', 'sugar', 'flour', 'det'] },
  sqz: { d: '꾹 짜서 쓰는 거', of: ['tooth', 'ketchup', 'mayo'] },
  can: { d: '동그란 깡통에 든 거', of: ['tuna', 'corncan', 'cat'] },
  rol: { d: '돌돌 말린 거', of: ['roll', 'towel', 'foil'] },
  wrd: { d: '하얗고 동글동글한 거', of: ['egg', 'onion', 'garlic'] },
  rjr: { d: '뚜껑 열면 새빨간 거', of: ['gochu', 'jam', 'sauce'] },
  wdr: { d: '뽀얗고 마시는 거', of: ['milk', 'yogurt', 'soymilk'] },
  dig: { d: '땅속에서 캐는 거', of: ['potato', 'spud', 'carrot'] },
  slp: { d: '후루룩 먹는 거', of: ['ramen', 'noodle', 'spag', 'glass'] },
  bub: { d: '거품이 나는 거', of: ['shampoo', 'dish', 'cider'] },
  crs: { d: '바삭바삭한 거', of: ['gim', 'chip', 'cereal'] },
};
for (const g in GROUP) for (const i of GROUP[g].of) ITEM[i].g = g;
// 지어낸 회사 여섯. f: 어려움에 섞여 있는 닮은꼴 이름
const BRAND = {
  dochi: { n: '도치상회', a: '고슴도치', c: '#e2502c', s: '#ffd9a8', f: '도지상회' },
  owl: { n: '부엉당', a: '부엉이', c: '#2d5fd0', s: '#ffe06a', f: '부영당' },
  otter: { n: '수달나라', a: '수달', c: '#0f978c', s: '#ffc2cf', f: '수달나리' },
  fox: { n: '여우비', a: '여우', c: '#f0a010', s: '#fff1c0', f: '어우비' },
  snail: { n: '달팽이네', a: '달팽이', c: '#7a4fb8', s: '#cdeb9a', f: '달맹이네' },
  octo: { n: '문어발', a: '문어', c: '#e8578f', s: '#bfe6f5', f: '문어밥' },
};
const REAL = Object.keys(BRAND);
for (const b of REAL) BRAND[b + '2'] = { ...BRAND[b], n: BRAND[b].f, fake: b };
// 저녁거리. 요리 공책에 재료가 그려져 있고, 도마에 없는 것이 사 올 것이다
const DISH = {
  curry: { n: '카레', c: '#e0a021', need: ['potato', 'carrot', 'onion'] },
  stew: { n: '된장찌개', c: '#b97a3a', need: ['zuke', 'potato', 'scallion'] },
  roll: { n: '달걀말이', c: '#ffd84f', need: ['egg', 'carrot', 'scallion'] },
  salad: { n: '오이무침', c: '#8cc152', need: ['cuke', 'onion', 'garlic'] },
  pasta: { n: '토마토 국수', c: '#e2502c', need: ['tomato', 'garlic', 'zuke'] },
  fry: { n: '볶음밥', c: '#f3c55b', need: ['egg', 'carrot', 'onion'] },
  soup: { n: '고구마 수프', c: '#eab765', need: ['spud', 'onion', 'corn'] },
};
const PLACE = { fridge: { n: '냉장고', cap: 7 }, kitchen: { n: '부엌', cap: 6 }, table: { n: '식탁', cap: 5 }, bath: { n: '욕실', cap: 5 } };
const SEC = { veg: { n: '채소·과일' }, cold: { n: '냉장고' }, dry: { n: '먹을거리' }, live: { n: '살림살이' } };
const CASH = [10000, 5000, 1000, 500, 100, 50];
const NUM = ['영', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
const jong = w => { const c = w.trim().slice(-1).charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 ? c % 28 : 0; };
// 조사 붙이기: J('사과','을/를') → '사과를'
const J = (w, p) => { const [a, b] = p.split('/'), k = jong(w); return w + (a === '으로' ? (k && k !== 8 ? a : b) : k ? a : b); };
const won = n => n.toLocaleString('en-US') + '원', cnt = (q, id) => (NUM[q] || q) + ' ' + ITEM[id].u;
root.Data = { ITEM, GROUP, BRAND, REAL, DISH, PLACE, SEC, CASH, NUM, J, won, cnt };
if (typeof module !== 'undefined') module.exports = root.Data;
})(typeof window !== 'undefined' ? window : globalThis);
