// 포장지 그림: 지어낸 회사 여섯의 얼굴과 무늬, 물건 이름표. 모두 화판에 그려 3D 물건에 붙인다
{
const { tex, pic, flat, mixH, TAU, PI } = K, { ITEM, BRAND } = Data, INK = '#3a2a2a', PAPER = '#fffaf0';
const S = (d, c, w = 1.8) => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`, F = (d, c) => `<path d="${d}" fill="${c}"/>`, L = (d, w = 2) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const el = (x, y, a, b = a) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0z`, poly = p => 'M' + p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z';
const eyes = (x, y, d, w, r = 2) => F(el(x - d, y, r), INK) + (w ? L(`M${x + d - 2.6} ${y + .6}q2.6 -3 5.2 0`, 1.8) : F(el(x + d, y, r), INK));
// 진짜 회사는 두 눈을 뜨고, 닮은꼴은 한쪽 눈을 감았다
const FACE = {
  dochi: w => { const p = []; for (let i = 0; i <= 18; i++) { const a = PI * (1.12 - i / 18 * 1.24), r = i % 2 ? 17 : 11.5; p.push([Math.cos(a) * r, -Math.sin(a) * r + 1]); } return S(poly([...p, [10, 9], [-10, 9]]), '#8a5a3c') + S(el(0, 5, 10.5, 8.5), '#ffe3bd') + eyes(0, 3.5, 4.5, w, 1.7) + F(el(0, 7.5, 2.2), INK); },
  owl: w => S('M-14 -13L-6 -9.5Q0 -11 6 -9.5L14 -13Q17 6 9 13Q0 17 -9 13Q-17 6 -14 -13Z', '#9a6a3c') + S(el(-5.8, -.5, 5.8), '#fff', 1.5) + S(el(5.8, -.5, 5.8), '#fff', 1.5) + eyes(0, -.5, 5.5, w, 2.4) + S('M-2.5 5L2.5 5L0 9.5Z', '#ffb21a', 1.4),
  otter: w => S(el(-10.5, -8.5, 3.6), '#8a5a3c', 1.6) + S(el(10.5, -8.5, 3.6), '#8a5a3c', 1.6) + S(el(0, 0, 14.5, 13), '#8a5a3c') + F(el(0, 5, 9, 6.5), '#ffe3bd') + eyes(0, -2.5, 6, w, 1.9) + S(el(0, 2.2, 3, 2.1), INK, 1) + L('M-6 6L-15 5M-6 8L-14 10M6 6L15 5M6 8L14 10M0 4.5v3', 1.2),
  fox: w => S('M-15 -14L-6 -9Q0 -10.5 6 -9L15 -14Q17 0 8 8L0 14L-8 8Q-17 0 -15 -14Z', '#f07a1e') + F('M-13.4 1Q-6 1 0 12.500L-8 7Z', '#fff') + F('M13.4 1Q6 1 0 12.500L8 7Z', '#fff') + eyes(0, -1.5, 5.8, w, 1.9) + F(el(0, 11.8, 2.3), INK),
  snail: w => S('M-15 12Q-16 5 -9 5L8 5L8 -4Q12 -8 15 -2Q17 12 8 12Z', '#ffe3bd') + S(el(-3, -2, 11), '#e8578f') + L('M-3 -2q3 -3.5 5 0q1 5 -5 5.5q-7 -.5 -6.5 -7q1.5 -6.5 8 -6', 1.7) + L('M10 -5L8.5 -12M13.5 -4.5L15 -11', 1.6) + F(el(8.5, -12.5, 2), INK) + (w ? L('M13 -11.5q2 -2.5 4 0', 1.7) : F(el(15, -11.5, 2), INK)),
  octo: w => S('M-12 6Q-15 -15 0 -15Q15 -15 12 6Q16 8 14 13Q9 14 8 10Q6 15 2.5 14Q0 13 0 10Q-1 14 -4 14Q-8 14 -8 10Q-10 14 -14 13Q-16 8 -12 6Z', '#ff7a66') + eyes(0, -3, 5, w, 1.9) + S(el(0, 3, 2.6, 2.2), PAPER, 1.3),
};
const svgFace = b => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-21 -21 42 42" width="256" height="256">${FACE[BRAND[b].fake || b](!!BRAND[b].fake)}</svg>`, IMG = {};
const ready = () => Promise.all([...Object.keys(BRAND).map(b => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = 'data:image/svg+xml,' + encodeURIComponent(svgFace(b)); IMG[b] = i; })), fonts()]);
const SIGNS = '알록달록 문구점오락실모퉁이 가게전화우리 집콩떡이네빨갛고동그란거텅끝!0123456789,원 싸게오늘만낮잠쉬는열림뽑기야옹밥마요주방세제검은콩콘휴지과일대작전점초시작요리공책채소냉장고먹을거리살림살이계산대';
const fonts = () => { const s = [...new Set(SIGNS + Object.values(ITEM).map(i => i.n).join('') + Object.values(BRAND).map(b => b.n).join(''))].join(''), f = document.fonts; return f ? Promise.race([Promise.all([f.load('40px Jua', s), f.load('700 40px Gaegu', s + (window.Diary ? Diary.chars : ''))]), new Promise(r => setTimeout(r, 5000))]).catch(() => 0) : 0; };
// 글자. w보다 길면 줄인다
const txt = (x, s, px, py, z, c, o = {}) => { x.font = `${o.b || ''} ${z}px ${o.f || 'Jua'},sans-serif`; const m = x.measureText(s).width; if (o.w && m > o.w) { z *= o.w / m; x.font = `${o.b || ''} ${z}px ${o.f || 'Jua'},sans-serif`; } x.textAlign = o.a || 'center'; x.textBaseline = 'middle'; if (o.s) { x.strokeStyle = o.s; x.lineWidth = o.sw || z * .22; x.lineJoin = 'round'; x.strokeText(s, px, py + z * .06); } x.fillStyle = c; x.fillText(s, px, py + z * .06); };
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
const seal = (x, b, cx, cy, r) => { x.fillStyle = PAPER; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.strokeStyle = BRAND[b].c; x.lineWidth = r * .1; x.stroke(); const q = r * .82; IMG[b].complete && IMG[b].width && x.drawImage(IMG[b], cx - q, cy - q, q * 2, q * 2); };
// 회사마다 다른 띠 무늬
const band = (x, b, X, Y, w, h) => { const c = BRAND[b], k = c.fake || b, n = Math.max(3, Math.round(w / h / .95)), u = w / n; x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.fillStyle = c.s; x.fillRect(X, Y, w, h); x.fillStyle = c.c; for (let i = 0; i < n; i++) { const a = X + i * u, m = a + u / 2, q = Y + h / 2; x.beginPath(); if (k === 'dochi') { x.moveTo(a, Y + h); x.lineTo(m, Y + h * .1); x.lineTo(a + u, Y + h); } else if (k === 'owl') { for (let j = 0; j < 8; j++) { const g = j * PI / 4, r = j % 2 ? h * .18 : h * .46; x[j ? 'lineTo' : 'moveTo'](m + Math.cos(g) * r, q + Math.sin(g) * r); } } else if (k === 'otter') { x.moveTo(a, Y + h); x.quadraticCurveTo(m, Y - h * .7, a + u, Y + h); } else if (k === 'fox') { x.moveTo(a, Y + h); x.lineTo(a + u * .5, Y); x.lineTo(a + u, Y); x.lineTo(a + u * .5, Y + h); } else if (k === 'snail') { x.arc(m, q, h * .36, 0, TAU); x.moveTo(m + h * .16, q); x.arc(m, q, h * .16, 0, TAU, true); } else { x.arc(m - u * .18, q, h * .3, 0, TAU); x.moveTo(m + u * .42, q + h * .12); x.arc(m + u * .28, q + h * .12, h * .14, 0, TAU); } x.closePath(); x.fill('evenodd'); } x.restore(); };
const TX = {}, once = (k, f) => TX[k] || (TX[k] = f());
// 감는 이름표 (병, 깡통, 팩): 얼굴 위, 이름 가운데, 회사 아래
const wrap = (b, n, o = {}) => once(`w${b}${n}`, () => tex(o.w || 256, o.h || 256, (x, w, h) => { const c = BRAND[b]; x.fillStyle = PAPER; x.fillRect(0, 0, w, h); x.fillStyle = c.c; x.fillRect(0, 0, w, h * .055); const wide = w / h > 1.25 && !o.mid;
  if (wide) { band(x, b, 0, h * .8, w, h * .2); seal(x, b, h * .43, h * .43, h * .34); txt(x, n, h * .84 + (w - h * .84) / 2, h * .33, h * .36, INK, { w: w - h * .95 }); txt(x, c.n, h * .84 + (w - h * .84) / 2, h * .63, h * .19, c.c, { w: w - h * .95 }); }
  else { band(x, b, 0, h * .87, w, h * .13); seal(x, b, w / 2, h * .29, Math.min(w * .3, h * .215)); txt(x, n, w / 2, h * .61, h * .2, INK, { w: w * .92 }); txt(x, c.n, w / 2, h * .775, h * .115, c.c, { w: w * .86 }); } }));
