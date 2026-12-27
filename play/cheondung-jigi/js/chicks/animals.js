/* 삐랑이 — 동물 카테고리 (20종): 몸이 그 동물의 색·무늬가 되고, 귀·뿔·꼬리·갈기 같은 특징이 붙음
   부리는 모양 그대로 두고 색만 그 동물 코에 맞춤 (beakColor), 다리 색도 맞춤 (legColor)
   사용: chick.setVariant(PiyakAnimals[i]) */
(function () {
  'use strict';
  const PI = Math.PI;
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const C = n => [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const ang = (d, e) => { const l = Math.hypot(e[0], e[1], e[2]); return Math.acos(Math.max(-1, Math.min(1, (d[0] * e[0] + d[1] * e[1] + d[2] * e[2]) / l))); };
  const EYES = [[-.42, .205, .88], [.42, .205, .88]];
  const eyeAng = d => Math.min(ang(d, EYES[0]), ang(d, EYES[1]));
  // 부리 둘레 (주둥이) 1 → 바깥 0
  const muzzle = (d, r0, r1, y) => sm(r0, r1, ang(d, [0, y == null ? -.12 : y, 1]));
  // 앞 아래 배
  const belly = (d, a, b) => sm(a == null ? .05 : a, .55, d[2]) * sm(b == null ? .2 : b, -.35, d[1]);
  // 포메라니안 털 색: 위는 크림 주황, 얼굴은 크림, 가슴·아래는 연한 회베이지
  const POMC = d => { let c = mix(C(0xf6d2a0), C(0xe49a4c), sm(-.1, .9, d[1]) * sm(.85, .3, d[2] + .2 * d[1]));
    c = mix(c, C(0xd9cdbf), sm(-.05, -.55, d[1]) * sm(-.4, .4, d[2])); return mix(c, C(0xfbead2), sm(.75, .45, ang(d, [0, .05, 1]))); };
  const F = o => Object.assign({ tail: false, noSeam: true, wingLines: false, noFlap: true }, o);
  // 흩어진 얼룩 중심들 (씨앗 고정)
  function spots(seed, n, r0, r1, keep) {
    let a = seed >>> 0 || 1; const R = () => { a ^= a << 13; a ^= a >>> 17; a ^= a << 5; return ((a >>> 0) % 100000) / 100000; };
    const out = [];
    for (let i = 0, g = 0; i < n && g < n * 40; g++) {
      const z = R() * 2 - 1, t = R() * 2 * PI, s = Math.sqrt(1 - z * z), d = [s * Math.cos(t), z, s * Math.sin(t)];
      if (keep && !keep(d)) continue; out.push([d, r0 + (r1 - r0) * R(), R() * 6]); i++;
    }
    return out;
  }
  const inSpots = (d, list, soft) => { let m = 0; for (const [c, r, w] of list) { const a = ang(d, c) + .05 * Math.sin(d[0] * 9 + w) * Math.sin(d[1] * 7 + w); m = Math.max(m, sm(r, r - (soft || .03), a)); } return m; };

  function paint(k, fn, seed, grain, res) {
    return k.tex(512 * (res || 1), 256 * (res || 1), (x, w, hh) => {
      const im = x.createImageData(w, hh), D = im.data, R = k.rng(seed || 1), gn = grain == null ? 8 : grain;
      for (let j = 0; j < hh; j++) {
        const th = PI * (j + .5) / hh, st = Math.sin(th), ct = Math.cos(th);
        for (let i = 0; i < w; i++) {
          const ph = 2 * PI * (i + .5) / w, d = [-Math.cos(ph) * st, ct, Math.sin(ph) * st], c = fn(d, ph), n = (R() - .5) * gn, o = (j * w + i) * 4;
          D[o] = c[0] + n; D[o + 1] = c[1] + n; D[o + 2] = c[2] + n; D[o + 3] = 255;
        }
      }
      x.putImageData(im, 0, 0);
    });
  }

  function A(T, k) {
    const Y = new T.Vector3(0, 1, 0), V = (x, y, z) => new T.Vector3(x, y, z);
    const col = c => c && c.isColor ? c : new T.Color(c);
    // 귀·꼬리처럼 몸의 일부인 것은 몸과 같은 천(재질)으로: 반짝이·반투명·무늬 입힌 것(뿔·엄니·눈 등)은 제외
    const SKIN = o => (o && (o.gloss || (o.opacity != null && o.opacity < 1) || o.map || o.skin === false)) ? o : Object.assign({ skin: true }, o);
    const a = {
      V,
      // 몸 표면 d 에 붙는 자리: 위쪽(y)은 바깥 방향과 하늘 방향을 up 만큼 섞음, 앞(z)은 fwd 쪽
      frame(parent, d, off, up, fwd) {
        const p = k.on(d[0], d[1], d[2], off || 0), n = k.nrm(d[0], d[1], d[2]);
        const yv = n.clone().multiplyScalar(1 - (up || 0)).addScaledVector(Y, up || 0).normalize();
        const zv = (fwd ? V(fwd[0], fwd[1], fwd[2]) : V(0, 0, 1)); zv.addScaledVector(yv, -zv.dot(yv)); if (zv.lengthSq() < 1e-4) zv.set(0, 0, 1); zv.normalize();
        const xv = V(0, 0, 0).crossVectors(yv, zv);
        const g = k.group(); g.position.copy(p); g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xv, yv, zv)); parent.add(g); return g;
      },
      // 꼭짓점 색 입힌 메시: fn(x, y, z) → 색
      vmesh(geo, fn, o) {
        const p = geo.attributes.position, c = [];
        for (let i = 0; i < p.count; i++) { const q = col(fn(p.getX(i), p.getY(i), p.getZ(i))); c.push(q.r, q.g, q.b); }
        geo.setAttribute('color', new T.Float32BufferAttribute(c, 3));
        const m = k.mesh(geo, 0xffffff, o || {}); m.userData.mats.forEach(z => { z.vertexColors = true; z.needsUpdate = true; }); return m;
      },
      lerp(c0, c1, t) { return col(c0).clone().lerp(col(c1), Math.max(0, Math.min(1, t))); },
      // 귀 모양 (y 로 뻗음, 납작): pointy 면 뾰족, 아니면 둥근 반타원
      earGeo(L, W, Tk, pointy) {
        const pts = [], N = 18;
        for (let i = 0; i <= N; i++) { const t = i / N, pv = pointy === true ? 1 : (+pointy || 0), r = pointy === 'oval' ? W * Math.sqrt(Math.max(0, 1 - Math.pow((t - .4) / .6, 2))) : W * ((1 - pv) * Math.sqrt(Math.max(0, 1 - t * t)) + pv * Math.pow(1 - t, .9) * (1 + .3 * Math.sin(PI * t))); pts.push(new T.Vector2(Math.max(r, .002), t * L)); }
        const g = new T.LatheGeometry(pts, 28); g.scale(1, 1, Tk / W); return g;
      },
      // 귀 하나: o = {L, W, T, col, inner, pointy, up, fwd, rx, ry, rz, off, tip(끝 색), tipAt, back(뒷면 색)}
      ear(parent, d, o) {
        const g = a.frame(parent, d, o.off != null ? o.off : -.05, o.up != null ? o.up : .5, o.fwd);
        const pv = k.group(); pv.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); g.add(pv);
        const Tk = o.T || o.W * .38, geo = a.earGeo(o.L, o.W, Tk, o.pointy);
        const m = (o.tip != null || o.back != null) ? a.vmesh(geo, (x, y, z) => { let c = col(o.col); if (o.back != null && z < -Tk * .2) c = col(o.back); if (o.tip != null) c = a.lerp(c, o.tip, sm(o.tipAt || .6, (o.tipAt || .6) + .08, y / o.L)); return c; }, SKIN(o.mo || {})) : k.mesh(geo, o.col, SKIN(o.mo || {}));
        pv.add(m);
        if (o.inner != null) { const n = k.mesh(a.earGeo(o.L * .78, o.W * .6, Tk * .45, o.pointy), o.inner, SKIN({ line: false })); n.position.set(0, o.L * .07, Tk * .62); pv.add(n); }
        return pv;
      },
      // 굵기·색이 바뀌는 관: rad(t), cf(t) → 색, 두 끝은 공으로 막음
      tube(parent, pts, rad, cf, o) {
        const cv = new T.CatmullRomCurve3(pts), S = 110, RS = 14, g = new T.TubeGeometry(cv, S, 1, RS, false), p = g.attributes.position, c = [], P = V(0, 0, 0), v = V(0, 0, 0);
        for (let i = 0; i <= S; i++) {
          const t = i / S, rr = rad(t), q = col(cf(t)); cv.getPointAt(t, P);
          for (let j = 0; j <= RS; j++) { const n = i * (RS + 1) + j; v.fromBufferAttribute(p, n).sub(P).multiplyScalar(rr).add(P); p.setXYZ(n, v.x, v.y, v.z); c.push(q.r, q.g, q.b); }
        }
        g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
        const oo = SKIN(Object.assign({ bump: null }, o || {})), m = k.mesh(g, 0xffffff, oo); m.userData.mats.forEach(z => { z.vertexColors = true; z.needsUpdate = true; });
        [0, 1].forEach(t => { const r = rad(t); if (r < .004) return; const s = k.mesh(new T.SphereGeometry(r, 14, 10), col(cf(t)).getHex(), Object.assign({}, oo, { line: false })); s.position.copy(cv.getPointAt(t, P)); m.add(s); });
        m.userData.cv = cv; parent.add(m); return m;
      },
      // 관을 첫 점에 매단 흔들이 묶음으로 (꼬리 흔들기용)
      swing(parent, pts, rad, cf, o) {
        const pv = k.group(); pv.position.copy(pts[0]); parent.add(pv);
        a.tube(pv, pts.map(q => q.clone().sub(pts[0])), rad, cf, o); return pv;
      },
      // 깃털·털 갈래 한 장 (+y 로 뻗음, 끝으로 갈수록 c1)
      featherGeo(L, W, curl, c0, c1, t0) {
        const N = 14, M = 4, pos = [], uv = [], cc = [], idx = [], A0 = col(c0), B0 = col(c1 == null ? c0 : c1), q = new T.Color();
        for (let i = 0; i <= N; i++) {
          const t = i / N, w = W * Math.pow(Math.sin(PI * (.06 + .94 * t)), .5) * (.7 + .3 * t);
          q.copy(A0).lerp(B0, sm(t0 == null ? .5 : t0, 1, t));
          for (let j = 0; j <= M; j++) { const u = j / M * 2 - 1, x = u * w; pos.push(x, t * L, .14 * Math.abs(x) - (curl || 0) * t * t * L); uv.push(j / M, t); cc.push(q.r, q.g, q.b); }
        }
        for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const p = i * (M + 1) + j, r = p + M + 1; idx.push(p, r, p + 1, r, r + 1, p + 1); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
        g.setAttribute('color', new T.Float32BufferAttribute(cc, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
      },
      // 털 갈래를 pos 에서 dir 쪽으로, 판의 앞면은 face 쪽
      tuft(parent, pos, dir, L, W, c0, c1, curl, face, o) {
        const yv = dir.clone().normalize(), zv = (face ? face.clone() : V(0, 0, 1)); zv.addScaledVector(yv, -zv.dot(yv)); if (zv.lengthSq() < 1e-4) zv.set(1, 0, 0); zv.normalize();
        const pv = k.group(); pv.position.copy(pos); pv.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(0, 0, 0).crossVectors(yv, zv), yv, zv)); parent.add(pv);
        const m = k.mesh(a.featherGeo(L, W, curl, c0, c1), 0xffffff, Object.assign({ side: T.DoubleSide, line: false }, o || {})); m.userData.mats.forEach(z => { z.vertexColors = true; z.needsUpdate = true; }); pv.add(m); return pv;
      },
      // 털 껍질 (포메라니안식 보송한 털): lenFn(d) 0..1 이 털 길이, colFn(d) 가 색
      // 털 껍질 텍스처: 텍셀마다 털 한 가닥의 길이를 알파에 담음 (바깥 껍질일수록 긴 털만 남음)
      furTex(seed, lenFn, colFn) {
        const t = k.tex(1024, 512, (x, W, H) => {
          const im = x.createImageData(W, H), D = im.data, R = k.rng(seed), cell = new Float32Array((W >> 1) * (H >> 1));
          for (let i = 0; i < cell.length; i++) cell[i] = R();
          for (let j = 0; j < H; j++) {
            const th = PI * (j + .5) / H, st = Math.sin(th), ct = Math.cos(th);
            for (let i = 0; i < W; i++) {
              const ph = 2 * PI * (i + .5) / W, d = [-Math.cos(ph) * st, ct, Math.sin(ph) * st], c = colFn(d), r = cell[(j >> 1) * (W >> 1) + (i >> 1)], o = (j * W + i) * 4, n = (r - .5) * 26;
              D[o] = c[0] + n; D[o + 1] = c[1] + n; D[o + 2] = c[2] + n; D[o + 3] = Math.max(0, Math.min(255, 255 * lenFn(d) * (.28 + .72 * r)));
            }
          }
          x.putImageData(im, 0, 0);
        });
        t.generateMipmaps = false; t.minFilter = T.LinearFilter; return t;
      },
      // 껍질 N 겹: 안쪽은 어둡고 바깥은 밝게, 바깥일수록 바람·무게로 살랑
      shells(parent, tex, N, len, gravity) {
        const g = k.group(); parent.add(g); const L = [];
        for (let i = 1; i <= N; i++) {
          const f = i / N, m = k.mesh(new T.SphereGeometry(1 + len * f, 64, 48), 0xffffff, { map: tex, line: false, bump: null });
          m.castShadow = false;
          m.userData.mats.forEach(z => { z.alphaTest = f * .96; z.color.setScalar(.72 + .3 * f); z.needsUpdate = true; });
          g.add(m); L.push([m, f]);
        }
        k.onTick((dt, t, o) => { const W = (o && o.W) || 0; L.forEach(([m, f]) => { const q = f * f; m.position.set((.03 + .05 * W) * Math.sin(t * 1.3) * q, -(gravity + .03 * Math.sin(t * 1.9)) * q, (-.04 + .02 * Math.sin(t * 1.1 + 1)) * q); }); });
        return g;
      },
      // 몸 표면에 반쯤 묻힌 덩어리
      blob(parent, d, off, r, sx, sy, sz, c, o) {
        const m = k.mesh(new T.SphereGeometry(r, 22, 16), c, SKIN(o || {})); m.scale.set(sx, sy, sz);
        const p = k.on(d[0], d[1], d[2], off), n = k.nrm(d[0], d[1], d[2]); m.position.copy(p); m.lookAt(p.clone().add(n)); parent.add(m); return m;
      },
      ball(parent, p, r, c, o) { const m = k.mesh(new T.SphereGeometry(r, 20, 14), c, SKIN(o || {})); m.position.copy(p); parent.add(m); return m; },
      // 수염: 볼에서 바깥으로 가는 가는 선 세 가닥씩
      whiskers(parent, c, len) {
        [-1, 1].forEach(s => [-.12, 0, .12].forEach(dy => { const p0 = k.on(s * .3, -.08 + dy * .4, .95, -.01); a.tube(parent, [p0, p0.clone().add(V(s * (len || .4) * .5, dy * .25, .05)), p0.clone().add(V(s * (len || .4), dy * .55 - .02, -.02))], () => .008, () => c, { line: false }); }));
      },
      // 윗부리 앞에 그린 콧구멍 둘 (부리 높이를 따라감)
      nostrils(parent, nc) {
        const g = k.group(); parent.add(g);
        [-1, 1].forEach(s => { const n = k.mesh(new T.SphereGeometry(.03, 14, 10), nc, { line: false, bump: null }); n.scale.set(.75, 1.3, .4); n.position.set(s * .058, .035, .178); n.rotation.y = s * .3; g.add(n); });
        k.onTick((dt, t, o) => { const y = (o.by != null ? o.by : .08) + .03, l = Math.hypot(y, 1); g.position.set(0, y / l * 1.12, 1.12 / l); g.rotation.x = -Math.atan2(y, 1); });
        return g;
      },
      // 꼬리 끝 술
      brush(parent, tip, dir, c) { for (let i = 0; i < 5; i++) { const q = dir.clone().normalize().applyAxisAngle(Y, (i - 2) * .5).add(V(0, 0, 0)); a.tuft(parent, tip, q.lerp(dir.clone().normalize(), .6), .16, .06, c, c, .1, V(0, 0, 1)); } },
      // 매 프레임 꼬리 흔들기
      wag(pv, sy, sx, speed, heldBoost) { k.onTick((dt, t, o) => { const w = (o && o.W) || 0, sp = speed * (1 + (heldBoost || 1.5) * w); pv.rotation.y = sy * (1 + w) * Math.sin(t * sp); pv.rotation.x = sx * Math.sin(t * sp * .7 + 1); }); }
    };
    return a;
  }

  // 동물 옷(인형 옷)을 뒤집어쓴 모습: 얼굴 구멍만 뚫린 통통한 옷 한 덩어리 + 이마 위 동물 주둥이·눈·귀 (팔·신발 없이 기본 다리 색만 바꿈, 키는 베이스 삐랑이와 같음)
  // 얼굴 구멍은 앞을 보는 둥근 네모(가로각 SX, 세로각 SY, 가운데 높이각 SB)
  const SX = .85, SY = .54, SB = .0, YELLOW = 0xffe27a;
  const suitRim = th => 1 / Math.pow(Math.pow(Math.abs(Math.cos(th)) / SX, 2.5) + Math.pow(Math.abs(Math.sin(th)) / SY, 2.5), 1 / 2.5);
  const suitDir = (th, r) => { const c = Math.cos(r), q = Math.sin(r), u = q * Math.sin(th); return [q * Math.cos(th), c * Math.sin(SB) + u * Math.cos(SB), c * Math.cos(SB) - u * Math.sin(SB)]; };
  const inFace = d => { const c = d[1] * Math.sin(SB) + d[2] * Math.cos(SB), u = d[1] * Math.cos(SB) - d[2] * Math.sin(SB); return sm(.05, .02, Math.acos(Math.max(-1, Math.min(1, c))) - suitRim(Math.atan2(u, d[0]))); };
  const suitBody = (k, col, o) => F(Object.assign({ map: paint(k, d => mix(C(col), C(YELLOW), inFace(d)), 23, 4) }, o || {}));
  // o = { col, rim(구멍 테 색), color(d) 옷 색, bump(d) 솟는 정도, snout{col, r, w, len, nose}, eye }
  function suit(T, k, ctx, a, o) {
    const b = ctx.body, V = a.V, N = 200, M = 96, pos = [], uv = [], cc = [], idx = [], q = new T.Color();
    const off = (d, s) => (.045 + .065 * sm(-.8, .1, d[1])) * (.35 + .65 * Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(1, s / .2), 2)))) + (o.bump ? o.bump(d) * sm(0, .16, s) : 0);
    for (let i = 0; i <= M; i++) for (let j = 0; j <= N; j++) { const th = -PI / 2 + PI * 2 * j / N, r0 = suitRim(th), t = i / M, s = (PI - r0) * (.35 * t * t + .65 * t), d = suitDir(th, r0 + s), p = k.on(d[0], d[1], d[2], off(d, s)); pos.push(p.x, p.y, p.z); uv.push(j / N * 2, t); q.set(o.col); if (o.color) { const c = o.color(d); q.set((Math.round(c[0]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[2])); } cc.push(q.r, q.g, q.b); }
    for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { const e = i * (N + 1) + j, f = e + N + 1; idx.push(e, f, e + 1, f, f + 1, e + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(cc, 3)); g.setIndex(idx); g.computeVertexNormals();
    { const n = g.attributes.normal; for (let i = 0; i <= M; i++) { const e = i * (N + 1), f = e + N, v = V(n.getX(e) + n.getX(f), n.getY(e) + n.getY(f), n.getZ(e) + n.getZ(f)).normalize(); n.setXYZ(e, v.x, v.y, v.z); n.setXYZ(f, v.x, v.y, v.z); } }
    const m = k.mesh(g, 0xffffff, { skin: true }); m.userData.mats.forEach(z => { z.vertexColors = true; z.needsUpdate = true; }); b.add(m);
    // 도톰하게 말린 얼굴 구멍 테
    const rp = []; for (let j = 0; j < 90; j++) { const th = j / 90 * PI * 2, d = suitDir(th, suitRim(th) + .02); rp.push(k.on(d[0], d[1], d[2], .045)); }
    b.add(k.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(rp, true), 220, .046, 14, true), o.rim == null ? o.col : o.rim, { skin: true, line: false }));
    // 이마 위 주둥이: 앞으로 뭉툭하게 나온 코 + 콧구멍
    const sn = o.snout, sg = k.group(); sg.position.copy(k.on(0, .77, .64, .02)); sg.rotation.x = -.42; b.add(sg);
    const L = sn.len, R = sn.r, lg = new T.LatheGeometry([[R * 1.3, -.16], [R * 1.16, L * .2], [R * 1.03, L * .6], [R * 1.05, L * .82], [R * .97, L * .97], [R * .8, L * 1.03], [R * .4, L * 1.0], [.001, L * .99]].map(p => new T.Vector2(p[0], p[1])).reverse(), 48); lg.rotateX(PI / 2); lg.scale(sn.w || 1.15, 1, 1); { const ix = lg.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } lg.computeVertexNormals(); }
    sg.add(k.mesh(lg, sn.col, { skin: true, side: T.DoubleSide }));
    [-1, 1].forEach(s => { const n = k.mesh(new T.SphereGeometry(R * .25, 18, 14), sn.nose, { skin: true, line: false }); n.scale.set(.72, 1.25, .4); n.position.set(s * R * .4, 0, L * 1.0); n.rotation.z = s * -.12; sg.add(n); });
    // 옷에 달린 졸린 눈
    [-1, 1].forEach(s => { const e = a.frame(b, o.eye ? [s * o.eye[0], o.eye[1], o.eye[2]] : [s * .5, .68, .56], .1, .35, [s * .55, .2, 1]), n = k.mesh(new T.SphereGeometry(.062, 16, 12), 0x241a18, { gloss: .7, line: false }); n.scale.set(1.25, .62, .6); n.rotation.z = s * -.18; e.add(n); });
    return { off, sg };
  }

  const ANIMALS = [
    // 1. 햄스터: 노르스름한 황금빛 등, 하얀 배·주둥이, 볼주머니 빵빵, 동그란 작은 귀
    { id: 'hamster', name: '햄스터',
      body(T, k) {
        const gold = C(0xf2b25e), back = C(0xdc9446), cream = C(0xfff4e2);
        return F({ toonColor: 0xe0d4cc, beakColor: 0xf3a0a8, legColor: 0xf1b0ae, sheenColor: 0xffe0b4, map: paint(k, d => {
          let c = mix(gold, back, sm(-.2, -.8, d[2]) * sm(-.2, .5, d[1]));
          const w = Math.max(belly(d, -.1, .3), muzzle(d, .62, .42), sm(.55, .4, ang(d, [0, -.7, .5])));
          return mix(c, cream, w);
        }, 11, 6) });
      },
      build(T, k, ctx) {
        const a = A(T, k), b = ctx.body;
        [-1, 1].forEach(s => {
          a.ear(b, [s * .52, .82, .02], { L: .36, W: .15, col: 0xeea457, inner: 0xf6b4b2, up: .4, rz: s * -.2, pointy: 'oval' });
          // 볼주머니: 얼굴 양옆으로 크게 부푼 크림색 한 덩어리
          const ch = k.mesh(new T.SphereGeometry(.5, 30, 22), 0xfff4e2, {});
          const dp = [s * .8, -.22, .56], p = k.on(dp[0], dp[1], dp[2], -.2), n = k.nrm(dp[0], dp[1], dp[2]);
          ch.scale.set(1, .84, .76); ch.position.copy(p); ch.lookAt(p.clone().add(n)); b.add(ch);
        });
        a.blob(b, [0, -.45, -.89], -.03, .09, 1, 1, 1, 0xf2b25e);
      } },

    // 2. 황소: 짙은 밤색, 옅은 주둥이, 바깥으로 뻗어 위로 휘는 뿔, 금빛 코뚜레, 술 달린 꼬리
    { id: 'bull', name: '황소',
      body(T, k) {
        const drk = C(0xa8642a), mid = C(0xc4823c), tan = C(0xeac89a);
        return F({ beakColor: 0xb07a5e, legColor: 0x5a3418, sheenColor: 0xf0c080, map: paint(k, d => {
          let c = mix(drk, mid, sm(.2, .9, d[2]) * .5);
          c = mix(c, tan, Math.max(muzzle(d, .5, .36), belly(d, .2, .0) * .4));
          return c;
        }, 12, 7) });
      },
      build(T, k, ctx) {
        const a = A(T, k), b = ctx.body, V = a.V;
        [-1, 1].forEach(s => {
          a.tube(b, [V(s * .38, .74, .25), V(s * .62, .8, .25), V(s * .84, .98, .3), V(s * .9, 1.24, .36)], t => .095 * (1 - t) + .02, t => a.lerp(0xf3e7cf, 0x4a3a30, sm(.55, 1, t)), { gloss: .25 });
          a.ear(b, [s * .76, .5, .12], { L: .22, W: .12, T: .05, col: 0xb26e30, inner: 0xeab894, up: 0, rz: s * .25, pointy: false });
        });
        // 코뚜레: 부리 높이를 따라감
        const ring = k.group(); b.add(ring);
        const r = k.mesh(new T.TorusGeometry(.085, .017, 12, 40), 0xf2c14e, { gloss: .8, metal: .7, bump: null }); r.position.set(0, -.13, 1.14); ring.add(r);
        k.onTick((dt, t, o) => { ring.position.y = o.by != null ? o.by - .08 : 0; r.rotation.x = .25 * Math.sin(t * 2.3); });
        const tl = a.swing(b, [V(0, -.12, -.98), V(0, -.28, -1.15), V(0, -.6, -1.2), V(0, -.84, -1.16)], () => .028, () => 0xb26e30);
        a.brush(tl, V(0, -.72, -.18), V(0, -1, 0), 0x6a3a18); a.wag(tl, .3, 0, 2.2);
      } },

    // 3. 젖소: 하얀 몸에 검은 얼룩, 분홍 주둥이, 짧은 뿔, 목에 금빛 방울
    { id: 'cow', name: '젖소',
      body(T, k) {
        const wht = C(0xfaf8f4), blk = C(0x262222), pink = C(0xf5b9c0);
        const P = spots(5, 9, .3, .5, d => eyeAng(d) > .45 && ang(d, [0, -.12, 1]) > .7);
        return F({ beakColor: 0xf094a8, legColor: 0x3a3030, sheenColor: 0xffffff, map: paint(k, d => {
          let c = mix(wht, blk, inSpots(d, P, .03) * sm(.25, .38, eyeAng(d)));
          return mix(c, pink, muzzle(d, .55, .43));
        }, 13, 5, 2) });
      },
      build(T, k, ctx) {
        const a = A(T, k), b = ctx.body, V = a.V;
        [-1, 1].forEach(s => {
          a.tube(b, [V(s * .34, .84, .2), V(s * .42, 1.02, .22), V(s * .52, 1.12, .2)], t => .06 * (1 - t) + .022, t => a.lerp(0xf6ecd8, 0xcdb89a, t), { gloss: .25 });
          a.ear(b, [s * .78, .5, .15], { L: .23, W: .12, T: .05, col: s < 0 ? 0x262222 : 0xfaf8f4, inner: 0xf3b3bd, up: 0, rz: s * .3 });
        });
        // 방울: 가슴에서 대롱대롱
        const bell = k.group(); bell.position.copy(k.on(0, -.34, .94, .02)); b.add(bell);
        const band = k.mesh(new T.TorusGeometry(.07, .022, 10, 24, PI), 0xd6303a, { bump: null }); band.rotation.z = PI; band.position.y = .03; bell.add(band);
        const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new T.Vector2(.04 + .1 * Math.pow(t, 1.6) + .015 * sm(.85, 1, t), -t * .17)); }
        const cup = k.mesh(new T.LatheGeometry(pts, 28), 0xf2c14e, { gloss: .8, metal: .7, bump: null, side: T.DoubleSide }); cup.position.y = -.03; bell.add(cup);
        a.ball(bell, V(0, -.2, 0), .035, 0x9a7a30, { gloss: .6, metal: .6, bump: null });
        k.onTick((dt, t, o) => { bell.rotation.z = .18 * Math.sin(t * 2.6) * (1 + 2 * ((o && o.W) || 0)); });
        const tl = a.swing(b, [V(0, -.12, -.98), V(0, -.28, -1.15), V(0, -.6, -1.2), V(0, -.84, -1.16)], () => .026, () => 0xfaf8f4);
        a.brush(tl, V(0, -.72, -.18), V(0, -1, 0), 0x262222); a.wag(tl, .3, 0, 2);
      } },

    // 4. 호랑이: 주황 몸에 검은 줄무늬, 이마의 세 줄, 하얀 주둥이·볼·배, 둥근 귀, 줄무늬 꼬리
    { id: 'tiger', name: '호랑이',
      body(T, k) {
        const org = C(0xf5a032), wht = C(0xfff8ec), brn = C(0x5a2c1c);
        // 둥근 끝 막대 (u, v 평면): 점 p 에서 선분 a-b 까지 거리 ≤ r 이면 1
        const cap = (u, v, ax, ay, bx, by, r) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy))), e = Math.hypot(u - ax - dx * t, v - ay - dy * t); return sm(r + .008, r - .008, e); };
        return F({ beakColor: 0xf3a0a2, legColor: 0xf5a032, sheenColor: 0xffd8a0, map: paint(k, d => {
          const x = d[0], y = d[1], z = d[2], ax = Math.abs(x), fr = sm(0, .15, z), bk = sm(0, -.15, z);
          let c = org, m = 0;
          // 배: 아래 앞쪽 하얀 타원
          c = mix(c, wht, sm(1.04, .96, Math.hypot(x / .36, (y + .46) / .24)) * fr);
          // 눈썹 자리 하얀 타원 둘
          c = mix(c, wht, sm(1.06, .94, Math.hypot((ax - .3) / .1, (y - .43) / .055)) * fr);
          // 이마 王 무늬: 세로 막대(아래 끝 뾰족) + 가로 막대 셋
          m = Math.max(m, cap(x, y, 0, .97, 0, .66, .05) * fr, cap(x, y, 0, .7, 0, .6, .03) * fr);
          m = Math.max(m, cap(x, y, -.13, .9, .13, .9, .045) * fr, cap(x, y, -.2, .8, .2, .8, .05) * fr, cap(x, y, -.15, .7, .15, .7, .045) * fr);
          // 볼 옆 가로 줄 둘 (얼굴 가장자리에서 안쪽으로)
          [.3, .14].forEach(yk => { m = Math.max(m, cap(ax, y, .76, yk, 1.3, yk - .02, .045) * sm(.12, .3, z)); });
          // 등 무늬: 굵고 짧은 가로 막대 셋
          [[.55, .26], [.3, .3], [.05, .26]].forEach(([yk, L]) => { m = Math.max(m, cap(x, y, -L, yk, L, yk, .055) * bk); });
          // 옆구리 짧은 줄 둘씩
          [-.08, -.28].forEach(yk => { m = Math.max(m, cap(ax, y, .8, yk, 1.3, yk + .03, .045) * sm(-.05, -.2, z) * sm(-.7, -.5, z)); });
          return mix(c, brn, m);
        }, 14, 6, 2) });
      },
      build(T, k, ctx) {
        const a = A(T, k), b = ctx.body, V = a.V;
        [-1, 1].forEach(s => a.ear(b, [s * .56, .8, .0], { L: .3, W: .25, T: .09, col: 0xf5a032, inner: 0xf8a8a8, up: .4, rz: s * -.18 }));
        const tl = a.swing(b, [V(0, -.12, -.98), V(0, -.22, -1.28), V(0, -.02, -1.56), V(0, .32, -1.62), V(.05, .6, -1.5)], t => .075 * (1 - .35 * t), t => t > .9 ? 0x5a2c1c : (Math.sin(t * 30) > .55 ? 0x5a2c1c : 0xf5a032));
        a.wag(tl, .35, .08, 1.6);
      } },

    // 5. 고양이: 하얀 바탕에 주황·검정 얼룩 (삼색이), 뾰족한 귀, 수염, 위로 휜 긴 꼬리
    { id: 'cat', name: '고양이',
      body(T, k) {
        const base = C(0xffe27a), pat = C(0xf5b400);
        return F({ beakColor: 0xf6a2b0, sheenColor: 0xfff0b0, map: paint(k, d => {
          const x = d[0], y = d[1], z = d[2], ax = Math.abs(x);
          // 머리를 덮은 모자 무늬: 옆은 눈 위까지, 뒤는 등 가운데까지, 이마 가운데는 뾰족하게 갈라져 위로 올라감
          const edge = .38 + (.1 - .38) * sm(.1, -.7, z) + .3 * Math.max(0, 1 - ax / .24) * sm(.25, .6, z) + .03 * Math.sin(x * 9);
          return mix(base, pat, sm(edge - .015, edge + .015, y));
        }, 15, 5, 2) });
      },
      build(T, k, ctx) {
        const a = A(T, k), b = ctx.body, V = a.V;
        [-1, 1].forEach(s => a.ear(b, [s * .5, .82, .05], { L: .32, W: .19, col: 0xf5b400, inner: 0xf6b6c0, up: .45, rz: s * -.18, pointy: true }));
        a.whiskers(b, 0x8a7458, .42);
        const tl = a.swing(b, [V(0, -.12, -.98), V(0, -.2, -1.26), V(0, .03, -1.48), V(0, .42, -1.5), V(0, .72, -1.36), V(0, .82, -1.2)], t => .06 * (1 - .3 * t), t => t > .55 ? 0xf5b400 : 0xffe27a);
        a.wag(tl, .28, .1, 1.3);
      } },

    // 6. 토끼: 새하얀 몸, 길쭉한 귀 (분홍 속), 분홍 코, 동그란 솜꼬리
    { id: 'rabbit', name: '토끼',
      body(T, k) {
        const wht = C(0xfdfbf8), pink = C(0xfde6ea);
        return F({ beakColor: 0xf6a6b8, legColor: 0xf8e4e6, sheenColor: 0xffffff, map: paint(k, d => mix(wht, pink, muzzle(d, .4, .3) * .6), 16, 4) });
      },
      build(T, k, ctx) {
        const a = A(T, k), b = ctx.body;
        const ears = [-1, 1].map(s => a.ear(b, [s * .17, .96, .02], { L: .56, W: .19, T: .13, col: 0xfdfbf8, inner: 0xf7b6c4, up: .9, rz: s * -.1, rx: s > 0 ? .12 : 0, pointy: 'oval' }));
        a.blob(b, [0, -.42, -.9], .08, .27, 1, 1, .9, 0xffffff, { bumpScale: .03 });
        k.onTick((dt, t, o) => { const w = (o && o.W) || 0; ears.forEach((e, i) => { e.rotation.x = (i ? .12 : 0) + .05 * Math.sin(t * 2 + i) - .35 * w; }); });
      } },

    // 7. 뱀: 초록 몸에 등줄 무늬, 노란 배, 다리 대신 똬리, 날름거리는 빨간 혀
    { id: 'snake', name: '뱀',
      body(T, k) {
        // 이마 뒤에서 등을 타고 내려오는 마름모 무늬, 그 사이사이 옆에 둥근 점
        const grn = C(0x86cc62), drk = C(0x3f8f42), lit = C(0xc4e886), yel = C(0xf6ebb0), P = .5;
        return F({ beakColor: 0xa9cf62, noLegs: true, base: .42, gloss: .2, sheenColor: 0xd8ffc0, map: paint(k, d => {
          let c = mix(grn, yel, belly(d, -.05, .25));
          const v = Math.atan2(-d[2], d[1]), u = Math.asin(Math.max(-1, Math.min(1, d[0])));   // v: 정수리 0 → 뒤통수 π/2 → 엉덩이 π
          if (v > -.32 && v < 2.75) {
            const s = (v + .32) / P, m = Math.floor(s), f = Math.abs(s - m - .5) * 2, q = f + Math.abs(u) / .3;
            c = mix(c, drk, sm(1.04, .94, q)); c = mix(c, lit, sm(.6, .5, q));
            const s2 = s - .5, m2 = Math.round(s2 - .5) + .5, dv = (s2 - m2) * P, du = Math.abs(u) - .52;
            if (m2 > 0 && v < 2.5) c = mix(c, drk, sm(.1, .08, Math.hypot(dv, du)));
          }
          return c;
        }, 17, 6, 2) });
      },
      build(T, k, ctx) {
        const a = A(T, k), b = ctx.body, V = a.V, pts = [], N = 44;
        // 몸 아래에 도톰하게 한 바퀴 반 똬리, 꼬리 끝은 앞쪽 옆으로 나와 살짝 들림
        for (let i = 0; i <= N; i++) { const t = i / N, an = -PI / 2 + t * PI * 2.86, r = .52 + .5 * sm(0, .55, t), y = -.86 - .24 * sm(.05, .5, t); pts.push(V(r * Math.cos(an), y, r * Math.sin(an))); }
        const e = pts[N], an = -PI / 2 + PI * 2.86; pts.push(V(1.12 * Math.cos(an + .22), e.y + .05, 1.12 * Math.sin(an + .22)), V(1.24 * Math.cos(an + .4), e.y + .2, 1.24 * Math.sin(an + .4)));
        a.tube(b, pts, t => .27 * Math.pow(Math.max(0, 1 - Math.pow(t, 2.6)), .8) + .022, t => { const f = Math.abs((t * 17) % 1 - .5) * 2; return a.lerp(0x86cc62, f > .3 ? 0x3f8f42 : 0x86cc62, sm(.55, .68, f)); }, { gloss: .2 });
        // 혀
        const tg = k.group(); b.add(tg);
        const tongue = k.group(); tongue.position.set(0, -.15, 1.06); tg.add(tongue);
        a.tube(tongue, [V(0, 0, 0), V(0, -.02, .14), V(0, -.03, .22)], () => .016, () => 0xe0283c, { line: false });
        [-1, 1].forEach(s => a.tube(tongue, [V(0, -.03, .22), V(s * .035, -.02, .29), V(s * .06, .0, .33)], t => .015 - .008 * t, () => 0xe0283c, { line: false }));
        k.onTick((dt, t, o) => { tg.position.y = o.by != null ? o.by - .08 : 0; const ph = (t * .7) % 1, out = ph < .25 ? Math.sin(ph / .25 * PI) : 0; tongue.scale.z = .05 + .95 * out; tongue.visible = out > .05; tongue.rotation.x = .25 * Math.sin(t * 30) * out; });
      } },

    // 8. 양: 몸 둘레를 덮은 몽글몽글 하얀 털, 베이지 얼굴, 옆으로 처진 귀
    { id: 'sheep', name: '양',
      body(T, k) {
        const skin = C(0xf3dcc6), wool = C(0xfbf7ee);
        return F({ beakColor: 0xe6a99a, legColor: 0x4a3a34, sheenColor: 0xffffff, map: paint(k, d => mix(wool, skin, sm(.86, .78, ang(d, [0, .02, 1]))), 18, 5) });
      },
      build(T, k, ctx) {
        const a = A(T, k), b = ctx.body, V = a.V, R = k.rng(8), N = 120;
        for (let i = 0; i < N; i++) {
          const z = 1 - 2 * (i + .5) / N, s = Math.sqrt(1 - z * z), t = i * 2.39996, d = [s * Math.cos(t), z, s * Math.sin(t)];
          if (ang(d, [0, .02, 1]) < .86 || d[1] < -.62) continue;
          const r = .17 + R() * .05;
          a.blob(b, d, -r * .35, r, 1, 1, .9, R() < .5 ? 0xfffbf2 : 0xf6f0e2);
        }
        [-1, 1].forEach(s => a.ear(b, [s * .78, .42, .42], { L: .24, W: .11, T: .05, col: 0xe8c6a8, inner: 0xf3b8b4, up: 0, rz: s * .9, rx: .2 }));
        a.blob(b, [0, -.42, -.9], .14, .27, 1, 1, .9, 0xffffff, { bumpScale: .03 });
      } },

    // 9. 염소: 크림색 몸, 뒤로 휘는 뿔, 턱수염, 옆으로 처진 귀, 짧게 선 꼬리
    { id: 'goat', name: '염소',
      body(T, k) {
        const crm = C(0xf6f1e6), tan = C(0xe2d3bb);
        return F({ beakColor: 0xd9a08c, legColor: 0x7a6a5a, sheenColor: 0xffffff, map: paint(k, d => mix(crm, tan, sm(-.2, -.85, d[2]) * sm(-.1, .6, d[1]) * .6), 19, 5) });
      },
      build(T, k, ctx) {
        const a = A(T, k), b = ctx.body, V = a.V;
        [-1, 1].forEach(s => {
          a.tube(b, [V(s * .3, .82, .2), V(s * .33, 1.1, .17), V(s * .4, 1.3, .02), V(s * .47, 1.33, -.16), V(s * .51, 1.2, -.3)], t => .16 * (1 - .55 * t), t => a.lerp(0xbcae98, 0x6e6252, t), { gloss: .2 });
          a.ear(b, [s * .84, .45, .12], { off: -.16, L: .54, W: .19, T: .08, col: 0xf6f1e6, inner: 0xf0c0b6, up: 0, rz: s * -.4, ry: s * -.9, rx: .2, pointy: .3 });
        });
        const brd = k.group(); b.add(brd);
        [-.05, 0, .05].forEach((x, i) => a.tuft(brd, V(x, -.3, 1.0), V(x * 2, -1, .15), .46 - Math.abs(x) * 1.6, .07, 0xf6f1e6, 0xe2d3bb, -.1, V(0, 0, 1)));
        k.onTick((dt, t, o) => { brd.position.y = o.by != null ? (o.by - .08) * .6 : 0; brd.rotation.z = .05 * Math.sin(t * 1.7); });
      } },

    // 10. 말: 갈색 몸, 이마에서 부리로 내려오는 하얀 줄, 짙은 갈기와 긴 꼬리, 쫑긋한 귀
    { id: 'horse', name: '말',
      body(T, k) {
        const brn = C(0x9a5a34), drk = C(0x7a4426), wht = C(0xfaf4ea);
        return F({ beakColor: 0x5e3e32, legColor: 0x4a2e20, sheenColor: 0xe0a070, map: paint(k, d => {
          let c = mix(brn, drk, sm(-.1, -.8, d[1]) * .6);
          const blaze = sm(.1, .06, Math.abs(d[0]) - .03 * sm(.3, .9, d[1])) * sm(.35, .6, d[2]) * sm(-.25, -.05, d[1]) * sm(1, .9, d[1]);
          return mix(c, wht, blaze);
        }, 20, 6, 2) });
      },
      build(T, k, ctx) {
        const a = A(T, k), b = ctx.body, V = a.V, mane = 0x2e1d15, mane2 = 0x4a3020;
        [-1, 1].forEach(s => a.ear(b, [s * .3, .9, .14], { L: .27, W: .1, T: .045, col: 0x9a5a34, inner: 0x5a3424, up: .7, rz: s * -.12, pointy: true }));
        for (let i = 0; i < 15; i++) {
          const t = i / 14, th = .12 + t * 1.45, d = [0, Math.cos(th), -Math.sin(th) + .25 * (1 - t)], n = new T.Vector3(...d).normalize();
          [-1, 1].forEach(s => a.tuft(b, k.on(n.x + s * .05, n.y, n.z, -.02), n.clone().add(V(s * .35, 0, 0)).add(V(0, -.2 * t, -.5)), .34 - .1 * t, .1, mane, mane2, .25, V(s, 0, 0)));
        }
        [-.07, 0, .07].forEach(x => a.tuft(b, k.on(x, .97, .25, -.03), V(x * 2, .4, 1), .3, .09, mane, mane2, -.35, V(0, 1, 0)));
        // 꼬리: 매끈한 긴 머리 다발이 아래로 떨어지다 일자로 끝남, 끝으로 갈수록 크게 찰랑임
        const hmap = k.tex(128, 256, (x, w, hh) => {
          const g = x.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, '#3a2418'); g.addColorStop(1, '#2a1a12'); x.fillStyle = g; x.fillRect(0, 0, w, hh);
          const R = k.rng(31); for (let i = 0; i < 70; i++) { x.fillStyle = R() < .55 ? 'rgba(255,220,180,.13)' : 'rgba(0,0,0,.18)'; x.fillRect(R() * w, 0, 1 + R() * 2, hh); }
        });
        hmap.wrapS = T.RepeatWrapping;
        const base = k.on(0, -.3, -.95, -.06), cv = new T.CatmullRomCurve3([V(0, 0, 0), V(0, -.04, -.2), V(0, -.28, -.36), V(0, -.62, -.42), V(0, -.9, -.4)]);
        const RW = 60, CL = 20, P = [], TG = [];
        for (let i = 0; i <= RW; i++) { P.push(cv.getPointAt(i / RW)); TG.push(cv.getTangentAt(i / RW)); }
        const pos = new Float32Array((RW + 1) * (CL + 1) * 3), uv = [], idx = [];
        for (let i = 0; i <= RW; i++) for (let j = 0; j <= CL; j++) uv.push(j / CL * 3, 1 - i / RW);
        for (let i = 0; i < RW; i++) for (let j = 0; j < CL; j++) { const p = i * (CL + 1) + j, q = p + CL + 1; idx.push(p, q, p + 1, q, q + 1, p + 1); }
        const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.BufferAttribute(pos, 3)); hg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); hg.setIndex(idx);
        const nv = V(0, 0, 0), xv = V(1, 0, 0);
        const shape = (t, W) => {
          for (let i = 0; i <= RW; i++) {
            const s = i / RW, wd = .07 + .11 * sm(0, .55, s) - .02 * sm(.8, 1, s), dp = wd * .62;
            const sw = (.13 + .22 * W) * Math.pow(s, 1.5) * Math.sin(t * (2.2 + 2 * W) - s * 2.6), sz = .04 * Math.pow(s, 1.5) * Math.sin(t * 1.7 - s * 2 + 1);
            nv.set(0, -TG[i].z, TG[i].y).normalize();
            for (let j = 0; j <= CL; j++) {
              const an = j / CL * 2 * PI, o = (i * (CL + 1) + j) * 3, cx = Math.sin(an) * wd + .02 * Math.sin(an * 5 + s * 9), cn = Math.cos(an) * dp;
              pos[o] = P[i].x + cx + sw; pos[o + 1] = P[i].y + nv.y * cn; pos[o + 2] = P[i].z + nv.z * cn + sz;
            }
          }
          hg.attributes.position.needsUpdate = true; hg.computeVertexNormals();
        };
        shape(0, 0);
        const tail = k.mesh(hg, 0xffffff, { map: hmap, gloss: .5, side: T.DoubleSide, line: false, bump: null }); tail.position.copy(base); b.add(tail);
        k.onTick((dt, t, o) => shape(t, (o && o.W) || 0));
      } },

    // 11. 원숭이: 갈색 몸, 하트 모양 살구색 얼굴, 옆으로 동그란 귀, 끝이 동글 말린 긴 꼬리
    { id: 'monkey', name: '원숭이',
      body(T, k) {
        const brn = C(0x8a5a3a), face = C(0xf4cfae), bel = C(0xd9a57e);
        return F({ beakColor: 0xe39d78, legColor: 0x6a4430, sheenColor: 0xe0b090, map: paint(k, d => {
          let c = mix(brn, bel, belly(d, .1, -.05) * .8);
          const f = Math.max(sm(.44, .38, ang(d, [-.27, .24, .93])), sm(.44, .38, ang(d, [.27, .24, .93])), sm(.52, .46, ang(d, [0, -.15, 1])));
          return mix(c, face, f);
        }, 21, 6, 2) });
      },
      build(T, k, ctx) {
        const a = A(T, k), b = ctx.body, V = a.V;
        [-1, 1].forEach(s => a.ear(b, [s * .9, .3, .05], { off: -.24, L: .74, W: .46, T: .14, col: 0x8a5a3a, inner: 0xf4cfae, up: 0, fwd: [0, 0, 1], pointy: 'oval' }));
        [-.06, 0, .06].forEach((x, i) => a.tuft(b, k.on(x, 1, .05, -.02), V(x * 3, 1, -.1), .16 + (i === 1 ? .06 : 0), .06, 0x8a5a3a, 0x6a4430, .3, V(0, 0, 1)));
        const tl = a.swing(b, [V(0, -.47, -.87), V(0, -.54, -1.2), V(0, -.32, -1.45), V(0, .08, -1.5), V(0, .38, -1.35), V(0, .46, -1.18), V(0, .36, -1.08), V(0, .26, -1.14), V(0, .28, -1.24)], t => .055 * (1 - .4 * t), () => 0x8a5a3a);
        a.wag(tl, .25, .08, 1.2);
      } },

    // 12. 포메라니안: 온몸을 감싼 보송보송 긴 솜털 (겹겹이 쌓은 털 껍질, 바람에 살랑임), 위는 크림 주황·아래는 연한 회베이지, 동그란 작은 귀, 검은 윗부리, 등에 묻힌 솜털 꼬리
    { id: 'pomeranian', name: '포메라니안', voice: 'yap',
      body(T, k) {
        return F({ blush: false, eyeOut: .1, toonColor: 0xe6d8c8, beakColor: 0x2b211d, beakLowColor: 0xf4dcc0, legColor: 0xf2dcc0, sheenColor: 0xffe8c8, bumpScale: .03, map: paint(k, POMC, 22, 6) });
      },
      build(T, k, ctx) {
        const a = A(T, k), b = ctx.body, V = a.V;
        const furTex = a.furTex, shells = a.shells;
        // 얼굴은 짧은 털 (눈 자리는 더 짧게, 부리 둘레만 비움), 얼굴 둘레로 갈수록 길어짐
        const bodyLen = d => {
          const face = sm(.56, .98, ang(d, [0, .05, 1])), hole = (.55 + .45 * sm(.06, .16, eyeAng(d))) * sm(.2, .29, ang([d[0], (d[1] + .03) * .75, d[2]], [0, 0, 1]));
          return (.28 + .72 * face) * hole * (.55 + .45 * sm(-.97, -.6, d[1]));
        };
        // 볼 자리 털은 분홍빛으로 물들여 볼터치가 보이게
        const furCol = d => mix(POMC(d), C(0xf6a8b0), .5 * Math.max(sm(.26, .14, ang(d, [-.52, .02, .855])), sm(.26, .14, ang(d, [.52, .02, .855]))));
        shells(b, furTex(12, bodyLen, furCol), 16, .3, .07);
        // 동그란 작은 귀: 사이를 넓게, 털 위로 살짝 나옴
        // 귀 털: 귀 전체를 털 껍질로 꽉 채운 뒤, 앞면에서 분홍 안쪽 모양만큼만 파냄
        const EL = .5, EW = .2, ET = .09, earTex = k.tex(256, 128, (x, W, H) => {
          const im = x.createImageData(W, H), D = im.data, R = k.rng(14);
          for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
            const u = (i + .5) / W, v = 1 - (j + .5) / H, cf = Math.cos(2 * PI * u), r = R(), o = (j * W + i) * 4, n = (r - .5) * 26;
            const len = .85 + .15 * sm(0, .2, v);
            const c = mix(C(0xf4c890), C(0xe8a258), v * .8);
            D[o] = c[0] + n; D[o + 1] = c[1] + n; D[o + 2] = c[2] + n; D[o + 3] = Math.max(0, Math.min(255, 255 * len * (.55 + .45 * r)));
          }
          x.putImageData(im, 0, 0);
        });
        // 분홍 안쪽 윤곽 (귀 좌표): 이 안의 앞면 털은 지움
        const inPink = (x, y) => { const t = (y - EL * .07) / (EL * .78); return t > 0 && t < 1 && Math.abs(x) < EW * .6 * Math.sqrt(Math.max(0, 1 - Math.pow((t - .4) / .6, 2))) + .012; };
        earTex.generateMipmaps = false; earTex.minFilter = T.LinearFilter;
        [-1, 1].forEach(s => {
          const pv = a.ear(b, [s * .62, .74, .02], { L: EL, W: EW, T: ET, col: 0xf0bc80, inner: 0xfbd8c0, up: .45, rz: s * -.3, pointy: 'oval' });
          pv.children[1].position.z += .025;
          for (let i = 1; i <= 14; i++) {
            const f = i / 14, l = .1 * f, g = a.earGeo(EL, EW, ET, 'oval'); g.scale((EW + l) / EW, (EL + l) / EL, (ET + l) / ET);
            { const p = g.attributes.position, ix = g.index.array, keep = [];
              for (let j = 0; j < ix.length; j += 3) { let cx = 0, cy = 0, cz = 0; for (let q = 0; q < 3; q++) { cx += p.getX(ix[j + q]); cy += p.getY(ix[j + q]); cz += p.getZ(ix[j + q]); }
                if (!(cz > 0 && inPink(cx / 3, cy / 3 - .01))) keep.push(ix[j], ix[j + 1], ix[j + 2]); }
              g.setIndex(keep); }
            const m = k.mesh(g, 0xffffff, { map: earTex, line: false, bump: null }); m.castShadow = false; m.position.y = -.01;
            m.userData.mats.forEach(z => { z.alphaTest = f * .94; z.color.setScalar(.82 + .2 * f); z.needsUpdate = true; }); pv.add(m);
          }
        });
        // 등에 묻힌 솜털 꼬리
        const tl = k.group(); tl.position.copy(k.on(0, .32, -.95, .06)); b.add(tl);
        const tb = k.group(); tb.scale.setScalar(.3); tl.add(tb);
        a.ball(tb, V(0, 0, 0), 1, 0xf2c48a, { bump: null });
        shells(tb, furTex(13, () => 1, d => mix(C(0xf6d4a4), C(0xe8a860), sm(-.3, .8, d[1]))), 12, .45, .12);
        a.wag(tl, .25, 0, 3.2, 2.5);
        const tq = k.group(); b.add(tq); const tongue = k.mesh(new T.SphereGeometry(.06, 16, 10), 0xf47a8a, { bump: null }); tongue.scale.set(1, 1.2, .45); tongue.position.set(0, -.25, 1.04); tq.add(tongue);
        // 털 없는 입가: 볼록한 크림색 주둥이 (부리와 같이 움직임)
        const mz = a.blob(tq, [0, -.05, 1], -.03, .3, 1.05, 1.1, .62, 0xfcefdc);
        tongue.position.z = mz.position.z + .3 * .62 * Math.sqrt(1 - Math.pow((-.25 - mz.position.y) / (.3 * 1.1), 2)) - .015;
        k.onTick((dt, t, o) => { tq.position.y = o.by != null ? o.by - .08 : 0; });
      } },

    // 13. 돼지: 분홍 돼지 옷을 뒤집어쓴 삐랑이 — 얼굴만 쏙 나오고, 이마 위에 동그란 돼지코와 졸린 눈, 앞으로 접힌 큰 귀, 연분홍 배, 분홍 다리, 돌돌 말린 꼬리
    { id: 'pig', name: '돼지',
      body(T, k) { return suitBody(k, 0xf4a9bb, { toonColor: 0xdcc8cc, legColor: 0xe0718f }); },
      build(T, k, ctx) {
        const a = A(T, k), b = ctx.body, V = a.V, pts = [], PK = 0xf4a9bb;
        suit(T, k, ctx, a, { col: PK, color: d => mix(C(PK), C(0xffd3dc), sm(.62, .5, ang(d, [0, -.85, .62]))), snout: { col: 0xf08fa8, r: .215, w: 1.2, len: .27, nose: 0xb8506c } });
        [-1, 1].forEach(s => a.ear(b, [s * .56, .8, .06], { L: .5, W: .25, T: .09, col: PK, inner: 0xee8ea6, up: .45, off: .05, rz: s * -.4, rx: .75, pointy: .7 }));
        for (let i = 0; i <= 30; i++) { const t = i / 30, an = t * PI * 4.2; pts.push(V(.16 * Math.sin(an), .16 * (1 - Math.cos(an)) + .2 * t, -.55 * t)); }
        const tl = k.group(); tl.position.copy(k.on(0, -0.4, -0.92, .05)); b.add(tl); a.tube(tl, pts, t => .07 - .02 * t, () => 0xf08fa8);
        a.wag(tl, .3, .1, 2.4);
      } },

    // 14. 멧돼지: 갈색 멧돼지 옷을 뒤집어쓴 삐랑이 — 얼굴만 쏙 나오고, 이마 위에 큼직한 코와 위로 솟은 하얀 엄니 둘, 졸린 눈, 넓은 잎 모양 귀, 정수리 털 뭉치, 볼 옆과 등줄기에 뾰족뾰족 뻗친 갈기, 짙은 갈색 다리, 술 달린 꼬리
    { id: 'boar', name: '멧돼지',
      body(T, k) { return suitBody(k, 0x9c6844, { legColor: 0x5a3422 }); },
      build(T, k, ctx) {
        const a = A(T, k), b = ctx.body, V = a.V, BR = 0x9c6844, DK = 0x7c4e32;
        // 아래로 뻗친 톱니 갈기: 위에서 서서히 솟다가 아래에서 뚝 떨어짐
        const saw = v => { const f = v - Math.floor(v); return Math.pow(f, 1.3) * sm(1, .84, f); };
        const spikes = d => { const az = Math.abs(Math.atan2(d[0], d[2])), y = d[1], side = Math.exp(-Math.pow((az - 1.5) / .24, 2)) * sm(.62, .45, y) * sm(-.5, -.3, y) * saw(-y * 4.4 + .2) * .3, back = d[2] < .1 ? Math.exp(-Math.pow(d[0] / .17, 2)) * sm(-.62, -.4, y) * sm(.1, -.12, d[2]) * (.05 + .22 * saw(Math.atan2(y, -d[2]) * -3.4 + .5)) : 0; return Math.max(side, back); };
        const crease = d => -.02 * sm(-.3, -.6, d[1]) * sm(.2, .6, d[2]) * Math.pow(Math.abs(Math.sin(Math.atan2(d[0], d[2]) * 7)), 6);
        suit(T, k, ctx, a, { col: BR, eye: [.62, .72, .46], bump: d => spikes(d) + crease(d), color: d => mix(C(BR), C(DK), Math.min(1, spikes(d) * 4)), snout: { col: 0xb07a55, r: .235, w: 1.25, len: .32, nose: 0x5a3422 } });
        // 엄니: 코 양옆 아래에서 나와 위로 휨
        [-1, 1].forEach(s => a.tube(b, [V(s * .25, .68, .82), V(s * .38, .65, .98), V(s * .46, .73, 1.03), V(s * .46, .9, .99)], t => .078 * Math.pow(1 - t, .6) + .012, t => a.lerp(0xf3e6c8, 0xffffff, t), { gloss: .45 }));
        [-1, 1].forEach(s => a.ear(b, [s * .66, .74, .0], { L: .52, W: .23, T: .1, col: BR, inner: 0xd6a27c, up: .35, off: .04, rz: s * -.35, rx: .1, pointy: .75 }));
        // 정수리 털 뭉치: 끝이 둥근 세 갈래 한 덩어리
        const sp = new T.SplineCurve([[-.2, -.08], [-.27, .1], [-.2, .2], [-.12, .13], [-.06, .3], [.03, .35], [.08, .17], [.17, .24], [.25, .15], [.2, -.08]].map(p => new T.Vector2(p[0], p[1]))), tg = new T.ExtrudeGeometry(new T.Shape(sp.getPoints(60)), { depth: .14, bevelEnabled: true, bevelThickness: .05, bevelSize: .04, bevelSegments: 5 }); tg.translate(0, 0, -.07);
        const tf = a.frame(b, [0, .99, .1], .1, 1); tf.add(k.mesh(tg, DK, { skin: true }));
        const tp = k.on(0, -.12, -1, .06), tl = a.swing(b, [tp, tp.clone().add(V(0, -.1, -.16)), tp.clone().add(V(0, -.36, -.22))], () => .035, () => BR);
        a.brush(tl, V(0, -.36, -.22), V(0, -1, 0), 0x5a3422); a.wag(tl, .4, 0, 3);
      } },

    // 15. 사슴: 황갈색 몸에 하얀 점박이, 하얀 배·꼬리, 가늘고 짙은 갈색 뿔(끝이 두 갈래, 안쪽 아래 갈래 하나, 갈래 연결부가 매끄러운 곡선), 옆으로 선 귀
    { id: 'deer', name: '사슴',
      body(T, k) {
        const tan = C(0xc98a52), wht = C(0xfaf1e4);
        const P = spots(9, 26, .06, .09, d => d[2] < .35 && d[1] > -.3 && Math.abs(d[0]) < .8);
        return F({ beakColor: 0x2e2422, legColor: 0x8a5a34, sheenColor: 0xf0c090, map: paint(k, d => {
          let c = mix(tan, wht, Math.max(belly(d, .05, .05), muzzle(d, .42, .32)));
          c = mix(c, wht, inSpots(d, P, .02));
          // 엉덩이의 삐랑이 꼬리는 하얗게
          return mix(c, wht, sm(.36, .28, ang(d, [0, -.5, -1])));
        }, 25, 6, 2) });
      },
      build(T, k, ctx) {
        const a = A(T, k), b = ctx.body, V = a.V;
        // 사진 같은 뿔: 가늘고 짙은 갈색, 위로 뻗다 끝이 두 갈래, 안쪽 아래 갈래 하나. 갈래는 줄기 방향을 따라 나오다 부드럽게 휘어 갈라짐
        const ac = t => a.lerp(0x86604f, 0xa07a68, t), MR = t => .058 * (1 - .5 * t);
        const branch = (cv, t0, bend, r1) => { const p = cv.getPointAt(t0), tg = cv.getTangentAt(t0), r0 = MR(t0) * .92;
          const pts = [p.clone().addScaledVector(tg, -.03), p.clone().addScaledVector(tg, .06), p.clone().addScaledVector(tg, .12).add(bend.clone().multiplyScalar(.25)), p.clone().addScaledVector(tg, .16).add(bend.clone().multiplyScalar(.6)), p.clone().addScaledVector(tg, .17).add(bend)];
          a.tube(b, pts, t => r0 + (r1 - r0) * Math.pow(t, .8), ac); };
        [-1, 1].forEach(s => {
          const main = a.tube(b, [V(s * .3, .84, .04), V(s * .37, 1.02, .02), V(s * .44, 1.2, -.01), V(s * .5, 1.38, -.04), V(s * .58, 1.56, -.07), V(s * .68, 1.7, -.08)], MR, ac), cv = main.userData.cv;
          branch(cv, .32, V(-s * .1, .26, .03), .022);
          branch(cv, .68, V(-s * .1, .22, -.02), .02);
          a.ear(b, [s * .66, .66, .06], { L: .28, W: .13, col: 0xc98a52, inner: 0xf6e2d0, up: .15, rz: s * .2, pointy: true });
        });
      } },

    // 16. 여우: 주황 몸, 하얀 주둥이·볼·가슴, 끝이 검은 큰 귀, 검은 다리, 끝이 하얀 복슬 꼬리
    { id: 'fox', name: '여우',
      body(T, k) {
        const org = C(0xf07f2c), wht = C(0xfff7ee);
        return F({ beakColor: 0x2b211d, legColor: 0x2a1e1a, sheenColor: 0xffc890, map: paint(k, d => {
          const w = Math.max(muzzle(d, .62, .5, -.2), belly(d, .1, .0), Math.max(sm(.45, .35, ang(d, [-.62, -.25, .74])), sm(.45, .35, ang(d, [.62, -.25, .74]))));
          return mix(org, wht, w);
        }, 26, 6, 2) });
      },
      build(T, k, ctx) {
        const a = A(T, k), b = ctx.body, V = a.V;
        [-1, 1].forEach(s => a.ear(b, [s * .46, .83, .0], { L: .38, W: .2, col: 0xf07f2c, tip: 0x2a1e1a, tipAt: .62, inner: 0xfff4ea, up: .45, rz: s * -.16, pointy: true }));
        const tl = a.swing(b, [V(0, -.45, -.88), V(0, -.55, -1.2), V(0, -.35, -1.55), V(0, .02, -1.72), V(0, .38, -1.62)], t => .07 + .2 * Math.pow(Math.sin(PI * Math.min(1, t * .92 + .04)), .7), t => t > .8 ? 0xfff7ee : 0xf07f2c, { bumpScale: .03 });
        a.wag(tl, .3, .06, 1.4);
      } },

    // 17. 레서판다: 붉은 갈색 몸, 짙은 배·다리, 하얀 주둥이·눈썹·볼, 눈물 자국, 하얀 테 귀, 고리 무늬 굵은 꼬리
    { id: 'redpanda', name: '레서판다',
      body(T, k) {
        const red = C(0xc65a2c), drk = C(0x3a2418), wht = C(0xfaf3ea), tear = C(0x8a3a1e);
        return F({ beakColor: 0x2b211d, beakLowColor: 0xfaf3ea, legColor: 0x2a1a12, sheenColor: 0xe09060, map: paint(k, d => {
          let c = mix(red, drk, Math.max(sm(-.3, -.55, d[1]), belly(d, .3, -.1)));
          const w = Math.max(muzzle(d, .42, .32, -.08), sm(.11, .08, ang(d, [-.34, .5, .8])), sm(.11, .08, ang(d, [.34, .5, .8])), sm(.24, .18, ang(d, [-.66, .02, .75])), sm(.24, .18, ang(d, [.66, .02, .75])));
          c = mix(c, wht, w);
          for (const s of [-1, 1]) c = mix(c, tear, sm(.06, .035, Math.abs(d[0] - s * (.44 + .02 * (.2 - d[1])))) * sm(.12, .08, d[1]) * sm(-.25, -.15, d[1]) * sm(.5, .7, d[2]));
          return c;
        }, 27, 6, 2) });
      },
      build(T, k, ctx) {
        const a = A(T, k), b = ctx.body, V = a.V;
        [-1, 1].forEach(s => a.ear(b, [s * .55, .8, .02], { L: .24, W: .19, col: 0xfaf3ea, inner: 0x5a2a18, up: .4, rz: s * -.2, pointy: true }));
        const tl = a.swing(b, [V(0, -.45, -.88), V(.1, -.55, -1.2), V(.25, -.45, -1.5), V(.35, -.15, -1.65), V(.38, .2, -1.6)], t => .13 * (1 - .3 * t) + .02, t => t > .93 ? 0x3a2418 : (Math.sin(t * 30) > 0 ? 0xc65a2c : 0xe8b07a), { bumpScale: .025 });
        a.wag(tl, .25, .06, 1.2);
      } },

    // 18. 개구리: 노란 삐랑이가 초록 개구리 우비를 입음 (얼굴만 내민 후드, 후드 위 둥근 혹에 납작한 눈과 고양이 입(ω), 비대칭 물방울 무늬, 단추, 올챙이 꼬리, 초록 장화)
    { id: 'frog', name: '개구리',
      body(T, k) {
        return F({ legColor: 0x9ad87a, tail: false });
      },
      build(T, k, ctx) {
        const a = A(T, k), b = ctx.body, V = a.V, GR = 0xa6e08a, FC = V(0, .06, 1).normalize(), OPEN = .7;
        // 우비: 몸보다 살짝 큰 껍질에서 얼굴 구멍과 다리 쪽 바닥만 뚫음
        const g = new T.SphereGeometry(1.07, 72, 54), p = g.attributes.position, ix = g.index.array, keep = [], q = V(0, 0, 0);
        for (let j = 0; j < ix.length; j += 3) { q.set(0, 0, 0); for (let i = 0; i < 3; i++) q.x += p.getX(ix[j + i]), q.y += p.getY(ix[j + i]), q.z += p.getZ(ix[j + i]); q.normalize(); if (q.angleTo(FC) > OPEN && q.y > -.9) keep.push(ix[j], ix[j + 1], ix[j + 2]); }
        g.setIndex(keep); const coat = k.mesh(g, GR, { gloss: .25, side: T.DoubleSide }); coat.castShadow = coat.receiveShadow = false; b.add(coat);
        // 얼굴 둘레 후드 테두리
        const rim = [], ax = V(1, 0, 0);
        for (let i = 0; i <= 48; i++) { const d = FC.clone().applyAxisAngle(ax, OPEN).applyAxisAngle(FC, i / 48 * 2 * PI); rim.push(d.multiplyScalar(1.075)); }
        a.tube(b, rim, () => .05, () => 0x98d47c, { gloss: .25 });
        // 후드 위 둥근 혹에 붙인 납작한 까만 눈 (튀어나오지 않게)
        [-1, 1].forEach(s => {
          const e = a.frame(b, [s * .5, .82, .26], .0, .35, [s * .2, 0, 1]), c0 = V(0, .1, 0);
          a.ball(e, c0, .22, GR, { gloss: .25 });
          [[V(0, .35, 1), .085, .012, 0x1a2a22], [V(s * .3, .75, 1), .024, .016, 0xffffff]].forEach(([dv, rr, h, cc]) => {
            const n = dv.normalize(), m = k.mesh(new T.CylinderGeometry(rr, rr, h, 28), cc, { gloss: .6, bump: null, line: cc !== 0xffffff });
            m.position.copy(c0).addScaledVector(n, .218 + h * .3); m.quaternion.setFromUnitVectors(V(0, 1, 0), n); e.add(m);
          });
        });
        // 후드 이마의 고양이 입 (:3 을 눕힌 ω 모양 바느질 선)
        [-1, 1].forEach(s => { const sm0 = []; for (let i = 0; i <= 12; i++) { const u = i / 12, d = V(s * u * .22, .86 - .1 * Math.sin(PI * u), .5).normalize(); sm0.push(d.multiplyScalar(1.085)); } a.tube(b, sm0, () => .018, () => 0x2f6a2a, { line: false }); });
        // 우비에 흩어진 물방울 (비대칭)
        const dropGeo = (W, L) => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new T.Vector2(Math.max(.001, W * Math.pow(Math.sin(PI * t), .75) * (1 - .55 * t)), t * L)); } const g = new T.LatheGeometry(pts, 24); g.scale(1, 1, .45); return g; };
        [[[-.6, -.5, .62], 1, .3], [[.74, -.18, .66], .75, -.2], [[.3, -.8, .55], .55, .1], [[-.86, .12, .48], .65, -.35], [[.55, .2, -.8], .8, .15]].forEach(([d, sc, tw]) => {
          const n = V(d[0], d[1], d[2]).normalize(), zt = V(0, 1, 0).addScaledVector(n, -n.y).normalize(), fr = k.group(); fr.position.copy(n).multiplyScalar(1.075); fr.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(0, 0, 0).crossVectors(n, zt), n, zt)); b.add(fr);
          const m = k.mesh(dropGeo(.11 * sc, .3 * sc), 0x8ccdf0, { gloss: .7 }); m.rotation.set(PI / 2, 0, tw); m.position.z = -.12 * sc; fr.add(m);
        });
        a.ball(b, k.on(0, -.72, .7, .08), .07, 0xc8e4f4, { gloss: .5 });
        // 우비 엉덩이의 올챙이 꼬리: 두 마디가 물결치듯 흔들림
        const t0 = k.group(); t0.position.copy(k.on(0, -.38, -.92, .04)); t0.rotation.x = .15; t0.scale.setScalar(1.6); b.add(t0);
        a.ball(t0, V(0, 0, -.02), .12, 0x98d47c, { gloss: .25 });
        const segs = [t0], t1 = k.group(); t1.position.set(0, 0, -.3); t0.add(t1); segs.push(t1);
        a.tuft(t0, V(0, 0, .02), V(0, 0, -1), .46, .2, 0x98d47c, 0xb4e69a, 0, V(1, 0, 0), { opacity: .95 });
        a.tuft(t1, V(0, 0, .04), V(0, 0, -1), .48, .17, 0xb4e69a, 0xd2f2c0, 0, V(1, 0, 0), { opacity: .9 });
        k.onTick((dt, t, o) => { const w = (o && o.W) || 0; segs.forEach((g, i) => { g.rotation.y = (.3 + .3 * w) * Math.sin(t * (4 + 5 * w) - i * 1.3); }); });
      } },

    // 19. 해파리: 반투명 종 모양 몸 (불 끄면 빛남), 종 둘레 주름, 아래로 하늘거리는 촉수
    { id: 'jellyfish', name: '해파리',
      body(T, k) {
        const top = C(0x1e5cff), bot = C(0x62acff), ring = C(0xeaf2ff), RC = [0, 1, 2, 3].map(q => { const an = PI / 4 + q * PI / 2; return [Math.sin(.45) * Math.cos(an), Math.cos(.45), Math.sin(.45) * Math.sin(an)]; });
        return F({ beakColor: 0xffc6dc, noLegs: true, base: .62, opacity: .8, gloss: .55, sheen: .2, bump: null, glow: 0x3a80ff, glowK: .6,
          shape: v => { const y = v.y; v.y = y > 0 ? y * 1.12 : y * .5; return v; },
          map: paint(k, d => { let c = mix(bot, top, sm(-.4, .9, d[1])); for (const q of RC) c = mix(c, ring, .92 * sm(.036, .014, Math.abs(ang(d, q) - .15))); c = mix(c, ring, .5 * sm(.1, .06, ang(d, [0, 1, 0]))); return c; }, 29, 3, 2) });
      },
      build(T, k, ctx) {
        const a = A(T, k), b = ctx.body, V = a.V, legs = [], o = { opacity: .75, glow: 0x5a9cff, glowK: .7, line: false };
        for (let i = 0; i < 16; i++) { const an = i / 16 * 2 * PI; a.ball(b, V(Math.cos(an) * .95, -.4, Math.sin(an) * .95), .11, i % 2 ? 0x3d7bff : 0x7ab8ff, o); }
        for (let i = 0; i < 8; i++) {
          const an = (i + .5) / 8 * 2 * PI, r = .78, x = Math.cos(an) * r, z = Math.sin(an) * r, pts = [];
          for (let j = 0; j <= 8; j++) { const t = j / 8; pts.push(V(x * (1 - .15 * t) + .05 * Math.sin(t * 7 + i), -.42 - t * 1.05, z * (1 - .15 * t) + .05 * Math.cos(t * 7 + i))); }
          legs.push(a.swing(b, pts, t => .03 * (1 - t) + .008, t => a.lerp(0x6aaeff, 0x2a62ff, t), o));
        }
        for (let i = 0; i < 4; i++) {
          const an = i / 4 * 2 * PI + .4, pts = [];
          for (let j = 0; j <= 16; j++) { const t = j / 16; pts.push(V(Math.cos(an) * .22 + .08 * Math.cos(an + t * 9), -.45 - t * .75, Math.sin(an) * .22 + .08 * Math.sin(an + t * 9))); }
          legs.push(a.swing(b, pts, t => .07 * (1 - t) + .02, t => a.lerp(0xa8d2ff, 0x3a74ff, t), o));
        }
        k.onTick((dt, t, oo) => { const w = (oo && oo.W) || 0; legs.forEach((l, i) => { l.rotation.x = (.12 + .25 * w) * Math.sin(t * 1.6 + i * .8); l.rotation.z = (.1 + .25 * w) * Math.sin(t * 1.3 + i * 1.3); }); });
      } },

    // 20. 아홀로틀: 크림빛 연분홍 몸, 볼 옆에서 부채꼴로 퍼지는 연어빛 깃털 아가미 세 갈래, 등에서 꼬리로 이어지는 지느러미
    { id: 'axolotl', name: '아홀로틀',
      body(T, k) {
        const pk = C(0xf6dcd4), lt = C(0xfcefe8);
        return F({ toonColor: 0xe6d2cc, beakColor: 0xf0a8a0, legColor: 0xf2d0c6, gloss: .15, sheenColor: 0xfff0ea, map: paint(k, d => mix(pk, lt, belly(d, -.05, .15) * .8), 30, 4) });
      },
      build(T, k, ctx) {
        const a = A(T, k), b = ctx.body, V = a.V, gills = [];
        // 볼 옆 뿌리에서 위·옆·아래로 부채처럼 펼친 넓적한 깃털 아가미 (앞을 보고 펼침)
        [-1, 1].forEach(s => [[1.15, .66], [.28, .74], [-.6, .62]].forEach(([el, ln], i) => {
          const pv = k.group(); pv.position.copy(k.on(s * .88, .04, .4, -.06)); b.add(pv); gills.push({ pv, s, i });
          const dir = V(s * Math.cos(el), Math.sin(el), -.12).normalize(), side = V(0, 0, 0).crossVectors(dir, V(0, 0, 1)).normalize();
          a.tuft(pv, V(0, 0, 0), dir, ln, .14, 0xf3c4b6, 0xd4806c, 0, V(0, 0, 1));
          for (let j = 0; j < 5; j++) { const t = .28 + j * .14, p = dir.clone().multiplyScalar(ln * t);
            [-1, 1].forEach(u => a.tuft(pv, p, side.clone().multiplyScalar(u).add(dir.clone().multiplyScalar(.9)), .17 - .022 * j, .063, 0xf0b8a8, 0xcc7462, 0, V(0, 0, 1))); }
        }));
        const fin = k.group(); fin.position.copy(k.on(0, -.2, -.98, -.08)); b.add(fin);
        a.tuft(fin, V(0, 0, 0), V(0, -.25, -1), 1.15, .28, 0xfbe8e2, 0xf2ccc2, 0, V(1, 0, 0), { opacity: .9 });
        a.wag(fin, .25, 0, 1.6);
        k.onTick((dt, t, o) => { const w = (o && o.W) || 0; gills.forEach(g => { g.pv.rotation.z = g.s * (.08 + .18 * w) * Math.sin(t * 2.2 + g.i); g.pv.rotation.x = .06 * Math.sin(t * 1.7 + g.i); }); });
      } }
  ];

  // 다른 종류 파일(part2 등)에서 이 파일의 도우미를 바로 가져다 쓰도록 내보냄
  (window.PiyakHelp = window.PiyakHelp || {}).animals = { A, F, paint, sm, C, mix, ang, EYES, eyeAng, muzzle, belly, spots, inSpots, POMC, list: ANIMALS };
  window.PiyakAnimals = ANIMALS;
})();
