// EMPTYHEADS — realistic WebGL tunnel with a music-cover gallery on its walls.
// Drawn behind the CSS-3D stations, driven by the same scroll value (zW) and
// perspective (PERS) as the page's old 2D canvas tunnel, so both line up.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/+esm';

const COVERS = [["ARRI TAZAL","arri-tazal"],["CHAOS","chaos"],["Da Diss","da-diss"],["Ezzayoko","ezzayoko"],["Fin Ghadi","fin-ghadi"],["Flows","flows"],
  ["Gless","gless"],["Green March","green-march"],["HOUDINI","houdini"],["IGGI","iggi"],["MA3GAZ","ma3gaz"],["NANANI NANANA","nanani-nanana"],
  ["NSIT RASSI","nsit-rassi"],["OBSESSED","obsessed"],["Slow","slow"],["TIMELAPSE","timelapse"],["VESSO","vesso"],["VILLA","villa"],["Why U Crying","why-u-crying"]];
const U = 100;            // 100 css px = 1 world unit
const SP = 520;           // ring spacing, same as the 2D tunnel
const mobile = matchMedia('(max-width:820px)').matches || !matchMedia('(hover:hover) and (pointer:fine)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

function concrete(size, seed, base) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  x.fillStyle = base; x.fillRect(0, 0, size, size);
  for (let i = 0; i < 9000; i++) { const w = rnd() > .5 ? 255 : 0, r = 1 + rnd() * 14; x.fillStyle = `rgba(${w},${w},${w},${.012 + rnd() * .03})`; x.fillRect(rnd() * size, rnd() * size, r, r); }
  for (let i = 0; i < 60; i++) { const g = x.createLinearGradient(0, 0, 0, size); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(rnd(), `rgba(0,0,0,${.07 + rnd() * .12})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(rnd() * size, 0, 4 + rnd() * 26, size); }
  const P = size / 4;
  for (let i = 0; i <= 4; i++) { x.lineWidth = 3; x.strokeStyle = 'rgba(0,0,0,.7)'; x.beginPath(); x.moveTo(i * P, 0); x.lineTo(i * P, size); x.moveTo(0, i * P); x.lineTo(size, i * P); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.06)'; x.beginPath(); x.moveTo(i * P + 3, 0); x.lineTo(i * P + 3, size); x.moveTo(0, i * P + 3); x.lineTo(size, i * P + 3); x.stroke(); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (const [a, b] of [[14, 14], [P - 14, 14], [14, P - 14], [P - 14, P - 14]]) {
    x.fillStyle = 'rgba(0,0,0,.55)'; x.beginPath(); x.arc(i * P + a + 1, j * P + b + 1, 4, 0, 7); x.fill();
    x.fillStyle = 'rgba(150,150,155,.5)'; x.beginPath(); x.arc(i * P + a, j * P + b, 3.3, 0, 7); x.fill(); }
  const im = x.getImageData(0, 0, size, size).data, n = document.createElement('canvas'); n.width = n.height = size;
  const nx = n.getContext('2d'), out = nx.createImageData(size, size), L = (i, j) => im[(((j + size) % size) * size + ((i + size) % size)) * 4] / 255;
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const dx = (L(i + 1, j - 1) + 2 * L(i + 1, j) + L(i + 1, j + 1)) - (L(i - 1, j - 1) + 2 * L(i - 1, j) + L(i - 1, j + 1));
    const dy = (L(i - 1, j + 1) + 2 * L(i, j + 1) + L(i + 1, j + 1)) - (L(i - 1, j - 1) + 2 * L(i, j - 1) + L(i + 1, j - 1));
    const v0 = -dx * 3, v1 = -dy * 3, l = Math.hypot(v0, v1, 1), k = (j * size + i) * 4;
    out.data[k] = (v0 / l * .5 + .5) * 255; out.data[k + 1] = (v1 / l * .5 + .5) * 255; out.data[k + 2] = (1 / l * .5 + .5) * 255; out.data[k + 3] = 255; }
  nx.putImageData(out, 0, 0);
  const a = new THREE.CanvasTexture(c), b = new THREE.CanvasTexture(n); a.colorSpace = THREE.SRGBColorSpace;
  for (const t of [a, b]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return [a, b];
}
function glowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}
function plaque(name, i) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 318; const x = c.getContext('2d');
  x.fillStyle = '#F4EFE7'; x.fillRect(0, 0, 512, 318);
  x.fillStyle = '#161616'; x.font = '900 44px Archivo, sans-serif'; x.textBaseline = 'top'; x.fillText(name.toUpperCase(), 28, 30, 456);
  x.font = '600 22px "Pixelify Sans", monospace'; x.fillStyle = 'rgba(22,22,22,.6)'; x.fillText(`Cover art · ${String(i + 1).padStart(2, '0')} of 19`, 28, 92);
  x.fillRect(28, 136, 60, 3);
  x.fillStyle = '#161616'; x.font = '400 22px Archivo, sans-serif';
  ['Single cover for Moroccan rap.', 'One square, one idea, readable', 'at thumbnail size.'].forEach((l, k) => x.fillText(l, 28, 160 + k * 32));
  x.font = '600 18px "Pixelify Sans", monospace'; x.fillStyle = 'rgba(22,22,22,.5)'; x.fillText('EMPTYHEADS', 28, 270);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function create({ canvas, startPx, endPx, TD = 1500, NST = 15, rooms = [] }) {
  let R;
  try { R = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: false, powerPreference: 'high-performance' }); } catch (e) { return null; }
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.25; R.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(), BG = new THREE.Color(0x0b0b0c); scene.background = BG; scene.fog = new THREE.FogExp2(0x0b0b0c, .018);
  const cam = new THREE.PerspectiveCamera(50, 1, .1, 300);
  const tint = new THREE.Color(0xF4EFE7), tintT = new THREE.Color(0xF4EFE7);
  const LEN = Math.max(400, (endPx + 14000) / U), Z0 = 12;
  const world = new THREE.Group(); scene.add(world);
  let HW = 6, HH = 4;  // half width / height, set from the viewport in size()

  // shell: two walls, floor, ceiling
  const [wc, wn] = concrete(1024, 7, '#26272b'), [fc, fn] = concrete(1024, 31, '#121214');
  const wallMat = new THREE.MeshStandardMaterial({ map: wc, normalMap: wn, normalScale: new THREE.Vector2(1.3, 1.3), roughness: .88, metalness: .04 });
  const ceilMat = wallMat.clone();
  const floorMat = new THREE.MeshStandardMaterial({ map: fc, normalMap: fn, roughness: .3, metalness: .55 });
  const mk = (geo, mat, rx, ry) => { const m = new THREE.Mesh(geo, mat); m.rotation.set(rx, ry, 0); m.position.z = Z0 - LEN / 2; world.add(m); return m; };
  const wl = mk(new THREE.PlaneGeometry(LEN, 1), wallMat, 0, Math.PI / 2), wr = mk(new THREE.PlaneGeometry(LEN, 1), wallMat, 0, -Math.PI / 2);
  const fl = mk(new THREE.PlaneGeometry(1, LEN), floorMat, -Math.PI / 2, 0), ce = mk(new THREE.PlaneGeometry(1, LEN), ceilMat, Math.PI / 2, 0);

  // ceiling LED strips, floor lane, cable trays
  const ledMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.4, 1.35) });
  const leds = [new THREE.Mesh(new THREE.BoxGeometry(.06, .03, LEN), ledMat), new THREE.Mesh(new THREE.BoxGeometry(.06, .03, LEN), ledMat)];
  leds.forEach(m => { m.position.z = Z0 - LEN / 2; world.add(m); });
  const laneMat = new THREE.MeshBasicMaterial({ color: tint });
  const DASH = Math.floor(LEN / 3), lane = new THREE.InstancedMesh(new THREE.PlaneGeometry(.06, 1.4), laneMat, DASH);
  world.add(lane);
  const trayMat = new THREE.MeshStandardMaterial({ color: 0x2a2c31, metalness: .8, roughness: .35 });
  const trays = [new THREE.Mesh(new THREE.BoxGeometry(.18, .14, LEN), trayMat), new THREE.Mesh(new THREE.BoxGeometry(.18, .14, LEN), trayMat)];
  trays.forEach(m => { m.position.z = Z0 - LEN / 2; world.add(m); });

  // museum details
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xb8924a, metalness: .9, roughness: .35 });
  const wainMat = new THREE.MeshStandardMaterial({ color: 0x17181b, roughness: .55, metalness: .1 });
  const det = { rails: [], wains: [], bases: [] };
  for (let k = 0; k < 2; k++) {
    const wa = new THREE.Mesh(new THREE.BoxGeometry(.04, 1, LEN), wainMat); world.add(wa); det.wains.push(wa);
    const ra = new THREE.Mesh(new THREE.BoxGeometry(.07, .05, LEN), trimMat); world.add(ra); det.rails.push(ra);
    const ba = new THREE.Mesh(new THREE.BoxGeometry(.06, .16, LEN), trimMat); world.add(ba); det.bases.push(ba); }
  const runC = document.createElement('canvas'); runC.width = 256; runC.height = 512; { const x = runC.getContext('2d');
    x.fillStyle = '#3a0f12'; x.fillRect(0, 0, 256, 512); x.fillStyle = '#c9a14d'; x.fillRect(14, 0, 6, 512); x.fillRect(236, 0, 6, 512);
    x.fillStyle = '#2a0a0d'; x.fillRect(30, 0, 196, 512); for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .025})`; x.fillRect(Math.random() * 256, Math.random() * 512, 1, 2); } }
  const runT = new THREE.CanvasTexture(runC); runT.colorSpace = THREE.SRGBColorSpace; runT.wrapT = THREE.RepeatWrapping; runT.repeat.set(1, LEN / 6);
  const runner = new THREE.Mesh(new THREE.PlaneGeometry(1, LEN), new THREE.MeshStandardMaterial({ map: runT, roughness: .95 })); runner.rotation.x = -Math.PI / 2; runner.position.z = Z0 - LEN / 2; world.add(runner);
  const postG = new THREE.CylinderGeometry(.035, .05, 1, 16), postMat = trimMat, ropeMat = new THREE.MeshStandardMaterial({ color: 0x7a1218, roughness: .7 });
  const posts = new THREE.InstancedMesh(postG, postMat, 160), ropes = [];
  world.add(posts);
  const benchMat = new THREE.MeshStandardMaterial({ color: 0x2b2118, roughness: .5 }), benches = [];
  for (let b = 0; b < 6; b++) { const g = new THREE.Group(), seat = new THREE.Mesh(new THREE.BoxGeometry(1.4, .12, .5), benchMat), l1 = new THREE.Mesh(new THREE.BoxGeometry(.08, .4, .44), trimMat), l2 = l1.clone();
    seat.position.y = .4; l1.position.set(-.6, .2, 0); l2.position.set(.6, .2, 0); g.add(seat, l1, l2); g.rotation.y = Math.PI / 2; world.add(g); benches.push(g); }
  const signTex = (txt, n) => { const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const x = c.getContext('2d');
    x.fillStyle = '#0d0d0e'; x.fillRect(0, 0, 1024, 160); x.strokeStyle = '#c9a14d'; x.lineWidth = 4; x.strokeRect(8, 8, 1008, 144);
    x.fillStyle = '#c9a14d'; x.font = '600 34px "Pixelify Sans", monospace'; x.textBaseline = 'middle'; x.fillText(`ROOM ${String(n).padStart(2, '0')}`, 40, 80);
    x.fillStyle = '#F4EFE7'; x.font = '900 62px Archivo, sans-serif'; x.fillText(txt.toUpperCase(), 250, 84, 740);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const signs = rooms.map((r, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, .156), new THREE.MeshBasicMaterial({ transparent: true })); m.userData.z = -(startPx + i * TD - 250) / U; world.add(m); return { m, r, i }; });
  document.fonts.ready.then(() => signs.forEach(s => { s.m.material.map = signTex(s.r, s.i + 1); s.m.material.needsUpdate = true; }));

  // portal frames every SP px (rings of the old tunnel), tinted, with fake bloom
  const RINGS = 44, frameMat = new THREE.MeshBasicMaterial({ color: tint }), gTex = glowTex();
  const glowMat = new THREE.SpriteMaterial({ map: gTex, color: tint, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false, fog: true });
  const rings = Array.from({ length: RINGS }, () => {
    const g = new THREE.Group(), bars = [new THREE.Mesh(new THREE.BoxGeometry(1, .035, .035), frameMat), new THREE.Mesh(new THREE.BoxGeometry(1, .035, .035), frameMat),
      new THREE.Mesh(new THREE.BoxGeometry(.035, 1, .035), frameMat), new THREE.Mesh(new THREE.BoxGeometry(.035, 1, .035), frameMat)];
    bars.forEach(b => g.add(b));
    const glows = [0, 1, 2, 3].map(() => { const s = new THREE.Sprite(glowMat); g.add(s); return s; });
    world.add(g); return { g, bars, glows, k: -1 };
  });
  const lights = Array.from({ length: mobile ? 2 : 3 }, () => { const l = new THREE.PointLight(0xffffff, 170, 30, 1.15); world.add(l); return l; });
  world.add(new THREE.HemisphereLight(0xb8c2d2, 0x0a0a0a, .55));
  const key = new THREE.DirectionalLight(0xfff4e8, .35); key.position.set(0, 1, .4); world.add(key);
  // soft light pools on the walls and floor (gallery wash), additive
  const poolTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    const g = x.createRadialGradient(128, 70, 4, 128, 128, 128); g.addColorStop(0, 'rgba(255,248,236,.9)'); g.addColorStop(.45, 'rgba(255,248,236,.22)'); g.addColorStop(1, 'rgba(255,248,236,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })();
  const poolMat = new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false });
  const floorPools = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), poolMat, 90); world.add(floorPools);

  // cover gallery on both walls
  const span = Math.max(1, endPx - startPx), covers = [];
  const gold = new THREE.MeshStandardMaterial({ color: 0xc9a14d, metalness: 1, roughness: .32 }), lacquer = new THREE.MeshStandardMaterial({ color: 0x111113, metalness: .3, roughness: .25 });
  const matMat = new THREE.MeshStandardMaterial({ color: 0xF1ECE2, roughness: .9 });
  const frameDark = new THREE.Group();   // placeholder, frames are built per cover below
  const gilded = (mat) => { const g = new THREE.Group(), w = .09, d = .1;
    for (const [x, y, sx, sy] of [[0, .5 + w / 2, 1 + w * 2, w], [0, -.5 - w / 2, 1 + w * 2, w], [-.5 - w / 2, 0, w, 1], [.5 + w / 2, 0, w, 1]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, d), mat); b.position.set(x, y, 0); g.add(b);
      const lip = new THREE.Mesh(new THREE.BoxGeometry(sx * (sx > sy ? 1 : .5), sy * (sy > sx ? 1 : .5), d * .4), mat); lip.position.set(x * .98, y * .98, d * .55); g.add(lip); }
    const mt = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), matMat); mt.position.z = -.01; g.add(mt); return g; };
  const loader = new THREE.TextureLoader();
  COVERS.forEach(([name, slug], i) => {
    // between and opposite the wall panels: station k hangs on the right when k is even
    const dz = (i * (NST - 1.5) / COVERS.length + .55) * TD, k = Math.round(dz / TD), side = k % 2 ? 1 : -1;
    const zPx = startPx + dz, g = new THREE.Group();
    const fr = gilded(i % 3 === 2 ? lacquer : gold); g.add(fr);
    const art = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: .5, emissive: 0xffffff, emissiveIntensity: 0 }));
    art.position.z = .045; g.add(art);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .035, roughness: .04, clearcoat: 1 }));
    gl.position.z = .05; g.add(gl);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1, .62), new THREE.MeshStandardMaterial({ transparent: true, roughness: .8 })); pl.visible = false; g.add(pl);
    const wash = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), poolMat); wash.position.z = -.03; g.add(wash);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(1, .05, .12), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.55, 1.45) })); g.add(lamp);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: gTex, color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.position.z = -.2; g.add(halo);
    world.add(g);
    loader.load(`media/covers/${slug}.webp`, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      art.material.map = t; art.material.emissiveMap = t; art.material.color.set(0xffffff); art.material.emissiveIntensity = .3; art.material.needsUpdate = true; });
    covers.push({ g, fr, art, gl, pl, halo, wash, lamp, name, side, z: -zPx / U, act: 0 });
  });
  document.fonts.ready.then(() => covers.forEach((c, i) => { c.pl.material.map = plaque(c.name, i); c.pl.material.needsUpdate = true; c.pl.visible = true; }));

  // dust
  const DN = mobile ? 500 : 1200, dp = new Float32Array(DN * 3);
  for (let i = 0; i < DN; i++) { dp[i * 3] = Math.random() * 2 - 1; dp[i * 3 + 1] = Math.random() * 2 - 1; dp[i * 3 + 2] = -Math.random() * 60; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xf4efe7, size: .03, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending }));
  world.add(dust);

  // HUD (now showing)
  const hud = document.createElement('div'); hud.className = 'tHud'; hud.setAttribute('aria-hidden', 'true');
  hud.innerHTML = '<span class="tHudI">01/19</span><span class="tHudN"></span>'; document.body.appendChild(hud);
  const hudI = hud.firstChild, hudN = hud.lastChild;

  let W = 0, H = 0, PERS = 1000, curHud = -1;
  function size(pers) {
    PERS = pers; W = innerWidth; H = innerHeight;
    R.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1 : 1.25)); R.setSize(W, H, false);
    cam.aspect = W / H; cam.fov = 2 * Math.atan(H / 2 / PERS) * 180 / Math.PI; cam.updateProjectionMatrix();
    HW = W * .56 / U; HH = H * .56 / U;
    wl.scale.set(1, HH * 2, 1); wr.scale.set(1, HH * 2, 1); wl.position.set(-HW, 0, Z0 - LEN / 2); wr.position.set(HW, 0, Z0 - LEN / 2);
    fl.scale.set(HW * 2, 1, 1); ce.scale.set(HW * 2, 1, 1); fl.position.set(0, -HH, Z0 - LEN / 2); ce.position.set(0, HH, Z0 - LEN / 2);
    wc.repeat.set(LEN / 9, HH * 2 / 9); wn.repeat.copy(wc.repeat); fc.repeat.set(HW * 2 / 6, LEN / 6); fn.repeat.copy(fc.repeat);
    leds[0].position.set(-HW * .45, HH - .02, Z0 - LEN / 2); leds[1].position.set(HW * .45, HH - .02, Z0 - LEN / 2);
    trays[0].position.set(-HW + .12, HH * .62, Z0 - LEN / 2); trays[1].position.set(HW - .12, HH * .62, Z0 - LEN / 2);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), one = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < DASH; i++) { m.compose(new THREE.Vector3(0, -HH + .01, Z0 - i * 3), q, one); lane.setMatrixAt(i, m); } lane.instanceMatrix.needsUpdate = true;
    for (const r of rings) { r.bars[0].scale.x = r.bars[1].scale.x = HW * 2; r.bars[2].scale.y = r.bars[3].scale.y = HH * 2;
      r.bars[0].position.set(0, HH - .02, 0); r.bars[1].position.set(0, -HH + .02, 0); r.bars[2].position.set(-HW + .02, 0, 0); r.bars[3].position.set(HW - .02, 0, 0);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy], j) => { r.glows[j].position.set(sx * (HW - .05), sy * (HH - .05), 0); r.glows[j].scale.setScalar(1.6); }); }
    const cs = Math.min(HH * .78, 3.2);
    for (const c of covers) { c.fr.scale.set(cs * 1.28, cs * 1.28, 1); c.art.scale.set(cs, cs, 1); c.gl.scale.set(cs, cs, 1); c.pl.scale.set(cs * 1.1, cs * 1.1, 1);
      c.pl.scale.set(cs * .62, cs * .62, 1); c.pl.position.set(cs * .95, -cs * .18, .02); c.halo.scale.setScalar(cs * 2.2);
      c.wash.scale.set(cs * 2.4, cs * 2.6, 1); c.wash.position.y = cs * .35; c.lamp.scale.x = cs * .7; c.lamp.position.set(0, cs * .62, .12);
      c.base = new THREE.Vector3(c.side * (HW - .08), -HH * .08, c.z); c.g.position.copy(c.base); c.g.rotation.y = -c.side * Math.PI / 2; }
    dust.scale.set(HW, HH, 1);
    det.wains.forEach((m, k) => { const sx = k ? 1 : -1; m.scale.y = HH * .62; m.position.set(sx * (HW - .02), -HH + HH * .31, Z0 - LEN / 2); });
    det.rails.forEach((m, k) => { const sx = k ? 1 : -1; m.position.set(sx * (HW - .04), -HH + HH * .62, Z0 - LEN / 2); });
    det.bases.forEach((m, k) => { const sx = k ? 1 : -1; m.position.set(sx * (HW - .03), -HH + .08, Z0 - LEN / 2); });
    runner.scale.x = Math.min(2.4, HW * .5); runner.position.y = -HH + .015;
    const pm2 = new THREE.Matrix4(), q0 = new THREE.Quaternion(); let pi = 0; ropes.forEach(r => world.remove(r)); ropes.length = 0;
    for (const c of covers) for (const dz of [-1.7, 1.7]) { if (pi >= 160) break;
      pm2.compose(new THREE.Vector3(c.side * (HW - 1.3), -HH + .5, c.z + dz), q0, new THREE.Vector3(1, 1, 1)); posts.setMatrixAt(pi++, pm2); }
    posts.count = pi; posts.instanceMatrix.needsUpdate = true; posts.scale.set(1, 1, 1);
    for (const c of covers) { const a = new THREE.Vector3(c.side * (HW - 1.3), -HH + .95, c.z - 1.7), b = new THREE.Vector3(c.side * (HW - 1.3), -HH + .95, c.z + 1.7);
      const mid = a.clone().lerp(b, .5); mid.y -= .32; const rp = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 24, .025, 8), ropeMat); world.add(rp); ropes.push(rp); }
    benches.forEach((g, b) => { g.position.set(0, -HH, -(startPx + (b * 2.4 + 1.6) * TD) / U); g.scale.setScalar(Math.min(1.2, HW * .25)); });
    signs.forEach(s => { s.m.scale.set(Math.min(HW * 1.1, 6.5), Math.min(HW * 1.1, 6.5), 1); s.m.position.set(0, HH - .9, s.m.userData.z); });
    const pm = new THREE.Matrix4(), pq = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
    for (let i = 0; i < 90; i++) { pm.compose(new THREE.Vector3(0, -HH + .02, Z0 - i * SP / U), pq, new THREE.Vector3(HW * 1.6, SP / U * .9, 1)); floorPools.setMatrixAt(i, pm); }
    floorPools.instanceMatrix.needsUpdate = true;
  }
  const target = new THREE.Vector3();
  function frame(zW, colHex, yaw, dolly, t, dim = 1) {
    R.toneMappingExposure = .1 + 1.15 * dim;
    tintT.set(colHex); tint.lerp(tintT, .06); frameMat.color.copy(tint); glowMat.color.copy(tint); laneMat.color.copy(tint).multiplyScalar(.85);
    const cz = (PERS - zW) / U;
    const yr = yaw * Math.PI / 180, dl = dolly / U;
    cam.position.set(Math.sin(yr) * dl, 0, cz - Math.cos(yr) * dl); cam.rotation.set(0, -yr, 0);
    // rings: recycle the ones ahead of the camera
    const r0 = Math.ceil((zW - PERS * .2) / SP);
    rings.forEach((r, n) => { const k = r0 + n; r.g.position.z = -k * SP / U; r.g.visible = true; });
    // lights on the nearest rings ahead
    lights.forEach((l, n) => { l.position.set(0, HH * .7, -(r0 + 1 + n * 2) * SP / U); l.color.copy(tint).lerp(new THREE.Color(0xffffff), .55); });
    // covers: swing out towards the camera when close, light up
    let best = -1, bd = 1e9;
    covers.forEach((c, i) => {
      const d = cz - 9 - c.z, ad = Math.abs(d); if (ad < bd && c.z < cz) { bd = ad; best = i; }
      const a = sstep(10, 1.5, ad); c.act += (a - c.act) * .08;
      if (c.art.material.map) c.art.material.emissiveIntensity = .16 + c.act * .12;
      c.halo.material.opacity = c.act * .18;
    });
    if (best >= 0 && bd < 12) { if (best !== curHud) { curHud = best; hudI.textContent = `${String(best + 1).padStart(2, '0')}/19`; hudN.textContent = covers[best].name; }
      hud.classList.add('on'); } else hud.classList.remove('on');
    dust.position.set(0, 0, cz + 10); dust.rotation.z = t * .01;
    R.render(scene, cam);
  }
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  function pick(x, y) { v2.set(x / W * 2 - 1, -(y / H) * 2 + 1); ray.setFromCamera(v2, cam);
    const hit = ray.intersectObjects(covers.map(c => c.art), false)[0]; if (!hit) return null;
    const c = covers.find(c => c.art === hit.object); return { name: c.name, src: `media/covers/${COVERS[covers.indexOf(c)][1]}.webp`, i: covers.indexOf(c) }; }
  return { size, frame, pick, hide(on) { canvas.style.opacity = on ? 0 : 1; hud.classList.toggle('off', on); } };
}
