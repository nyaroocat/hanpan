// 펠트로 만든 단추와 종이 틀: 도톰하게 오린 조각에 실로 박음질. 아홉 칸으로 늘여 쓰는 그림을 만들어 CSS 변수로 넘긴다
{
const { Pen, box, cvs, mixH, wool } = Wax, root = document.documentElement.style, Q = 2, TAU = Math.PI * 2;
const put = (k, c) => root.setProperty('--' + k, `url(${c.toDataURL()})`);
const rr = (x, a, b, w, h, r) => { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
// 모서리 s, 가운데 m(=털 결이 되풀이되는 폭). 가운데는 딱 맞게 되풀이되므로 바늘땀이 늘어나지 않는다
const M = 176;
const stitch = (x, s, m, d, r, p, w, c, on = .56) => { const W = s * 2 + m, n = Math.round(m / p), e = m / n; x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; for (let k = 0; k < 4; k++) { x.save(); x.translate(W / 2, W / 2); x.rotate(k * Math.PI / 2); x.translate(-W / 2, -W / 2); for (let i = 0; i < n; i++) { const a = s + (i + .5 - on / 2) * e; x.beginPath(); x.moveTo(a, d); x.lineTo(a + e * on, d); x.stroke(); } const st = s - d - r, arc = r * Math.PI / 2, L = st * 2 + arc, q = Math.max(1, Math.round(L / e)), at = u => u < st ? [s + m + u, d] : u < st + arc ? [W - d - r + Math.sin((u - st) / r) * r, d + r - Math.cos((u - st) / r) * r] : [W - d, d + r + u - st - arc]; for (let i = 0; i < q; i++) { x.beginPath(); for (let j = 0; j <= 6; j++) { const u = (i + .5 - on / 2 + on * j / 6) * L / q, [a, b] = at(u); j ? x.lineTo(a, b) : x.moveTo(a, b); } x.stroke(); } x.restore(); } };
// s 모서리(그림 점), r 둥글기, d 바늘땀 자리, th 두께
const patch = (k, c, o = {}) => { const s = o.s || 48, W = s * 2 + M, [cv, x] = cvs(W, W), g = o.g == null ? 6 : o.g, r = o.r || 30, th = o.th == null ? 5 : o.th; if (c) { x.save(); x.shadowColor = 'rgba(70,40,25,.32)'; x.shadowBlur = 5; x.shadowOffsetY = 3; x.fillStyle = mixH(c, '#5a2c1c', o.dk || .22); rr(x, g, g, W - g * 2, W - g * 2, r); x.fill(); x.restore(); x.fillStyle = c; rr(x, g, g, W - g * 2, W - g * 2 - th, r); x.fill(); x.save(); x.globalCompositeOperation = 'source-atop'; const p = x.createPattern(wool(M, o.wool || .036), 'repeat'); x.translate(s, s); x.fillStyle = p; x.fillRect(-s, -s, W, W); x.restore(); } if (o.st) stitch(x, s, M, g + (o.d || 11), Math.max(3, r - (o.d || 11)), o.p || 22, o.w || 3.4, o.st); put(k, cv); };
// 단추 (모서리 48)
const btn = (k, c, st, o) => patch(k, c, { s: 48, r: 34, st, d: 10, ...o });
btn('k-white', '#fff8e8', '#e3b878', { dk: .16 }); btn('k-red', '#e2574a', '#ffd9cf'); btn('k-sun', '#ffd163', '#b97a1c'); btn('k-sky', '#c4e4ee', '#5f9db5'); btn('k-leaf', '#77b56c', '#e4f5d8');
// 종이 칸 (모서리 72)
const sheet = (k, c, st, o) => patch(k, c, { s: 72, r: 40, st, d: 16, p: 25, w: 4.4, th: 6, ...o });
sheet('k-pan', '#fffaee', '#e2574a', { dk: .16, r: 46, d: 15 }); sheet('k-chip', '#fffaee', '#d9b083', { dk: .16, r: 56 }); sheet('k-late', '#e2574a', '#ffd9cf', { r: 56 }); sheet('k-tray', '#b98a62', '#f0d8b8'); sheet('k-purse', '#e2574a', '#ffd9cf'); sheet('k-name', '#e2574a', '#ffd9cf', { r: 62, d: 18, w: 5, p: 29 }); sheet('k-ink', '#6a4c42', '#d9bfa8', { r: 62, d: 18, w: 5, p: 29 });
// 테두리만: 고른 것, 지도에서 갈 곳
patch('k-ring', '', { s: 72, r: 58, st: '#f29a1f', g: 0, d: 14, w: 13, p: 44 }); patch('k-goal', '', { s: 72, r: 66, st: '#e2574a', g: 0, d: 8, w: 9, p: 35 });
{ const [c, x] = cvs(96, 96); x.strokeStyle = '#e2cfae'; x.lineWidth = 3; x.strokeRect(1.5, 1.5, 93, 93); put('k-photo', c); }
// 그림일기장: 색연필로 그은 원고지 칸과 테두리, 지우개 자국
const layer = (w, h, under, draw, bite) => { const [c, x] = cvs(w, h, Q), [d, y] = cvs(w, h, Q), kind = 'pencil'; under(new Pen(x, { seed: w + h, kind })); const p = new Pen(y, { seed: w * 3 + h, kind }); draw(p); if (bite) p.bite(bite, .5); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(d, 0, 0); return c; };
put('k-page', layer(300, 220, p => p.fill(box(5, 5, 290, 210, 8), '#fffdf4', { base: 1, a: 0 }), p => p.line(box(9, 9, 282, 202, 6), '#e79a5a', 3, { close: 1, amp: 1.6 }), 'pencil')); put('k-cell', layer(48, 48, () => { }, p => p.line([[-3, 46.5], [51, 46.5]], '#7fb79c', 2, { amp: .7, straight: 1 }).line([[46.5, -3], [46.5, 51]], '#7fb79c', 2, { amp: .7, straight: 1 }), 'pencil')); put('k-fix', layer(48, 48, () => { }, p => p.fill(Wax.oval(24, 24, 17, 13, 10), '#cfc6bb', { base: .3, w: 7, gap: 7, a: .45 }).line([[9, 17], [38, 22], [10, 28], [39, 33]], '#8f857c', 1.6, { a: .7 })));
// 쪽지에 붙인 천 테이프, 아래로 떨어지는 화살표, 여는 화면 바탕
{ const [c, x] = cvs(80, 26, Q); x.fillStyle = '#86cdbd'; rr(x, 2, 2, 76, 22, 3); x.fill(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = x.createPattern(wool(), 'repeat'); x.fillRect(0, 0, 160, 52); x.setLineDash([9, 8]); x.lineWidth = 2.4; x.strokeStyle = '#e4f7f0'; for (const y of [11, 41]) { x.beginPath(); x.moveTo(10, y); x.lineTo(152, y); x.stroke(); } put('k-tape', c); }
{ const [c, x] = cvs(60, 52, Q), T = d => { x.beginPath(); x.moveTo(8 + d, 7 + d * .6); x.lineTo(52 - d, 7 + d * .6); x.lineTo(30, 44 - d * 1.5); x.closePath(); }; x.lineJoin = 'round'; x.shadowColor = 'rgba(70,40,25,.4)'; x.shadowBlur = 5; x.shadowOffsetY = 3; x.fillStyle = x.strokeStyle = '#ffd163'; x.lineWidth = 7; T(0); x.fill(); x.stroke(); x.shadowColor = 'transparent'; x.strokeStyle = '#b97a1c'; x.lineWidth = 1.7; x.setLineDash([4.4, 3.6]); T(2); x.stroke(); put('k-down', c); }
put('k-grain', wool()); put('k-ball', Wax.icon('apple', 168));
window.Skin = { btn, sheet, patch, put };
}
