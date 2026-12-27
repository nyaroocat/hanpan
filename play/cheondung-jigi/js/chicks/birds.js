/* 삐랑이 — 새 카테고리 (10종): 몸이 그 새의 색·무늬가 되고, 볏·꼬리깃 같은 특징이 붙음
   부리는 모양 그대로 두고 색만 그 새에 맞춤 (beakColor)
   사용: chick.setVariant(PiyakBirds[i]) */
(function () {
  'use strict';
  const PI = Math.PI;
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const C = n => [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const ang = (d, e) => { const l = Math.hypot(e[0], e[1], e[2]); return Math.acos(Math.max(-1, Math.min(1, (d[0] * e[0] + d[1] * e[1] + d[2] * e[2]) / l))); };
  // 서 있을 때 두 눈이 놓이는 방향
  const EYES = [[-.42, .205, .88], [.42, .205, .88]];
  const eyeAng = d => Math.min(ang(d, EYES[0]), ang(d, EYES[1]));
  const F = o => Object.assign({ tail: false, noSeam: true }, o);

  // 방향으로 칠하는 몸 무늬: fn([x, y, z], 경도) → [r, g, b]  (기본 공 uv 그대로)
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

  function H(T, k) {
    const h = {
      // 깃털 한 장 (+y 로 뻗음, 끝으로 갈수록 c1 색)
      featherGeo(L, W, curl, c0, c1, t0, bend) {
        const N = 14, M = 4, pos = [], uv = [], col = [], idx = [], a = new T.Color(c0), b = new T.Color(c1 == null ? c0 : c1), q = new T.Color();
        for (let i = 0; i <= N; i++) {
          const t = i / N, w = W * Math.pow(Math.sin(PI * (.06 + .94 * t)), .5) * (.7 + .3 * t);
          q.copy(a).lerp(b, sm(t0 == null ? .6 : t0, 1, t));
          for (let j = 0; j <= M; j++) { const u = j / M * 2 - 1, x = u * w; pos.push(x + (bend || 0) * t * t * L, t * L, .12 * Math.abs(x) - (curl || 0) * t * t * L); uv.push(j / M, t); col.push(q.r, q.g, q.b); }
        }
        for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const p = i * (M + 1) + j, r = p + M + 1; idx.push(p, r, p + 1, r, r + 1, p + 1); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
        g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
      },
      feather(parent, x, y, z, L, W, c0, c1, rx, ry, rz, curl, t0, twist, bend, o) {
        const pv = k.group(); pv.position.set(x, y, z); pv.rotation.set(rx || 0, ry || 0, rz || 0, 'YXZ'); parent.add(pv);
        const m = k.mesh(h.featherGeo(L, W, curl, c0, c1, t0, bend), 0xffffff, Object.assign({ side: T.DoubleSide, line: false }, o || {})); m.rotation.y = twist || 0;
        m.userData.mats.forEach(q => { q.vertexColors = true; q.needsUpdate = true; }); pv.add(m); return pv;
      },
      // 엉덩이 뒤 꼬리깃: list = [[길이, 폭, 색, 끝색, 숙임, 벌림, 휨], ...]
      tail(parent, y0, list, t0, o) {
        const p = k.on(0, y0, -Math.sqrt(1 - y0 * y0), -.06);
        list.forEach(([L, W, c0, c1, rx, rz, curl, twist, bend]) => h.feather(parent, p.x, p.y, p.z, L, W, c0, c1, rx, 0, rz, curl, t0, twist, bend, o));
      },
      // 점들을 따라가는 굵기가 줄어드는 관 (c0 → c1 색)
      curlTube(parent, pts, r0, r1, c0, c1, o) {
        const cv = new T.CatmullRomCurve3(pts), S = 120, RS = 12, g = new T.TubeGeometry(cv, S, 1, RS, false), p = g.attributes.position;
        const a = new T.Color(c0), b = new T.Color(c1), q = new T.Color(), col = [], P = new T.Vector3(), v = new T.Vector3();
        for (let i = 0; i <= S; i++) {
          const t = i / S, rr = r0 + (r1 - r0) * Math.pow(t, .8); cv.getPointAt(t, P); q.copy(a).lerp(b, sm(.25, 1, t));
          for (let j = 0; j <= RS; j++) { const n = i * (RS + 1) + j; v.fromBufferAttribute(p, n).sub(P).multiplyScalar(rr).add(P); p.setXYZ(n, v.x, v.y, v.z); col.push(q.r, q.g, q.b); }
        }
        g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
        const m = k.mesh(g, 0xffffff, Object.assign({ bump: null }, o || {})); m.userData.mats.forEach(z => { z.vertexColors = true; z.needsUpdate = true; });
        const tip = k.mesh(new T.SphereGeometry(r1, 12, 10), c1, Object.assign({ bump: null, line: false }, o || {})); tip.position.copy(cv.getPointAt(1, P)); m.add(tip);
        m.userData.cv = cv; parent.add(m); return m;
      },
      // 불꽃 혀 한 장 (+y 로 솟음, 아래 빨강 → 주황 → 끝 노랑, 옆으로 살짝 S자)
      flameGeo(Hh, W, sway) {
        const N = 18, M = 4, pos = [], col = [], idx = [], a = new T.Color(0xe0200e), b = new T.Color(0xff8a1a), c = new T.Color(0xffe46a), q = new T.Color();
        for (let i = 0; i <= N; i++) {
          const t = i / N, wd = W * (t < .3 ? Math.pow(Math.sin(t / .3 * PI / 2), .6) : Math.pow(1 - (t - .3) / .7, 1.25)), sx = sway * Math.sin(t * PI * 1.3) * t * Hh;
          if (t < .45) q.copy(a).lerp(b, t / .45); else q.copy(b).lerp(c, (t - .45) / .55);
          for (let j = 0; j <= M; j++) { const u = j / M * 2 - 1; pos.push(sx + u * wd, t * Hh, 0); col.push(q.r, q.g, q.b); }
        }
        for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const p = i * (M + 1) + j, rr = p + M + 1; idx.push(p, rr, p + 1, rr, rr + 1, p + 1); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
      },
      // 불꽃 혀를 pos 에 dir 방향으로 세움 (십자로 두 장 → 어느 쪽에서 봐도 불꽃), list 에 넣으면 일렁임
      flame(parent, pos, dir, Hh, W, sway, o, list) {
        const pv = k.group(), fl = k.group(); pv.position.copy(pos); pv.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize()); pv.add(fl); parent.add(pv);
        [0, PI / 2].forEach(ry => { const m = k.mesh(h.flameGeo(Hh, W, sway), 0xffffff, Object.assign({ side: T.DoubleSide, line: false, bump: null }, o || {})); m.rotation.y = ry; m.userData.mats.forEach(z => { z.vertexColors = true; z.needsUpdate = true; }); fl.add(m); });
        if (list) list.push({ fl, ph: list.length * 1.9 }); return pv;
      },
      flicker(list) { k.onTick((dt, t) => list.forEach(f => { f.fl.rotation.z = .13 * Math.sin(t * 6.5 + f.ph); f.fl.rotation.x = .08 * Math.sin(t * 5.1 + f.ph * 1.3); f.fl.scale.y = 1 + .14 * Math.sin(t * 10 + f.ph * 2.1); })); },
      // 줄기 끝이 동글 말리는 점들: (가로, 세로) 평면 → 3D
      curlPts(base, hDir, up, stalk, cx, cy, rad, a0, turns, shrink) {
        const out = stalk.map(([hh, y]) => base.clone().addScaledVector(hDir, hh).addScaledVector(up, y));
        for (let i = 1; i <= 40; i++) { const t = i / 40, a = a0 + t * turns * 2 * PI, rr = rad * (1 - shrink * t); out.push(base.clone().addScaledVector(hDir, cx + Math.cos(a) * rr).addScaledVector(up, cy + Math.sin(a) * rr)); }
        return out;
      },
      // 몸 표면에 붙는 작은 덩어리
      blob(parent, d, off, r, sx, sy, sz, col, o) {
        const m = k.mesh(new T.SphereGeometry(r, 20, 14), col, o || {}); m.scale.set(sx, sy, sz);
        const p = k.on(d[0], d[1], d[2], off), n = k.nrm(d[0], d[1], d[2]); m.position.copy(p); m.lookAt(p.clone().add(n)); parent.add(m); return m;
      }
    };
    return h;
  }

  const BIRDS = [
    // 1. 왕관앵무: 삐랑이 노란 몸, 머리 위로 솟아 뒤로 휘는 멋진 볏, 크고 동그란 주황 볼, 분홍 부리 + 긴 꼬리
    { id: 'cockatiel', name: '왕관앵무',
      body(T, k) {
        const yel = C(0xffe27a), deep = C(0xf6d35e), cream = C(0xfff0b4), cheek = C(0xff9450);
        return F({ beakColor: 0xf59ab0, blush: false, thug: true, map: paint(k, d => {
          let c = mix(yel, deep, sm(.6, .85, Math.abs(d[0])) * sm(.1, -.1, d[1]));
          c = mix(c, cream, sm(.2, .6, d[2]) * sm(.5, .1, Math.abs(d[1] - .15)) * .35);
          for (const s of [-1, 1]) c = mix(c, cheek, sm(.27, .23, ang(d, [s * .6, -.06, .8])));
          return c;
        }, 3, 4) });
      },
      build(T, k, ctx) {
        const h = H(T, k), g = k.group(), c0 = 0xffe46a, c1 = 0xffcf38;
        // 이마에서 솟아 뒤로 휘는 볏
        [[0, .88, .15, -.15, 0, .5], [-.07, .74, .13, -.3, .22, .45], [.07, .74, .13, -.3, -.22, .45], [-.12, .58, .12, -.45, .42, .4], [.12, .58, .12, -.45, -.42, .4], [0, .62, .12, -.05, 0, .55]].forEach(([x, L, W, rx, rz, curl], i) =>
          h.feather(g, x, -.06, i === 5 ? .3 : .2, L, W * 1.25, c0, c1, rx, 0, rz, curl, .5, i % 2 ? .75 : -.75));
        // 부리 옆에 삐딱하게 문 막대사탕 (부리 높이를 따라감)
        const lol = k.group(); ctx.body.add(lol);
        const p0 = new T.Vector3(.07, -.06, 1.03), dir = new T.Vector3(.85, -.32, .42).normalize(), LEN = .62;
        const stick = k.mesh(new T.CylinderGeometry(.022, .022, LEN, 8), 0xf8f4ec, { bump: null, gloss: .2 });
        stick.position.copy(p0).addScaledVector(dir, LEN / 2); stick.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); lol.add(stick);
        const swirl = k.tex(256, 256, (x, w2) => {
          const c = w2 / 2; x.fillStyle = '#fffaf4'; x.fillRect(0, 0, w2, w2);
          [['#ff5c8a', 0], ['#7ad0ff', PI * 2 / 3], ['#ffd23a', PI * 4 / 3]].forEach(([col, a0]) => { x.strokeStyle = col; x.lineWidth = 15; x.lineCap = 'round'; x.beginPath(); for (let t = 0; t <= 1; t += .01) { const a = a0 + t * PI * 5, rr = t * c * .95; t ? x.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr) : x.moveTo(c, c); } x.stroke(); });
        });
        const candy = k.mesh(new T.CylinderGeometry(.24, .24, .08, 40), 0xffffff, { map: swirl, gloss: .7, bump: null });
        candy.position.copy(p0).addScaledVector(dir, LEN + .2); candy.rotation.set(PI / 2 - .15, .35, 0); lol.add(candy);
        k.onTick((dt, t, o) => { lol.position.y = o.by != null ? o.by - .08 : 0; });
        h.tail(ctx.body, -.35, [[1.25, .17, 0xffe27a, 0xf2c84a, -PI * .8, 0, 0, 1.1], [1.05, .15, 0xffe27a, 0xf2c84a, -PI * .76, .2, 0, 1.1], [1.05, .15, 0xffe27a, 0xf2c84a, -PI * .76, -.2, 0, 1.1]], .55);
        return g;
      } },
    // 2. 펭귄: 짙은 고동색 머리·등, 눈을 감싼 동그란 하얀 얼굴 두 쪽이 아래 배로 이어짐, 정수리 삐침 털
    //    들어 올리면 진짜 펭귄처럼 숨어 있던 다리가 쭉 길어짐 (holdLeg)
    { id: 'penguin', name: '펭귄',
      body(T, k) {
        const drk = C(0x53453b), wht = C(0xfdfdfb);
        return F({ beakColor: 0x6f6966, wingLines: false, flapColor: 0x1c1a1c, holdLeg: 2.8, map: paint(k, d => {
          const lobe = Math.max(sm(.5, .45, ang(d, [-.45, .08, .89])), sm(.5, .45, ang(d, [.45, .08, .89])));
          const belly = sm(-.02, -.22, d[1]) * sm(-.6, -.3, d[2]);
          return mix(drk, wht, Math.max(lobe, belly));
        }, 4, 4) });
      },
      build(T, k, ctx) {
        const h = H(T, k), g = k.group();
        [[-.1, .04, .02, .13], [.08, .07, -.02, .11]].forEach(([x, y, z, rr]) => { const m = k.mesh(new T.SphereGeometry(rr, 18, 12), 0x53453b, {}); m.scale.set(1, .8, .9); m.position.set(x, y, z); g.add(m); });
        h.tail(ctx.body, -.62, [[.34, .26, 0x53453b, 0x463a31, -PI * .76, 0, 0]]);
        return g;
      } },
    // 3. 뱁새: 새하얀 찹쌀떡 몸, 등에 검정·밤색 띠(옆구리까지 줄무늬), 작은 진회색 부리 + 짧은 검은 갈래 꼬리
    { id: 'parrotbill', name: '뱁새', rig: { scale: .8 },
      body(T, k) {
        const wht = C(0xfbfaf6), shade = C(0xebe8e3), blk = C(0x3a3537), brn = C(0xa8603a);
        return F({ beakColor: 0x4a4446, flapColor: 0x3a3537, sheen: 1, sheenColor: 0xffffff, bumpScale: .012, map: paint(k, d => {
          let c = mix(wht, shade, sm(-.2, -.8, d[1]) * .6);
          const back = sm(.3, -.05, d[2]);
          const v = d[1] + .3 * Math.abs(d[0]);
          const dark = sm(-.04, .06, v) * sm(.42, .3, v), rust = sm(-.3, -.2, v) * sm(.02, -.06, v);
          const line = sm(-.16, -.13, v) * sm(-.09, -.12, v) * sm(.4, .7, Math.abs(d[0]));
          c = mix(c, brn, rust * back);
          c = mix(c, wht, line * back * .7);
          c = mix(c, blk, dark * back * .92);
          return c;
        }, 4) });
      },
      build(T, k, ctx) {
        H(T, k).tail(ctx.body, -.38, [[.6, .26, 0x3a3537, 0x1e1b1d, -PI * .5, .25, 0, 0, -.05], [.6, .26, 0x3a3537, 0x1e1b1d, -PI * .5, -.25, 0, 0, -.05]], .5);
      } },

    // 4. 비둘기: 청회색 몸, 목에 초록·보라 무지갯빛, 날개 검은 줄 두 개 + 끝이 검은 부채 꼬리
    { id: 'pigeon', name: '비둘기',
      body(T, k) {
        // 짙은 청회색 머리, 목둘레의 초록→보라 무지갯빛, 연한 회색 배, 눈 둘레 주황 고리
        const head = C(0x6f7a92), gray = C(0xa7aebd), pale = C(0xc3c8d3), grn = C(0x3f9e7c), pur = C(0x94569e), org = C(0xf28a3c), wht = C(0xf4f4f2);
        const eyes = [[-.42, .205, .88], [.42, .205, .88]].map(e => { const l = Math.hypot(...e); return e.map(v => v / l); });
        return F({ beakColor: 0x55525a, legColor: 0xd9606a, wingLines: false, noFlap: true, sheenColor: 0xcfe0ff, sheen: .5, map: paint(k, (d, ph) => {
          let c = mix(gray, pale, sm(-.45, -.8, d[1]));
          const edge = .035 * Math.sin(ph * 9), y = d[1] + edge;
          c = mix(c, pur, sm(-.6, -.46, y)); c = mix(c, grn, sm(-.42, -.24, y)); c = mix(c, head, sm(-.17, -.02, y));
          const nk = sm(-.6, -.48, y) * sm(-.03, -.15, y); c = mix(c, wht, nk * .16 * (.5 + .5 * Math.sin(ph * 26 + d[1] * 30)));   // 깃 결 반짝임
          const ea = Math.min(...eyes.map(e => Math.acos(Math.min(1, d[0] * e[0] + d[1] * e[1] + d[2] * e[2]))));
          c = mix(c, org, sm(.125, .11, ea)); return c;
        }, 4, 5, 2) });
      },
      build(T, k, ctx) {
        const h = H(T, k), b = ctx.body, V = (x, y, z) => new T.Vector3(x, y, z), c0 = new T.Color(0xb4bac8), sh = new T.Color(0x8590a6), bar = new T.Color(0x34363f), tip = new T.Color(0x5b6070), q = new T.Color();
        // 접은 날개: 몸 옆에 붙은 도톰한 물방울 모양, 검은 띠 두 줄, 끝은 짙은 깃
        const wings = [-1, 1].map(s => {
          const N = 40, M = 20, pos = [], cc = [], idx = [], pv = k.group(), at = k.on(s * .95, .02, .12, 0); pv.position.copy(at);
          for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
            const t = i / N, u = j / M * 2 - 1, wd = .34 * Math.pow(Math.sin(PI * Math.pow(t, .62)), .7) * (1 - .25 * t), L = .2 - t * 1.42;   // t: 어깨 0 → 날개 끝 1
            const an = L, y = -.12 - .3 * t + u * wd, cy = Math.sqrt(Math.max(0, 1 - y * y));
            const e = Math.sqrt(Math.max(0, 1 - u * u)), off = -.015 + .085 * Math.pow(e, .8) * Math.min(1, t * 7) * (1 - .25 * t) + .05 * sm(.75, 1, t);
            const p = k.on(s * Math.cos(an) * cy, y, Math.sin(an) * cy, off).sub(at); pos.push(p.x, p.y, p.z);
            const bt = t + .1 * u * u, b1 = sm(.045, .03, Math.abs(bt - .5)), b2 = sm(.05, .035, Math.abs(bt - .72)); q.copy(sh).lerp(c0, sm(.02, .4, t)).lerp(tip, sm(.84, .95, bt)); q.lerp(bar, Math.max(b1, b2)); cc.push(q.r, q.g, q.b);
          }
          for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const e = i * (M + 1) + j, f = e + M + 1; if (s > 0) idx.push(e, e + 1, f, f, e + 1, f + 1); else idx.push(e, f, e + 1, f, f + 1, e + 1); }
          const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cc, 3)); g.setIndex(idx); g.computeVertexNormals();
          const m = k.mesh(g, 0xffffff, { side: T.DoubleSide, line: false, bump: null }); m.userData.mats.forEach(z => { z.vertexColors = true; z.needsUpdate = true; }); pv.add(m); b.add(pv); return { pv, s };
        });
        k.onTick((dt, t, o) => { const W = (o && o.W) || 0; wings.forEach(({ pv, s }) => { const f = W * (.55 + .45 * Math.sin(t * 22)); pv.rotation.set(0, s * f * .35, s * f * 1.0); }); });   // 잡으면 푸드덕
        // 부리 위 하얀 콧등 (하트 모양 납막), 부리 높이를 따라감
        const cg = k.group(); b.add(cg); [-1, 1].forEach(s => { const m = k.mesh(new T.SphereGeometry(.082, 16, 12), 0xf6f4f0, { line: false, bump: null }); m.scale.set(1, .72, .7); m.position.set(s * .05, .19, .1); m.rotation.z = s * .5; cg.add(m); });
        k.onTick((dt, t, o) => { const y = (o.by != null ? o.by : .08) + .03, l = Math.hypot(y, 1); cg.position.set(0, y / l * 1.06, 1.06 / l); cg.rotation.x = -Math.atan2(y, 1); });
        // 꼬리깃: 회색, 끝에 넓은 검은 띠
        h.tail(b, -.42, [-.44, -.22, 0, .22, .44].map(rz => [.64, .2, 0x9aa2b2, 0x2b2d36, -PI * .6, rz, -.05]), .6);
      } },

    // 5. 부엉이: 보송보송한 아기 부엉이 — 연한 베이지 솜털, 하트 얼굴 접시, 크고 동그란 노란 눈, 작고 둥근 뿔깃
    { id: 'owl', name: '부엉이',
      body(T, k) {
        const down = C(0xb08b62), bar = C(0x8e6a45), cream = C(0xe2cdae), disc = C(0xffcf3a), rim = C(0x6e4b2c), iris = C(0xffbf2a);
        return F({ beakColor: 0x6b5d52, eyeScale: 1.3, sheen: 1, sheenColor: 0xd9b88c, bumpScale: .018, map: paint(k, (d, ph) => {
          let c = down;
          const wav = Math.sin(d[1] * 38 + Math.sin(ph * 9) * 1.2 + Math.sin(ph * 23) * .5);
          c = mix(c, bar, sm(.6, .95, wav) * .3 * sm(.5, .1, d[2] + .3 * sm(.2, -.4, d[1])));
          c = mix(c, cream, sm(.1, .5, d[2]) * sm(.1, -.25, d[1]));
          const e = eyeAng(d);
          c = mix(c, disc, sm(.39, .35, e));
          c = mix(c, rim, sm(.5, .42, e) * sm(.33, .41, e) * .45);
          c = mix(c, iris, sm(.2, .18, e));
          return c;
        }, 5) });
      },
      build(T, k, ctx) {
        const h = H(T, k), g = k.group();
        // 작고 동그란 뿔깃 (보송한 솜털 뭉치)
        [-1, 1].forEach(s => { const m = k.mesh(new T.SphereGeometry(.13, 20, 14), 0x9c7a53, {}); m.scale.set(.8, 1.35, .6); m.position.set(s * .38, .02, .05); m.rotation.set(0, 0, -s * .45); g.add(m); });
        // 정수리 삐침 솜털
        [[-.05, .42, .14, .3], [.05, .38, .13, -.35], [0, .34, .12, 0]].forEach(([x, L, W, rz]) => h.feather(g, x, -.05, .08, L, W, 0xc8a87f, 0x9c7a53, -.25, 0, rz, .6, .5));
        h.tail(ctx.body, -.55, [-.25, .25].map(rz => [.28, .18, 0x9c7a53, 0x7a5a3a, -PI * .72, rz, 0]));
        return g;
      } },

    // 6. 닭: 하얀 몸, 빨간 볏과 턱볏, 노란 부리 + 위로 솟은 하얀 꼬리깃
    { id: 'chicken', name: '닭',
      body(T, k) {
        const wht = C(0xfdfaf2), cream = C(0xf1e8d4);
        return F({ beakColor: 0xffb51f, map: paint(k, d => mix(wht, cream, sm(.6, .85, Math.abs(d[0])) * sm(.1, -.1, d[1])), 6, 6) });
      },
      build(T, k, ctx) {
        const h = H(T, k), g = k.group(), red = 0xe3202c;
        [[.24, .08, .19], [0, .17, .24], [-.24, .09, .19]].forEach(([z, y, r]) => { const m = k.mesh(new T.SphereGeometry(r, 20, 14), red, { gloss: .2 }); m.scale.set(.5, 1, 1); m.position.set(0, y, z); g.add(m); });
        [-1, 1].forEach(s => h.blob(ctx.body, [s * .07, -.42, .9], .03, .085, 1, 1.45, .7, red, { gloss: .2 }));
        h.tail(ctx.body, -.25, [[.9, .22, 0xfdfaf2, 0xf1e8d4, -PI * .14, 0, 0, PI / 2, .35], [.88, .22, 0xfdfaf2, 0xf1e8d4, -PI * .24, 0, 0, PI / 2, .3], [.8, .2, 0xfdfaf2, 0xf1e8d4, -PI * .34, 0, 0, PI / 2, .25], [.66, .19, 0xfdfaf2, 0xf1e8d4, -PI * .44, 0, 0, PI / 2, .2]]);
        return g;
      } },

    // 7. 주작: 붉은 불새. 주홍 몸에 금빛 깃 무늬, 머리 위 불꽃 볏 + 길게 휘날리는 불꽃 꼬리 (불 끄면 은은히 빛남)
    { id: 'jujak', name: '주작',
      body(T, k) {
        const red = C(0xe0261e), deep = C(0xa8140e), org = C(0xff7a1e), gold = C(0xffc93a);
        return F({ beakColor: 0xffc53a, glow: 0xff6a2a, glowK: .55, map: paint(k, (d, ph) => {
          let c = mix(red, deep, sm(.3, .9, d[1]) * .45);
          c = mix(c, org, sm(-.1, -.5, d[1]) * sm(-.2, .3, d[2]));
          const wing = Math.min(1, sm(.5, .75, Math.abs(d[0])) + sm(-.2, -.5, d[2]));
          if (wing > .1) { const th = Math.acos(d[1]), tr = th / PI * 16, rw = Math.floor(tr), fy = tr - rw, tc = ph / (2 * PI) * 30 + (rw % 2) * .5, fx = tc - Math.floor(tc) - .5, e = Math.hypot(fx, fy * .62); c = mix(c, gold, .7 * wing * sm(.09, .03, Math.abs(e - .47))); c = mix(c, deep, .25 * wing * sm(.2, .47, e) * (e < .47 ? 1 : 0)); }
          for (const e of EYES) {
            const l = Math.hypot(e[0], e[1], e[2]), n = [e[0] / l, e[1] / l, e[2] / l];
            if (d[0] * n[0] + d[1] * n[1] + d[2] * n[2] < .85) continue;
            let U = [-n[0] * n[1], 1 - n[1] * n[1], -n[2] * n[1]]; const ul = Math.hypot(U[0], U[1], U[2]); U = U.map(z => z / ul);
            const R = [U[1] * n[2] - U[2] * n[1], U[2] * n[0] - U[0] * n[2], U[0] * n[1] - U[1] * n[0]], s = Math.sign(e[0]);
            const p = [d[0] - n[0], d[1] - n[1], d[2] - n[2]], u = s * (p[0] * R[0] + p[1] * R[1] + p[2] * R[2]), v = p[0] * U[0] + p[1] * U[1] + p[2] * U[2] - .15;
            const fl = k2 => { let best = -1; for (const [uc, h, rr, ln] of [[-.065, .13, .042, -.013], [0, .22, .055, .045], [.065, .16, .042, .08]]) {
              const R2 = rr * k2, H2 = h * k2; let m = R2 - Math.hypot(u - uc, v);
              if (v > 0 && v < H2) { const t = v / H2; m = Math.max(m, R2 * Math.pow(1 - t, 1.2) - Math.abs(u - uc - ln * t)); }
              best = Math.max(best, m); } return sm(-.004, .004, best); };
            c = mix(c, C(0xff9a1e), fl(1)); c = mix(c, gold, fl(.72)); c = mix(c, C(0xfff2a6), fl(.4));
          }
          return c;
        }, 4, 8, 4) });
      },
      build(T, k, ctx) {
        const h = H(T, k), g = k.group(), o = { glow: 0xff7a2a, glowK: .6 };
        const V3 = (x, y, z) => new T.Vector3(x, y, z), UP = V3(0, 1, 0);
        const fls = [];
        // 머리: 크게 솟아 동글 말린 가운데 깃 + 양옆으로 말린 작은 깃 + 밑동을 감싼 불꽃 왕관
        const crest = h.curlTube(g, h.curlPts(V3(0, -.06, .06), V3(.55, 0, -.84), UP, [[0, 0], [.02, .26], [.09, .52]], .3, .52, .22, PI, -.9, .7), .1, .042, 0xe0261e, 0xffc93a, o);
        [-1, 1].forEach(s => h.curlTube(g, h.curlPts(V3(s * .14, -.07, .02), V3(s * .93, 0, -.37), UP, [[0, 0], [.03, .15], [.08, .3]], .22, .3, .14, PI, -.85, .7), .07, .032, 0xe0261e, 0xffc93a, o));
        [[-.85, .42, -.22, 0], [-.45, .58, -.12, .1], [0, .72, 0, .13], [.45, .58, .12, .1], [.85, .42, .22, 0]].forEach(([a, Hh, x, z]) => h.flame(g, V3(x, -.03, z), V3(Math.sin(a) * 1.1, 1, .05), Hh, .12, a * .3, o, fls));
        [.3, .5].forEach(t => h.flame(g, crest.userData.cv.getPointAt(t), V3(-.3, 1, -.5), .3, .08, .2, o, fls));
        // 엉덩이에서 뻗어 끝이 동글 말린 꼬리 세 갈래
        const b0 = k.on(0, -.3, -Math.sqrt(1 - .09), -.08);
        [[0, 1.55], [-.62, 1.3], [.62, 1.3]].forEach(([yaw, sc]) => {
          const hd = V3(Math.sin(yaw), 0, -Math.cos(yaw));
          const tl = h.curlTube(ctx.body, h.curlPts(b0, hd, UP, [[0, 0], [.3 * sc, -.12], [.62 * sc, -.18]], .645 * sc, -.18 + .16 * sc, .16 * sc, -PI * .5, .85, .7), .11, .045, 0xe0261e, 0xffc93a, o);
          // 꼬리를 따라 위로 너울대는 불꽃 혀
          [[.06, .5], [.2, .44], [.34, .36], [.48, .28], [.62, .2]].forEach(([t, Hh], i) => h.flame(ctx.body, tl.userData.cv.getPointAt(t), UP.clone().addScaledVector(hd, .7), Hh * sc * .85, .09 * (1 - t * .5), (i % 2 ? .25 : -.25), o, fls));
        });
        h.flicker(fls);
        return g;
      } },
    // 8. 두루미: 정수리는 하얗고 아래로 갈수록 새까만 그라데이션, 눈꼬리에 빨간 눈화장, 부스스한 머리카락 + 땋은 꼬리
    { id: 'crane', name: '두루미', faint: true,
      body(T, k) {
        const wht = C(0xf6f6f4), gry = C(0x8c8c90), blk = C(0x26262a), red = C(0xe0182a);
        return F({ beakColor: 0xffa33a, blush: false, wingLines: false, map: paint(k, d => {
          let c = mix(wht, gry, sm(.95, .72, d[1]));
          c = mix(c, blk, sm(.72, .42, d[1]));
          for (const e of EYES) {
            const l = Math.hypot(e[0], e[1], e[2]), n = [e[0] / l, e[1] / l, e[2] / l];
            if (d[0] * n[0] + d[1] * n[1] + d[2] * n[2] < .8) continue;
            let U = [-n[0] * n[1], 1 - n[1] * n[1], -n[2] * n[1]]; const ul = Math.hypot(U[0], U[1], U[2]); U = U.map(z => z / ul);
            const R = [U[1] * n[2] - U[2] * n[1], U[2] * n[0] - U[0] * n[2], U[0] * n[1] - U[1] * n[0]], s = Math.sign(e[0]);
            const p = [d[0] - n[0], d[1] - n[1], d[2] - n[2]], u = s * (p[0] * R[0] + p[1] * R[1] + p[2] * R[2]), v = p[0] * U[0] + p[1] * U[1] + p[2] * U[2];
            // 눈 바깥 옆에 동그란 빨간 눈화장
            c = mix(c, red, sm(.058, .048, Math.hypot(u - .125, v + .005)));
          }
          return c;
        }, 4, 5, 3) });
      },
      build(T, k, ctx) {
        const h = H(T, k), g = k.group(), R = k.rng(27), Y = new T.Vector3(0, 1, 0);
        const body = ctx.body;
        // 뻗침머리 (피규어 느낌): 둥글게 부푼 머리 덩어리 + 가장자리·정수리에서 두툼한 갈래가 C자로 말려 바깥·위로 뻗침
        const cw = new T.Color(0xf7f7f5), cg = new T.Color(0x9a9aa0), cb = new T.Color(0x2a2a2e), q = new T.Color(), Yv = new T.Vector3(0, 1, 0);
        // 일자로 잘린 머리 덩어리 끝선: 옆은 눈높이보다 살짝 아래, 뒤는 조금 더 아래 (앞머리 쪽 안경 자리는 그대로)
        const edge = ph => { const fz = Math.sin(ph); return 1.4 - .3 * sm(.3, .95, fz) + .14 * sm(-.2, -.9, fz) + .16 * (1 - Math.abs(fz)) + .06 * sm(.2, -.6, fz); };
        const sph = (th, ph) => new T.Vector3(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph));
        const hairCol = (y0, sh, tip, y = y0 * 1.13 + .02) => q.copy(cw).lerp(cg, sm(.9, .62, y)).lerp(cb, Math.max(sm(.62, .32, y), sm(.3, .8, tip || 0) * sm(.8, .5, y))).multiplyScalar(sh);
        const hairMesh = g2 => { const m = k.mesh(g2, 0xffffff, { bump: null, line: false, rough: 1 }); m.userData.mats.forEach(z => { z.vertexColors = true; if (z.emissive) { z.emissive.setHex(0x8a8a8e); z.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance *= vColor.rgb * vColor.rgb;'); }; z.customProgramCacheKey = () => 'piyakHairEm'; } z.needsUpdate = true; }); body.add(m); return m; };
        const geoOf = (pos, col, idx) => { const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g2.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g2.setIndex(idx); g2.computeVertexNormals(); return g2; };
        // 둥글게 부푼 머리 덩어리 (울퉁불퉁 덩어리진 겉)
        const sideOf = (th, ph) => sm(.35, .95, Math.abs(Math.cos(ph))) * sm(.35, 1, th);   // 양옆일수록 1 (옆 부피만 따로 줄임)
        const puff = (th, ph) => 1 + .55 * (puff0(th, ph) - 1) * (1 - .4 * sideOf(th, ph)), puff0 = (th, ph) => 1.06 - .1 * sm(1.15, 1.75, th) + .13 * Math.sin(PI * Math.min(1, th / edge(ph)) * .85) + .13 * (1 - sm(0, 1.05, th)) + .09 * sm(.2, 1, Math.sin(ph)) * Math.sin(PI * Math.min(1, th / edge(ph))) + .035 * Math.sin(ph * 7 + th * 5) * Math.sin(th * 6);
        {
          const NP = 140, NV = 28, pos = [], col = [], idx = [];
          for (let j = 0; j <= NV; j++) for (let i = 0; i <= NP; i++) { const v = j / NV, ph = i / NP * 2 * PI, th = v * (edge(ph) - .13 - .02 * sm(.75, .3, Math.sin(ph))), c = sph(th, ph).multiplyScalar(puff(th, ph) * (1 - .05 * v) + (.96 - puff(th, ph)) * sm(.7, 1, v)); pos.push(c.x, c.y, c.z); hairCol(c.y, 1, sm(.55, 1, v)); col.push(q.r, q.g, q.b); }
          for (let j = 0; j < NV; j++) for (let i = 0; i < NP; i++) { const p = j * (NP + 1) + i, r2 = p + NP + 1; idx.push(p, r2, p + 1, r2, r2 + 1, p + 1); }
          const m = hairMesh(geoOf(pos, col, idx)); m.userData.mats.forEach(z => { z.side = T.DoubleSide; });
        }
        // 피규어 머리처럼 도톰한 갈래 하나: 뿌리는 묻히고 가운데가 통통, 끝 가까이에서 둥글게 모이며 바깥·위로 살짝 뻗침
        // th0·ph0 시작, len 길이, dph 옆 흐름, W 너비, curl 뻗침 세기, tone 밝기, lift 띄움
        const tuft = (th0, ph0, len, dph, W, curl, tone, lift, dark) => {
          const N = 30, M = 20, P = [], pos = [], col = [], idx = [];
          for (let i = 0; i <= N + 1; i++) { const u = Math.min(1.03, i / N), k2 = Math.pow(Math.max(0, (u - .5) / .5), 1.7), th = Math.max(.02, th0 + len * u - curl * .2 * k2), ph = ph0 + dph * (u * u * .8 + .2 * Math.sin(u * PI)); P.push(sph(th, ph).multiplyScalar(puff(Math.min(th, 1.7), ph) - .045 + .017 * sideOf(th, ph) + .6 * (lift || 0) * (1 - .5 * sideOf(th, ph)) * Math.sin(Math.min(1, u * 1.3) * PI / 2) + curl * .24 * k2 * (1 - .42 * sideOf(th, ph)))); }
          for (let i = 0; i <= N; i++) {
            const u = i / N, c = P[i], n = c.clone().normalize(), tg = P[i + 1].clone().sub(P[Math.max(0, i - 1)]).normalize(), sd = new T.Vector3().crossVectors(tg, n).normalize(), nu = new T.Vector3().crossVectors(sd, tg).normalize();
            const wd = Math.max(.004, W * (.62 + .38 * sm(0, .35, u)) * Math.pow(Math.max(0, 1 - Math.pow(u, 1.75)), .92)), tk = wd * .5;
            for (let j = 0; j <= M; j++) {
              const a = j / M * 2 * PI, up = Math.sin(a), gr = up > 0 ? 1 - .16 * Math.pow(Math.max(0, Math.cos(a * 6)), 2) * sm(.05, .3, u) : .35;   // 겉에 얕은 머릿결 홈 두어 줄
              const p = c.clone().addScaledVector(sd, Math.cos(a) * wd).addScaledVector(nu, up * tk * gr);
              hairCol(c.y, tone * (.86 + .14 * sm(0, .4, u)) * (.8 + .2 * sm(-.1, .6, up)) * (up > 0 ? .8 + .2 * sm(.84, 1, gr) : 1), dark ? u * dark : 0); pos.push(p.x, p.y, p.z); col.push(q.r, q.g, q.b);
            }
          }
          for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const p = i * (M + 1) + j, r2 = p + M + 1; idx.push(p, p + 1, r2, r2, p + 1, r2 + 1); }
          hairMesh(geoOf(pos, col, idx));
        };
        const J = s => (R() - .5) * s;
        // 밑단: 바탕이 드러나지 않게 두 줄로 엇갈려 덮음. 얼굴에서 뒤쪽으로 쓸리는 결이고, 앞은 짧고 옆·뒤로 갈수록 길어져 밑단이 비스듬히 이어짐
        const hem = (n, off, end, W, curl, lift) => { for (let i = 0; i < n; i++) { const ph = (i + off) / n * 2 * PI + J(.08), fz = Math.sin(ph), cx = Math.cos(ph); if (fz > .8) continue; const e = edge(ph) + .17 * sm(.35, .95, Math.abs(cx)), l = 1.0 + J(.1); tuft(e + end + J(.07) - l, ph, l, -Math.sign(cx) * sm(0, .5, Math.abs(cx)) * .3 + J(.16), W + J(.04), curl * (.55 + .45 * sm(.75, .3, fz)) + J(.5), .95, lift, 1); } };
        hem(15, .5, .3, .28, 1.35, .0); hem(15, 0, .15, .28, 1.6, .015);
        // 가운데 층: 정수리 쪽에서 길게 흘러 엇갈려 덮음
        for (let i = 0; i < 12; i++) { const ph = i / 12 * 2 * PI + J(.16), fz = Math.sin(ph); if (fz > .68) continue; const e = edge(ph); tuft(.3 + J(.1), ph, e - .66 + J(.16), -Math.sign(Math.cos(ph)) * .24 + J(.3), .33 + J(.06), 1.25 + J(.5), .98, .05, 1); }
        // 윗층: 정수리에서 사방으로 길게 흘러 옆으로 휙 뻗침
        for (let i = 0; i < 9; i++) { const ph = (i + .35) / 9 * 2 * PI + J(.2), fz = Math.sin(ph); tuft(.06, ph, (fz > .5 ? .72 : .86) + J(.16), .34 + J(.34), .32 + J(.05), (fz > .5 ? .55 : .9) + J(.3), 1, .09); }
        // 정수리: 소용돌이 가마에서 살짝 들린 짧은 갈래 셋
        [[.4, .5], [2.5, .42], [4.5, .5]].forEach(([ph, l]) => tuft(.04, ph, l, .5, .2, .6, 1.02, .12));
        // 앞머리: 가운데에서 살짝 갈라져 안경 위까지 내려오는 통통한 갈래
        [[-1.0, 1.02, -.24], [-.66, 1.08, -.1], [-.3, .98, -.12], [.06, 1.1, .12], [.42, 1.0, .1], [.72, 1.06, .2], [1.02, 1.0, .24]].forEach(([o, l, d], i) => tuft(.14, PI / 2 - o * .85, l + .05, -d, .25 + (i % 2) * .03, .3, 1 - (i % 2) * .03, .07 + (i % 2) * .025, .75));
        // 동그란 검은 뿔테 안경 (다리는 부리 뒤로 숨김)
        const rimO = { gloss: .45, bump: null }, Z = new T.Vector3(0, 0, 1), RIM = .215, inner = [];
        EYES.forEach(e => {
          const n = new T.Vector3(e[0], e[1], e[2]).normalize(), c = n.clone().multiplyScalar(1.012);
          const ring = k.mesh(new T.TorusGeometry(RIM, .026, 12, 48), 0x141416, rimO); ring.position.copy(c); ring.quaternion.setFromUnitVectors(Z, n); body.add(ring);
          const lens = k.mesh(new T.CircleGeometry(RIM, 40), 0xeaf4ff, { opacity: .14, gloss: .9, line: false, bump: null }); lens.position.copy(n.clone().multiplyScalar(1.028)); lens.quaternion.setFromUnitVectors(Z, n); body.add(lens);
          inner.push(new T.Vector3(-Math.sign(e[0]) * RIM, 0, 0).applyQuaternion(ring.quaternion).add(c));
        });
        const mid = inner[0].clone().add(inner[1]).multiplyScalar(.5); mid.z += .06; mid.y += .03;
        body.add(k.mesh(new T.TubeGeometry(new T.CatmullRomCurve3([inner[0], mid, inner[1]]), 16, .024, 8, false), 0x141416, rimO));
        // 뒷머리 아래에 매달려 따로 달랑거리는 짧은 회색 땋은 머리 + 검은 머리끈 + 끝 술
        {
          const PH = -PI / 2 + .32, p0 = sph(1.6, PH).multiplyScalar(1.07);
          const out = new T.Vector3(p0.x, 0, p0.z).normalize(), side = Y.clone().cross(out);
          const br = k.group(); br.position.copy(p0); br.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side, Y, out)); body.add(br);
          const sw = k.group(); br.add(sw);
          const NL = 9, lobe = new T.SphereGeometry(1, 18, 12), cols = [0x9c9ca2, 0x88888e];
          let y = -.01;
          for (let i = 0; i < NL; i++) {
            const rr = .082 - i * .0035, s = i % 2 ? 1 : -1;
            const m = k.mesh(lobe, cols[i % 2], { bump: null });
            m.rotation.set(0, 0, s * .75); m.scale.set(rr, rr * .52, rr * .62); m.position.set(s * rr * .42, y, 0); sw.add(m);
            y -= rr * .82;
          }
          const tie = k.mesh(new T.TorusGeometry(.042, .02, 10, 24), 0x1c1c1e, { bump: null, gloss: .3 }); tie.rotation.x = PI / 2; tie.position.set(0, y + .01, 0); sw.add(tie);
          [-.5, 0, .5].forEach(rz => h.feather(sw, 0, y - .01, 0, .16, .085, 0x9c9ca2, 0x5e5e64, PI * .97, 0, rz, -.15, .5, PI / 2));
          // 흔들림: 스프링 진자 (가만히 있으면 살랑, 들면 대롱대롱, 몸이 기울면 아래로 늘어짐)
          let ax = .12, vx = 0, az = 0, vz = 0;
          k.onTick((dt, t, o) => {
            const W = o.W || 0, tl = o.tilt || 0;
            const tz = .07 * Math.sin(t * 1.9) + W * .45 * Math.sin(t * 7.5) + tl, tx = .12 + .04 * Math.sin(t * 1.3 + 1) + W * .3 * Math.sin(t * 5.2 + 1) - (o.nod || 0);
            vz += ((tz - az) * 55 - vz * 3.2) * dt; az += vz * dt; vx += ((tx - ax) * 55 - vx * 3.2) * dt; ax += vx * dt;
            sw.rotation.set(ax, 0, az);
          });
        }
        return g;
      } },

    // 9. 공작: 파란 몸, 머리 위 부채 볏 + 눈알 무늬가 있는 큰 꼬리 부채
    { id: 'peacock', name: '공작', rig: { scale: .78 },
      body(T, k) {
        const blu = C(0x1f52c8), teal = C(0x1d7a8a), grn = C(0x2a8a5a), wht = C(0xf6f6f6);
        return F({ beakColor: 0xc9b79a, gloss: .3, map: paint(k, (d, ph) => {
          let c = mix(blu, teal, .3 + .3 * Math.sin(ph * 3 + d[1] * 4));
          c = mix(c, grn, sm(-.1, -.45, d[2]) * sm(.15, -.1, d[1]));
          for (const e of EYES) { const a = ang(d, e); if (a < .2 && a > .13 && (d[1] > e[1] + .08 || d[1] < e[1] - .09)) c = mix(c, wht, .9); }
          return c;
        }, 4) });
      },
      build(T, k, ctx) {
        const h = H(T, k), g = k.group();
        // 머리 위 볏: 가는 줄기 끝에 작은 부채
        [-.36, -.18, 0, .18, .36].forEach(a => {
          const pv = k.group(); pv.rotation.set(-.15, 0, a); g.add(pv);
          k.at(pv, k.mesh(new T.CylinderGeometry(.012, .016, .42, 6), 0x2a4a90, { line: false, bump: null }), 0, .21, 0);
          const tip = k.mesh(new T.SphereGeometry(.06, 14, 10), 0x2a8ad0, { gloss: .4 }); tip.scale.set(1, 1.2, .45); tip.position.set(0, .45, 0); pv.add(tip);
        });
        // 꼬리 부채
        const R = 1.75, t0 = -.22, tl = PI + .44;
        const tex = k.tex(1024, 1024, (x, w) => {
          const c = w / 2, P = (a, r) => [c + Math.cos(a) * r * c, c - Math.sin(a) * r * c];
          const g0 = x.createRadialGradient(c, c, 0, c, c, c); g0.addColorStop(0, '#1d5a3a'); g0.addColorStop(.6, '#2f8a4a'); g0.addColorStop(.9, '#7aa040'); g0.addColorStop(1, '#8aa848');
          x.fillStyle = g0; x.beginPath(); x.arc(c, c, c * .9, 0, PI * 2); x.fill();
          x.strokeStyle = 'rgba(200,220,120,.35)'; x.lineWidth = 2;
          for (let i = 0; i <= 90; i++) { const a = t0 + tl * i / 90, p = P(a, .99); x.beginPath(); x.moveTo(c, c); x.lineTo(p[0], p[1]); x.stroke(); }
          const eye = (a, r, s) => { const [px, py] = P(a, r); [['#c8a83a', 1], ['#3aa05a', .8], ['#2a6ad8', .56], ['#141a50', .33]].forEach(([col, f]) => { x.fillStyle = col; x.beginPath(); x.ellipse(px, py, s * f * .85, s * f, -a + PI / 2, 0, PI * 2); x.fill(); }); };
          for (let i = 0; i <= 13; i++) eye(t0 + .06 + (tl - .12) * i / 13, .88, 50);
          for (let i = 0; i <= 10; i++) eye(t0 + .1 + (tl - .2) * (i + .5) / 11, .63, 38);
          for (let i = 0; i <= 6; i++) eye(t0 + .2 + (tl - .4) * (i + .5) / 7, .4, 26);
        });
        const fan = k.mesh(new T.CircleGeometry(R, 96, t0, tl), 0xffffff, { map: tex, side: T.DoubleSide, line: false, bump: null });
        fan.userData.mats.forEach(q => { q.alphaTest = .5; q.needsUpdate = true; });
        fan.position.set(0, -.45, -.85); fan.rotation.x = -.32; ctx.body.add(fan);
        return g;
      } },

    // 10. 청둥오리: 초록 머리, 하얀 목테, 밤색 가슴, 회색 몸, 날개에 파란 무늬 + 말린 검은 꼬리깃
    { id: 'mallard', name: '청둥오리',
      body(T, k) {
        const grn = C(0x1c6a3e), wht = C(0xf6f6f2), chest = C(0x7a3e22), gray = C(0xb4b2aa), back = C(0x6e6458), spec = C(0x2f4fc8);
        return F({ beakColor: 0xf0c22a, gloss: .2, map: paint(k, (d, ph) => {
          let c = mix(gray, back, sm(-.1, -.5, d[2]) * sm(-.6, -.3, d[1]));
          c = mix(c, chest, sm(-.05, .3, d[2]) * sm(-.7, -.5, d[1]));
          c = mix(c, wht, sm(-.3, -.24, d[1]) * sm(-.12, -.18, d[1]));
          c = mix(c, mix(grn, C(0x2a8a5a), .5 + .5 * Math.sin(ph * 2)), sm(-.2, -.12, d[1]));
          const side = sm(.72, .82, Math.abs(d[0])) * sm(-.1, -.2, d[2]) * sm(.6, .45, -d[2]);
          if (d[1] < -.3 && d[1] > -.48) c = mix(c, Math.abs(d[1] + .39) < .06 ? spec : wht, side);
          return c;
        }, 4) });
      },
      build(T, k, ctx) {
        const h = H(T, k);
        h.tail(ctx.body, -.4, [-.35, -.12, .12, .35].map(rz => [.5, .17, 0xf2f2ee, 0xe2e2dc, -PI * .62, rz, 0]));
        const p = k.on(0, -.12, -.99, -.02), curl = k.mesh(new T.TorusGeometry(.11, .028, 8, 28, PI * 1.5), 0x15151a, { gloss: .3, line: false });
        curl.position.copy(p).add(new T.Vector3(0, .12, -.04)); curl.rotation.set(0, PI / 2, -PI * .25); ctx.body.add(curl);
      } }
  ];

  // 다른 종류 파일(part2 등)에서 이 파일의 도우미를 바로 가져다 쓰도록 내보냄
  (window.PiyakHelp = window.PiyakHelp || {}).birds = { H, F, paint, sm, C, mix, ang, EYES, eyeAng, list: BIRDS };
  window.PiyakBirds = BIRDS;
})();
