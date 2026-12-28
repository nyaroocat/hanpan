// 한판극장: 포스터를 고르면 그 포스터가 스크린으로 펼쳐지고, 표를 끊으면 게임으로 들어간다
{
const $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)'), el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const n in a) n in e && n !== 'style' ? e[n] = a[n] : e.setAttribute(n, a[n]); e.append(...k); return e; };
const G = window.GAMES, screen = $('#screen'), wall = $('#wall'), now = $('#now'), still = $('#still'), save = navigator.connection && navigator.connection.saveData; let cur = -1, vt = 0, stop = calm.matches || save;
const face = { ink: 'ink', plaque: 'plaque', bubble: 'bubble', scrap: 'scrap', staff: 'staff' };
// scrap: 글자마다 찢은 종이 한 장. staff: 오선 위에 음표처럼 놓인 글자
const name = g => g.theme.face === 'scrap' || g.theme.face === 'staff' ? [...g.name].map(c => c === ' ' ? ' ' : el('i', { ariaHidden: 'true' }, el('b', {}, c))) : [g.name];

G.forEach((g, i) => { const b = el('button', { type: 'button', className: 'po', 'aria-label': g.name, 'aria-pressed': 'false' }, el('img', { src: `art/${g.id}-poster.webp?${g.v}`, alt: '', width: 600, height: 900, decoding: 'async' })); b.onclick = () => i === cur ? $('.ticket').click() : pick(i, b); wall.append(b); });

function pick(i, from) {
  if (i === cur || !G[i]) return; const g = G[i], old = screen.lastElementChild, t = g.theme, root = document.documentElement.style; cur = i;
  root.setProperty('--ground', t.ground); root.setProperty('--ticket', t.ticket); root.setProperty('--on', t.on); $('meta[name=theme-color]').content = t.ground;
  const art = el('div', { className: 'art', style: `--g:${t.ground};--ax:${t.x};--up:${t.up || '0%'}` }), im = el('img', { src: `art/${g.id}-hero.webp?${g.v}`, alt: '', fetchPriority: 'high' }); art.append(im); screen.append(art);
  const done = () => { while (screen.firstElementChild !== art && screen.contains(art)) screen.firstElementChild.remove(); };
  if (old && from && !calm.matches) { const r = from.getBoundingClientRect(), s = screen.getBoundingClientRect(); im.decode().catch(() => { }).then(() => art.animate([{ clipPath: `inset(${r.top - s.top}px ${s.right - r.right}px ${s.bottom - r.bottom}px ${r.left - s.left}px round 3px)` }, { clipPath: 'inset(0 0 0 0 round 0)' }], { duration: 620, easing: 'cubic-bezier(.7,0,.2,1)' }).finished.then(done, done)); } else if (old) done();
  const go = el('a', { className: 'ticket', href: `play/${g.id}/` }, el('b', {}, `${g.name} 시작하기`), el('i', { 'aria-hidden': 'true' }, '입장')); go.onclick = e => { if (e.metaKey || e.ctrlKey || e.shiftKey || calm.matches) return; e.preventDefault(); go.classList.add('torn'); document.body.classList.add('dark'); setTimeout(() => location.href = go.href, 520); };
  now.replaceChildren(el('p', { className: 'tag' }, g.tag), el('h2', { className: face[t.face] || '', ariaLabel: g.name }, ...name(g)), el('p', { className: 'pitch' }, g.pitch), el('dl', {}, ...g.facts.flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, b)])), go, el('p', { className: 'made' }, el('b', {}, '만든 재료'), g.made));
  [...wall.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); if (from) { wall.children[i].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); history.replaceState(null, '', '#' + g.id); }
  clearTimeout(vt); vt = setTimeout(roll, g.linger ? g.linger * 1000 : from ? 1500 : 2200); label();
}
// 그림이 걸린 뒤에 실제 게임 장면이 돌아간다. linger(초)가 있는 게임은 그림이 그만큼 걸려 있고, 장면이 한 번 돌면 다시 그림으로 돌아온다
function roll() { const art = screen.lastElementChild, g = G[cur]; if (stop || !art || document.hidden) return; let v = art.querySelector('video'); if (!v) { v = el('video', { src: `art/${g.id}.mp4?${g.v}`, muted: true, loop: !g.linger, playsInline: true, disablePictureInPicture: true }); v.setAttribute('muted', ''); v.addEventListener('playing', () => { if (!stop) v.classList.add('on'); }); v.addEventListener('ended', () => { v.classList.remove('on'); clearTimeout(vt); vt = setTimeout(() => { if (screen.lastElementChild === art) roll(); }, g.linger * 1000); }); art.append(v); } v.play().catch(() => { }); }
function label() { still.hidden = false; still.textContent = stop ? '장면 움직이기' : '장면 멈추기'; }
still.onclick = () => { stop = !stop; const v = screen.lastElementChild.querySelector('video'); if (stop) { clearTimeout(vt); if (v) v.pause(); } else roll(); label(); };
document.addEventListener('visibilitychange', () => { const v = screen.lastElementChild && screen.lastElementChild.querySelector('video'); if (document.hidden) v && v.pause(); else if (!v || !v.ended) { if (v || !G[cur].linger) roll(); else { clearTimeout(vt); vt = setTimeout(roll, G[cur].linger * 1000); } } });
addEventListener('keydown', e => { if ($('#about').open || e.metaKey || e.ctrlKey || e.altKey) return; const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); const n = (cur + d + G.length) % G.length; pick(n, wall.children[n]); if (wall.contains(document.activeElement)) wall.children[n].focus({ preventScroll: true }); });
$('#info').onclick = () => $('#about').showModal(); $('#about').onclick = e => { if (e.target === e.currentTarget) e.currentTarget.close(); };
$('#share').onclick = async e => { const b = e.currentTarget, u = location.href.split('#')[0] + '#' + G[cur].id; try { if (matchMedia('(pointer:coarse)').matches && navigator.share) { await navigator.share({ title: `${G[cur].name} - 한판극장`, url: u }); return; } await navigator.clipboard.writeText(u); b.textContent = '복사했어요'; } catch (x) { if (x.name === 'AbortError') return; b.textContent = '주소창에서 복사해 주세요'; } setTimeout(() => b.textContent = '주소 복사', 1800); };
const byHash = () => G.findIndex(g => '#' + g.id === decodeURIComponent(location.hash)); addEventListener('hashchange', () => { const i = byHash(); if (i >= 0) pick(i, wall.children[i]); });
// 게임에서 뒤로 돌아왔을 때 불을 다시 켠다
addEventListener('pageshow', () => { document.body.classList.remove('dark'); const t = $('.ticket'); if (t) t.classList.remove('torn'); });
pick(Math.max(0, byHash()));
}
