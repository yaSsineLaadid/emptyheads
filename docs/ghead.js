// EMPTYHEADS intro head: the logo in 3D — a hollow glass head inside a chrome
// profile line, with the chrome orbit ring and star. Follows the cursor,
// turns as the page empties the head on scroll.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

function studioEnv(R) {
  // a small light studio baked to an environment map (chrome needs something to reflect)
  const s = new THREE.Scene(), box = new THREE.BoxGeometry(1, 1, 1);
  const room = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: 0x1a1a1c, side: THREE.BackSide })); room.scale.set(20, 12, 20); s.add(room);
  const panel = (c, i, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); m.scale.set(sx, sy, sz); s.add(m); };
  panel(0xffffff, 6, 0, 5.8, 0, 9, .2, 3);        // softbox above
  panel(0xffffff, 3.5, -9.8, 1.5, 0, .2, 5, 7);   // strip left
  panel(0xfff1e2, 2.5, 9.8, 2, -3, .2, 4, 3);     // warm right
  panel(0xFF5E54, 2.2, 3, -1, -9.8, 4, 1.4, .2);  // brand red card
  panel(0x1283EB, 2.2, -4, 0, 9.8, 5, 1.2, .2);   // brand blue card
  panel(0xffffff, 1.2, 0, -5.8, 0, 14, .2, 14);   // floor bounce
  const pm = new THREE.PMREMGenerator(R), env = pm.fromScene(s, .02).texture; pm.dispose(); return env;
}

function star4(r, w) {
  const sh = new THREE.Shape(), n = 8;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? w : r; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  sh.closePath(); return sh;
}

export function create({ canvas, mobile, pts }) {
  let R; try { R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
  R.setClearColor(0, 0); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.1; R.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.environment = studioEnv(R);
  const cam = new THREE.PerspectiveCamera(28, 1, .1, 60); cam.position.set(0, 0, 11);
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9ED8FF, 1.6); rim.position.set(4, 1, -4); scene.add(rim);

  const root = new THREE.Group(), head = new THREE.Group(); root.add(head); scene.add(root);
  const P = (pts && pts.length ? pts : [[228, 800], [140, 600], [80, 420], [120, 200], [300, 40], [500, 200], [540, 500], [526, 800]]).map(([x, y]) => new THREE.Vector3((x - 300) / 200, (420 - y) / 200, 0));

  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xeef0f3, metalness: 1, roughness: .07, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.7 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: .03, transmission: 1, thickness: 1.4, ior: 1.46,
    iridescence: .7, iridescenceIOR: 1.3, iridescenceThicknessRange: [120, 480], attenuationColor: new THREE.Color(0xd6ecff), attenuationDistance: 2.4,
    specularIntensity: 1, envMapIntensity: 1.35, clearcoat: 1, clearcoatRoughness: .02 });

  // chrome profile line (the logo's outline) as a tube
  const curve = new THREE.CatmullRomCurve3(P, false, 'centripetal', .5);
  head.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 420, .075, 28, false), chrome));
  for (const end of [P[0], P[P.length - 1]]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(.075, 24, 16), chrome); cap.position.copy(end); head.add(cap); }

  // hollow glass volume inside the line
  const shape = new THREE.Shape(); const sp = curve.getSpacedPoints(160);
  sp.forEach((v, i) => i ? shape.lineTo(v.x, v.y) : shape.moveTo(v.x, v.y)); shape.closePath();
  const hole = new THREE.Path(); const c0 = new THREE.Vector2(); sp.forEach(v => c0.add(new THREE.Vector2(v.x, v.y))); c0.divideScalar(sp.length);
  sp.forEach((v, i) => { const q = new THREE.Vector2(v.x, v.y).sub(c0).multiplyScalar(.8).add(c0); i ? hole.lineTo(q.x, q.y) : hole.moveTo(q.x, q.y); });
  shape.holes.push(hole);   // an empty head: a glass shell, nothing inside
  const body = new THREE.ExtrudeGeometry(shape, { depth: .42, bevelEnabled: true, bevelThickness: .16, bevelSize: .06, bevelSegments: 10, curveSegments: 64, steps: 1 });
  body.translate(0, 0, -.21);
  const shell = new THREE.Mesh(body, glass); head.add(shell);

  // chrome orbit ring and star
  const ringG = new THREE.Group(); ringG.position.set(c0.x + .05, c0.y - .35, 0); ringG.rotation.set(1.18, .28, -.62); head.add(ringG);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.95, .05, 24, 260), chrome); ring.scale.set(1, .62, 1); ringG.add(ring);
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(star4(.36, .085), { depth: .06, bevelEnabled: true, bevelThickness: .05, bevelSize: .03, bevelSegments: 6 }), chrome);
  star.geometry.center(); star.position.set(1.75, 2.05, .2); head.add(star);
  // a few glass "thought" pixels floating out of the empty head
  const px = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.16, .16, .16), i % 3 ? glass : chrome);
    m.userData = { a: Math.random() * 6.28, r: .3 + Math.random() * .6, s: .3 + Math.random() * .5, y: Math.random() }; head.add(m); return m; });

  const M = { x: 0, y: 0, tx: 0, ty: 0 }, S = { sc: 1, al: 1, scan: 0, scanT: 0, on: true };
  addEventListener('pointermove', e => { M.tx = e.clientX / innerWidth - .5; M.ty = e.clientY / innerHeight - .5; }, { passive: true });
  let cx = .66, cy = .47;
  function size() { const w = innerWidth, h = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2)); R.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix(); const wide = w / h > 1.05; cx = wide ? .66 : .5; cy = wide ? .47 : .58; }
  size(); addEventListener('resize', size);
  let alive = 0;
  (function loop(now) {
    requestAnimationFrame(loop);
    if (!S.on || S.al < .002) return;
    const t = now / 1000; alive = Math.min(1, alive + .012);
    M.x += (M.tx - M.x) * .06; M.y += (M.ty - M.y) * .06; S.scan += (S.scanT - S.scan) * .08;
    const visH = 2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z, visW = visH * cam.aspect;
    root.position.set((cx - .5) * visW, (.5 - cy) * visH, 0);
    const sc = S.sc * (cam.aspect > 1.05 ? 1 : .78) * (.85 + .15 * alive);
    root.scale.setScalar(sc);
    head.rotation.set(M.y * .35 + Math.sin(t * .6) * .04, M.x * .9 + S.scan * Math.PI * .9 + Math.sin(t * .35) * .12, Math.sin(t * .5) * .03);
    head.position.y = Math.sin(t * .8) * .06;
    ring.rotation.z = t * .25; star.rotation.z = t * .9; star.rotation.y = Math.sin(t * .7) * .5;
    px.forEach((m, i) => { const u = m.userData, k = (t * u.s * .12 + u.y + S.scan) % 1;
      m.position.set(c0.x + Math.cos(u.a + t * .3) * u.r, c0.y + .4 + k * 2.6, Math.sin(u.a + t * .3) * u.r * .5); m.rotation.set(t * u.s, t * u.s * .7, 0); m.scale.setScalar((1 - k) * (.6 + S.scan)); });
    R.render(scene, cam);
  })(0);
  return {
    setPose({ sc, al, scan }) { S.sc = Math.max(.05, sc); S.al = al; S.scanT = scan; canvas.style.opacity = al > .002 ? Math.min(1, al) : 0; },
    setActive(on) { S.on = on; },
  };
}