// 봉지나 상자 앞면 전체
const front = (b, n, col, draw, o = {}) => once(`f${b}${n}`, () => tex(o.w || 288, o.h || 384, (x, w, h) => { const c = BRAND[b], ink = o.ink || '#fff'; x.fillStyle = col; x.fillRect(0, 0, w, h); draw && draw(x, w, h, c); band(x, b, 0, h * (o.by || .9), w, h * .06); const t = o.t || .19; seal(x, b, w * .24, h * t, w * .175); txt(x, c.n, w * .69, h * t, h * .078, ink, { w: w * .5, s: o.st }); txt(x, n, w / 2, h * (o.ny || .42), h * .15, ink, { w: w * .86, s: o.st || INK, sw: h * .026 }); }));
// 간판
const sign = (s, w, h, bg, ink, o = {}) => once(`s${s}${w}${bg}`, () => tex(w, h, x => { x.fillStyle = bg; x.fillRect(0, 0, w, h); o.draw && o.draw(x, w, h); txt(x, s, w / 2, h * (o.y || .5), h * (o.z || .62), ink, { w: w * .9, s: o.s, sw: o.sw }); }));
// 별 모양 딱지
const burst = s => once('b' + s, () => tex(160, 160, x => { x.translate(80, 80); x.beginPath(); for (let i = 0; i < 22; i++) { const a = i * TAU / 22, r = i % 2 ? 60 : 77; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fillStyle = s === '텅!' ? '#e5483b' : '#ffc83d'; x.fill(); txt(x, s, 0, 0, 66, s === '텅!' ? '#fff' : INK); }));
window.Label = { ready, wrap, front, sign, burst, txt, rr, seal, band, svgFace, INK, PAPER, once, IMG };
}
