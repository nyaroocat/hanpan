// 화면: 그리는 기계, 카메라, 3D 물건 위에 얹는 단추, 한 장씩 넘기기
{
const { T, V, cl, lerp, U } = K, cv = document.getElementById('gl');
let R = null; try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { document.documentElement.classList.add('nogl'); }
const phone = matchMedia('(pointer:coarse)').matches; let W = 1, H = 1, ratio = Math.min(devicePixelRatio || 1, phone ? 1.75 : 2), env = null;
if (R) { R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.setPixelRatio(ratio); env = K.envMap(R); }
const cam = new T.PerspectiveCamera(30, 1, .3, 160);
// 자리마다 무대 하나씩. 해 하나, 하늘빛 하나
const stage = (o = {}) => { const s = new T.Scene(), sun = new T.DirectionalLight('#fff', o.sun == null ? .74 : o.sun), hemi = new T.HemisphereLight(o.sky || '#eaf6ff', o.earth || '#d9b98c', o.hemi == null ? .44 : o.hemi), r = o.r || 9; s.environment = env; sun.color.set(o.sunC || '#fff0d2'); sun.castShadow = true; sun.shadow.mapSize.setScalar(phone ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 50 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .028; sun.shadow.radius = 4; s.add(sun, sun.target, hemi); s.sun = sun; s.hemi = hemi; s.dir = V(...(o.dir || [5, 11, 7])); s.aim = (x, y, z) => { sun.target.position.set(x, y, z); sun.position.set(x + s.dir.x, y + s.dir.y, z + s.dir.z); }; s.aim(0, 0, 0); s.background = new T.Color(o.bg || '#bfe6f2'); s.live = new Set(); return s; };
let now = null;
// 글 칸이 가리지 않는 빈 자리. 말 칸은 줄 수에 따라 키가 바뀌는데, 그때마다 화면이 오르내리면 어지러우니 한 장면에서는 가장 컸던 키를 지킨다
let talkT = 1e9;
const free = () => { const f = { l: 10, t: 8, r: W - 10, b: H - 8 }; document.querySelectorAll('[data-side]').forEach(e => { if (e.hidden || !e.getClientRects().length) return; const q = e.getBoundingClientRect(), s = e.dataset.side; if (!q.width || !q.height) return; if (s === 't') f.t = Math.max(f.t, q.bottom + 6); if (s === 'b') f.b = Math.min(f.b, (e.id === 'talk' ? talkT = Math.min(talkT, q.top) : q.top) - 6); if (s === 'l') f.l = Math.max(f.l, q.right + 8); if (s === 'r') f.r = Math.min(f.r, q.left - 8); }); if (f.r - f.l < 120) { f.l = 10; f.r = W - 10; } if (f.b - f.t < 100) f.t = Math.max(8, f.b - 100); return f; };
// 카메라. 목표는 함수로 두어 화면 크기가 바뀌어도 늘 맞는다
const C = { p: V(0, 2, 8), l: V(0, 1, 0), ox: 0, oy: 0 }; let goal = null, rate = 5, snapN = 0;
const Cam = {
  // 가운데 c, 너비 w, 높이 h인 것이 빈 자리에 꽉 차게. yaw/pitch는 보는 방향
  fit: q => () => { const f = q.full ? { l: 0, t: 0, r: W, b: H } : free(), fw = f.r - f.l, fh = f.b - f.t, tn = Math.tan(cam.fov * Math.PI / 360), c = typeof q.c === 'function' ? q.c() : q.c, s = Math.min(fw / q.w, fh / q.h, q.max || 1e9), d = Math.max(q.near || 0, H / (2 * tn * s)), y = q.yaw || 0, p = q.pitch || 0; return { p: V(c[0] + Math.sin(y) * Math.cos(p) * d, c[1] + Math.sin(p) * d, c[2] + Math.cos(y) * Math.cos(p) * d), l: V(...c), ox: W / 2 - (f.l + f.r) / 2, oy: H / 2 - (f.t + f.b) / 2 }; },
  to(g, o = {}) { talkT = 1e9; goal = typeof g === 'function' ? g : Cam.fit(g); rate = o.rate || 5; if (o.snap) snapN = 2; }, snap() { snapN = 2; }, get cam() { return cam; }, C,
};
const aimCam = dt => { if (goal) { const g = goal(), k = snapN > 0 ? 1 : 1 - Math.exp(-dt * rate); if (snapN > 0) snapN--; C.p.lerp(g.p, k); C.l.lerp(g.l, k); C.ox = lerp(C.ox, g.ox, k); C.oy = lerp(C.oy, g.oy, k); } cam.position.copy(C.p); cam.lookAt(C.l); cam.setViewOffset(W, H, C.ox, C.oy, W, H); cam.updateMatrixWorld(); };
// 땅이 둥글게 휘는 만큼 화면 자리도 맞춘다
const pv = V(), up = V(), px = (x, y, z, bend) => { pv.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); if (U.bend.value) { const b = Math.max(0, -pv.z - 9); up.set(0, 1, 0).transformDirection(cam.matrixWorldInverse); pv.addScaledVector(up, -b * b * .005); } const z0 = pv.z; pv.applyMatrix4(cam.projectionMatrix); return [(pv.x + 1) / 2 * W, (1 - pv.y) / 2 * H, z0]; };
// 3D 위에 얹는 진짜 단추들 (글쇠와 화면 읽기도 함께 된다)
const hot = document.getElementById('hot'); let hots = [];
const place = h => { const b = h.box, v = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < 8; i++) { const q = px(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z, 0); v[0] = Math.min(v[0], q[0]); v[1] = Math.min(v[1], q[1]); v[2] = Math.max(v[2], q[0]); v[3] = Math.max(v[3], q[1]); } const s = h.el.style, p = h.pad || 0; let w = v[2] - v[0] + p * 2, k = v[3] - v[1] + p * 2; const m = h.min || 0; s.left = (v[0] + v[2] - Math.max(w, m)) / 2 + 'px'; s.top = (v[1] + v[3] - Math.max(k, m)) / 2 + 'px'; s.width = Math.max(w, m) + 'px'; s.height = Math.max(k, m) + 'px'; };
const Hot = { set(a) { hots = a.filter(Boolean); hot.replaceChildren(...hots.map(h => h.el)); lay(); }, add(h) { hots.push(h); hot.append(h.el); lay(); }, clear() { Hot.set([]); }, get list() { return hots; } }, lay = () => { if (hots.length) for (const h of hots) { if (h.at) h.box = h.at(); place(h); } };
const boxAt = (c, w, h, d = .1) => new T.Box3(V(c[0] - w / 2, c[1] - h / 2, c[2] - d / 2), V(c[0] + w / 2, c[1] + h / 2, c[2] + d / 2));
const size = () => { W = innerWidth; H = innerHeight; cam.aspect = W / H; cam.updateProjectionMatrix(); if (R) R.setSize(W, H, false); }; size(); addEventListener('resize', () => { size(); snapN = 2; talkT = 1e9; });
// 누른 자리의 땅 (y=0)
const ground = (x, y) => { const a = V(((x) / W) * 2 - 1, 1 - (y / H) * 2, .5).unproject(cam), d = a.sub(cam.position).normalize(); let t = d.y < -.02 ? -cam.position.y / d.y : 40; for (let i = 0; i < 4; i++) { const q = cam.position.clone().addScaledVector(d, t), z = -q.clone().applyMatrix4(cam.matrixWorldInverse).z, b = Math.max(0, z - 9); t = d.y < -.02 ? (-cam.position.y - b * b * .005) / d.y : 40; t = cl(t, 1, 60); } return cam.position.clone().addScaledVector(d, t); };
const fns = new Set(); let slow = 0, cnt = 0, lt = 0, paused = false;
// 화면 전체에 씌우는 효과는 없다: 선이 떨리거나 결이 미끄러지면 멀미가 난다. 무늬는 모두 물건에 붙어 있다
let rt = null; const quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { C: { value: null }, D: { value: null }, px: { value: new T.Vector2() }, nf: { value: new T.Vector2() }, w: { value: 2 }, ink: { value: new T.Vector3(.10,.06,.075) } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;uniform sampler2D C,D;uniform vec2 px,nf;uniform float w;uniform vec3 ink;
// 깊이의 역수는 평평한 면에서 고르게 변하므로, 양옆을 더해 가운데를 빼면 꺾인 자리만 남는다
float iz(vec2 p){float z=texture2D(D,p).x*2.-1.;return (nf.y+nf.x-z*(nf.y-nf.x))/(2.*nf.x*nf.y);}
void main(){vec4 c=texture2D(C,u);float o=iz(u),k=0.,z=1./o;float r=w*clamp(9./z,.55,1.25);
for(int i=0;i<8;i++){float a=float(i)*.3927;vec2 d=vec2(cos(a),sin(a))*px*r;float l=(iz(u+d)+iz(u-d)-2.*o)/o;k+=smoothstep(.008,.017,abs(l));d*=.5;l=(iz(u+d)+iz(u-d)-2.*o)/o;k+=smoothstep(.008,.017,abs(l));}
k=smoothstep(1.2,4.6,k)*smoothstep(60.,30.,z);vec3 s=mix(c.rgb*12.92,1.055*pow(max(c.rgb,vec3(.0001)),vec3(1./2.4))-.055,step(.0031308,c.rgb));gl_FragColor=vec4(mix(s,ink,k),1.);}` })), qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad); const bs = new T.Vector2();
const paint = s => { U.lit.value = s.lit || 1; U.key.value = s.key || .72; R.getDrawingBufferSize(bs); if (!rt || rt.width !== bs.x || rt.height !== bs.y) { if (rt) { rt.depthTexture.dispose(); rt.dispose(); } rt = new T.WebGLRenderTarget(bs.x, bs.y, { samples: 4, encoding: T.sRGBEncoding, depthTexture: new T.DepthTexture(bs.x, bs.y, T.UnsignedIntType) }); } const q = quad.material.uniforms; R.setRenderTarget(rt); R.render(s, cam); q.C.value = rt.texture; q.D.value = rt.depthTexture; q.px.value.set(1 / bs.x, 1 / bs.y); q.nf.value.set(cam.near, cam.far); q.w.value = Math.max(1.5, bs.y / 800 * 1.9); R.setRenderTarget(null); R.render(qs, qc); };
const frame = dt => { U.time.value += dt; if (now) for (const a of now.live) a.update(dt); aimCam(dt); if (now && now.tick) now.tick(dt); lay(); if (R && now) paint(now); };
const Loop = { add: f => fns.add(f), del: f => fns.delete(f), step(dt) { for (const f of [...fns]) f(dt); frame(dt); }, get paused() { return paused; }, set paused(v) { paused = v; } };
const raf = t => { requestAnimationFrame(raf); const real = (t - lt) / 1000 || 0, dt = Math.min(.05, real); lt = t; if (paused || !R) return; Loop.step(dt); /* 느린 기계에서는 화면 촘촘함을 낮춘다 */ if (real < .5) { cnt++; slow += real; if (cnt === 40) { if (slow / cnt > .0215 && ratio > .85) { ratio = Math.max(.85, ratio * .8); R.setPixelRatio(ratio); size(); } cnt = slow = 0; } } }; requestAnimationFrame(raf);
Items.init(R);
window.Loop = Loop; window.Hot = Hot; window.Cam = Cam;
window.View = { R, cam, paint, env, stage, free, px, boxAt, ground, get W() { return W; }, get H() { return H; }, show(s) { now = s; U.bend.value = s.bend ? 1 : 0; snapN = 2; }, get now() { return now; }, frame, shot(w, h) { const oc = cam.clone(); const c = document.createElement('canvas'); c.width = w; c.height = h; return { oc, c }; } };
}
