/* 삐랑이 3D 인형 베이스
   사용법: const c = PiyakChick.create(THREE, {color:0xffe27a, style:'plush'|'toon', pose:'stand'|'surprise'|'flat'});
           scene.add(c.group);  매 프레임 c.update(dt, 초);
           c.setPose('flat'); c.setStyle('toon'); c.setColor(0xffc2d4); c.poke();
           c.hold(true)  → 잡힘: 놀란 얼굴 + 날개 퍼덕 + 다리 버둥 / c.hold(false) → 내려놓기 (꾹 눌렸다 원래 포즈)
           c.drunkFall(초) → 술 취함(변형 drunk): 벌러덩 누워 음표 띄우며 노래, 끝나면 비틀비틀 천천히 일어남 / c.onHic = () => {...} 딸꾹 소리용
           c.trip(초)    → 넘어짐: 기절처럼 풀썩 쓰러지지만 영혼은 안 나옴 (변형의 trip:true 면 세게 떨어질 때 화 대신 이것, 'trip' 알림도 보냄)
           c.faint(초)   → 기절: 풀썩 옆으로 쓰러져 눈 감고, 몸에서 영혼이 빠져나와 둥실 떠오름, 끝나면 영혼이 쏙 돌아오며 화들짝 깨어남 (기본 4.5초, 변형의 faint:true 면 세게 떨어질 때 화 대신 이것)
           c.angry(초)   → 화내기: 눈썹·가는 눈·빨간 볼·부풀기·발 구르기·화남 표시와 김 (기본 2.8초)
           c.setDark(true)    → 불 끄기: glow 가 있는 변형은 빛남
           c.shatter(done)    → 산산조각 났다가 다시 붙음 (다 붙으면 done 호출)
           c.setVariant(def)  → 변형 입히기: 몸 재질·모양(def.body), 머리 위·몸·주변 소품(def.build), null 이면 기본 삐랑이
             def = { name, body: {color, gloss, metal, opacity, map, bump, shape(v), scale:[x,y,z], noLegs, base,
                                  glow(불 끄면 빛나는 색), emit(늘 빛나는 색), eyeColor, beakColor, holdLeg(들면 다리 길이 배수), noFlap(잡아도 날개 안 펼침), shutEyes(불 켜져 있으면 눈 감고 불 끄면 뜸), wingsOut(0~1, 안 잡아도 입체 날개를 그만큼 펼쳐 둠), flapColor(퍼덕 날개 색), thug(화낼 때 삐딱한 눈·눈썹), legColor(다리 색), beakLowColor(아래 부리 색), eyeScale(눈동자 크기 배수), eyeOut(눈·눈썹을 몸 밖으로 더 빼는 거리), noFace(눈·부리 숨김)} 또는 (THREE,kit)=>{...},
                     rig: {x, scale}, sink, scale, build(THREE, kit, ctx) }   ctx = {head, body, root, outer, twin}
           c.onStomp = () => {...}  → 화나서 발을 '딱' 내려찍을 때마다 불림 (소리 넣기용)
   크기: 서 있을 때 높이 약 2.4 (게임에서는 group.scale 로 줄여 쓰기) */
