// EMPTYHEADS intro head: a real scanned human head rendered as hollow glass,
// orbited by the logo's chrome ring and star. Looks at the cursor, turns on
// scroll, and at the end the camera flies into the glass to reach the tunnel.
// Head scan: "Infinite, 3D Head Scan" by Lee Perry-Smith (CC BY 3.0), via three.js examples.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/+esm';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js/+esm';

function studioEnv(R) {
  const s = new THREE.Scene(), box = new THREE.BoxGeometry(1, 1, 1);
  const room = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: 0x141416, side: THREE.BackSide })); room.scale.set(20, 12, 20); s.add(room);
  const panel = (c, i, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); m.scale.set(sx, sy, sz); s.add(m); };
  panel(0xffffff, 7, 0, 5.8, 1, 8, .2, 3);
  panel(0xffffff, 4, -9.8, 1.5, 2, .2, 6, 3);
  panel(0xfff0e0, 3, 9.8, 2, -2, .2, 4, 2);
  panel(0xFF5E54, 2.6, 4, -.5, -9.8, 5, 1.5, .2);
  panel(0x1283EB, 2.6, -5, .5, -9.8, 4, 1.3, .2);
  panel(0x7B61FF, 1.6, 0, -2, 9.8, 6, 1, .2);
  const pm = new THREE.PMREMGenerator(R), env = pm.fromScene(s, .02).texture; pm.dispose(); return env;
}
function star4(r, w) { const sh = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? w : r; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? sh.lineTo(x, y) : sh.moveTo(x, y); } sh.closePath(); return sh; }

