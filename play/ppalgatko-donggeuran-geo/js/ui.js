// 화면 글: 말 칸, 덮는 창, 위쪽 줄, 쪽지, 돈 그림, 글쇠로 옮겨 다니기
{
const $ = s => document.querySelector(s), { ITEM, GROUP, BRAND, CASH, won, cnt } = Data;
const E = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const B = (label, fn, cls = '', small) => { const b = E(`<button type="button" class="b ${cls}">${label}${small ? ` <small>${small}</small>` : ''}</button>`); b.onclick = () => { Sound.start(); Sound.fx('tap'); fn && fn(b); }; return b; };
let byKey = false; const tall = () => matchMedia('(max-aspect-ratio:1/1)').matches, low = () => !tall() && innerHeight <= 520;
const focus = e => e && e.focus({ preventScroll: true, focusVisible: byKey });
const scene = (...n) => { const s = $('#scene'); s.replaceChildren(...n.flat().filter(Boolean)); return s; };
// 글자가 한 자씩 나타난다 (글은 처음부터 다 들어 있다)
const ink = h => { let i = 0; const st = 16; return h.replace(/(<[^>]+>)|([^<]+)/g, (m, tag, t) => tag || [...t].map(c => c === ' ' ? ' ' : `<span class="c" style="animation-delay:${Math.min(i++ * st, 900)}ms">${c}</span>`).join('')); };
const VOICE = { 엄마: ['mom', 1.12], 나: ['me', 1.5], '염소 할아버지': ['gramp', .7], 연두: ['pal', 1.6], '문구점 토끼': ['clerk', 1.3], '오락실 곰': ['boss', .62], 콩떡이: ['dog', 1.8], '돼지 아주머니': ['pig', .9], '양 아주머니': ['sheep', 1.25], '오리 뒤뚱이': ['duck', 1.7], '처음 보는 아저씨': ['odd', .55], '판다 아저씨': ['panda', .75] }; let said = '';
function talk(o) {
  const t = $('#talk'); t.hidden = !o; if (!o) { said = ''; return t.replaceChildren(); }
  const key = (o.name || '') + o.text, fresh = key !== said; said = key; const d = E(`<div class="lb tk ${o.name ? 'nm' : ''} ${o.pic ? 'pic' : ''}">${o.name ? `<b>${o.name}</b>` : ''}${o.pic || ''}<div class="say">${fresh && !UI.quick ? ink(o.text) : o.text}</div><div class="btns"></div></div>`); d.lastChild.append(...(o.btns || []).filter(Boolean)); if (!d.lastChild.children.length) d.lastChild.remove(); t.replaceChildren(d);
  if (fresh && o.name && VOICE[o.name]) { const n = o.text.replace(/<[^>]+>/g, '').length; Sound.say && Sound.say(VOICE[o.name][1], n); const a = Folk.LIVE[VOICE[o.name][0]]; if (a) a.talk(Math.min(1.8, .3 + n * .035)); }
  if (o.focus !== false) focus(t.querySelector('.main') || t.querySelector('.b'));
}
let back = [];
function over(n, onx) { const o = $('#over'); back = [o.hidden ? document.activeElement : back[0], onx]; o.hidden = false; o.replaceChildren(n); $('#app').inert = true; focus(n.querySelector('.main') || n.querySelector('.x') || n.querySelector('button')); }
function shut() { const o = $('#over'); if (o.hidden) return; o.hidden = true; o.replaceChildren(); $('#app').inert = false; const w = back[0]; if (w && w.isConnected) focus(w); }
const pan = (title, cls, onx) => { const p = E(`<section class="lb pan ${cls || ''}" role="dialog" aria-label="${title}"><header><h2>${title}</h2></header><div class="body"></div></section>`); if (onx) { const x = B('닫기', onx, 'sky x'); p.firstChild.append(x); } return p; };
const foot = (p, s, btns) => { let f = p.querySelector('footer'); if (!f) { f = E('<footer></footer>'); p.append(f); } f.replaceChildren(...(s ? [E(`<p>${s}</p>`)] : [])); if (btns) { const b = E('<div class="btns"></div>'); b.append(...btns); f.append(b); } };
let tt = 0; const toast = (s, ms = 2200) => { const t = $('#toast'); t.textContent = s; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), ms); };
const hm = t => { const m = Math.floor(t + 1e-6), h = 5 + Math.floor(m / 60), k = m % 60; return [`${h}시${k ? ' ' + k + '분' : ''}`, `${h}:${String(k).padStart(2, '0')}`]; };
const clock = min => { const h = 17 + min / 60; return `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#fff" stroke="#4a3230" stroke-width="3"/><path d="M20 6v2M20 32v2M6 20h2M32 20h2" stroke="#4a3230" stroke-width="2" stroke-linecap="round"/><path d="M20 20V12" stroke="#4a3230" stroke-width="3.4" stroke-linecap="round" transform="rotate(${h * 30} 20 20)"/><path d="M20 20V8.5" stroke="#e5483b" stroke-width="2.6" stroke-linecap="round" transform="rotate(${min % 60 * 6} 20 20)"/></svg>`; };
let last = {};
function hud(S) {
  const h = $('#hud'); if (!S) { h.hidden = true; last = {}; return; } h.hidden = false; const m = Plan.sum(S.purse), [a, b] = hm(S.t), key = [a, m, S.pocket, S.asked, Sound.on, tall()].join(); if (last.key === key) return;
  const chip = (id, cls, s) => `<div class="chip ${cls} ${last[id] !== undefined && last[id] !== s ? 'bump' : ''}">${s}</div>`, late = S.t > Plan.TIME.dinner + .001;
  const c = `${clock(S.t)}<span>${tall() ? b : a}</span><small class="long">${late ? '저녁이 지났다' : '저녁은 7시'}</small>`, d = `<small>${tall() ? '엄마' : '엄마 돈'}</small>${won(m)}`, e = `<small>${tall() ? '나' : '내 용돈'}</small>${won(S.pocket)}`;
  h.innerHTML = chip('c', late ? 'late' : '', c) + '<span class="sp"></span>' + (S.asked ? chip('d', 'won', d) + chip('e', 'won', e) : ''); last = { key, c: last.key && S.big ? c + ' ' : c, d, e }; S.big = 0;
  const s = E(`<button type="button" class="ico" aria-label="소리 ${Sound.on ? '끄기' : '켜기'}">${Wax.img(Sound.on ? 'on' : 'off')}</button>`); s.onclick = () => { Sound.set(!Sound.on); Game.save.mute = !Sound.on; Game.keep(); toast(Sound.on ? '소리를 켰어요' : '소리를 껐어요'); hud(S); }; h.append(s);
  const q = E(`<button type="button" class="ico" aria-label="그만하고 처음으로">${Wax.img('out')}</button>`); q.onclick = () => Game.quit(); h.append(q);
}
// 쪽지 한 장. 쉬움은 이름, 어려움은 엄마가 한 말 그대로
const HOW = ['', '하나', '두 개', '세 개', '네 개'];
const line = (S, i) => { const t = S.P.T[i], n = S.note[i], hard = S.mode === 'hard'; return n.dim ? '<span class="smear" role="img" aria-label="번져서 읽을 수 없다"></span>' : `<span>${hard ? GROUP[ITEM[t.id].g].d : ITEM[t.id].n}${n.ok && hard ? `<small class="yes">${Items.thumb(t.id, t.brand)}${ITEM[t.id].n}!</small>` : n.hint ? `<small>${n.hint}</small>` : n.no ? `<small class="no">${n.no.map(i => ITEM[i].n).join(', ')} 아님</small>` : ''}</span><em>${hard ? HOW[t.q] : cnt(t.q, t.id)}</em>`; };
const memo = (S, n = 9) => `<div class="memo"><h3>엄마 심부름</h3><ol>${S.P.T.slice(0, n).map((t, i) => `<li>${line(S, i)}</li>`).join('')}</ol>${n >= S.P.T.length ? `<p>회사가 있는 건 우리 집에서 쓰던 걸로!${S.tip ? '<br>연두가 한 말: ' + S.tip : ''}</p>` : ''}</div>`;
function pin(S) { const old = $('#pin'); if (old) old.remove(); const small = tall() || innerWidth < 760, d = E(`<div id="pin" class="${small ? 'btn' : ''}"></div>`); if (small) d.append(B('쪽지', () => showMemo(S), 'sun')); else { d.innerHTML = memo(S); } const m = $('#map'); m ? m.after(d) : $('#scene').prepend(d); }
const showMemo = S => { const p = pan('쪽지', 'xs', shut); p.querySelector('.body').innerHTML = `<div style="padding:14px 4px 6px">${memo(S)}</div>`; Sound.fx('paper'); over(p, shut); };
// 돈. 그림은 모두 지어낸 것
const MON = { 10000: ['#8fca86', '#5d9a56'], 5000: ['#f2b26b', '#c07f35'], 1000: ['#8fc0e8', '#5a8fbd'], 500: ['#f6d36a', '#c99a25'], 100: ['#dfe3ea', '#a3abb8'], 50: ['#e3ab78', '#b0733f'] };
const cash = v => { const [c, d] = MON[v]; if (v >= 1000) return `<svg class="bill" viewBox="0 0 106 50" aria-hidden="true"><rect x="1.500" y="1.500" width="103" height="47" rx="6" fill="${c}" stroke="${d}" stroke-width="3"/><rect x="7" y="7" width="92" height="36" rx="3" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.500"/><g fill="#fff"><circle cx="24" cy="27" r="7.500"/><circle cx="15.500" cy="19.500" r="3.400"/><circle cx="21" cy="15.500" r="3.600"/><circle cx="27.500" cy="15.500" r="3.600"/><circle cx="33" cy="19.500" r="3.400"/></g><text x="67" y="33" font-size="22" text-anchor="middle" fill="#4a3230" font-family="Jua,sans-serif">${{ 10000: '만원', 5000: '오천원', 1000: '천원' }[v]}</text></svg>`; return `<svg class="coin c${v}" viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="25" fill="${c}" stroke="${d}" stroke-width="3.500"/><circle cx="27" cy="27" r="19.500" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.600"/><text x="27" y="33.500" font-size="18" text-anchor="middle" fill="#4a3230" font-family="Jua,sans-serif">${v}</text></svg>`; };
const coins = o => CASH.filter(v => o[v]).map(v => Array(o[v]).fill(cash(v)).join('')).join('');
const MODE = { easy: '초등학생', hard: '유치원' };
const MARK = { y: '<svg class="mk" viewBox="0 0 40 40" aria-label="맞음"><circle cx="20" cy="20" r="18" fill="#5aa46a"/><path d="M11 21l6 6 12-13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>', m: '<svg class="mk" viewBox="0 0 40 40" aria-label="아쉬움"><path d="M20 3L38 35H2Z" fill="#ffcb47" stroke="#ffcb47" stroke-width="4" stroke-linejoin="round"/><path d="M20 14v10M20 30v.4" stroke="#4a3230" stroke-width="4.500" stroke-linecap="round"/></svg>', x: '<svg class="mk" viewBox="0 0 40 40" aria-label="다름"><circle cx="20" cy="20" r="18" fill="#e5483b"/><path d="M13 13l14 14m0-14l-14 14" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>', s: '<svg class="mk" viewBox="0 0 40 40" aria-label="덤 별"><path d="M20 3l5 11 12 1.500-9 8 2.500 12L20 29.500 9.500 35.500l2.500-12-9-8L15 14z" fill="#ffcb47" stroke="#d99b1c" stroke-width="2.500" stroke-linejoin="round"/></svg>' };
// 글쇠: 화살표로 가까운 단추로 옮겨 가고, Esc로 닫는다. 길과 집에서는 걷기가 먼저다
const can = e => (e.offsetParent !== null || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
addEventListener('pointerdown', () => { byKey = false; Sound.start(); }, true);
addEventListener('keydown', e => {
  Sound.start(); if (e.ctrlKey || e.metaKey || e.altKey) return; byKey = true; const o = $('#over'), top = o.hidden ? $('#app') : o;
  if (e.key === 'Escape') { const x = (o.hidden ? $('#app') : o).querySelector('.x,.x2'); if (x) { e.preventDefault(); x.click(); } return; }
  if (e.key.toLowerCase() === 'n' && o.hidden && Game.S && Game.S.asked && /street|shop/.test(Game.S.at)) return showMemo(Game.S);
  if (UI.keys && o.hidden && UI.keys(e)) { e.preventDefault(); return; }
  const v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!v) return; e.preventDefault();
  const all = [...top.querySelectorAll('button:not(:disabled)')].filter(can), a = document.activeElement; if (!all.includes(a)) return focus(top.querySelector('.main') || all[0]);
  const c = r => [r.left + r.width / 2, r.top + r.height / 2], [x, y] = c(a.getBoundingClientRect()); let best = null, bs = 1e9;
  for (const b of all) { if (b === a) continue; const [p, q] = c(b.getBoundingClientRect()), f = (p - x) * v[0] + (q - y) * v[1], s = Math.abs((p - x) * v[1]) + Math.abs((q - y) * v[0]); if (f < 6) continue; const d = f + s * 2.4; if (d < bs) { bs = d; best = b; } }
  if (best) { best.focus({ focusVisible: true }); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
});
const wait = ms => new Promise(r => setTimeout(r, ms * UI.speed));
window.UI = { $, E, B, focus, scene, talk, over, shut, pan, foot, toast, hud, hm, clock, memo, line, pin, showMemo, tall, low, wait, cash, coins, MARK, MODE, HOW, speed: 1, keys: null, quick: false };
}
