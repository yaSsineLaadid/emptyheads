// EMPTYHEADS intro head: a real scanned human head rendered as hollow glass,
// orbited by the logo's chrome ring and star. Looks at the cursor, turns on
// scroll, and at the end the camera flies into the glass to reach the tunnel.
// Head scan: "Infinite, 3D Head Scan" by Lee Perry-Smith (CC BY 3.0), via three.js examples.
import * as THREE from './vendor.js';
import { GLTFLoader } from './vendor.js';

function studioEnv(R) {
  const s = new THREE.Scene(), box = new THREE.BoxGeometry(1, 1, 1);
  const room = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: 0x141416, side: THREE.BackSide })); room.scale.set(20, 12, 20); s.add(room);
  const panel = (c, i, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); m.scale.set(sx, sy, sz); s.add(m); };
  panel(0xffffff, 7, 0, 5.8, 1, 8, .2, 3);
  panel(0xffffff, 4, -9.8, 1.5, 2, .2, 6, 3);
  panel(0xfff0e0, 3, 9.8, 2, -2, .2, 4, 2);
  panel(0xffffff, 2.2, 4, -.5, -9.8, 5, 1.5, .2);
  panel(0xd8dde6, 1.8, -5, .5, -9.8, 4, 1.3, .2);
  panel(0xffffff, 1.2, 0, -2, 9.8, 6, 1, .2);
  const pm = new THREE.PMREMGenerator(R), env = pm.fromScene(s, .02).texture; pm.dispose(); return env;
}
function star4(r, w) { const sh = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? w : r; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? sh.lineTo(x, y) : sh.moveTo(x, y); } sh.closePath(); return sh; }

