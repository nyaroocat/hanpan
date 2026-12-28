// 무대: 그리는 이, 카메라, 해, 시간
{
const { T, V, U, cl, lerp, sm } = K;
const cv = document.querySelector('#gl'); let rn; try { rn = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { document.documentElement.classList.add('nogl'); throw e; }
rn.outputEncoding = T.sRGBEncoding; rn.toneMapping = T.NoToneMapping; rn.shadowMap.enabled = true; rn.shadowMap.type = T.PCFSoftShadowMap; rn.shadowMap.autoUpdate = false; let shN = 0; rn.info.autoReset = true;
const sc = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, .15, 900);
const hemi = new T.HemisphereLight(0xffffff, 0xffffff, .32), sun = new T.DirectionalLight(0xffffff, 1), fire = new T.PointLight(0xff9a4a, 0, 9, 1.6); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); const sh = sun.shadow.camera; sh.left = sh.bottom = -21; sh.right = sh.top = 21; sh.near = 1; sh.far = 120; sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; sun.shadow.radius = 2.2; sc.add(hemi, sun, sun.target, fire);
let dpr = Math.min(devicePixelRatio || 1, 1.5), W = 1, HH = 1, slow = 0, seen = 0, qual = 2;
const size = () => { W = Math.max(1, innerWidth); HH = Math.max(1, innerHeight); rn.setPixelRatio(dpr); rn.setSize(W, HH, false); cam.aspect = W / HH; cam.fov = W < HH ? 50 : 40; cam.updateProjectionMatrix(); }; addEventListener('resize', size); size();
// 어깨 너머 카메라. 스스로 홱 돌지 않고, 흔들리지 않는다
const C = { yaw: 0, pitch: .3, dist: 7.4, at: V(0, 1.2, 34), want: V(0, 1.2, 34), y: null, off: V(), hold: null };
const dir = V();
C.put = snap => { const k = snap ? 1 : 1; dir.set(Math.sin(C.yaw) * Math.cos(C.pitch), Math.sin(C.pitch), Math.cos(C.yaw) * Math.cos(C.pitch)); cam.position.copy(C.at).addScaledVector(dir, C.dist * (W < HH ? 1.22 : 1)); const g = Field.H(cam.position.x, cam.position.z) + .5; if (cam.position.y < g) cam.position.y = g; cam.lookAt(C.at); if (C.off.x || C.off.y) { cam.setViewOffset(W, HH, C.off.x * W, C.off.y * HH, W, HH); } else if (cam.view && cam.view.enabled) cam.clearViewOffset(); };
C.tick = dt => { C.at.x += (C.want.x - C.at.x) * (1 - Math.exp(-dt * 7)); C.at.z += (C.want.z - C.at.z) * (1 - Math.exp(-dt * 7)); C.at.y += (C.want.y - C.at.y) * (1 - Math.exp(-dt * 3)); C.put(); };
C.snap = () => { C.at.copy(C.want); C.put(1); };
const lightAt = p => { const q = 42 / 1536 * 2, x = Math.round(p.x / q) * q, z = Math.round(p.z / q) * q; sun.target.position.set(x, 0, z); sun.position.copy(U.uSun.value).multiplyScalar(60).add(sun.target.position); };
const Loop = { list: [], speed: 1, t: 0, step(dt) { Loop.t += dt; U.uT.value = Loop.t; for (const f of Loop.list) f(dt); View.draw(); }, on: true };
const View = { rn, sc, cam, C, sun, fire, size, lightAt, get W() { return W; }, get H() { return HH; }, get qual() { return qual; },
  draw() { rn.shadowMap.needsUpdate = !(shN++ & 1); rn.render(sc, cam); },
  // 느리면 촘촘함을 스스로 낮춘다
  ease(ms) { if (document.hidden || ms > 400) return; seen++; slow = lerp(slow, ms, .05); if (seen > 70 && slow > 18.5 && dpr > .75) { dpr = Math.max(.75, dpr * .84); seen = 0; size(); if (qual && dpr < 1) { qual--; View.onQual && View.onQual(qual); } } } };
let last = 0; const run = t => { requestAnimationFrame(run); if (!Loop.on) { last = t; return; } const ms = t - last; last = t; if (ms <= 0) return; let d = Math.min(.25, ms / 1000) * Loop.speed; View.ease(ms); while (d > .05) { for (const f of Loop.list) f(.05); Loop.t += .05; d -= .05; } Loop.step(d); }; Loop.run = () => requestAnimationFrame(t => { last = t; run(t); });
const _v = V(); View.at = (x, y, z) => { _v.set(x, y, z).project(cam); return { x: (_v.x + 1) / 2 * W, y: (1 - _v.y) / 2 * HH, on: _v.z < 1 && _v.z > -1 }; };
window.View = View; window.Loop = Loop;
}
