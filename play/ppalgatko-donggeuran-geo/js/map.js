// 시계 아래 붙는 동네 지도: 글씨 대신 그림. 아기 고양이 얼굴이 지금 있는 곳을 따라 움직인다
{
const { Pen, oval, box, cvs, img, INK } = Wax, W = 316, H = 124, PX = [[-3, 14], [0, 27], [8.6, 66], [16, 104], [21, 130], [25.3, 154], [32.6, 193], [38.6, 230], [43.6, 260], [49, 290], [52, 302]];
const mx = x => { for (let i = 1; i < PX.length; i++) if (x <= PX[i][0]) { const [a, b] = PX[i - 1], [c, d] = PX[i]; return b + (x - a) / (c - a) * (d - b); } return 302; }, ry = X => 92 + Math.sin(X * .026 + .4) * 8, ORDER = ['home', 'play', 'paper', 'dog', 'arcade', 'phone', 'shop'];
let bg = null, el = null, me = null, dog = null, ring = null, key = '';
const paper = () => { const [c, x] = cvs(W, H, 2), p = new Pen(x, { seed: 5 }), [d, y] = cvs(W, H, 2), q = new Pen(y, { seed: 9 });
  p.fill(box(3, 3, W - 6, H - 6, 14), '#fffdf4', { base: 1, a: 0 }); q.fill([[10, 62], [80, 54], [170, 60], [250, 52], [306, 58], [306, 114], [10, 114]], '#b9dd8f', { w: 9, gap: 8, base: .35, a: .75 });
  const R = []; for (let X = 14; X <= 302; X += 16) R.push([X, ry(X)]); const riv = [[134, 46], [127, 70], [134, 94], [127, 116]], rx = mx(43.6); q.line(riv, '#7cc4e0', 13, { amp: 1 }); q.line(R, '#b98a52', 17, { amp: 1.2 }).line(R, '#f3d79c', 12.500, { amp: 1.2 });
  for (const e of [-6, 6]) q.line([[118, ry(118) + e], [144, ry(144) + e]], '#8a5a34', 3); for (let i = 0; i < 4; i++) q.line([[122 + i * 6, ry(130) - 6], [122 + i * 6, ry(130) + 6]], '#a86f40', 2.500); q.line([[rx, 58], [rx, 116]], '#9298a6', 20, { straight: 1 }); for (let i = 0; i < 4; i++) q.line([[rx - 7 + i * 4.7, ry(rx) - 7], [rx - 7 + i * 4.7, ry(rx) + 7]], '#fffdf4', 2.600, { straight: 1 });
  const tree = (X, Y, s) => q.line([[X, Y], [X, Y + 9 * s]], '#8d6540', 3).fill(oval(X, Y - 4 * s, 7 * s, 7 * s, 9), '#5fae5a', { w: 4 }); tree(48, 110, .8); tree(118, 112, .9); tree(206, 111, .8); tree(284, 112, .8); for (const [X, c] of [[82, '#e5695a'], [94, '#ffc93f'], [188, '#ff9ec4'], [236, '#e5695a'], [296, '#ffc93f']]) q.dot(X, 111, 2.800, c);
  q.shape(oval(296, 18, 8, 8), '#ffb92e', '#ef8a2a', 2.500); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; q.line([[296 + Math.cos(a) * 11, 18 + Math.sin(a) * 11], [296 + Math.cos(a) * 15, 18 + Math.sin(a) * 15]], '#ef8a2a', 2, { twice: 0 }); }
  q.line(box(7, 7, W - 14, H - 14, 11), '#8a6552', 3.400, { close: 1, amp: 1.5 }).bite('soft'); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(d, 0, 0); return c.toDataURL(); };
// 놀이터 표지처럼 한 번씩 다녀온 곳에는 작은 동그라미
function make(go) {
  bg = bg || paper(); el = UI.E(`<nav id="map" aria-label="동네 지도" style="background-image:url(${bg})"></nav>`); for (const k of ORDER) { const X = mx(Village.SPOT[k].x), b = UI.E(`<button type="button" data-m="${k}" aria-label="${Village.NM[k]}(으)로 가기">${img(k)}</button>`); b.style.left = X / W * 100 + '%'; b.style.top = (ry(X) - 35) / H * 100 + '%'; b.onclick = () => { Sound.fx('tap'); go(k); }; el.append(b); }
  ring = UI.E('<i class="goal"></i>'); dog = UI.E(`<i class="pt d">${img('dog')}</i>`); me = UI.E(`<i class="pt">${img('me')}</i>`); el.append(ring, dog, me); key = ''; return el;
}
const at = (e, X, Y) => { e.style.left = X / W * 100 + '%'; e.style.top = Y / H * 100 + '%'; };
// 빨간 동그라미는 다음에 갈 곳: 사기 전에는 가게, 사고 나면 집
function tick(S, x) { if (!el || !el.isConnected) return; const X = Math.max(16, Math.min(W - 16, mx(x))), g = S.bought.length && !(S.swap && S.swap.length) ? 'home' : 'shop', k = [Math.round(X * 2), g, S.dog, JSON.stringify(S.did)].join(); if (k === key) return; key = k; at(me, X, ry(X)); dog.hidden = !S.dog; at(dog, X - 17, ry(X) + 3); const G = mx(Village.SPOT[g].x); at(ring, G, ry(G) - 35); for (const b of el.querySelectorAll('button')) b.classList.toggle('did', !!S.did[b.dataset.m]); }
window.Town = { make, tick, mx, ry };
}