(function () {
  'use strict';
  const POSES = {
    stand:    { sx: 1.04, sy: 1.00, sz: 1.00, cy: 1.30, mouth: 0, eye: 1,    legs: 1, by: .08 },
    surprise: { sx: .97,  sy: 1.07, sz: .97,  cy: 1.38, mouth: 1, eye: 1.35, legs: 1, by: .24 },
    flat:     { sx: 1.30, sy: .46,  sz: 1.55, cy: .46,  mouth: 0, eye: 0,    legs: 0, by: -.22 }
  };
  const LINE = 0x2a1a10, BEAK = 0xf7952f;
  let shared = null;

  function sharedRes(THREE) {
    if (shared) return shared;
    const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
    const fuzz = new THREE.CanvasTexture(cv(256, 256, x => {
      const d = x.createImageData(256, 256);
      for (let i = 0; i < d.data.length; i += 4) { const v = 190 + Math.random() * 65; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      x.putImageData(d, 0, 0);
    }));
    fuzz.wrapS = fuzz.wrapT = THREE.RepeatWrapping; fuzz.repeat.set(4, 3);
    const hatch = new THREE.CanvasTexture(cv(128, 128, x => {
      const g = x.createRadialGradient(64, 64, 8, 64, 64, 62);
      g.addColorStop(0, 'rgba(255,110,110,.55)'); g.addColorStop(1, 'rgba(255,110,110,0)');
      x.fillStyle = g; x.fillRect(0, 0, 128, 128);
      x.strokeStyle = 'rgba(232,50,60,.85)'; x.lineWidth = 4; x.lineCap = 'round';
      for (let i = -5; i <= 5; i++) { x.beginPath(); x.moveTo(52 + i * 11, 100); x.lineTo(70 + i * 11, 28); x.stroke(); }
      x.globalCompositeOperation = 'destination-in';
      const m = x.createRadialGradient(64, 64, 34, 64, 64, 62);
      m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = m; x.fillRect(0, 0, 128, 128);
    }));
    hatch.encoding = THREE.sRGBEncoding;
    const tagTex = new THREE.CanvasTexture(cv(128, 80, x => {
      x.fillStyle = '#fffdf6'; x.fillRect(0, 0, 128, 80);
      x.fillStyle = '#ff7d6e'; x.fillRect(0, 0, 128, 14);
      x.fillStyle = '#3a2410'; x.font = '30px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('삐랑', 64, 48);
    }));
    tagTex.encoding = THREE.sRGBEncoding;
    const madTex = new THREE.CanvasTexture(cv(128, 128, x => {
      x.translate(64, 64); x.lineCap = 'round';
      for (const [w, c] of [[24, '#fff'], [12, '#e8333a']]) {
        x.strokeStyle = c; x.lineWidth = w;
        for (let k = 0; k < 4; k++) { x.rotate(Math.PI / 2); x.beginPath(); x.moveTo(13, -46); x.quadraticCurveTo(13, -13, 46, -13); x.stroke(); }
      }
    }));
    madTex.encoding = THREE.sRGBEncoding;
    const soulTex = new THREE.CanvasTexture(cv(128, 160, x => {
      x.shadowColor = 'rgba(150,200,255,.9)'; x.shadowBlur = 14;
      const g = x.createLinearGradient(0, 10, 0, 150); g.addColorStop(0, 'rgba(255,255,255,.97)'); g.addColorStop(.7, 'rgba(235,245,255,.85)'); g.addColorStop(1, 'rgba(220,235,255,.15)');
      x.fillStyle = g; x.beginPath(); x.arc(64, 62, 44, Math.PI, 0);
      x.bezierCurveTo(108, 104, 96, 118, 84, 128); x.quadraticCurveTo(74, 118, 66, 134); x.quadraticCurveTo(56, 120, 46, 140); x.quadraticCurveTo(38, 118, 22, 124);
      x.bezierCurveTo(26, 108, 20, 92, 20, 62); x.fill(); x.shadowBlur = 0;
      // 삐랑이 얼굴: 동그란 검은 눈 + 하이라이트, 분홍 볼, 위아래 두 덩이 주황 부리
      x.fillStyle = 'rgba(255,150,170,.6)'; [33, 95].forEach(cx => { x.beginPath(); x.ellipse(cx, 70, 8.5, 5, 0, 0, 7); x.fill(); });
      [45, 83].forEach(cx => { x.fillStyle = '#1e1410'; x.beginPath(); x.ellipse(cx, 57, 3.3, 4, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.arc(cx + 1.1, 55.6, 1.1, 0, 7); x.fill(); });
      x.fillStyle = '#f7952f'; x.beginPath(); x.ellipse(64, 65, 8.5, 7.5, 0, 0, 7); x.fill();
      x.fillStyle = '#ec8424'; x.beginPath(); x.ellipse(64, 75.5, 5.8, 4.2, 0, 0, 7); x.fill();
      x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(61, 62.5, 2.6, 1.8, -.4, 0, 7); x.fill();
    }));
    soulTex.encoding = THREE.sRGBEncoding;
    const puffTex = new THREE.CanvasTexture(cv(64, 64, x => {
      const g = x.createRadialGradient(32, 32, 4, 32, 32, 30);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.6, 'rgba(250,250,250,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    }));
    const grad = new THREE.DataTexture(new Uint8Array([175, 175, 175, 255, 228, 228, 228, 255, 255, 255, 255, 255]), 3, 1);
    grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;

    // 몸통: 공 모양 + 엉덩이 아래쪽 작고 뾰족한 꼬리
    const body = new THREE.SphereGeometry(1, 96, 72);
    {
      const p = body.attributes.position, nrm = body.attributes.normal, v = new THREE.Vector3();
      const tail = new THREE.Vector3(0, -.5, -1).normalize(), push = new THREE.Vector3(0, .6, -1).normalize(), c = Math.cos(.24), bump = [];
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const d = v.dot(tail); let k = 0;
        if (d > c) { const t = (d - c) / (1 - c); k = t * t * t * t; v.addScaledVector(push, k * .24); }
        bump.push(k > 0);
        p.setXYZ(i, v.x, v.y, v.z);
      }
      const keep = nrm.array.slice();
      body.computeVertexNormals();
      for (let i = 0; i < p.count; i++) if (!bump[i]) nrm.setXYZ(i, keep[i * 3], keep[i * 3 + 1], keep[i * 3 + 2]);
    }
    const hull = (geo, t) => {
      const g = geo.clone(), p = g.attributes.position, n = g.attributes.normal;
      for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * t, p.getY(i) + n.getY(i) * t, p.getZ(i) + n.getZ(i) * t);
      return g;
    };
    const beak = new THREE.SphereGeometry(1, 32, 20);
    const leg = new THREE.CylinderGeometry(.032, .032, 1, 10); leg.translate(0, -.5, 0);
    const foot = new THREE.CylinderGeometry(.03, .03, 1, 10); foot.rotateX(Math.PI / 2); foot.translate(0, 0, .5);
    const stem = new THREE.CylinderGeometry(1, 1, 1, 20, 1, true);
    // 날개: 반원 모양. 곧은 윗변(지름)이 어깨에 붙고 둥근 쪽이 아래로
    const wing = new THREE.SphereGeometry(1, 36, 24);
    {
      const p = wing.attributes.position;
      for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) * .07);
      wing.computeVertexNormals(); wing.translate(0, -.04, -.12);
    }
    shared = {
      fuzz, hatch, tagTex, madTex, soulTex, puffTex, grad, body, hull, brow: new THREE.BoxGeometry(.24, .055, .04),
      bodyLine: hull(body, .035), beak, wing, wingLine: hull(wing, .22), beakLine: hull(beak, .14),
      eye: new THREE.SphereGeometry(.062, 16, 12), leg, foot, stem, stemLine: new THREE.CylinderGeometry(1.25, 1.25, 1, 20, 1, true),
      stitch: new THREE.BoxGeometry(.06, .018, .018), tag: new THREE.BoxGeometry(.26, .16, .012),
      lineMat: new THREE.MeshBasicMaterial({ color: LINE, side: THREE.BackSide })
    };
    return shared;
  }

  // 단위 구 위의 점 n 주변 접평면 좌표 (x,y) → 구 위의 점
  function onSphere(THREE, n, x, y, r) {
    const up = Math.abs(n.y) > .95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const t1 = new THREE.Vector3().crossVectors(up, n).normalize(), t2 = new THREE.Vector3().crossVectors(n, t1);
    return n.clone().addScaledVector(t1, x).addScaledVector(t2, y).normalize().multiplyScalar(r);
  }

  function create(THREE, opt) {
    opt = opt || {};
    const S0 = sharedRes(THREE), V = (x, y, z) => new THREE.Vector3(x, y, z);
    const outer = new THREE.Group(); outer.name = 'piyak-chick';
    const root = new THREE.Group(); outer.add(root);
    const P = Object.assign({ sq: 0, sv: 0 }, POSES[opt.pose] || POSES.stand);
    const goal = Object.assign({}, POSES[opt.pose] || POSES.stand);
    let style = opt.style === 'toon' ? 'toon' : 'plush';
    const CM = THREE.ColorManagement, L = c => (CM && (CM.legacyMode === false || CM.enabled === true)) ? new THREE.Color(c) : new THREE.Color(c).convertSRGBToLinear();
    const color = L(opt.color != null ? opt.color : 0xffe27a);

    const mats = {
      plush: {
        body: new THREE.MeshPhysicalMaterial({ color, roughness: .95, sheen: .45, sheenRoughness: .5, sheenColor: L(0xfff0b0), bumpMap: S0.fuzz, bumpScale: .012 }),
        beak: new THREE.MeshPhysicalMaterial({ color: L(BEAK), roughness: .9, sheen: .4, sheenRoughness: .5, sheenColor: L(0xffc890), bumpMap: S0.fuzz, bumpScale: .01 }),
        eye: new THREE.MeshStandardMaterial({ color: L(0x120a05), roughness: .12 }),
        leg: new THREE.MeshStandardMaterial({ color: L(0x4a3220), roughness: .85 }),
        line: new THREE.MeshStandardMaterial({ color: L(0x5a3c1e), roughness: .9 })
      },
      toon: {
        body: new THREE.MeshToonMaterial({ color, gradientMap: S0.grad }),
        beak: new THREE.MeshToonMaterial({ color: L(BEAK), gradientMap: S0.grad }),
        eye: new THREE.MeshBasicMaterial({ color: 0x140c06 }),
        leg: new THREE.MeshBasicMaterial({ color: LINE }),
        line: new THREE.MeshBasicMaterial({ color: LINE })
      }
    };
    mats.plush.beakLo = mats.plush.beak.clone(); mats.toon.beakLo = mats.toon.beak.clone();
    const m = mats[style];

    // 몸통
    const body = new THREE.Mesh(S0.body, m.body); body.castShadow = true; body.receiveShadow = true; root.add(body);
    const bodyLine = new THREE.Mesh(S0.bodyLine, S0.lineMat); body.add(bodyLine);

    // 볼터치 (몸통 표면에 붙인 빗금)
    // 몸 표면에 붙은 무늬들: 변형 모양이 바뀌면 함께 다시 붙임
    const decals = [], blushes = [];
    const decal = g => decals.push({ g, orig: g.attributes.position.array.slice() });
    const blushMat = new THREE.MeshBasicMaterial({ map: S0.hatch, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    [-1, 1].forEach(s => {
      const n = V(s * .52, .02, .855).normalize(), g = new THREE.PlaneGeometry(.62, .46, 10, 8), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const q = onSphere(THREE, n, p.getX(i), p.getY(i), 1.006); p.setXYZ(i, q.x, q.y, q.z); }
      g.computeVertexNormals(); const bm = new THREE.Mesh(g, blushMat); body.add(bm); blushes.push(bm); decal(g);
    });
    // 술 취함(주류): 볼 위로 넓게 번지는 붉은 홍조, 누워 노래할 때 떠오르는 음표
    const cvs = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
    const flushTex = cvs(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,30,60,.95)'); g.addColorStop(.5, 'rgba(255,50,80,.6)'); g.addColorStop(1, 'rgba(255,70,100,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
    const flushMat = new THREE.MeshBasicMaterial({ map: flushTex, transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -3 });
    const flushes = [-1, 1].map(s => {
      const n = V(s * .5, .02, .86).normalize(), g = new THREE.PlaneGeometry(.92, .66, 12, 10), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const q = onSphere(THREE, n, p.getX(i), p.getY(i), 1.009); p.setXYZ(i, q.x, q.y, q.z); }
      g.computeVertexNormals(); const fm = new THREE.Mesh(g, flushMat); fm.visible = false; body.add(fm); decal(g); return fm;
    });
    const noteTex = [0, 1].map(two => cvs(96, 96, x => { x.fillStyle = '#fff'; x.strokeStyle = '#3a2a4a'; x.lineWidth = 5;
      const head = (cx, cy) => { x.beginPath(); x.ellipse(cx, cy, 15, 11, -.4, 0, Math.PI * 2); x.fill(); x.stroke(); };
      if (two) { x.beginPath(); x.moveTo(36, 72); x.lineTo(36, 18); x.lineTo(80, 10); x.lineTo(80, 64); x.stroke(); x.lineWidth = 10; x.beginPath(); x.moveTo(36, 22); x.lineTo(80, 14); x.stroke(); x.lineWidth = 5; head(23, 74); head(67, 66); }
      else { x.beginPath(); x.moveTo(52, 74); x.lineTo(52, 12); x.quadraticCurveTo(58, 30, 78, 40); x.quadraticCurveTo(70, 50, 74, 60); x.stroke(); head(39, 76); } }));
    const notes = [0, 1, 2, 3].map(i => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex[i % 2], transparent: true, depthWrite: false, opacity: 0, color: [0xffd84a, 0xff8fb8, 0x8fd8ff, 0xc4a0ff][i] })); sp.visible = false; sp.renderOrder = 6; outer.add(sp); return sp; });
    const hp = new THREE.Vector3();
    // 옆구리 "7" 날개 선
    const wings = [];
    [-1, 1].forEach(s => {
      const n = V(s * .93, -.02, -.36).normalize();
      const pts = [[-.13, .11], [.07, .13], [.1, .1], [-.02, -.15]].map(([x, y]) => onSphere(THREE, n, x * s, y, 1.008));
      const w = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .016, 6), m.line);
      body.add(w); wings.push(w); decal(w.geometry);
    });
    const sevens = wings.slice();
    // 펼치는 날개 (잡혔을 때만 나옴)
    const flaps = [-1, 1].map(s => {
      const piv = new THREE.Group(), f = new THREE.Mesh(S0.wing, m.body), fl = new THREE.Mesh(S0.wingLine, S0.lineMat);
      f.castShadow = true; f.add(fl); piv.add(f); piv.visible = false; root.add(piv);
      return { s, piv, f, fl };
    });
    // 화남: 눈썹, 머리 위 화남 표시, 김
    const brows = [-1, 1].map(() => { const b = new THREE.Mesh(S0.brow, m.eye); b.visible = false; root.add(b); return b; });
    const mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: S0.madTex, transparent: true, depthWrite: false }));
    mark.visible = false; root.add(mark);
    const soul = new THREE.Sprite(new THREE.SpriteMaterial({ map: S0.soulTex, transparent: true, depthWrite: false, opacity: 0 })); soul.visible = false; soul.renderOrder = 5; outer.add(soul);
    const rootBase = new THREE.Vector3(); let flopHit = false;
    // 굴러가기(공 변형): 뷰어가 RQ 를 돌리면 몸 가운데를 축으로 데굴데굴 (주변 소품 outer 는 안 돎)
    const RQ = new THREE.Quaternion(), RC = new THREE.Vector3(), RO = new THREE.Vector3(); let RY0 = 0;
    const puffs = [0, 1, 2, 3].map(j => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: S0.puffTex, transparent: true, depthWrite: false, opacity: 0 }));
      sp.visible = false; root.add(sp); return { sp, s: j % 2 ? 1 : -1, ph: (j >> 1) * .5 };
    });
    // 꼬리 아래 "^" 선 (뒤에서 보면 보이는 꼬리 끝)
    {
      const tl = V(0, -.5, -1).normalize(), push = V(0, .6, -1).normalize(), c = Math.cos(.24);
      const pts = [[-.26, -.4], [-.15, -.22], [-.06, -.08], [0, -.01], [.06, -.08], [.15, -.22], [.26, -.4]].map(([x, y]) => {
        const q = onSphere(THREE, tl, x, y, 1), d = q.dot(tl);
        if (d > c) { const t = (d - c) / (1 - c); q.addScaledVector(push, t * t * t * t * .24); }
        return q.multiplyScalar(1.01);
      });
      const w = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, .016, 6), m.line);
      body.add(w); wings.push(w); decal(w.geometry);
    }
    // 인형 바느질선과 택 (인형 재질에서만)
    const stitches = new THREE.InstancedMesh(S0.stitch, mats.plush.line, 64);
    {
      const o = new THREE.Object3D();
      for (let i = 0; i < 64; i++) {
        const a = i / 64 * Math.PI * 2, r = Math.sqrt(1 - .2 * .2);
        o.position.set(Math.cos(a) * r * 1.004, Math.sin(a) * r * 1.004, -.2);
        o.quaternion.setFromUnitVectors(V(1, 0, 0), V(-Math.sin(a), Math.cos(a), 0));
        o.updateMatrix(); stitches.setMatrixAt(i, o.matrix);
      }
      body.add(stitches);
    }
    const tag = new THREE.Mesh(S0.tag, new THREE.MeshStandardMaterial({ map: S0.tagTex, roughness: .9 }));
    { const n = V(-.72, -.5, -.48).normalize(); tag.position.copy(n).multiplyScalar(1.1); tag.quaternion.setFromUnitVectors(V(1, 0, 0), n); tag.rotateX(.4); body.add(tag); }

    // 부리 (위 큰 타원 + 아래 작은 타원, 놀라면 길게 늘어남)
    const beakU = new THREE.Mesh(S0.beak, m.beak), beakL = new THREE.Mesh(S0.beak, m.beakLo), stem = new THREE.Mesh(S0.stem, m.beak);
    [beakU, beakL, stem].forEach(b => { b.castShadow = true; root.add(b); });
    const gape = new THREE.Mesh(S0.beak, new THREE.MeshStandardMaterial({ color: new THREE.Color(0x8a2f42).convertSRGBToLinear(), roughness: .6 })); gape.visible = false; root.add(gape);   // 노래할 때 부리 사이로 보이는 입속
    const lineU = new THREE.Mesh(S0.beakLine, S0.lineMat), lineL = new THREE.Mesh(S0.beakLine, S0.lineMat), lineS = new THREE.Mesh(S0.stemLine, S0.lineMat);
    beakU.add(lineU); beakL.add(lineL); stem.add(lineS);
    // 눈
    const eyes = [-1, 1].map(() => { const e = new THREE.Mesh(S0.eye, m.eye); root.add(e); return e; });
    // 다리
    const legs = [-1, 1].map(() => {
      const l = new THREE.Mesh(S0.leg, m.leg), f = new THREE.Mesh(S0.foot, m.leg);
      l.castShadow = f.castShadow = true; root.add(l); root.add(f); return { l, f };
    });
    const outlines = [bodyLine, lineU, lineL, lineS].concat(flaps.map(w => w.fl));

    // ── 변형(바리에이션) ──────────────────────────────
    // 머리 위 소품 자리: 몸 꼭대기를 따라다님
    const head = new THREE.Group(); head.name = 'head'; root.add(head);
    let acc = null, VB = null, shapeFn = null, bottomY = -1, topY = 1;
    const Vs = V(1, 1, 1);
    const accItems = [], subs = [], ticks = [], events = [];
    const shp = v => shapeFn ? shapeFn(v) : v;
    // 모양 함수로 몸 지오메트리 다시 만들기 (법선은 이음매 없이 수치로 계산)
    function shapedGeo(src, fn, keepNormals) {
      const g = src.clone(), p = g.attributes.position, n = g.attributes.normal;
      const v = V(0, 0, 0), n0 = V(0, 0, 0), t1 = V(0, 0, 0), t2 = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0), q = V(0, 0, 0), e = .004;
      const op = src.attributes.position, on = src.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(op, i); n0.fromBufferAttribute(on, i);
        const out = fn(v.clone());
        if (!keepNormals) {
          t1.set(0, 1, 0); if (Math.abs(n0.y) > .9) t1.set(1, 0, 0);
          t1.crossVectors(t1, n0).normalize(); t2.crossVectors(n0, t1);
          a.subVectors(fn(q.copy(v).addScaledVector(t1, e)), fn(V(0, 0, 0).copy(v).addScaledVector(t1, -e)));
          b.subVectors(fn(q.copy(v).addScaledVector(t2, e)), fn(V(0, 0, 0).copy(v).addScaledVector(t2, -e)));
          const nn = V(0, 0, 0).crossVectors(a, b).normalize(); if (nn.dot(n0) < 0) nn.negate();
          if (nn.lengthSq() > .5) n.setXYZ(i, nn.x, nn.y, nn.z);
        }
        p.setXYZ(i, out.x, out.y, out.z);
      }
      p.needsUpdate = true; if (keepNormals) g.computeVertexNormals();
      return g;
    }
    let ownBody = null;
    function setShape(fn, uvf, geoFn) {
      if (uvf && !fn) fn = v => v;
      shapeFn = fn || null;
      if (ownBody) { ownBody.g.dispose(); ownBody.l.dispose(); ownBody = null; }
      if (fn) {
        const g = geoFn ? geoFn(THREE) : shapedGeo(S0.body, fn), l = geoFn ? g.clone().scale(1.035, 1.035, 1.035) : S0.hull(g, .035); ownBody = { g, l }; body.geometry = g; bodyLine.geometry = l;
        // 무늬 펴 바르기: 원래 공 위 점 → [u, v]
        if (uvf) { const op = g.attributes.position, uv = g.attributes.uv, q = V(0, 0, 0); for (let i = 0; i < uv.count; i++) { const t = uvf(q.fromBufferAttribute(op, i)); uv.setXY(i, t[0], t[1]); } uv.needsUpdate = true; }
      }
      else { body.geometry = S0.body; bodyLine.geometry = S0.bodyLine; }
      decals.forEach(d => {
        const p = d.g.attributes.position, o = d.orig;
        for (let i = 0; i < p.count; i++) { const q = shp(V(o[i * 3], o[i * 3 + 1], o[i * 3 + 2])); p.setXYZ(i, q.x, q.y, q.z); }
        p.needsUpdate = true; d.g.computeVertexNormals();
      });
      bottomY = shp(V(0, -1, 0)).y; topY = shp(V(0, 1, 0)).y;
    }
    // 몸 재질 바꾸기 (null 이면 기본 천/그림체)
    let flapMats = null;
    function setLook(vb) {
      const pm = mats.plush.body, tm = mats.toon.body;
      vb = vb || {};
      const gl = vb.gloss || 0, op = vb.opacity == null ? 1 : vb.opacity;
      const col = vb.color != null ? L(vb.color) : (vb.map ? L(0xffffff) : color);
      pm.color.copy(col); tm.color.copy(vb.toonColor != null ? L(vb.toonColor) : col);
      pm.map = tm.map = vb.map || null;
      pm.flatShading = tm.flatShading = !!vb.flat;
      pm.roughness = vb.rough != null ? vb.rough : .95 - gl * .75;
      pm.metalness = vb.metal || 0;
      pm.sheen = vb.sheen != null ? vb.sheen : .45 * (1 - gl);
      pm.sheenColor.copy(vb.sheenColor != null ? L(vb.sheenColor) : L(0xfff0b0));
      pm.bumpMap = vb.bump === null ? null : (vb.bump || S0.fuzz);
      pm.bumpScale = vb.bumpScale != null ? vb.bumpScale : .012;
      pm.transparent = tm.transparent = op < 1; pm.opacity = tm.opacity = op;
      pm.clearcoat = vb.clearcoat || 0; pm.clearcoatRoughness = .15;
      pm.needsUpdate = tm.needsUpdate = true;
      body.castShadow = op > .6;
      const ec = L(vb.eyeColor != null ? vb.eyeColor : 0x120a05);
      mats.plush.eye.color.copy(ec); mats.toon.eye.color.copy(vb.eyeColor != null ? ec : L(0x140c06));
      const bk = L(vb.beakColor != null ? vb.beakColor : BEAK); mats.plush.beak.color.copy(bk); mats.toon.beak.color.copy(bk);
      const bl = vb.beakLowColor != null ? L(vb.beakLowColor) : bk; mats.plush.beakLo.color.copy(bl); mats.toon.beakLo.color.copy(bl);
      mats.plush.leg.color.copy(L(vb.legColor != null ? vb.legColor : 0x4a3220)); mats.toon.leg.color.copy(L(vb.legColor != null ? vb.legColor : LINE));
      // 화풍 입히기: vb.paint(재질, 부위, 그림체 이름) / vb.blushMap 볼터치 그림. 다른 변형으로 바뀌면 원래대로
      ['plush', 'toon'].forEach(st => ['body', 'beak', 'beakLo', 'leg', 'eye'].forEach(n => { const q = mats[st][n]; if (!q.userData.painted && !vb.paint) return; delete q.onBeforeCompile; delete q.customProgramCacheKey; q.userData.painted = !!vb.paint; if (vb.paint) vb.paint(q, n, st); if (n !== 'body' && 'bumpMap' in q && st === 'plush' && n !== 'leg' && n !== 'eye') { q.bumpMap = vb.paint ? null : S0.fuzz; q.sheen = vb.paint ? 0 : .4; } q.needsUpdate = true; }));
      { const bt = vb.blushMap || S0.hatch; if (blushMat.map !== bt) { blushMat.map = bt; blushMat.needsUpdate = true; } }
      // 퍼덕 날개 색 (없으면 몸과 같은 재질)
      if (flapMats) { flapMats.plush.dispose(); flapMats.toon.dispose(); flapMats = null; }
      if (vb.flapColor != null) { flapMats = { plush: pm.clone(), toon: tm.clone() }; [flapMats.plush, flapMats.toon].forEach(q => { q.map = null; if (q.emissiveMap) q.emissiveMap = null; q.color.copy(L(vb.flapColor)); q.side = THREE.DoubleSide; if (q.sheenColor) { q.sheen = .25; q.sheenColor.copy(L(vb.flapColor)).offsetHSL(0, 0, .15); } q.needsUpdate = true; }); }
      applyGlow();
    }
    // 빛나기: emit 은 늘, glow 는 불을 껐을 때만
    let dark = false;
    const NOGLOW = new THREE.Color(0);
    function glowOf(o) { return o ? (o.emit != null ? o.emit : (dark && o.glow != null ? o.glow : null)) : null; }
    function setEmissive(mat, c, map, k) {
      if (!mat.emissive) return;
      if (c == null) { mat.emissive.copy(NOGLOW); mat.emissiveMap = null; }
      else { mat.emissive.copy(L(c)); mat.emissiveMap = map || null; mat.emissiveIntensity = k || 1; }
      mat.needsUpdate = true;
    }
    function applyGlow() {
      const g = glowOf(VB);
      const gm = VB && (VB.glowMap || VB.map); setEmissive(mats.plush.body, g, gm, VB && VB.glowK); setEmissive(mats.toon.body, g, gm, VB && VB.glowK);
      accItems.forEach(x => { const c = glowOf(x.o); setEmissive(x.plush, c, x.o.glowMap || x.o.map, x.o.glowK); setEmissive(x.toon, c, x.o.glowMap || x.o.map, x.o.glowK); });
      // eyeGlow: 불 끄면 눈이 그 색으로 빛남 (구미호의 노란 눈)
      const eg = dark && VB && VB.eyeGlow != null ? L(VB.eyeGlow) : null, ec = L(VB && VB.eyeColor != null ? VB.eyeColor : 0x120a05);
      mats.plush.eye.color.copy(eg || ec); mats.plush.eye.emissive.copy(eg || L(0)); mats.plush.eye.emissiveIntensity = eg ? 1.2 : 1;
      mats.toon.eye.color.copy(eg || (VB && VB.eyeColor != null ? ec : L(0x140c06)));
    }
    function makeKit(dispose) {
      const geos = dispose.geos, texs = dispose.texs;
      const kit = {
        THREE, V, PI: Math.PI,
        get style() { return style; },
        group() { return new THREE.Group(); },
        tex(w, h, draw, o) {
          const c = document.createElement('canvas'); c.width = w; c.height = h; if (!(window.PiyakTexHook && window.PiyakTexHook(c, draw, o))) draw(c.getContext('2d', o), w, h);
          const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; texs.push(t); return t;
        },
        // 흑백 높낮이 텍스처 (bump 용)
        gray(w, h, draw, o) {
          const c = document.createElement('canvas'); c.width = w; c.height = h; if (!(window.PiyakTexHook && window.PiyakTexHook(c, draw, o))) draw(c.getContext('2d', o), w, h);
          const t = new THREE.CanvasTexture(c); texs.push(t); return t;
        },
        // geo 는 최종 크기로 만들기 (테두리 두께가 고르게 나오도록)
        mesh(geo, col, o) {
          o = o || {}; geos.push(geo);
          const gl = o.gloss || 0, op = o.opacity == null ? 1 : o.opacity, tr = op < 1;
          const base = { color: L(o.map ? 0xffffff : col), map: o.map || null, transparent: tr, opacity: op, side: o.side || THREE.FrontSide };
          if (o.map && col != null && col !== 0xffffff) base.color = L(col);
          if (tr) base.depthWrite = o.depthWrite != null ? o.depthWrite : op > .6;
          let plush = new THREE.MeshStandardMaterial(Object.assign({}, base, { roughness: o.rough != null ? o.rough : .9 - gl * .65, metalness: o.metal || 0 },
            o.bump ? { bumpMap: o.bump, bumpScale: o.bumpScale || .02 } : gl < .5 && !tr && o.bump !== null ? { bumpMap: S0.fuzz, bumpScale: .006 } : {}));
          let toon = new THREE.MeshToonMaterial(Object.assign({}, base, { gradientMap: S0.grad }));
          if (o.skin) { plush.dispose(); toon.dispose(); plush = mats.plush.body.clone(); toon = mats.toon.body.clone(); [plush, toon].forEach(q => { q.color.copy(L(col)); q.map = null; q.emissiveMap = null; q.side = base.side; if (q.sheenColor && col !== 0xffffff) q.sheenColor.lerp(L(col), .5); q.needsUpdate = true; }); }
          const me = new THREE.Mesh(geo, style === 'toon' ? toon : plush);
          me.castShadow = !tr || op > .6; me.receiveShadow = true;
          let line = null;
          if (o.line !== false) {
            geo.computeBoundingBox();
            const bb = geo.boundingBox, c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3());
            const t = Math.min(.016, Math.max(.004, Math.min(sz.x, sz.y, sz.z) * .18));
            line = new THREE.Mesh(geo, S0.lineMat);
            const sc = V(1 + 2 * t / Math.max(sz.x, 1e-3), 1 + 2 * t / Math.max(sz.y, 1e-3), 1 + 2 * t / Math.max(sz.z, 1e-3));
            line.scale.copy(sc); line.position.set(c.x * (1 - sc.x), c.y * (1 - sc.y), c.z * (1 - sc.z));
            line.visible = style === 'toon'; me.add(line);
          }
          const it = { me, plush, toon, line, o };
          accItems.push(it); me.userData.mats = [plush, toon];
          if (glowOf(o) != null) { setEmissive(plush, glowOf(o), o.glowMap || o.map, o.glowK); setEmissive(toon, glowOf(o), o.glowMap || o.map, o.glowK); }   // glowMap: 빛나는 부분만 밝게 그린 그림
          return me;
        },
        // 부모에 붙이고 위치·회전 지정
        at(parent, obj, x, y, z, rx, ry, rz) { obj.position.set(x || 0, y || 0, z || 0); obj.rotation.set(rx || 0, ry || 0, rz || 0); parent.add(obj); return obj; },
        rng(seed) { let a = seed >>> 0 || 1; return () => { a ^= a << 13; a ^= a >>> 17; a ^= a << 5; return ((a >>> 0) % 100000) / 100000; }; },
        // 몸 표면 위 점 (몸 좌표, 반지름 1 기준). off 만큼 바깥으로
        on(x, y, z, off) {
          const d = V(x, y, z).normalize(), p = shp(d.clone());
          if (!off) return p;
          return p.addScaledVector(kit.nrm(d.x, d.y, d.z), off);
        },
        // 몸 표면의 바깥 방향 (몸 좌표)
        nrm(x, y, z) {
          const n0 = V(x, y, z).normalize(); if (!shapeFn) return n0;
          const t1 = V(0, 1, 0); if (Math.abs(n0.y) > .9) t1.set(1, 0, 0);
          t1.crossVectors(t1, n0).normalize(); const t2 = V(0, 0, 0).crossVectors(n0, t1);
          const a = shapeFn(n0.clone().addScaledVector(t1, .01)).sub(shapeFn(n0.clone().addScaledVector(t1, -.01)));
          const b = shapeFn(n0.clone().addScaledVector(t2, .01)).sub(shapeFn(n0.clone().addScaledVector(t2, -.01)));
          const nn = V(0, 0, 0).crossVectors(a, b).normalize(); if (nn.dot(n0) < 0) nn.negate(); return nn;
        },
        // 몸 모양을 따라가는 껍질: axis 기준 각도 from~to 사이 띠. wave(φ)=아래로 흘러내린 양, rad(φ,t)=부피 배율
        shell(o) {
          const ax = (o.axis || V(0, 1, 0)).clone().normalize(), seg = o.seg || 72, rings = o.rings || 28;
          const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), ax), inf = 1 + (o.inflate != null ? o.inflate : .02);
          const pos = [], uv = [], idx = [];
          for (let i = 0; i <= rings; i++) for (let j = 0; j <= seg; j++) {
            const ph = j / seg * Math.PI * 2, t = i / rings;
            let th = (o.from || 0) + ((o.to != null ? o.to : Math.PI / 2) - (o.from || 0)) * t;
            if (o.wave) th += o.wave(ph) * Math.pow(t, 3);
            const d = V(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)).applyQuaternion(q);
            const pp = shp(d).multiplyScalar(inf * (o.rad ? o.rad(ph, t) : 1));
            pos.push(pp.x, pp.y, pp.z); uv.push(j / seg, 1 - t);
          }
          for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) {
            const a = i * (seg + 1) + j, b = a + seg + 1;
            idx.push(a, a + 1, b, b, a + 1, b + 1);
          }
          const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
          g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
          if (o.flip) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.computeVertexNormals(); }
          return g;
        },
        // 함께 움직이는 작은 삐랑이 (쌍둥이 등)
        sub(c) { subs.push(c); return c; },
        // 매 프레임 움직임: fn(dt, 시간, {W, M, held})
        onTick(fn) { ticks.push(fn); },
        // 뷰어가 보내는 사건 받기: fn(이름, 데이터) → 처리했으면 true
        onEvent(fn) { events.push(fn); },
        // 지금 몸 색 (16진수)
        get color() { return color.getHex(); },
        // 메시 투명도 바꾸기 (두 재질 모두)
        fade(me, op) { me.userData.mats.forEach(m => { m.transparent = true; m.opacity = op; }); }
      };
      return kit;
    }
    function clearVariant() {
      if (acc) {
        acc.groups.forEach(g => g.parent && g.parent.remove(g));
        accItems.forEach(x => { x.plush.dispose(); x.toon.dispose(); });
        acc.geos.forEach(g => g.dispose()); acc.texs.forEach(t => t.dispose());
        subs.forEach(c => { c.group.parent && c.group.parent.remove(c.group); c.dispose(); });
        accItems.length = 0; subs.length = 0; ticks.length = 0; events.length = 0; acc = null;
      }
      VB = null; RQ.identity(); RY0 = 0; root.visible = true; Vs.set(1, 1, 1); root.position.set(0, 0, 0); rootBase.set(0, 0, 0); root.rotation.y = 0; root.scale.setScalar(1);
      setShape(null); setLook(null);
      if (SH) endShatter(false);
    }
    function setVariant(def, opts) {
      clearVariant();
      if (!def) { applyStyle(); return; }
      opts = opts || {};
      const dispose = { geos: [], texs: [] }, kit = makeKit(dispose);
      const vb = typeof def.body === 'function' ? def.body(THREE, kit, opts) : (def.body || {});
      VB = vb;
      if (vb.scale) Vs.set(vb.scale[0], vb.scale[1], vb.scale[2]);
      setShape(vb.shape || null, vb.uv, vb.geo); setLook(vb);
      const rig = opts.rig || def.rig;
      if (rig) { root.position.set(rig.x || 0, 0, rig.z || 0); rootBase.copy(root.position); root.rotation.y = RY0 = rig.ry || 0; root.scale.setScalar(rig.scale || 1); }
      const hg = new THREE.Group(), bg = new THREE.Group();
      const sc = def.scale || 1; hg.scale.setScalar(sc); hg.position.y = -(def.sink != null ? def.sink : .05) * sc;
      head.add(hg); body.add(bg);
      const ctx = { head: hg, body: bg, root, outer, twin: !!opts.twin, api, vb };
      const before = new Set(root.children.concat(outer.children));
      const got = def.build ? def.build(THREE, kit, ctx) : null;
      rootBase.copy(root.position);   // build 가 띄운 높이(예: 태풍 회오리 위)도 기준 자리로 기억
      const extra = root.children.concat(outer.children).filter(o => !before.has(o) && o !== hg && o !== bg);
      if (got && !got.parent) hg.add(got);
      acc = { def, groups: [hg, bg].concat(extra), geos: dispose.geos, texs: dispose.texs };
      applyStyle();
    }
    const setAccessory = setVariant;

    function applyStyle() {
      accItems.forEach(x => { x.me.material = style === 'toon' ? x.toon : x.plush; if (x.line) x.line.visible = style === 'toon'; });
      const q = mats[style];
      body.material = q.body; beakU.material = stem.material = q.beak; beakL.material = q.beakLo;
      eyes.forEach(e => e.material = q.eye); brows.forEach(b => b.material = q.eye);
      { const nf = !!(VB && VB.noFace); eyes.forEach(e => e.visible = !nf); beakU.visible = beakL.visible = !nf; }   // noFace: 눈·부리 숨김 (얼굴을 무늬나 구멍으로 그릴 때)
      legs.forEach(x => { x.l.material = x.f.material = q.leg; });
      wings.forEach(w => w.material = q.line);
      flaps.forEach(w => w.f.material = flapMats ? flapMats[style] : q.body);
      outlines.forEach(o => o.visible = style === 'toon');
      if (VB && VB.line === false) bodyLine.visible = false;
      const plain = !!(VB && (VB.shape || VB.noSeam || (VB.opacity != null && VB.opacity < 1)));
      stitches.visible = tag.visible = style === 'plush' && !plain;
      blushes.forEach(b => b.visible = !(VB && VB.blush === false));
      subs.forEach(c => { c.setStyle(style); c.setDark(dark); });
    }
    applyStyle();

    const S = V(1, 1, 1), C = V(0, 1, 0), tmp = V(0, 0, 0), up = V(0, 1, 0), zf = V(0, 0, 1);
    const sA = V(0, 0, 0), sB = V(0, 0, 0), sT1 = V(0, 0, 0), sT2 = V(0, 0, 0);
    function surf(u, off, out) {
      const n0 = u.clone().normalize();
      let b = n0, nn = n0;
      if (shapeFn) {
        b = shapeFn(n0.clone());
        sT1.set(0, 1, 0); if (Math.abs(n0.y) > .9) sT1.set(1, 0, 0);
        sT1.crossVectors(sT1, n0).normalize(); sT2.crossVectors(n0, sT1);
        sA.subVectors(shapeFn(n0.clone().addScaledVector(sT1, .01)), shapeFn(n0.clone().addScaledVector(sT1, -.01)));
        sB.subVectors(shapeFn(n0.clone().addScaledVector(sT2, .01)), shapeFn(n0.clone().addScaledVector(sT2, -.01)));
        nn = V(0, 0, 0).crossVectors(sA, sB).normalize(); if (nn.dot(n0) < 0) nn.negate();
      }
      out.p = V(C.x + b.x * S.x, C.y + b.y * S.y, C.z + b.z * S.z);
      out.n = V(nn.x / S.x, nn.y / S.y, nn.z / S.z).normalize();
      out.p.addScaledVector(out.n, off);
      return out;
    }
    let blink = 2 + Math.random() * 3, blinkOn = 0, time = 0, held = false, W = 0, H = 0, A = 0, M = 0, tapPh = 0, Fz = 0, Fd = 1, Fs = 0, Wk = 0, Dr = 0, Dsing = false, hic = 2, hasLast = false, Dacc = 0, Trip = false;
    const lastP = new THREE.Vector3(), Dv = new THREE.Vector3(), Dvs = new THREE.Vector3(), Dvp = new THREE.Vector3();
    const FAINT = { sx: 1.08, sy: .94, sz: 1.02, cy: 1.24, mouth: 0, eye: 0, legs: 1, by: .04 };
    const HQ = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -1.85);   // 박수: 둥근 쪽이 앞을 보게
    const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), zAxis = V(0, 0, 1);

    function update(dt, t) {
      dt = Math.min(dt || 0, .05); time = t != null ? t : time + dt;
      const k = Math.min(1, dt * 7);
      for (const key in goal) P[key] += (goal[key] - P[key]) * k;
      // 눌림 스프링
      P.sv += (-140 * P.sq - 9 * P.sv) * dt; P.sq += P.sv * dt; P.sq = Math.max(-.35, Math.min(.4, P.sq));
      if (A > 0) { A -= dt; if (A <= 0 && !held) Object.assign(goal, POSES[api._pose]); }
      if (Fz > 0) { Fz -= dt; if (Fz <= 0 && !held && Dsing) Object.assign(goal, POSES[api._pose]); else if (Fz <= 0 && !held) { Wk = .75; Object.assign(goal, POSES.surprise); P.sv -= 4; blinkOn = 0; } }
      if (Wk > 0) { Wk -= dt; if (Wk <= 0 && !held && A <= 0 && Fz <= 0) Object.assign(goal, POSES[api._pose]); }
      Fs += ((Fz > 0 ? 1 : 0) - Fs) * Math.min(1, dt * (Fz > 0 ? 7 : Dsing ? .55 : 5));
      if (Dsing && Fz <= 0 && Fs < .02) Dsing = false;
      if (Trip && Fz <= 0 && Fs < .02) Trip = false;
      // 술 취함: 잡고 흔들수록(이리저리 방향이 바뀔수록) 취기가 오르고, 내려놓으면 천천히 깸
      if (acc && acc.def && acc.def.drunk) {
        const gp = outer.position;
        if (hasLast && dt > 0) { Dv.copy(gp).sub(lastP).divideScalar(dt); Dvp.copy(Dvs); Dvs.lerp(Dv, Math.min(1, dt * 12)); Dacc = Dvp.distanceTo(Dvs) / dt; if (held) Dr = Math.min(1, Dr + Math.min(Dacc, 60) * dt * .006); }
        lastP.copy(gp); hasLast = true;
        if (!held && Fz <= 0 && !Dsing) Dr = Math.max(0, Dr - dt * .05);
      } else { Dr = 0; Dsing = false; }
      if (Dsing && Fz > 0) P.mouth = (Math.sin(time * 1.6) > -.35 ? Math.max(0, Math.sin(time * 7.5)) * .75 : .08) * Math.min(1, Fs * 2);   // 누워서 노래: 부리를 뻐끔뻐끔
      if (VB && VB.sing > 0) P.mouth = VB.sing;   // 노래하는 변형: 소리에 맞춰 부리를 벌림 (0~1)
      if (Dr > .35 && !held && Fs < .05) { hic -= dt; if (hic <= 0) { hic = 1.8 + Math.random() * 2.6; P.sv -= 3.5 * Dr; if (api.onHic) api.onHic(); } }   // 딸꾹
      const Fe = Fd - Math.max(0, Fz);
      M += ((A > 0 ? 1 : 0) - M) * Math.min(1, dt * (A > 0 ? 10 : 4));
      W += ((held ? 1 : 0) - W) * Math.min(1, dt * (held ? 14 : 9));
      H += ((held ? 1 : 0) - H) * Math.min(1, dt * 8);
      const flap = Math.sin(time * 28);
      const br = Math.sin(time * 2.4) * .012 * (1 - Math.min(1, Math.abs(P.sq) * 4)) + flap * .012 * W + Math.sin(time * 1.7) * .03 * Fs;
      // 한 발 딱딱: 빠르게 들었다 더 빠르게 내려찍고 잠깐 쉼
      const ph = (time * 2.7) % 1, tap = ph < .2 ? Math.sin(ph / .2 * Math.PI / 2) : ph < .26 ? 1 - (ph - .2) / .06 : 0;
      if (M > .4 && tapPh < .26 && ph >= .26) { P.sv += 1.8; if (api.onStomp) api.onStomp(); }
      tapPh = ph;
      const puff = 1 + .06 * M;
      S.set(P.sx * (1 + P.sq * .5 - br * .5) * puff * Vs.x, P.sy * (1 - P.sq + br) * (1 + .02 * M) * Vs.y, P.sz * (1 + P.sq * .5 - br * .5) * puff * Vs.z);
      const noLegs = !!(VB && VB.noLegs), base = noLegs ? (VB.base || 0) : P.cy - P.sy;
      C.set(Math.sin(time * 71) * .014 * M, base - bottomY * S.y, 0);
      { const red = Math.min(.85, Math.max(.5 * M, .85 * Dr)); blushMat.color.setRGB(1, 1 - red, 1 - red); }
      flushMat.opacity = Math.min(1, Dr * 1.05) * (.9 + .1 * Math.sin(time * 2.3)); flushes.forEach(f => f.visible = Dr > .01);
      head.position.set(C.x, C.y + topY * S.y, 0);
      head.scale.set(S.x / P.sx / Vs.x, S.y / P.sy / Vs.y, S.z / P.sz / Vs.z);
      for (let i = 0; i < subs.length; i++) subs[i].update(dt, time + .6 + i * .3);
      const fl = 1 - Math.exp(-Fe * 7) * (Math.cos(Fe * 13) + .55 * Math.sin(Fe * 13));
      if (Fz > 0 && !flopHit && Fe > .2) { flopHit = true; P.sv += 4; }
      const ftz = Fs * (1.32 * fl + .03 * Math.sin(time * 1.7)), ftx = Fs * .06;
      root.rotation.y = RY0;   // 굴림 회전이 섞여도 매 프레임 기준 방향에서 다시 시작
      root.rotation.z = (VB && VB.thug ? .1 * M : 0) + ftz + Dr * (1 - Fs) * (1 - W) * (.12 * Math.sin(time * 1.9) + .05 * Math.sin(time * 3.4)); root.rotation.x = ftx + Dr * (1 - Fs) * (1 - W) * .05 * Math.sin(time * 1.3);
      { const sc = root.scale.x, hc = P.cy, sn = Math.sin(ftz); root.position.set(rootBase.x + sc * hc * sn, rootBase.y + sc * (hc * (1 - Math.cos(ftz)) - (hc - S.x * .97) * sn * sn), rootBase.z); }
      if (RQ.w < .99999) { root.quaternion.premultiply(RQ); RC.set(0, C.y * root.scale.x, 0); RO.copy(RC).applyQuaternion(RQ); root.position.add(RC).sub(RO); }
      for (let i = 0; i < ticks.length; i++) ticks[i](dt, time, { W, M, held, by: P.by, mouth: P.mouth, faint: Fs, tilt: ftz, nod: ftx });
      if (SH) stepShatter(dt);
      body.scale.copy(S); body.position.copy(C);

      // 부리
      const a = {}, b = {};
      surf(V(0, P.by + .03, 1), .12, a);
      const sg = VB && VB.sing > 0 && !VB.noFace ? P.mouth : 0;
      surf(V(0, P.by - .26 - P.mouth * (sg ? .24 : .5), 1), .06, b);
      beakU.position.copy(a.p); beakU.quaternion.setFromUnitVectors(zf, a.n); beakU.scale.set(.19, .23, .19);
      beakL.position.copy(b.p); beakL.quaternion.setFromUnitVectors(zf, b.n); beakL.scale.set(.15 - P.mouth * .03, .12 - P.mouth * .02, .12);
      const d = tmp.subVectors(b.p, a.p), len = d.length();
      stem.visible = P.mouth > .04 && !sg && !(VB && VB.noFace);
      gape.visible = sg > .06;
      if (gape.visible) { gape.position.copy(b.p); gape.position.lerp(a.p, .38); gape.quaternion.copy(beakL.quaternion); gape.scale.set(.135, .06 + .13 * sg, .075); }
      if (stem.visible) {
        stem.position.addVectors(a.p, b.p).multiplyScalar(.5);
        stem.quaternion.setFromUnitVectors(up, d.normalize());
        stem.scale.set(.075 * P.mouth, len, .055 * P.mouth);
      }
      // 눈 (깜빡임)
      blink -= dt; if (blink <= 0) { blinkOn = .13; blink = 2.5 + Math.random() * 3.5; }
      if (blinkOn > 0) blinkOn -= dt;
      if (held || Fs > .05) blinkOn = 0;
      const open = Math.max(0, Math.min(1.5, P.eye)) * (blinkOn > 0 || (VB && VB.shutEyes && !dark) ? .15 : 1) * (1 - .4 * Dr * (1 - W));   // shutEyes: 불 켜져 있으면 눈 감음
      eyes.forEach((e, i) => {
        const s = i ? 1 : -1, r = {};
        surf(V(s * .43, P.by + .13 + P.mouth * .05, .9), .015 + (VB && VB.eyeOut || 0), r);
        e.position.copy(r.p);
        e.quaternion.setFromUnitVectors(zf, r.n);
        const big = Math.max(1, open);
        const th = VB && VB.thug ? M : 0;
        const es = VB && VB.eyeScale || 1;
        e.scale.set((open < .3 ? 1.6 : big) * (1 + .3 * th) * es, Math.max(.22, Math.min(open, 1)) * big * (1 - .45 * M) * (1 - th * (i ? .3 : .42)) * es, .6);
        if (th) { qb.setFromAxisAngle(zAxis, -s * .2 * th); e.quaternion.multiply(qb); }
      });
      brows.forEach((b, i) => {
        const s = i ? 1 : -1, r = {};
        b.visible = M > .03 && !(VB && VB.noFace);   // 얼굴 숨긴 변형은 눈썹도 숨김
        if (!b.visible) return;
        const tg = !!(VB && VB.thug);
        surf(V(s * .4, P.by + (tg ? (i ? .42 : .35) : .32), .87), .02 + (VB && VB.eyeOut || 0), r);
        b.position.copy(r.p);
        qa.setFromUnitVectors(zf, r.n); qb.setFromAxisAngle(zAxis, tg ? (i ? -.14 : -.55 - tap * .08) : s * (.5 + tap * .08));
        b.quaternion.copy(qa).multiply(qb);
        b.scale.setScalar(M * (tg ? 1.15 : 1));
      });
      mark.visible = M > .03;
      if (mark.visible) {
        const r = {}; surf(V(.62, .8, .35), .28, r);
        mark.position.copy(r.p); mark.scale.setScalar((.5 + .09 * Math.sin(time * 12)) * M);
      }
      {
        const s = Math.min(1, Math.max(0, (Fe - .35) / 1.4)), e = s * (2 - s), on = Fs > .03 && Fe > .35 && !Dsing && !Trip;
        soul.visible = on;
        if (on) {
          const sc = root.scale.x, hc = P.cy * sc;
          const cy0 = hc + (S.x * .97 * sc - hc) * Fs;
          soul.position.set(rootBase.x + Math.sin(time * 1.4) * .14 * e * sc, cy0 + (.2 + 1.7 * e) * Fs * sc + Math.sin(time * 2.2) * .05 * e, rootBase.z + .15 * sc);
          soul.scale.set(.62 * sc * (.5 + .5 * e) * (1 + .04 * Math.sin(time * 3)), .78 * sc * (.5 + .5 * e), 1);
          soul.material.rotation = Math.sin(time * 1.4 + .6) * .18;
          soul.material.opacity = Math.min(1, Fs * 1.2) * Math.min(1, (Fe - .35) * 3) * .92;
        }
      }
      { const on = Dsing && Fs > .05;
        notes.forEach((n, i) => { n.visible = on; if (!on) return;
          head.getWorldPosition(hp); outer.worldToLocal(hp); const sc = root.scale.x, p = (time * .42 + i / 4) % 1, side = i % 2 ? 1 : -1;
          n.position.set(hp.x + (side * .25 + Math.sin(p * 6 + i) * .15) * sc, hp.y + (.35 + p * 1.4) * sc, hp.z + .3 * sc);
          n.scale.setScalar(.34 * sc * (.7 + .3 * Math.sin(p * Math.PI))); n.material.rotation = Math.sin(time * 3 + i) * .3;
          n.material.opacity = Math.sin(p * Math.PI) * Math.min(1, Fs * 1.5) * (Fz > 0 ? 1 : 0); }); }
      puffs.forEach(q => {
        q.sp.visible = M > .03;
        if (!q.sp.visible) return;
        const ph = (time * 1.6 + q.ph) % 1, r = {};
        surf(V(q.s * .55, .85, -.05), .05, r);
        q.sp.position.set(r.p.x + q.s * ph * .45, r.p.y + ph * .55, r.p.z);
        q.sp.scale.setScalar(.14 + ph * .32);
        q.sp.material.opacity = M * (1 - ph) * .9;
      });
      // 날개 퍼덕
      const wl = !(VB && VB.wingLines === false);
      const tl = !(VB && VB.tail === false);
      wings.forEach(w => w.visible = wl && (sevens.indexOf(w) < 0 ? tl : W < .45));
      flaps.forEach(w => {
        const rest = VB && VB.wingsOut ? VB.wingsOut : 0;
        w.piv.visible = (W > .02 || rest > 0) && !(VB && VB.noFlap);
        if (!w.piv.visible) return;
        const r = {};
        surf(V(w.s * .9, .16, -.3), -.04, r);
        w.piv.position.copy(r.p);
        qa.setFromUnitVectors(V(w.s, 0, 0), r.n);
        const lift = Math.max(W * (.75 + .6 * flap), rest);
        qb.setFromAxisAngle(zAxis, w.s * lift);
        w.piv.quaternion.copy(qa).multiply(qb);
        const hc = VB && VB.clap;   // 박수: { k: 몸 앞으로 모은 정도 0~1, g: 두 날개 사이 0(짝!)~1(벌림) }
        if (hc && hc.k > .001 && W < .3) {
          const c = hc.k, a = hc.g * .5, y0 = .16 + (-.5 - .16) * c, th = 1.89 + (a - 1.89) * c, ch = Math.sqrt(1 - y0 * y0);
          surf(V(w.s * Math.sin(th) * ch, y0, Math.cos(th) * ch), -.04, r);
          w.piv.position.copy(r.p); w.piv.position.x += w.s * Math.sin(th) * .1 * c; w.piv.position.z += Math.cos(th) * .14 * c; w.piv.position.x += w.s * .066 * c;
          qb.setFromAxisAngle(up, w.s * hc.g * .95).multiply(HQ); w.piv.quaternion.slerp(qb, c);
        }
        const k = rest > 0 ? 1 - (hc ? .14 * hc.k * (1 - W) : 0) : Math.min(1, W * 1.6);
        w.f.scale.set(.075 * k, .3 * k, .3 * k);
      });
      // 다리 (잡히면 버둥버둥)
      legs.forEach((g, i) => {
        const s = i ? 1 : -1, r = {};
        surf(V(s * .3, -.93, .14), -.06, r);
        const h = Math.max(.001, r.p.y);
        const on = P.legs > .05 && !noLegs;
        g.l.visible = g.f.visible = on;
        if (!on) return;
        const sl = VB && VB.stomp ? VB.stomp[i] : 0, t1 = (i ? tap * M : 0) + sl * .5, lift = (i ? tap * M : 0) * .15 + Math.min(sl * .24, h * .72);   // stomp: [왼발, 오른발] 든 높이 0~1
        const len = Math.max(.02, h * P.legs - lift) * (1 + (VB && VB.holdLeg ? VB.holdLeg - 1 : 0) * H), sw = H * Math.sin(time * 19 + i * Math.PI) * .55;
        g.l.position.copy(r.p); g.l.scale.set(1, len, 1); g.l.rotation.x = sw;
        g.f.position.set(r.p.x, Math.max(.03 - H * 9, r.p.y - len * Math.cos(sw) + .03), r.p.z - len * Math.sin(sw));
        g.f.scale.set(1, 1, .17 * P.legs); g.f.rotation.y = s * .12; g.f.rotation.x = sw - t1 * .55;
      });
    }
    // ── 산산조각 → 다시 붙기 ──
    let SH = null, shardGeo = null;
    function shatter(done) {
      if (SH) return false;
      shardGeo = shardGeo || new THREE.IcosahedronGeometry(1, 0);
      const R = Math.random, list = [];
      for (let i = 0; i < 18; i++) {
        const d = V(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1).normalize().multiplyScalar(.35 + R() * .55);
        const home = V(C.x + d.x * S.x, C.y + d.y * S.y, C.z + d.z * S.z).multiplyScalar(root.scale.x).add(root.position);
        const m = new THREE.Mesh(shardGeo, body.material); m.castShadow = true;
        const sc = .16 + R() * .2; m.scale.setScalar(sc); m.position.copy(home); outer.add(m);
        const a = Math.atan2(d.z, d.x);
        list.push({ m, home, sc, v: V(Math.cos(a) * (1.4 + R() * 2.4), 2.2 + R() * 3, Math.sin(a) * (1.4 + R() * 2.4)), rv: V(R() * 9, R() * 9, R() * 9), from: null });
      }
      root.visible = false; SH = { t: 0, list, done };
      return true;
    }
    function stepShatter(dt) {
      SH.t += dt;
      SH.list.forEach(q => {
        if (SH.t < 1.45) {
          q.v.y -= 16 * dt; q.m.position.addScaledVector(q.v, dt);
          if (q.m.position.y < q.sc * .6) { q.m.position.y = q.sc * .6; q.v.y = Math.abs(q.v.y) * .3; q.v.x *= .6; q.v.z *= .6; q.rv.multiplyScalar(.6); }
          q.m.rotation.x += q.rv.x * dt; q.m.rotation.y += q.rv.y * dt; q.m.rotation.z += q.rv.z * dt;
        } else {
          if (!q.from) q.from = { p: q.m.position.clone(), r: q.m.rotation.clone() };
          const k = Math.min(1, (SH.t - 1.45) / .55), e = k * k * (3 - 2 * k);
          q.m.position.lerpVectors(q.from.p, q.home, e);
          q.m.rotation.set(q.from.r.x * (1 - e), q.from.r.y * (1 - e), q.from.r.z * (1 - e));
        }
      });
      if (SH.t >= 2) endShatter(true);
    }
    function endShatter(call) {
      const done = SH.done; SH.list.forEach(q => outer.remove(q.m)); SH = null; root.visible = true;
      if (call) { P.sv -= 4; if (done) done(); }
    }

    update(0, 0);

    const api = {
      group: outer, rig: root, body, rollQ: RQ,
      get pose() { return api._pose; }, _pose: POSES[opt.pose] ? opt.pose : 'stand',
      get style() { return style; },
      setPose(n) { if (!POSES[n]) return; api._pose = n; if (held || A > 0 || Fz > 0 || Wk > 0) return; Object.assign(goal, POSES[n]); P.sv += n === 'flat' ? 2 : -3; },
      get held() { return held; },
      hold(on) {
        on = !!on; if (on === held) return; held = on;
        if (on) { A = 0; Fz = 0; Wk = 0; Dsing = false; Object.assign(goal, POSES.surprise); P.sv -= 3; blinkOn = 0; }
        else { Object.assign(goal, POSES[api._pose]); P.sv += 5; }
      },
      setStyle(s) { style = s === 'toon' ? 'toon' : 'plush'; applyStyle(); },
      setColor(c) { color.copy(L(c)); if (!VB || (VB.color == null && !VB.map)) { mats.plush.body.color.copy(color); mats.toon.body.color.copy(color); } },
      get mad() { return A > 0; },
      head, setVariant, setAccessory, get variant() { return acc ? acc.def : null; }, get accessory() { return acc ? acc.def : null; },
      faint(sec) { if (held) return; A = 0; Wk = 0; flopHit = false; Fz = Fd = sec || 4.5; Object.assign(goal, FAINT); P.sv += 3; },
      trip(sec) { if (held) return; A = 0; Wk = 0; flopHit = false; Trip = true; Fz = Fd = sec || 4; Object.assign(goal, FAINT); P.sv += 3; },   // 넘어짐: 풀썩 쓰러졌다가 화들짝 일어남 (영혼 없음)
      get fainted() { return Fz > 0; },
      drunkFall(sec) { if (held) return; A = 0; Wk = 0; flopHit = false; Dsing = true; Dr = 1; Fz = Fd = sec || 6.5; Object.assign(goal, FAINT); P.sv += 3; },   // 취해서 벌러덩 누워 노래, 끝나면 비틀비틀 천천히 일어남
      get drunk() { return Dr; },
      angry(sec) { if (acc && acc.def && acc.def.angryAll) subs.forEach(s => s.angry && s.angry(sec));   // 무리 변형(angryAll)은 다 같이 화냄
        if (held || Fz > 0) return; A = sec || 2.8; Object.assign(goal, POSES.stand); P.sv += 4; },
      poke(strength) { P.sv += (strength || 1) * 6; },
      shatter, get shattering() { return !!SH; },
      setDark(on) { dark = !!on; applyGlow(); subs.forEach(c => c.setDark(dark)); },
      get dark() { return dark; },
      emit(name, data) { let ok = false; events.forEach(f => { if (f(name, data)) ok = true; }); return ok; },
      update,
      dispose() { clearVariant(); if (shardGeo) shardGeo.dispose(); Object.values(mats).forEach(q => Object.values(q).forEach(x => x.dispose())); blushMat.dispose(); flushMat.dispose(); flushTex.dispose(); noteTex.forEach(t => t.dispose()); notes.forEach(n => n.material.dispose()); tag.material.dispose(); mark.material.dispose(); soul.material.dispose(); puffs.forEach(q => q.sp.material.dispose()); }
    };
    return api;
  }

  window.PiyakChick = { create, POSES };
  // id 로 이미 만든 삐랑이 정의를 찾아옴: PiyakPick('wind') 또는 PiyakPick(['rainbow', 'sheep'])
  //   → 그대로 목록에 넣거나, Object.assign({}, PiyakPick('sheep'), { id: '새id', name: '새 이름' }) 처럼 복사해 고쳐 씀
  window.PiyakPick = ids => { const all = Object.keys(window).filter(n => /^Piyak[A-Z]/.test(n) && Array.isArray(window[n])).reduce((a, n) => a.concat(window[n]), []);
    const one = id => all.find(d => d && d.id === id) || null; return Array.isArray(ids) ? ids.map(one).filter(Boolean) : one(ids); };
})();
