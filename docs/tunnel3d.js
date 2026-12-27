// EMPTYHEADS — street-art museum in an arched graffiti tunnel.
// Each project hangs on a wall: a framed main piece (video or photo), smaller framed stills, a museum label
// with the text and a pasted poster. The camera walks the tunnel and turns to face the wall at each project,
// so labels read straight. Other stops (intro, studio, contact, footer) are CSS panels the page draws in front.
import * as THREE from './vendor.js';

const mobile = matchMedia('(max-width:820px)').matches || !matchMedia('(hover:hover) and (pointer:fine)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sst = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const PTS = [[228,800],[230,716],[236,664],[196,634],[146,616],[116,596],[104,566],[100,546],[96,528],[90,512],[94,494],[84,474],[50,452],[56,430],[80,402],[96,372],[94,346],[104,304],[118,236],[150,148],[226,70],[330,30],[436,44],[512,108],[552,208],[558,318],[542,418],[518,500],[504,566],[506,648],[518,724],[526,800]];
function headPath(x, ox, oy, k) {
  x.beginPath(); x.moveTo(ox + PTS[0][0] * k, oy + PTS[0][1] * k);
  for (let i = 0; i < PTS.length - 1; i++) { const p0 = PTS[i - 1] || PTS[i], p1 = PTS[i], p2 = PTS[i + 1], p3 = PTS[i + 2] || p2;
    x.bezierCurveTo(ox + (p1[0] + (p2[0] - p0[0]) / 6) * k, oy + (p1[1] + (p2[1] - p0[1]) / 6) * k, ox + (p2[0] - (p3[0] - p1[0]) / 6) * k, oy + (p2[1] - (p3[1] - p1[1]) / 6) * k, ox + p2[0] * k, oy + p2[1] * k); }
}

/* ---------------- graffiti painter (walls + vault) ---------------- */
const CW = 4096, CH = 2048, FW = .25;
const PAL = ['#ff2d6f', '#ff5e54', '#ff8a00', '#ffe459', '#9be15d', '#2bbe5d', '#00d1c1', '#1283eb', '#7b61ff', '#c13cff', '#ff7ad9', '#f4efe7'];
const WORDS = ['EMPTY', 'HEADS', 'CASA', 'WAKHA', '212', 'YALLAH', 'SAFI', 'BZAF', 'AGADIR', 'EH', '3AWD', 'DABA', 'SOUSS', 'ZID'];
const TAGS = ['eh', 'whoz', 'casa', '212', 'dz', 'mk', 'emp', 'souss', 'wkh', 'rassi', 'ola', 'nfs'];
function paintTunnel(scale) {
  const c = document.createElement('canvas'); c.width = CW * scale; c.height = CH * scale; const x = c.getContext('2d'); x.scale(scale, scale);
  const R = rng(212), pick = a => a[(R() * a.length) | 0], WALL = CH * FW, yL0 = CH - WALL, yR1 = WALL;
  x.fillStyle = '#1b1b1e'; x.fillRect(0, 0, CW, CH);
  x.fillStyle = '#2b2a2c'; x.fillRect(0, yL0, CW, WALL); x.fillRect(0, 0, CW, WALL);
  for (let i = 0; i < 14000; i++) { const w = R() > .5 ? 255 : 0; x.fillStyle = `rgba(${w},${w},${w},${.02 + R() * .04})`; x.fillRect(R() * CW, R() * CH, 1 + R() * 5, 1 + R() * 5); }
  x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 2;
  for (const [a, b] of [[yL0, CH], [0, yR1]]) for (let y = a; y < b; y += 28) { x.beginPath(); x.moveTo(0, y); x.lineTo(CW, y); x.stroke(); }
  for (let i = 0; i < 40; i++) { const gx = R() * CW, gy = WALL + R() * (CH - 2 * WALL), r = 120 + R() * 380, g = x.createRadialGradient(gx, gy, 0, gx, gy, r);
    g.addColorStop(0, `rgba(0,0,0,${.15 + R() * .25})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(gx - r, gy - r, r * 2, r * 2); }
  const wrap = (fn, px, w) => { fn(px); if (px + w > CW) fn(px - CW); if (px < 0) fn(px + CW); };
  function spray(px, py, r, col, a = .8) { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, col); g.addColorStop(.6, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = a; x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); x.globalAlpha = 1; }
  function drips(px, py, w, col, n, maxL) { x.strokeStyle = col; x.lineCap = 'round'; for (let i = 0; i < n; i++) { const dx = px + R() * w, l = 10 + R() * maxL; x.lineWidth = 2 + R() * 5; x.beginPath(); x.moveTo(dx, py); x.lineTo(dx, py + l); x.stroke(); x.beginPath(); x.arc(dx, py + l, x.lineWidth * .7, 0, 7); x.fillStyle = col; x.fill(); } }
  function piece(word, px, base, h) {
    x.save(); x.font = `900 ${h}px Archivo, sans-serif`; try { x.fontStretch = 'ultra-expanded'; } catch (e) {}
    x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
    const c1 = pick(PAL), c2 = pick(PAL), out = R() < .75 ? '#0b0b0b' : '#f4efe7', blob = pick(PAL), letters = []; let cx = px;
    for (const ch of word) { const w = x.measureText(ch).width; letters.push({ ch, x: cx, r: (R() - .5) * .32, s: .9 + R() * .3, dy: (R() - .5) * h * .18 }); cx += w * (.78 + R() * .12); }
    const total = cx - px;
    for (let i = 0; i < 7; i++) spray(px + R() * total, base - h * (.2 + R() * .5), h * (.5 + R() * .5), blob, .45);
    const draw = (mode, off) => { for (const L of letters) { x.save(); x.translate(L.x + off, base + L.dy + off); x.rotate(L.r); x.scale(1, L.s); if (mode === 'stroke') x.strokeText(L.ch, 0, 0); else x.fillText(L.ch, 0, 0); x.restore(); } };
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
  function paintWall(y0, y1) {
    const H = y1 - y0;
    for (let i = 0; i < 60; i++) { const w = 200 + R() * 700, hh = H * (.3 + R() * .6), px = R() * CW, py = y0 + R() * (H - hh); x.fillStyle = pick(['#34343b', '#3d3434', '#2f3a37', '#3b3a2c', '#2c2f3d']); wrap(q => x.fillRect(q, py, w, hh), px, w); }
    let px = 40;
    while (px < CW - 300) { const word = pick(WORDS), h = H * (.42 + R() * .2), base = y0 + H * (.62 + R() * .14);
      if (R() < .72) px += piece(word, px, base, h) + 90 + R() * 260; else px += throwup(word.slice(0, 4), px, base - h * .1, h * .7) + 80 + R() * 200; }
    for (let i = 0; i < 70; i++) tag(R() * CW, y0 + H * (.08 + R() * .85), 30 + R() * 50);
    for (let i = 0; i < 9; i++) stencilHead(R() * (CW - 120), y0 + H * (.05 + R() * .35), .1 + R() * .07, R() < .5 ? '#f4efe7' : '#0b0b0b');
    const g = x.createLinearGradient(0, y1 - H * .3, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = g; x.fillRect(0, y1 - H * .3, CW, H * .3);
    for (let i = 0; i < 120; i++) { const sx = R() * CW, l = 30 + R() * 160; x.fillStyle = `rgba(0,0,0,${.08 + R() * .18})`; x.fillRect(sx, y0 + R() * H * .4, 2 + R() * 5, l); }
  }
  paintWall(yL0, CH);
  x.save(); x.translate(CW, yR1); x.scale(-1, -1); paintWall(0, yR1); x.restore();
  const v0 = WALL, v1 = CH - WALL, VH = v1 - v0;
  for (let i = 0; i < 9; i++) spray((i + .5) * CW / 9, v0 + VH / 2, VH * .55, PAL[(i * 5) % PAL.length], .28);
  for (const [hx, flip, c1, c2] of [[CW * .18, 1, '#ff2d6f', '#ff8a00'], [CW * .62, -1, '#2bbe5d', '#00d1c1']]) {
    x.save(); x.translate(hx, v0 + VH * .5); x.rotate(-Math.PI / 2); x.scale(flip, 1);
    const k = VH / 900, g = x.createLinearGradient(-300 * k, 0, 300 * k, 0); g.addColorStop(0, c1); g.addColorStop(1, c2);
    headPath(x, -330 * k, -420 * k, k); x.lineTo(-330 * k + 526 * k, -420 * k + 800 * k); x.closePath(); x.fillStyle = g; x.globalAlpha = .85; x.fill(); x.globalAlpha = 1;
    x.strokeStyle = '#0b0b0b'; x.lineWidth = 26 * k; headPath(x, -330 * k, -420 * k, k); x.stroke();
    x.fillStyle = '#f4efe7'; for (const [a, b] of [[300,130],[300,194],[300,258],[236,194],[364,194]]) x.fillRect(-330 * k + a * k, -420 * k + b * k, 64 * k, 64 * k);
    x.restore(); }
  for (let i = 0; i < 40; i++) { const sx = R() * CW, sy = v0 + R() * VH, r = 8 + R() * 22; x.fillStyle = pick(PAL); x.save(); x.translate(sx, sy); x.rotate(R()); x.fillRect(-r, -2, r * 2, 4); x.fillRect(-2, -r, 4, r * 2); x.restore(); }
  for (let i = 0; i < 40; i++) tag(R() * CW, v0 + R() * VH, 26 + R() * 30);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function floorTex(size) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), R = rng(7);
  x.fillStyle = '#0d0d0e'; x.fillRect(0, 0, size, size);
  for (let i = 0; i < size * 30; i++) { const w = R() > .5 ? 255 : 0; x.fillStyle = `rgba(${w},${w},${w},${.02 + R() * .05})`; x.fillRect(R() * size, R() * size, 1 + R() * 3, 1 + R() * 3); }
  for (let i = 0; i < 18; i++) { const px = R() * size, py = R() * size, r = 40 + R() * 160, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
  x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 2; for (let i = 0; i < 14; i++) { let px = R() * size, py = R() * size; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (R() - .5) * 90; py += R() * 60; x.lineTo(px, py); } x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function glowTex(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  if (kind === 'cone') { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,248,235,.9)'); g.addColorStop(1, 'rgba(255,248,235,0)');
    x.fillStyle = g; x.beginPath(); x.moveTo(108, 0); x.lineTo(148, 0); x.lineTo(256, 256); x.lineTo(0, 256); x.closePath(); x.filter = 'blur(10px)'; x.fill(); }
  else { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }
  return new THREE.CanvasTexture(c);
}

/* ---------------- museum label + poster ---------------- */
function wrapLines(x, text, maxW) { const out = []; let line = ''; for (const w of text.split(/\s+/)) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }
function labelTex(d, W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), P = W * .08;
  x.fillStyle = '#f3efe6'; x.fillRect(0, 0, W, H);
  x.fillStyle = d.color; x.fillRect(0, 0, W, W * .022);
  let y = P + W * .03;
  x.fillStyle = '#6b6860'; x.font = `600 ${W * .04}px "Pixelify Sans", monospace`; for (const l of wrapLines(x, d.client, W - P * 2).slice(0, 2)) { x.fillText(l, P, y); y += W * .046; }
  y += W * .03; x.fillStyle = '#121212'; x.font = `900 ${W * .1}px Archivo, sans-serif`; try { x.fontStretch = 'expanded'; } catch (e) {}
  for (const l of wrapLines(x, d.name.toUpperCase(), W - P * 2)) { y += W * .088; x.fillText(l, P, y); }
  try { x.fontStretch = 'normal'; } catch (e) {}
  y += W * .045; x.fillRect(P, y, W * .14, W * .008); y += W * .07;
  x.font = `500 ${W * .047}px Archivo, sans-serif`; x.fillStyle = '#1d1d1d';
  for (const l of wrapLines(x, d.text, W - P * 2)) { x.fillText(l, P, y); y += W * .064; }
  y += W * .035; x.font = `700 ${W * .037}px Archivo, sans-serif`;
  for (const s of d.scope) { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(P, y - W * .034, W - P * 2, 2); x.fillStyle = '#2a2a2a'; for (const l of wrapLines(x, s, W - P * 2).slice(0, 2)) { x.fillText(l, P, y + W * .012); y += W * .045; } y += W * .02; }
  x.fillStyle = '#6b6860'; x.font = `600 ${W * .03}px "Pixelify Sans", monospace`; x.fillText('EMPTYHEADS  /  CASABLANCA', P, H - P * .7);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}
function posterTex(d, W, H, seed) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), R = rng(seed);
  x.beginPath(); x.moveTo(6, 8); for (let i = 1; i <= 10; i++) x.lineTo(W * i / 10 - 6 + R() * 8, 4 + R() * 10); for (let i = 1; i <= 12; i++) x.lineTo(W - 4 - R() * 10, H * i / 12);
  for (let i = 9; i >= 0; i--) x.lineTo(W * i / 10 + R() * 8, H - 4 - R() * 14); x.closePath(); x.clip();
  const dark = parseInt(d.color.slice(1, 3), 16) * .3 + parseInt(d.color.slice(3, 5), 16) * .59 + parseInt(d.color.slice(5, 7), 16) * .11 < 90;
  x.fillStyle = d.color; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(0,0,0,${R() * .08})`; x.fillRect(R() * W, R() * H, 2, 2); }
  x.fillStyle = dark ? '#f3efe6' : '#111'; x.font = `900 ${W * .2}px Archivo, sans-serif`; try { x.fontStretch = 'ultra-expanded'; } catch (e) {}
  const words = d.name.toUpperCase().split(/\s+/); let y = H * .1;
  for (const w of words) { let fs = W * .24; x.font = `900 ${fs}px Archivo, sans-serif`; while (x.measureText(w).width > W * .86 && fs > 20) { fs *= .92; x.font = `900 ${fs}px Archivo, sans-serif`; } y += fs * .86; x.fillText(w, W * .07, y); }
  x.font = `600 ${W * .05}px "Pixelify Sans", monospace`; x.fillText('BY EMPTYHEADS', W * .07, H * .9);
  x.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 6; i++) x.fillRect(0, R() * H, W, 1 + R() * 3);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* ---------------- tunnel shell ---------------- */
function profile(t, HW, WH, RS) {
  if (t < FW) return [-HW, (t / FW) * WH];
  if (t > 1 - FW) return [HW, WH * (1 - (t - (1 - FW)) / FW)];
  const th = Math.PI * (1 - (t - FW) / (1 - 2 * FW)); return [HW * Math.cos(th), WH + RS * Math.sin(th)];
}
function shellGeo(HW, WH, RS, LEN, Z0, TILE) {
  const NP = 96, NZ = Math.ceil(LEN / 2), pos = [], uv = [], idx = [];
  for (let k = 0; k <= NZ; k++) { const z = Z0 - LEN * k / NZ; for (let j = 0; j <= NP; j++) { const t = j / NP, [px, py] = profile(t, HW, WH, RS); pos.push(px, py, z); uv.push((Z0 - z) / TILE, t); } }
  for (let k = 0; k < NZ; k++) for (let j = 0; j < NP; j++) { const a = k * (NP + 1) + j, b = a + NP + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/* ---------------- main ---------------- */
export function create({ canvas, stations }) {
  let R;
  try { R = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: false, powerPreference: 'high-performance' }); } catch (e) { return null; }
  R.toneMapping = THREE.ACESFilmicToneMapping; R.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x060607); scene.fog = new THREE.FogExp2(0x060607, .05);
  const cam = new THREE.PerspectiveCamera(mobile ? 58 : 50, 1, .05, 200);
  const HW = mobile ? 2.6 : 4.2, WH = 3.4, RS = HW * .62, EYE = 1.62, SP = 14, Z0 = 14, TILE = 27, N = stations.length, LEN = N * SP + 60;
  const DFACE = mobile ? 4.7 : 3.95;
  const tint = new THREE.Color(0xF4EFE7), tintT = new THREE.Color();
  const world = new THREE.Group(); scene.add(world);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .78, side: THREE.DoubleSide });
  document.fonts.ready.then(() => setTimeout(() => { const t = paintTunnel(mobile ? .5 : 1); wallMat.map = t; wallMat.emissiveMap = t; wallMat.emissive.set(0xffffff); wallMat.emissiveIntensity = .2; wallMat.needsUpdate = true; }, 200));
  const shell = new THREE.Mesh(shellGeo(HW, WH, RS, LEN, Z0, TILE), wallMat); world.add(shell);
  if (!mobile) { const m = new THREE.Mesh(shell.geometry, wallMat); m.scale.y = -1; world.add(m); }
  const ft = floorTex(1024); ft.repeat.set(HW * 2 / 4, LEN / 4);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, LEN), new THREE.MeshStandardMaterial({ map: ft, roughness: .22, metalness: .2, transparent: !mobile, opacity: mobile ? 1 : .8 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, .001, Z0 - LEN / 2); world.add(floor);
  const lane = new THREE.InstancedMesh(new THREE.PlaneGeometry(.08, 1.2), new THREE.MeshBasicMaterial({ color: 0xd8d4cc }), Math.floor(LEN / 3));
  { const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), one = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < lane.count; i++) { m.compose(new THREE.Vector3(0, .006, Z0 - i * 3), q, one); lane.setMatrixAt(i, m); } } world.add(lane);
  // crown light strip
  const NL = Math.floor(LEN / 1.2), strip = new THREE.InstancedMesh(new THREE.BoxGeometry(.14, .05, .9), new THREE.MeshBasicMaterial({ toneMapped: false }), NL);
  const KEYS = [0xff2a3a, 0xff2d8f, 0x2bdc5d, 0x00c8c0, 0xff2a3a].map(h => new THREE.Color(h));
  const stripCol = z => { const h = (((-z) / 70) % 1 + 1) % 1, s = h * 4, i = Math.floor(s); return KEYS[i].clone().lerp(KEYS[i + 1], s - i); };
  { const m = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), qi = new THREE.Quaternion();
    for (let i = 0; i < NL; i++) { const z = Z0 - i * 1.2; m.compose(new THREE.Vector3(0, WH + RS - .03, z), qi, one); strip.setMatrixAt(i, m); strip.setColorAt(i, stripCol(z).multiplyScalar(2.2)); } }
  world.add(strip);
  const lights = Array.from({ length: mobile ? 3 : 4 }, () => { const l = new THREE.PointLight(0xffffff, 30, 18, 1.3); world.add(l); return l; });
  world.add(new THREE.HemisphereLight(0xd8dce6, 0x101012, .45));

  // ---- exhibits ----
  const TL = new THREE.TextureLoader(), pickables = [], exhibits = [];
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x0e0e0e, roughness: .45, metalness: .3 });
  const frameMatW = new THREE.MeshStandardMaterial({ color: 0xe9e5dc, roughness: .5 });
  const coneTex = glowTex('cone'), dotTex = glowTex();
  function cover(tex, fw, fh, iw, ih) { const a = iw / ih, f = fw / fh; tex.repeat.set(1, 1); tex.offset.set(0, 0); if (a > f) { tex.repeat.x = f / a; tex.offset.x = (1 - tex.repeat.x) / 2; } else { tex.repeat.y = a / f; tex.offset.y = (1 - tex.repeat.y) / 2; } }
  function artwork(g, w, h, u, y, media, opts = {}) {
    const b = opts.border ?? .09, mat = opts.white ? frameMatW : frameMat;
    const fr = new THREE.Mesh(new THREE.BoxGeometry(w + b * 2, h + b * 2, .06), mat); fr.position.set(u, y, .03); g.add(fr);
    const mount = new THREE.Mesh(new THREE.PlaneGeometry(w + .05, h + .05), new THREE.MeshBasicMaterial({ color: 0xf1ede4 })); mount.position.set(u, y, .062); g.add(mount);
    const pm = new THREE.MeshBasicMaterial({ color: 0x222222, toneMapped: false }), pic = new THREE.Mesh(new THREE.PlaneGeometry(w - .02, h - .02), pm); pic.position.set(u, y, .065); g.add(pic);
    let video = null;
    if (media.video) {
      video = document.createElement('video'); video.muted = true; video.loop = true; video.playsInline = true; video.setAttribute('muted', ''); video.preload = 'none'; video.crossOrigin = 'anonymous'; video.dataset.src = media.src; video.poster = media.poster;
      const vt = new THREE.VideoTexture(video); vt.colorSpace = THREE.SRGBColorSpace;
      video.addEventListener('loadedmetadata', () => { cover(vt, w, h, video.videoWidth, video.videoHeight); pm.map = vt; pm.color.set(0xffffff); pm.needsUpdate = true; });
      TL.load(media.poster, t => { if (pm.map) return; t.colorSpace = THREE.SRGBColorSpace; cover(t, w, h, t.image.width, t.image.height); pm.map = t; pm.color.set(0xffffff); pm.needsUpdate = true; });
    } else TL.load(media.src, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cover(t, w, h, t.image.width, t.image.height); pm.map = t; pm.color.set(0xffffff); pm.needsUpdate = true; });
    pic.userData.media = media; pickables.push(pic);
    // picture light
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(Math.min(w * .5, .6), .05, .12), frameMat); lamp.position.set(u, y + h / 2 + b + .12, .1); g.add(lamp);
    const cone = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.5, h * 1.1), new THREE.MeshBasicMaterial({ map: coneTex, transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false }));
    cone.position.set(u, y + h * .12, .07); g.add(cone);
    return { pic, video };
  }
  stations.forEach((st, i) => {
    if (!st.wall) return;
    const side = st.side, g = new THREE.Group(), z = -i * SP;
    g.position.set(side * (HW - .02), 0, z); g.rotation.y = -side * Math.PI / 2; world.add(g);
    const d = st, ex = { i, g, side, videos: [] };
    if (!mobile) {
      const a = artwork(g, 1.5, 1.9, -1.15, 1.72, d.main); if (a.video) ex.videos.push(a.video);
      const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.95), new THREE.MeshBasicMaterial({ map: labelTex(d, 1300, 1690) })); lab.position.set(.6, 1.7, .02); g.add(lab);
      d.gal.slice(0, 3).forEach((m, k) => artwork(g, .5, .62, 1.82, 2.5 - k * .8, m, { border: .035, white: k === 1 }));
      const po = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.25), new THREE.MeshStandardMaterial({ map: posterTex(d, 720, 1000, i * 7 + 3), roughness: .9, transparent: true, alphaTest: .05 }));
      po.position.set(-2.55, 2.1, .015); po.rotation.z = (i % 2 ? 1 : -1) * .05; g.add(po);
    } else {
      const a = artwork(g, 1.3, 1.6, 0, 3.05, d.main, { border: .07 }); if (a.video) ex.videos.push(a.video);
      const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.95), new THREE.MeshBasicMaterial({ map: labelTex({ ...d, scope: d.scope.slice(0, 2) }, 1150, 1281) })); lab.position.set(0, 1.12, .02); g.add(lab);
      const po = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.25), new THREE.MeshStandardMaterial({ map: posterTex(d, 720, 1000, i * 7 + 3), roughness: .9, transparent: true, alphaTest: .05 }));
      po.position.set(1.9, 2.4, .015); g.add(po);
    }
    exhibits.push(ex);
  });

  // dust
  const DN = mobile ? 300 : 700, dp = new Float32Array(DN * 3);
  for (let i = 0; i < DN; i++) { dp[i * 3] = (Math.random() * 2 - 1) * HW; dp[i * 3 + 1] = Math.random() * (WH + RS); dp[i * 3 + 2] = -Math.random() * 40; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xf4efe7, size: .02, transparent: true, opacity: .4, depthWrite: false, blending: THREE.AdditiveBlending })); world.add(dust);

  let W = 1, H = 1, turnNow = 0;
  function size() { W = innerWidth; H = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1 : 1.25)); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
  // q: eased station coordinate from the page (integer = resting at station q). Negative before the tunnel.
  function frame(q, colHex, t, dim = 1) {
    R.toneMappingExposure = .06 + 1.05 * dim;
    tintT.set(colHex); tint.lerp(tintT, .06);
    let yaw = 0, xo = 0, turn = 0, zc = -q * SP;
    for (const ex of exhibits) {
      const dq = Math.abs(q - ex.i);
      const w = 1 - sst(.08, .42, dq); if (w > turn) { turn = w; yaw = -ex.side * Math.PI / 2 * w; xo = ex.side * (HW - DFACE) * w; }
      const near = dq < .9; for (const v of ex.videos) { if (near && v.paused) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else if (!near && !v.paused) v.pause(); }
    }
    turnNow = turn;
    cam.position.set(xo, EYE + (mobile ? .5 * turn : 0), zc); cam.rotation.set(0, yaw, 0);
    lights.forEach((l, n) => { const z = zc - 2 - n * 5; l.position.set(0, WH + RS - .7, z); l.color.copy(stripCol(z)).lerp(tint, .35); });
    dust.position.z = zc + 8;
    R.render(scene, cam);
    return turn;
  }
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  function pick(px, py) { v2.set(px / W * 2 - 1, -(py / H) * 2 + 1); ray.setFromCamera(v2, cam); const h = ray.intersectObjects(pickables, false)[0]; return h ? h.object.userData.media : null; }
  return { size, frame, pick, turn: () => turnNow, hide(on) { canvas.style.opacity = on ? 0 : 1; } };
}
