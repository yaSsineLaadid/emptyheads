// EMPTYHEADS — arched graffiti tunnel. Walls and vault are painted in code (original pieces, tags,
// throw-ups, paste-ups and a ceiling mural); a coloured light strip runs along the crown and picks up
// the colour of the project ahead. Drawn behind the CSS-3D stations, driven by the same scroll value
// (zW) and perspective (PERS) as the page, so both line up.
import * as THREE from './vendor.js';

const U = 100;
const mobile = matchMedia('(max-width:820px)').matches || !matchMedia('(hover:hover) and (pointer:fine)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const PTS = [[228,800],[230,716],[236,664],[196,634],[146,616],[116,596],[104,566],[100,546],[96,528],[90,512],[94,494],[84,474],[50,452],[56,430],[80,402],[96,372],[94,346],[104,304],[118,236],[150,148],[226,70],[330,30],[436,44],[512,108],[552,208],[558,318],[542,418],[518,500],[504,566],[506,648],[518,724],[526,800]];
function headPath(x, ox, oy, k) {
  x.beginPath(); x.moveTo(ox + PTS[0][0] * k, oy + PTS[0][1] * k);
  for (let i = 0; i < PTS.length - 1; i++) { const p0 = PTS[i - 1] || PTS[i], p1 = PTS[i], p2 = PTS[i + 1], p3 = PTS[i + 2] || p2;
    x.bezierCurveTo(ox + (p1[0] + (p2[0] - p0[0]) / 6) * k, oy + (p1[1] + (p2[1] - p0[1]) / 6) * k, ox + (p2[0] - (p3[0] - p1[0]) / 6) * k, oy + (p2[1] - (p3[1] - p1[1]) / 6) * k, ox + p2[0] * k, oy + p2[1] * k); }
}

/* ---------------- graffiti painter ---------------- */
// Canvas layout (CW x CH in design units 4096 x 2048): bottom quarter = left wall, top quarter = right wall
// (painted upside down so it reads correctly from inside), middle half = vault.
const CW = 4096, CH = 2048, FW = .25;
const PAL = ['#ff2d6f', '#ff5e54', '#ff8a00', '#ffe459', '#9be15d', '#2bbe5d', '#00d1c1', '#1283eb', '#7b61ff', '#c13cff', '#ff7ad9', '#f4efe7'];
const WORDS = ['EMPTY', 'HEADS', 'CASA', 'WAKHA', '212', 'YALLAH', 'SAFI', 'DIE EMPTY', 'BZAF', 'AGADIR', 'EH', '3AWD', 'DABA', 'SOUSS', 'ZID'];
const TAGS = ['eh', 'whoz', 'casa', '212', 'dz', 'mk', 'emp', 'souss', 'wkh', 'rassi', 'ola', 'nfs'];

function paintTunnel(scale) {
  const c = document.createElement('canvas'); c.width = CW * scale; c.height = CH * scale; const x = c.getContext('2d'); x.scale(scale, scale);
  const R = rng(212);
  const pick = a => a[(R() * a.length) | 0];
  const WALL = CH * FW, yL0 = CH - WALL, yR1 = WALL;
  // base: wall concrete + brick courses, darker vault
  x.fillStyle = '#1b1b1e'; x.fillRect(0, 0, CW, CH);
  x.fillStyle = '#2b2a2c'; x.fillRect(0, yL0, CW, WALL); x.fillRect(0, 0, CW, WALL);
  for (let i = 0; i < 14000; i++) { const w = R() > .5 ? 255 : 0; x.fillStyle = `rgba(${w},${w},${w},${.02 + R() * .04})`; x.fillRect(R() * CW, R() * CH, 1 + R() * 5, 1 + R() * 5); }
  x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 2;
  for (const [a, b] of [[yL0, CH], [0, yR1]]) for (let y = a; y < b; y += 28) { x.beginPath(); x.moveTo(0, y); x.lineTo(CW, y); x.stroke(); }
  // vault: soot and old paint
  for (let i = 0; i < 40; i++) { const gx = R() * CW, gy = WALL + R() * (CH - 2 * WALL), r = 120 + R() * 380, g = x.createRadialGradient(gx, gy, 0, gx, gy, r);
    g.addColorStop(0, `rgba(0,0,0,${.15 + R() * .25})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(gx - r, gy - r, r * 2, r * 2); }

  // helpers -----------------------------------------------------------
  const wrap = (fn, px, w) => { fn(px); if (px + w > CW) fn(px - CW); if (px < 0) fn(px + CW); };
  function spray(px, py, r, col, a = .8) { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, col); g.addColorStop(.6, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = a; x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); x.globalAlpha = 1; }
  function drips(px, py, w, col, n, maxL) { x.strokeStyle = col; x.lineCap = 'round'; for (let i = 0; i < n; i++) { const dx = px + R() * w, l = 10 + R() * maxL; x.lineWidth = 2 + R() * 5; x.beginPath(); x.moveTo(dx, py); x.lineTo(dx, py + l); x.stroke(); x.beginPath(); x.arc(dx, py + l, x.lineWidth * .7, 0, 7); x.fillStyle = col; x.fill(); } }
  function piece(word, px, base, h) {   // wildstyle-ish piece: blob, extrusion, outline, gradient fill, shine, drips
    x.save(); x.font = `900 ${h}px Archivo, sans-serif`; try { x.fontStretch = 'ultra-expanded'; } catch (e) {}
    x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
    const c1 = pick(PAL), c2 = pick(PAL), out = R() < .75 ? '#0b0b0b' : '#f4efe7', blob = pick(PAL);
    const letters = []; let cx = px;
    for (const ch of word) { const w = x.measureText(ch).width; letters.push({ ch, x: cx, r: (R() - .5) * .32, s: .9 + R() * .3, dy: (R() - .5) * h * .18 }); cx += w * (.78 + R() * .12); }
    const total = cx - px;
    for (let i = 0; i < 7; i++) spray(px + R() * total, base - h * (.2 + R() * .5), h * (.5 + R() * .5), blob, .45);
    const draw = (mode, off) => { for (const L of letters) { x.save(); x.translate(L.x + off, base + L.dy + off); x.rotate(L.r); x.scale(1, L.s);
      if (mode === 'stroke') x.strokeText(L.ch, 0, 0); else x.fillText(L.ch, 0, 0); x.restore(); } };
    x.fillStyle = 'rgba(0,0,0,.85)'; for (let k = h * .09; k > 0; k -= 3) draw('fill', k);
    x.strokeStyle = out; x.lineWidth = h * .16; draw('stroke', 0);
    const g = x.createLinearGradient(0, base - h, 0, base); g.addColorStop(0, c1); g.addColorStop(.55, c2); g.addColorStop(1, c1); x.fillStyle = g; draw('fill', 0);
    x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = h * .025; draw('stroke', -h * .03);
    for (let i = 0; i < 10; i++) { const sx = px + R() * total, sy = base - R() * h * .9, r = 4 + R() * 9; x.fillStyle = '#fff'; x.fillRect(sx - r, sy - 1.5, r * 2, 3); x.fillRect(sx - 1.5, sy - r, 3, r * 2); }
    drips(px + total * .1, base + h * .05, total * .8, c2, 6 + (R() * 8 | 0), h * .5);
    x.restore(); return total;
  }
  function throwup(word, px, base, h) { x.save(); x.font = `900 ${h}px Archivo, sans-serif`; try { x.fontStretch = 'expanded'; } catch (e) {} x.lineJoin = 'round';
    x.strokeStyle = '#0b0b0b'; x.lineWidth = h * .2; x.strokeText(word, px, base); x.fillStyle = R() < .6 ? '#d7dade' : pick(PAL); x.fillText(word, px, base);
    x.strokeStyle = pick(PAL); x.lineWidth = h * .04; x.strokeText(word, px, base); const w = x.measureText(word).width; x.restore(); return w; }
  function tag(px, py, s) { x.save(); x.translate(px, py); x.rotate((R() - .5) * .5); x.transform(1, 0, -.35, 1, 0, 0);
    x.font = `italic 700 ${s}px Archivo, sans-serif`; x.fillStyle = pick(['#0b0b0b', '#f4efe7', pick(PAL)]); x.fillText(pick(TAGS), 0, 0);
    x.strokeStyle = x.fillStyle; x.lineWidth = 2 + R() * 2; x.beginPath(); x.moveTo(-6, 8); x.bezierCurveTo(s * .6, s * .5, s * 1.4, -s * .2, s * 2.2, 10); x.stroke(); x.restore(); }
  function stencilHead(px, py, s, col) { x.save(); x.strokeStyle = col; x.lineWidth = 46 * s; x.lineJoin = 'round'; headPath(x, px, py, s); x.stroke();
    x.fillStyle = col; for (const [a, b] of [[300,130],[300,194],[300,258],[236,194],[364,194]]) x.fillRect(px + a * s, py + b * s, 64 * s, 64 * s); x.restore(); }
  function poster(px, py, w, h) { x.save(); x.translate(px, py); x.rotate((R() - .5) * .08);
    x.fillStyle = R() < .5 ? '#efe9dc' : pick(PAL); x.beginPath(); x.moveTo(0, 0); for (let i = 0; i <= 8; i++) x.lineTo(w * i / 8, (R() - .5) * 8); for (let i = 0; i <= 8; i++) x.lineTo(w + (R() - .5) * 8, h * i / 8);
    for (let i = 8; i >= 0; i--) x.lineTo(w * i / 8, h + (R() - .5) * 10); x.closePath(); x.fill();
    x.fillStyle = '#111'; x.font = `900 ${w * .2}px Archivo, sans-serif`; x.fillText('EMPTY', w * .08, h * .32); x.fillText('HEADS', w * .08, h * .55);
    x.font = `600 ${w * .07}px "Pixelify Sans", monospace`; x.fillText('DIE EMPTY.', w * .08, h * .85); x.restore(); }

  // walls ------------------------------------------------------------
  function paintWall(y0, y1) {
    const H = y1 - y0;
    for (let i = 0; i < 60; i++) { const w = 200 + R() * 700, hh = H * (.3 + R() * .6), px = R() * CW, py = y0 + R() * (H - hh); x.fillStyle = pick(['#34343b', '#3d3434', '#2f3a37', '#3b3a2c', '#2c2f3d']); wrap(q => x.fillRect(q, py, w, hh), px, w); }
    let px = 40;
    while (px < CW - 300) { const word = pick(WORDS), h = H * (.42 + R() * .2), base = y0 + H * (.62 + R() * .14);
      if (R() < .72) { const w = piece(word, px, base, h); px += w + 90 + R() * 260; }
      else { const w = throwup(word.slice(0, 4), px, base - h * .1, h * .7); px += w + 80 + R() * 200; } }
    for (let i = 0; i < 70; i++) tag(R() * CW, y0 + H * (.08 + R() * .85), 30 + R() * 50);
    for (let i = 0; i < 9; i++) { const s = .1 + R() * .07; stencilHead(R() * (CW - 120), y0 + H * (.05 + R() * .35), s, R() < .5 ? '#f4efe7' : '#0b0b0b'); }
    for (let i = 0; i < 7; i++) poster(R() * (CW - 200), y0 + H * (.1 + R() * .4), 120 + R() * 60, 170 + R() * 60);
    const g = x.createLinearGradient(0, y1 - H * .3, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = g; x.fillRect(0, y1 - H * .3, CW, H * .3);
    for (let i = 0; i < 120; i++) { const sx = R() * CW, l = 30 + R() * 160; x.fillStyle = `rgba(0,0,0,${.08 + R() * .18})`; x.fillRect(sx, y0 + R() * H * .4, 2 + R() * 5, l); }
  }
  paintWall(yL0, CH);
  x.save(); x.translate(CW, yR1); x.scale(-1, -1); paintWall(0, yR1); x.restore();

  // vault: mural of two big heads facing each other, colour fields, stars, tags
  const v0 = WALL, v1 = CH - WALL, VH = v1 - v0;
  for (let i = 0; i < 9; i++) { const cx = (i + .5) * CW / 9, col = PAL[(i * 5) % PAL.length]; spray(cx, v0 + VH / 2, VH * .55, col, .28); }
  for (const [hx, flip, c1, c2] of [[CW * .18, 1, '#ff2d6f', '#ff8a00'], [CW * .62, -1, '#2bbe5d', '#00d1c1']]) {
    x.save(); x.translate(hx, v0 + VH * .5); x.rotate(-Math.PI / 2); x.scale(flip, 1);
    const k = VH / 900; const g = x.createLinearGradient(-300 * k, 0, 300 * k, 0); g.addColorStop(0, c1); g.addColorStop(1, c2);
    headPath(x, -330 * k, -420 * k, k); x.lineTo(-330 * k + 526 * k, -420 * k + 800 * k); x.closePath(); x.fillStyle = g; x.globalAlpha = .85; x.fill(); x.globalAlpha = 1;
    x.strokeStyle = '#0b0b0b'; x.lineWidth = 26 * k; headPath(x, -330 * k, -420 * k, k); x.stroke();
    x.fillStyle = '#f4efe7'; for (const [a, b] of [[300,130],[300,194],[300,258],[236,194],[364,194]]) x.fillRect(-330 * k + a * k, -420 * k + b * k, 64 * k, 64 * k);
    x.restore(); }
  for (let i = 0; i < 40; i++) { const sx = R() * CW, sy = v0 + R() * VH, r = 8 + R() * 22; x.fillStyle = pick(PAL); x.save(); x.translate(sx, sy); x.rotate(R()); x.fillRect(-r, -2, r * 2, 4); x.fillRect(-2, -r, 4, r * 2); x.restore(); }
  for (let i = 0; i < 40; i++) tag(R() * CW, v0 + R() * VH, 26 + R() * 30);
  for (let i = 0; i < 6; i++) { const px = R() * CW; x.save(); x.translate(px, v0 + VH * (.25 + R() * .5)); x.rotate(-Math.PI / 2 + (R() - .5) * .3); throwup(pick(WORDS).slice(0, 4), -120, 0, 120 + R() * 60); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

function floorTex(size) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), R = rng(7);
  x.fillStyle = '#0d0d0e'; x.fillRect(0, 0, size, size);
  for (let i = 0; i < size * 30; i++) { const w = R() > .5 ? 255 : 0; x.fillStyle = `rgba(${w},${w},${w},${.02 + R() * .05})`; x.fillRect(R() * size, R() * size, 1 + R() * 3, 1 + R() * 3); }
  for (let i = 0; i < 18; i++) { const px = R() * size, py = R() * size, r = 40 + R() * 160, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
  x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 2; for (let i = 0; i < 14; i++) { let px = R() * size, py = R() * size; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (R() - .5) * 90; py += R() * 60; x.lineTo(px, py); } x.stroke(); }
  for (let i = 0; i < 40; i++) { x.fillStyle = `hsla(${R() * 360},90%,60%,.25)`; x.fillRect(R() * size, R() * size, 2 + R() * 10, 2 + R() * 6); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function glowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}

/* ---------------- geometry ---------------- */
// Cross-section parameter t in [0,1]: left wall, elliptical vault, right wall.
function profile(t, HW, HH, rise) {
  const yS = HH - rise;
  if (t < FW) return [-HW, -HH + (t / FW) * (yS + HH)];
  if (t > 1 - FW) return [HW, yS - ((t - (1 - FW)) / FW) * (yS + HH)];
  const th = Math.PI * (1 - (t - FW) / (1 - 2 * FW)); return [HW * Math.cos(th), yS + rise * Math.sin(th)];
}
function shellGeo(HW, HH, rise, LEN, Z0, TILE) {
  const NP = 96, NZ = Math.ceil(LEN / 2), pos = [], uv = [], idx = [];
  for (let k = 0; k <= NZ; k++) { const z = Z0 - LEN * k / NZ;
    for (let j = 0; j <= NP; j++) { const t = j / NP, [px, py] = profile(t, HW, HH, rise); pos.push(px, py, z); uv.push((Z0 - z) / TILE, t); } }
  for (let k = 0; k < NZ; k++) for (let j = 0; j < NP; j++) { const a = k * (NP + 1) + j, b = a + NP + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/* ---------------- main ---------------- */
export function create({ canvas, endPx, TD = 1500 }) {
  let R;
  try { R = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: false, powerPreference: 'high-performance' }); } catch (e) { return null; }
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1; R.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x060607); scene.fog = new THREE.FogExp2(0x060607, .022);
  const cam = new THREE.PerspectiveCamera(50, 1, .1, 300);
  const tint = new THREE.Color(0xF4EFE7), tintT = new THREE.Color(0xF4EFE7);
  const LEN = Math.max(400, (endPx + 14000) / U), Z0 = 12, TILE = 40;
  const world = new THREE.Group(); scene.add(world);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .78, metalness: 0, side: THREE.DoubleSide });
  const paint = () => { const t = paintTunnel(mobile ? .5 : 1); wallMat.map = t; wallMat.emissiveMap = t; wallMat.emissive.set(0xffffff); wallMat.emissiveIntensity = .22; wallMat.needsUpdate = true; };
  document.fonts.ready.then(() => setTimeout(paint, 200));
  const ft = floorTex(1024);
  const floorMat = new THREE.MeshStandardMaterial({ map: ft, roughness: .22, metalness: .2, transparent: !mobile, opacity: mobile ? 1 : .8 });
  let shell = null, mirror = null, floor = null, gutters = [];
  const laneMat = new THREE.MeshBasicMaterial({ color: 0xd8d4cc });
  const DASH = Math.floor(LEN / 3), lane = new THREE.InstancedMesh(new THREE.PlaneGeometry(.08, 1.3), laneMat, DASH); world.add(lane);

  // crown light strip: tubes every 1.2 units, colour drifting red -> magenta -> green along the tunnel
  const NL = Math.floor(LEN / 1.2), strip = new THREE.InstancedMesh(new THREE.BoxGeometry(.16, .05, .9), new THREE.MeshBasicMaterial({ toneMapped: false }), NL);
  const stripCol = z => { const h = (((-z) / 70) % 1 + 1) % 1, c = new THREE.Color(); const keys = [0xff2a3a, 0xff2d8f, 0x2bdc5d, 0x00c8c0, 0xff2a3a];
    const s = h * 4, i = Math.floor(s); return c.set(keys[i]).lerp(new THREE.Color(keys[i + 1]), s - i); };
  world.add(strip);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, LEN), new THREE.MeshBasicMaterial({ map: glowTex(), color: 0xffffff, transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.material.map.wrapT = THREE.ClampToEdgeWrapping; world.add(halo);
  const lights = Array.from({ length: mobile ? 3 : 4 }, () => { const l = new THREE.PointLight(0xffffff, 34, 22, 1.3); world.add(l); return l; });
  world.add(new THREE.HemisphereLight(0xd8dce6, 0x101012, .5));

  // dust
  const DN = mobile ? 400 : 900, dp = new Float32Array(DN * 3);
  for (let i = 0; i < DN; i++) { dp[i * 3] = Math.random() * 2 - 1; dp[i * 3 + 1] = Math.random() * 2 - 1; dp[i * 3 + 2] = -Math.random() * 60; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xf4efe7, size: .03, transparent: true, opacity: .45, depthWrite: false, blending: THREE.AdditiveBlending }));
  world.add(dust);

  let W = 0, H = 0, PERS = 1000, HW = 6, HH = 4, rise = 3;
  function size(pers) {
    PERS = pers; W = innerWidth; H = innerHeight;
    R.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1 : 1.25)); R.setSize(W, H, false);
    cam.aspect = W / H; cam.fov = 2 * Math.atan(H / 2 / PERS) * 180 / Math.PI; cam.updateProjectionMatrix();
    HW = W * .56 / U; HH = H * .56 / U; rise = Math.min(HW * .62, HH * 1.1);
    if (shell) { world.remove(shell); shell.geometry.dispose(); }
    shell = new THREE.Mesh(shellGeo(HW, HH, rise, LEN, Z0, TILE), wallMat); world.add(shell);
    if (mirror) world.remove(mirror);
    if (!mobile) { mirror = new THREE.Mesh(shell.geometry, wallMat); mirror.scale.y = -1; mirror.position.y = -2 * HH; world.add(mirror); }
    if (floor) { world.remove(floor); floor.geometry.dispose(); }
    floor = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, LEN), floorMat); floor.rotation.x = -Math.PI / 2; floor.position.set(0, -HH, Z0 - LEN / 2); world.add(floor);
    ft.repeat.set(HW * 2 / 5, LEN / 5);
    gutters.forEach(g => world.remove(g)); gutters = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.BoxGeometry(.25, .12, LEN), new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: .6 })); m.position.set(s * (HW - .12), -HH + .06, Z0 - LEN / 2); world.add(m); return m; });
    const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), one = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < DASH; i++) { m.compose(new THREE.Vector3(0, -HH + .01, Z0 - i * 3), q, one); lane.setMatrixAt(i, m); } lane.instanceMatrix.needsUpdate = true;
    const top = HH - .03;
    for (let i = 0; i < NL; i++) { const z = Z0 - i * 1.2; m.compose(new THREE.Vector3(0, top, z), new THREE.Quaternion(), one); strip.setMatrixAt(i, m); strip.setColorAt(i, stripCol(z).multiplyScalar(2.2)); }
    strip.instanceMatrix.needsUpdate = true; strip.instanceColor.needsUpdate = true;
    halo.scale.x = Math.min(HW * 1.4, 7); halo.rotation.x = Math.PI / 2; halo.position.set(0, top - .05, Z0 - LEN / 2);
    dust.scale.set(HW, HH, 1);
  }
  const tmp = new THREE.Color();
  function frame(zW, colHex, yaw, dolly, t, dim = 1) {
    R.toneMappingExposure = .08 + 1 * dim;
    tintT.set(colHex); tint.lerp(tintT, .06);
    const cz = (PERS - zW) / U;
    cam.position.set(0, 0, cz); cam.rotation.set(0, 0, 0);
    lights.forEach((l, n) => { const z = cz - 3 - n * 5; l.position.set(0, HH - .6, z); l.color.copy(stripCol(z)).lerp(tint, .35); });
    halo.material.color.copy(tmp.copy(stripCol(cz - 6)).lerp(tint, .3));
    dust.position.set(0, 0, cz + 10); dust.rotation.z = t * .01;
    R.render(scene, cam);
  }
  return { size, frame, pick: () => null, hide(on) { canvas.style.opacity = on ? 0 : 1; } };
}