export function create({ canvas, mobile }) {
  let R; try { R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
  R.setClearColor(0, 0); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.2; R.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.environment = studioEnv(R);
  const cam = new THREE.PerspectiveCamera(26, 1, .05, 80); const CAMZ = 12; cam.position.set(0, 0, CAMZ);
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(-3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xe8eef8, 2); rim.position.set(4, 2, -4); scene.add(rim);
  const rim2 = new THREE.DirectionalLight(0xffffff, .6); rim2.position.set(-5, -1, -3); scene.add(rim2);

  // backdrop: dark studio wall lit in the brand colours, so the glass has something to bend
  const bdC = document.createElement('canvas'); bdC.width = 1024; bdC.height = 640; { const x = bdC.getContext('2d');
    x.fillStyle = '#0b0b0c'; x.fillRect(0, 0, 1024, 640);
    for (const [cx, cy, r, c] of [[690, 250, 420, 'rgba(244,239,231,.13)'], [600, 470, 300, 'rgba(244,239,231,.06)'], [880, 120, 260, 'rgba(255,255,255,.05)']]) {
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 1024, 640); }
    x.strokeStyle = 'rgba(244,239,231,.045)'; for (let i = 0; i <= 1024; i += 48) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 640); x.stroke(); } for (let j = 0; j <= 640; j += 48) { x.beginPath(); x.moveTo(0, j); x.lineTo(1024, j); x.stroke(); }
    for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .03})`; x.fillRect(Math.random() * 1024, Math.random() * 640, 1, 1); } }
  const bdT = new THREE.CanvasTexture(bdC); bdT.colorSpace = THREE.SRGBColorSpace;
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bdT, toneMapped: false })); backdrop.position.z = -8; scene.add(backdrop);

  const root = new THREE.Group(), pivot = new THREE.Group(); root.add(pivot); scene.add(root);
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xf2f3f6, metalness: 1, roughness: .06, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.8 });
  const nTex = new THREE.TextureLoader().load('media/head/head-normal.jpg');
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: .05, transmission: 1, thickness: 1.6, ior: 1.48,
    iridescence: .35, iridescenceIOR: 1.32, iridescenceThicknessMinimum: 120, iridescenceThicknessMaximum: 520, attenuationColor: new THREE.Color(0xe6ebf2), attenuationDistance: 2.2,
    specularIntensity: 1, envMapIntensity: 1.7, clearcoat: 1, clearcoatRoughness: .02, normalMap: nTex, normalScale: new THREE.Vector2(.35, .35) });
  let ready = false;
  new GLTFLoader().load('media/head/head.glb', g => {
    let hm = null; g.scene.traverse(o => { if (o.isMesh && !hm) hm = o; });
    if (!hm) return;
    const geo = hm.geometry.clone(); geo.computeBoundingBox(); const bb = geo.boundingBox, c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3());
    geo.translate(-c.x, -c.y, -c.z); const k = 3.3 / sz.y; geo.scale(k, k, k);
    pivot.add(new THREE.Mesh(geo, glass));
    const inner = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0xdfe4ea, transmission: 1, roughness: .15, thickness: .3, ior: 1.2, side: THREE.BackSide, envMapIntensity: .8 }));
    inner.scale.setScalar(.985); pivot.add(inner);
    ready = true;
  });

  // the logo around it: chrome orbit ring and star, glass "thought" pixels leaving the head
  const ringG = new THREE.Group(); ringG.rotation.set(1.22, .25, -.55); pivot.add(ringG);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.15, .045, 24, 300), chrome); ring.scale.set(1, .6, 1); ringG.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.3, .012, 12, 300), chrome); ring2.scale.set(1, .6, 1); ringG.add(ring2);
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(star4(.34, .08), { depth: .06, bevelEnabled: true, bevelThickness: .05, bevelSize: .03, bevelSegments: 8 }), chrome);
  star.geometry.center(); star.position.set(1.55, 1.75, .3); pivot.add(star);
  const px = Array.from({ length: 22 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.13, .13, .13), i % 3 ? glass : chrome);
    m.userData = { a: Math.random() * 6.28, r: .25 + Math.random() * .55, s: .35 + Math.random() * .5, y: Math.random() }; pivot.add(m); return m; });

  // thoughts: word pills floating inside the glass skull; scrolling empties them out of the top
  const PHRASES = ["make the logo bigger", "can it pop more?", "by friday", "asap", "just a small change", "like Apple but cheaper", "needs to go viral",
    "new idea at 2am", "brief_v7_FINAL", "it's urgent", "quick call?", "revision 14", "invoice?", "wakha", "yallah", "safi", "daba daba", "3awd", "bzaf",
    "zid chwiya", "inchallah friday", "same but different", "is it done?", "more minimalist", "can you add a lion", "logo in the corner"];
  const words = [], wordG = new THREE.Group(); pivot.add(wordG); let onCount = null, lastN = -1;
  function pill(text, hot) {
    const fs = 44, c = document.createElement('canvas'), x = c.getContext('2d'); x.font = `600 ${fs}px "Pixelify Sans", monospace`;
    const w = Math.ceil(x.measureText(text).width) + 44, h = 68; c.width = w; c.height = h; x.font = `600 ${fs}px "Pixelify Sans", monospace`;
    x.fillStyle = hot ? '#FFE459' : '#F4EFE7'; x.beginPath(); x.roundRect(2, 2, w - 4, h - 4, 32); x.fill();
    x.fillStyle = '#141414'; x.textBaseline = 'middle'; x.fillText(text, 22, h / 2 + 2);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w / h * .14, .14), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, opacity: .96 }));
    m.renderOrder = 20; return m;
  }
  function addWord(text, o = {}) {
    if (words.length > 44) return false;
    const m = pill(text, o.user), a = Math.random() * 6.28, r = .05 + Math.random() * .32;
    const home = new THREE.Vector3(Math.cos(a) * r * 1.1, .12 + Math.random() * .95, Math.sin(a) * r * .8 + .1);
    m.position.copy(home); m.scale.setScalar(.001); wordG.add(m);
    words.push({ m, home, thr: o.thr ?? (.04 + Math.random() * .62), ph: Math.random() * 6.28, born: o.born ?? (performance.now() / 1000 + .3 + Math.random() * 1.5), user: !!o.user });
    return true;
  }
  const NW = mobile ? 16 : 24;
  document.fonts.load('600 40px "Pixelify Sans"').catch(() => {}).then(() => { PHRASES.slice().sort(() => Math.random() - .5).slice(0, NW).forEach(p => addWord(p)); });
  const qInv = new THREE.Quaternion();

  const EYES = [new THREE.Vector3(.33, .7, .8), new THREE.Vector3(-.33, .7, .8)], eyeW = new THREE.Vector3(), eyeP = new THREE.Vector3();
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
    pivot.updateMatrixWorld();
    const eL = EYES[0].clone().applyMatrix4(pivot.matrixWorld).z > EYES[1].clone().applyMatrix4(pivot.matrixWorld).z ? EYES[0] : EYES[1];
    eyeW.copy(eL).applyMatrix4(pivot.matrixWorld);
    const oe = o * o * (3 - 2 * o);
    cam.position.set(0, 0, CAMZ).lerp(eyeW.clone().add(new THREE.Vector3(0, 0, .18)), oe);
    cam.lookAt(new THREE.Vector3(0, 0, 0).lerp(eyeW, Math.min(1, oe * 1.4)));
    root.scale.setScalar(S.sc * (cam.aspect > 1.05 ? 1 : .8) * (.8 + .2 * (1 - Math.pow(1 - alive, 3))));
    pivot.rotation.set(M.y * .35 + Math.sin(t * .6) * .03, -.25 + M.x * .9 + S.scan * .7 * (1 - S.out) + Math.sin(t * .35) * .08, Math.sin(t * .5) * .025);
    pivot.position.y = Math.sin(t * .8) * .05;
    ring.rotation.z = t * .22; ring2.rotation.z = -t * .12; star.rotation.z = t * .9; star.rotation.y = Math.sin(t * .7) * .6;
    px.forEach(m => { const u = m.userData, k = (t * u.s * .12 + u.y + S.scan) % 1;
      m.position.set(Math.cos(u.a + t * .3) * u.r, .6 + k * 2.4, Math.sin(u.a + t * .3) * u.r * .6); m.rotation.set(t * u.s, t * u.s * .7, 0); m.scale.setScalar((1 - k) * (.5 + S.scan * 1.6)); });
    pivot.updateMatrixWorld(); qInv.copy(pivot.getWorldQuaternion(new THREE.Quaternion())).invert();
    let n = 0;
    for (const w of words) { const b = Math.min(1, Math.max(0, (t - w.born) / .6)), e = Math.min(1, Math.max(0, (S.scan - w.thr) / .14)), ee = e * e;
      w.m.position.set(w.home.x * (1 - ee * .6) + Math.sin(t * .7 + w.ph) * .03, w.home.y + Math.cos(t * .6 + w.ph) * .03 + ee * 2.6, w.home.z * (1 - ee));
      w.m.quaternion.copy(qInv); w.m.scale.setScalar(Math.max(.001, b * (1 - ee * .5) * (1 - S.out))); w.m.visible = e < .98 && b > 0 && S.out < .6; if (e < .98) n++; }
    if (n !== lastN && onCount) { lastN = n; onCount(n); }
    R.render(scene, cam);
  })(0);
  return {
    setPose({ sc, al, scan, out = 0 }) { S.sc = Math.max(.05, sc); S.al = al; S.scanT = scan; S.outT = out; canvas.style.opacity = al > .002 ? Math.min(1, al * 2.2) : 0; },
    setActive(on) { S.on = on; },
    onCount(fn) { onCount = fn; lastN = -1; },
    eye() { eyeP.copy(eyeW).project(cam); return { x: (eyeP.x * .5 + .5) * canvas.clientWidth, y: (-eyeP.y * .5 + .5) * canvas.clientHeight }; },
    addThought(text) { if (S.scan > .7) return false; return addWord(text, { user: true, thr: Math.min(.8, S.scan + .12 + Math.random() * .1), born: performance.now() / 1000 }); },
  };
}