export function create({ canvas, mobile }) {
  let R; try { R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
  R.setClearColor(0, 0); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.2; R.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.environment = studioEnv(R);
  const cam = new THREE.PerspectiveCamera(26, 1, .05, 80); const CAMZ = 12; cam.position.set(0, 0, CAMZ);
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(-3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9ED8FF, 2); rim.position.set(4, 2, -4); scene.add(rim);
  const rim2 = new THREE.DirectionalLight(0xFF5E54, 1.2); rim2.position.set(-5, -1, -3); scene.add(rim2);

  // backdrop: dark studio wall lit in the brand colours, so the glass has something to bend
  const bdC = document.createElement('canvas'); bdC.width = 1024; bdC.height = 640; { const x = bdC.getContext('2d');
    x.fillStyle = '#0f0f10'; x.fillRect(0, 0, 1024, 640);
    for (const [cx, cy, r, c] of [[700, 200, 330, 'rgba(255,94,84,.34)'], [560, 470, 380, 'rgba(18,131,235,.32)'], [690, 310, 230, 'rgba(244,239,231,.18)'], [880, 520, 260, 'rgba(123,97,255,.2)'], [300, 120, 300, 'rgba(255,228,89,.06)']]) {
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 1024, 640); }
    x.strokeStyle = 'rgba(244,239,231,.045)'; for (let i = 0; i <= 1024; i += 48) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 640); x.stroke(); } for (let j = 0; j <= 640; j += 48) { x.beginPath(); x.moveTo(0, j); x.lineTo(1024, j); x.stroke(); }
    for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .03})`; x.fillRect(Math.random() * 1024, Math.random() * 640, 1, 1); } }
  const bdT = new THREE.CanvasTexture(bdC); bdT.colorSpace = THREE.SRGBColorSpace;
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bdT, toneMapped: false })); backdrop.position.z = -8; scene.add(backdrop);

  const root = new THREE.Group(), pivot = new THREE.Group(); root.add(pivot); scene.add(root);
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xf2f3f6, metalness: 1, roughness: .06, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.8 });
  const nTex = new THREE.TextureLoader().load('media/head/head-normal.jpg');
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: .05, transmission: 1, thickness: 1.6, ior: 1.48,
    iridescence: .85, iridescenceIOR: 1.32, iridescenceThicknessRange: [120, 520], attenuationColor: new THREE.Color(0xd2e8ff), attenuationDistance: 2.2,
    specularIntensity: 1, envMapIntensity: 1.7, clearcoat: 1, clearcoatRoughness: .02, normalMap: nTex, normalScale: new THREE.Vector2(.35, .35) });
  let ready = false;
  new GLTFLoader().load('media/head/head.glb', g => {
    let hm = null; g.scene.traverse(o => { if (o.isMesh && !hm) hm = o; });
    if (!hm) return;
    const geo = hm.geometry.clone(); geo.computeBoundingBox(); const bb = geo.boundingBox, c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3());
    geo.translate(-c.x, -c.y, -c.z); const k = 3.3 / sz.y; geo.scale(k, k, k);
    pivot.add(new THREE.Mesh(geo, glass));
    const inner = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0x9ED8FF, transmission: 1, roughness: .15, thickness: .3, ior: 1.2, side: THREE.BackSide, envMapIntensity: .8 }));
    inner.scale.setScalar(.985); pivot.add(inner);
    ready = true;
  });

  // the logo around it: chrome orbit ring and star, glass "thought" pixels leaving the head
  const ringG = new THREE.Group(); ringG.rotation.set(1.22, .25, -.55); pivot.add(ringG);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.15, .045, 24, 300), chrome); ring.scale.set(1, .6, 1); ringG.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.3, .012, 12, 300), chrome); ring2.scale.set(1, .6, 1); ringG.add(ring2);
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(star4(.34, .08), { depth: .06, bevelEnabled: true, bevelThickness: .05, bevelSize: .03, bevelSegments: 8 }), chrome);
  star.geometry.center(); star.position.set(1.55, 1.75, .3); pivot.add(star);
  const px = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.13, .13, .13), i % 3 ? glass : chrome);
    m.userData = { a: Math.random() * 6.28, r: .25 + Math.random() * .55, s: .35 + Math.random() * .5, y: Math.random() }; pivot.add(m); return m; });

  const M = { x: 0, y: 0, tx: 0, ty: 0 }, S = { sc: 1, al: 1, scan: 0, scanT: 0, out: 0, outT: 0, on: true };
  addEventListener('pointermove', e => { M.tx = e.clientX / innerWidth - .5; M.ty = e.clientY / innerHeight - .5; }, { passive: true });
  let cx = .67, cy = .5;
  function size() { const w = innerWidth, h = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.4 : 1.8)); R.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix(); const wide = w / h > 1.05; cx = wide ? .67 : .5; cy = wide ? .52 : .6;
    const bh = 2 * Math.tan(cam.fov * Math.PI / 360) * (CAMZ + 8); backdrop.scale.set(bh * cam.aspect * 1.08, bh * 1.08, 1); }
  size(); addEventListener('resize', size);
  let alive = 0;
  (function loop(now) {
    requestAnimationFrame(loop);
    if (!S.on || S.al < .002) return;
    const t = now / 1000; if (ready) alive = Math.min(1, alive + .01);
    M.x += (M.tx - M.x) * .06; M.y += (M.ty - M.y) * .06; S.scan += (S.scanT - S.scan) * .08; S.out += (S.outT - S.out) * .1;
    const visH = 2 * Math.tan(cam.fov * Math.PI / 360) * CAMZ, visW = visH * cam.aspect, o = S.out * S.out;
    root.position.set((cx - .5) * visW * (1 - S.out), (.5 - cy) * visH * (1 - S.out), 0);
    cam.position.z = CAMZ - o * (CAMZ - .6);
    root.scale.setScalar(S.sc * (cam.aspect > 1.05 ? 1 : .8) * (.8 + .2 * (1 - Math.pow(1 - alive, 3))));
    pivot.rotation.set(M.y * .35 + Math.sin(t * .6) * .03, -.25 + M.x * .9 + S.scan * Math.PI * .85 * (1 - S.out) + Math.sin(t * .35) * .08, Math.sin(t * .5) * .025);
    pivot.position.y = Math.sin(t * .8) * .05;
    ring.rotation.z = t * .22; ring2.rotation.z = -t * .12; star.rotation.z = t * .9; star.rotation.y = Math.sin(t * .7) * .6;
    px.forEach(m => { const u = m.userData, k = (t * u.s * .12 + u.y + S.scan) % 1;
      m.position.set(Math.cos(u.a + t * .3) * u.r, .6 + k * 2.4, Math.sin(u.a + t * .3) * u.r * .6); m.rotation.set(t * u.s, t * u.s * .7, 0); m.scale.setScalar((1 - k) * (.5 + S.scan)); });
    R.render(scene, cam);
  })(0);
  return {
    setPose({ sc, al, scan, out = 0 }) { S.sc = Math.max(.05, sc); S.al = al; S.scanT = scan; S.outT = out; canvas.style.opacity = al > .002 ? Math.min(1, al * 2.2) : 0; },
    setActive(on) { S.on = on; },
  };
}
