// EMPTY HEADS — 3D layer: glass head hero + music cover tunnel
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TOUCH = matchMedia('(hover: none)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const M = {x: .5, y: .45, tx: .5, ty: .45, h: 0, th: 0};
addEventListener('pointermove', e => { M.tx = e.clientX / innerWidth; M.ty = e.clientY / innerHeight; M.th = 1; });
document.addEventListener('pointerleave', () => { M.th = 0; });
const loader = new THREE.TextureLoader();
const tex = (u, srgb = true) => new Promise(res => loader.load(u, t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; res(t); }, undefined, () => res(null)));
const visible = el => { const o = {v: false}; new IntersectionObserver(([e]) => o.v = e.isIntersecting, {rootMargin: '100px'}).observe(el); return o; };

/* =========================================================
   1. HERO — glass head, X-ray lens under the cursor, scan on scroll
   ========================================================= */
function hero() {
  const cv = document.getElementById('gh'), sec = document.querySelector('.hero');
  if (!cv || !sec) return null;
  let R; try { R = new THREE.WebGLRenderer({canvas: cv, alpha: true, antialias: false, powerPreference: 'high-performance'}); } catch (e) { return null; }
  const U = {tG: {value: null}, tX: {value: null}, tD: {value: null}, uRes: {value: new THREE.Vector2()}, uMouse: {value: new THREE.Vector2(.5, .5)},
    uTilt: {value: new THREE.Vector2()}, uTime: {value: 0}, uHover: {value: 0}, uScan: {value: 0}, uImg: {value: 2576 / 1449}, uIn: {value: 0}};
  const FS = `precision highp float;
uniform sampler2D tG,tX,tD;uniform vec2 uRes,uMouse,uTilt;uniform float uTime,uHover,uScan,uImg,uIn;varying vec2 vUv;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){
 float rr=uRes.x/uRes.y;
 vec2 s=rr>uImg?vec2(1.,uImg/rr):vec2(rr/uImg,1.);
 vec2 uv=(vUv-.5)*s/(1.+uScan*.06)+.5; if(rr<1.){uv=(uv-.5)*.6+.5;uv.y+=.04;}
 uv.y+=sin(uTime*.7)*.002;
 float d=texture2D(tD,uv).r; uv+=uTilt*(d-.4)*vec2(-.04,.03); d=texture2D(tD,uv).r;
 vec2 e=vec2(1.5/1288.,1.5/724.);
 float dx=texture2D(tD,uv+vec2(e.x,0)).r-texture2D(tD,uv-vec2(e.x,0)).r;
 float dy=texture2D(tD,uv+vec2(0,e.y)).r-texture2D(tD,uv-vec2(0,e.y)).r;
 vec3 n=normalize(vec3(-dx*9.,-dy*9.,1.));
 vec3 L=normalize(vec3((uMouse.x-.5)*2.2,(uMouse.y-.5)*2.,1.1));
 float spec=pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),28.),fres=pow(1.-n.z,2.);
 vec3 gc=texture2D(tG,uv).rgb,xr=texture2D(tX,uv).rgb;
 vec2 p=vUv-uMouse;p.x*=rr;float R=.15*uHover;
 float lens=smoothstep(R,R*.55,length(p)+(vn(vUv*9.+uTime*.4)-.5)*.04);
 float sy=1.-vUv.y,edge=uScan*1.25-.1+(vn(vec2(vUv.x*6.,uTime*.3))-.5)*.035;
 float m=max(lens,smoothstep(edge,edge-.05,sy));
 vec3 xs=1.-(1.-gc*.5)*(1.-xr*1.06);vec3 col=mix(gc,xs,m);
 float rim=smoothstep(0.,.5,m)*smoothstep(1.,.5,m);
 float sl=exp(-pow((sy-edge)*120.,2.))*step(.001,uScan)*step(uScan,.97);
 float body=max(smoothstep(.025,.12,lum(gc)),smoothstep(.025,.12,lum(xr))*m);body=max(body,smoothstep(.7,.95,d)*.6);
 float rise=uIn*1.3-.15;body*=smoothstep(rise,rise-.08,vUv.y*-1.+1.+(vn(vUv*14.)-.5)*.08);
 vec3 ice=vec3(.62,.84,1.),acid=vec3(.78,.95,.21);
 col+=ice*(spec*.55+fres*.12)*body*(1.-m*.5);
 col+=acid*(rim*.9+sl*.9);
 col+=(h21(vUv*uRes+fract(uTime))-.5)*.02;
 float a=clamp(body+rim*.6+sl,0.,1.);
 gl_FragColor=vec4(col*a,a);
}`;
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({uniforms: U, transparent: true, premultipliedAlpha: true,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.);}', fragmentShader: FS})));
  const vis = visible(sec);
  const size = () => { R.setPixelRatio(Math.min(devicePixelRatio, TOUCH ? 1.5 : 2)); R.setSize(sec.clientWidth, sec.clientHeight, false); U.uRes.value.set(sec.clientWidth, sec.clientHeight); };
  size(); addEventListener('resize', size);
  const B = './assetes/images/hero/';
  Promise.all([tex(B + 'glass.webp'), tex(B + 'xray.webp'), tex(B + 'depth.webp', false)]).then(([g, x, d]) => {
    if (!g) return; U.tG.value = g; U.tX.value = x || g; U.tD.value = d || g; U.uImg.value = g.image.width / g.image.height;
    sec.classList.add('gh-on'); const t0 = performance.now(); (function grow() { U.uIn.value = RM ? 1 : sm(0, 1, (performance.now() - t0) / 2600); if (U.uIn.value < 1) requestAnimationFrame(grow); })();
  });
  let scan = 0;
  return t => {
    if (!vis.v || !U.tG.value) return;
    const r = sec.getBoundingClientRect(), target = clamp(-r.top / (r.height * .8));
    scan += (target - scan) * .1;
    const tm = r.top < innerHeight && r.bottom > 0;
    const lx = TOUCH ? .5 + Math.sin(t * .45) * .12 : (M.x * innerWidth - r.left) / r.width, ly = TOUCH ? .42 + Math.sin(t * .7) * .08 : (M.y * innerHeight - r.top) / r.height;
    U.uTime.value = t; U.uMouse.value.set(lx, 1 - ly); U.uTilt.value.set(M.x - .5, M.y - .5); U.uHover.value = TOUCH ? 1 : M.h; U.uScan.value = scan;
    if (tm) R.render(scene, cam);
  };
}

/* =========================================================
   2. MUSIC TUNNEL — concrete tunnel, light rings, covers on the walls
   ========================================================= */
const COVERS = ['ARRI TAZAL', 'CHAOS', 'Da Diss', 'Ezzayoko', 'Fin Ghadi', 'Flows', 'Gless', 'Green March', 'HOUDINI', 'IGGI', 'MA3GAZ',
  'NANANI NANANA', 'NSIT RASSI', 'OBSESSED', 'Slow', 'TIMELAPSE', 'VESSO', 'VILLA', 'Why U Crying'];

function concrete(size, seed, dark) {
  // procedural concrete panels: noise, seams, bolts, grime → colour + normal maps
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  x.fillStyle = dark ? '#131416' : '#24262a'; x.fillRect(0, 0, size, size);
  for (let i = 0; i < 9000; i++) { const v = rnd(); x.fillStyle = `rgba(${v > .5 ? 255 : 0},${v > .5 ? 255 : 0},${v > .5 ? 255 : 0},${.015 + rnd() * .035})`; const r = 1 + rnd() * 14; x.fillRect(rnd() * size, rnd() * size, r, r); }
  for (let i = 0; i < 70; i++) { const gx = rnd() * size, w = 4 + rnd() * 30, g = x.createLinearGradient(0, 0, 0, size); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(rnd(), `rgba(0,0,0,${.08 + rnd() * .14})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(gx, 0, w, size); }
  const P = size / 4; x.lineWidth = 3;
  for (let i = 0; i <= 4; i++) { x.strokeStyle = 'rgba(0,0,0,.75)'; x.beginPath(); x.moveTo(i * P, 0); x.lineTo(i * P, size); x.moveTo(0, i * P); x.lineTo(size, i * P); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.07)'; x.beginPath(); x.moveTo(i * P + 3, 0); x.lineTo(i * P + 3, size); x.moveTo(0, i * P + 3); x.lineTo(size, i * P + 3); x.stroke(); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (const [a, b] of [[14, 14], [P - 14, 14], [14, P - 14], [P - 14, P - 14]]) {
    x.fillStyle = 'rgba(0,0,0,.6)'; x.beginPath(); x.arc(i * P + a + 1, j * P + b + 1, 4, 0, 7); x.fill(); x.fillStyle = 'rgba(160,160,165,.55)'; x.beginPath(); x.arc(i * P + a, j * P + b, 3.4, 0, 7); x.fill(); }
  // normal map from luminance (Sobel)
  const im = x.getImageData(0, 0, size, size).data, n = document.createElement('canvas'); n.width = n.height = size;
  const nx = n.getContext('2d'), out = nx.createImageData(size, size), L = (i, j) => im[(((j + size) % size) * size + ((i + size) % size)) * 4] / 255;
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const dx = (L(i + 1, j - 1) + 2 * L(i + 1, j) + L(i + 1, j + 1)) - (L(i - 1, j - 1) + 2 * L(i - 1, j) + L(i - 1, j + 1));
    const dy = (L(i - 1, j + 1) + 2 * L(i, j + 1) + L(i + 1, j + 1)) - (L(i - 1, j - 1) + 2 * L(i, j - 1) + L(i + 1, j - 1));
    const v = [-dx * 3, -dy * 3, 1], l = Math.hypot(...v), k = (j * size + i) * 4;
    out.data[k] = (v[0] / l * .5 + .5) * 255; out.data[k + 1] = (v[1] / l * .5 + .5) * 255; out.data[k + 2] = (v[2] / l * .5 + .5) * 255; out.data[k + 3] = 255; }
  nx.putImageData(out, 0, 0);
  return [new THREE.CanvasTexture(c), new THREE.CanvasTexture(n)];
}

function tunnel() {
  const wrap = document.getElementById('tun'), cv = document.getElementById('tunCv');
  if (!wrap || !cv) return null;
  let R; try { R = new THREE.WebGLRenderer({canvas: cv, antialias: true, powerPreference: 'high-performance'}); } catch (e) {
    wrap.style.display = 'none'; const f = document.getElementById('mcFallback'); if (f) f.style.display = ''; return null; }
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.1; R.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x020203); scene.fog = new THREE.FogExp2(0x020203, .028);
  const cam = new THREE.PerspectiveCamera(62, 1, .1, 400);
  const RAD = 7, GAP = 11, START = 6, N = COVERS.length, LEN = START + N * GAP + 40, FLOOR = -4.2, ACID = new THREE.Color(0xc6f135);

  // walls + ceiling (half-open cylinder), floor
  const [wc, wn] = concrete(1024, 7, false);
  for (const t of [wc, wn]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, LEN / 9); t.anisotropy = R.capabilities.getMaxAnisotropy(); }
  wc.colorSpace = THREE.SRGBColorSpace;
  const wallG = new THREE.CylinderGeometry(RAD, RAD, LEN, 96, 1, true); wallG.rotateX(Math.PI / 2);
  const wall = new THREE.Mesh(wallG, new THREE.MeshStandardMaterial({map: wc, normalMap: wn, normalScale: new THREE.Vector2(1.4, 1.4), roughness: .86, metalness: .05, side: THREE.BackSide}));
  wall.position.z = -LEN / 2 + 14; scene.add(wall);
  const [fc, fn] = concrete(1024, 31, true);
  for (const t of [fc, fn]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, LEN / 6); }
  fc.colorSpace = THREE.SRGBColorSpace;
  const fw = 2 * Math.sqrt(RAD * RAD - FLOOR * FLOOR);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(fw, LEN), new THREE.MeshStandardMaterial({map: fc, normalMap: fn, roughness: .32, metalness: .55, envMapIntensity: 1}));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, FLOOR, -LEN / 2 + 14); scene.add(floor);
  // centre lane: dashed acid strip
  const dash = new THREE.InstancedMesh(new THREE.PlaneGeometry(.12, 2.2), new THREE.MeshBasicMaterial({color: ACID}), Math.floor(LEN / 5));
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), one = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < dash.count; i++) { mtx.compose(new THREE.Vector3(0, FLOOR + .01, 12 - i * 5), q, one); dash.setMatrixAt(i, mtx); }
  scene.add(dash);
  // side cable trays
  for (const sx of [-1, 1]) { const tray = new THREE.Mesh(new THREE.BoxGeometry(.25, .18, LEN), new THREE.MeshStandardMaterial({color: 0x2c2e33, metalness: .8, roughness: .35}));
    tray.position.set(sx * (RAD - .55), 3.4, -LEN / 2 + 14); scene.add(tray); }

  // light rings (emissive, bloomed) + leap-frogging point lights
  const ringMatW = new THREE.MeshBasicMaterial({color: new THREE.Color(1.6, 1.6, 1.55)}), ringMatA = new THREE.MeshBasicMaterial({color: ACID.clone().multiplyScalar(1.7)});
  const ringG = new THREE.TorusGeometry(RAD - .08, .045, 8, 160, Math.PI * 1.32); ringG.rotateZ(-Math.PI * .16);
  const rings = [];
  for (let z = 10, i = 0; z > -LEN + 14; z -= GAP, i++) { const r = new THREE.Mesh(ringG, i % 3 === 2 ? ringMatA : ringMatW); r.position.z = z - GAP / 2; scene.add(r); rings.push(r.position.z); }
  const lights = Array.from({length: 5}, (_, i) => { const l = new THREE.PointLight(i % 2 ? 0xdfe6ff : 0xfff1e0, 90, 30, 1.5); scene.add(l); return l; });
  scene.add(new THREE.HemisphereLight(0x8899aa, 0x050505, .18));

  // covers
  const covers = [];
  const frameMat = new THREE.MeshStandardMaterial({color: 0x15161a, metalness: .85, roughness: .28});
  const plaque = name => { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d');
    x.fillStyle = 'rgba(8,8,10,.9)'; x.fillRect(0, 0, 512, 96); x.fillStyle = '#c6f135'; x.fillRect(0, 0, 6, 96);
    x.fillStyle = '#f5f5f0'; x.font = '56px "Bebas Neue", sans-serif'; x.textBaseline = 'middle'; x.fillText(name.toUpperCase(), 26, 52);
    x.fillStyle = 'rgba(245,245,240,.45)'; x.font = '16px "Space Mono", monospace'; x.textAlign = 'right'; x.fillText('EMPTY HEADS', 496, 52);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  COVERS.forEach((name, i) => {
    const side = i % 2 ? 1 : -1, z = -START - i * GAP, g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.75, 3.75, .14), frameMat); g.add(frame);
    const art = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshStandardMaterial({color: 0x111111, roughness: .45, metalness: 0, emissive: 0xffffff, emissiveIntensity: .0}));
    art.position.z = .075; g.add(art);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshPhysicalMaterial({color: 0xffffff, transparent: true, opacity: .08, roughness: .05, metalness: 0, clearcoat: 1}));
    glass.position.z = .09; g.add(glass);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(3.75, .7), new THREE.MeshBasicMaterial({map: null, transparent: true}));
    pl.position.set(0, -2.35, .02); pl.visible = false; g.add(pl);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), new THREE.MeshBasicMaterial({color: ACID, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false}));
    halo.position.z = -.12; g.add(halo);
    g.position.set(side * (RAD - 1.15), -.2, z); g.rotation.y = -side * (Math.PI / 2 - .42);
    scene.add(g); covers.push({g, art, pl, halo, name, z, base: g.position.clone(), act: 0});
    tex('./assetes/images/music/' + encodeURIComponent(name) + '_640x640.jpg').then(t => { if (!t) return; t.anisotropy = R.capabilities.getMaxAnisotropy();
      art.material.map = t; art.material.emissiveMap = t; art.material.color.set(0xffffff); art.material.emissiveIntensity = .38; art.material.needsUpdate = true; });
  });
  document.fonts.load('56px "Bebas Neue"').finally(() => covers.forEach(c => { c.pl.material.map = plaque(c.name); c.pl.material.needsUpdate = true; c.pl.visible = true; }));

  // tunnel exit: light + EMPTY HEADS pixel logo
  const endZ = -START - N * GAP - 18;
  const exit = new THREE.Mesh(new THREE.CircleGeometry(RAD, 64), new THREE.MeshBasicMaterial({color: new THREE.Color(1.3, 1.3, 1.25)}));
  exit.position.z = endZ - 6; scene.add(exit);
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.4), new THREE.MeshBasicMaterial({transparent: true, color: 0x050505}));
  logo.position.set(0, .2, endZ - 5.9); scene.add(logo);
  const li = new Image(); li.onload = () => { const c = document.createElement('canvas'); c.width = 430; c.height = 450; c.getContext('2d').drawImage(li, 0, 0, 430, 450);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; logo.material.map = t; logo.material.needsUpdate = true; };
  li.src = './assetes/logo/logo-icon.svg';

  // dust
  const DN = 1400, dp = new Float32Array(DN * 3);
  for (let i = 0; i < DN; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * (RAD - .6); dp[i * 3] = Math.cos(a) * r; dp[i * 3 + 1] = Math.max(FLOOR + .2, Math.sin(a) * r); dp[i * 3 + 2] = -Math.random() * 60; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({color: 0xdde6ff, size: .035, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending})); scene.add(dust);

  // post: bloom for the light rings and the exit
  const comp = new EffectComposer(R); comp.addPass(new RenderPass(scene, cam));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), .85, .55, .82); comp.addPass(bloom); comp.addPass(new OutputPass());

  const vis = visible(wrap);
  const size = () => { const w = innerWidth, h = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio, TOUCH ? 1.25 : 1.6)); R.setSize(w, h, false); comp.setPixelRatio(R.getPixelRatio()); comp.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2); cam.aspect = w / h; cam.fov = w < 700 ? 78 : 62; cam.updateProjectionMatrix(); };
  size(); addEventListener('resize', size);

  const hudI = document.getElementById('tunI'), hudN = document.getElementById('tunN'), hudP = document.getElementById('tunP');
  let p = 0, cur = -1, swayX = 0, swayY = 0;
  const camStart = 14, camEnd = endZ + 10;
  return t => {
    if (!vis.v) return;
    const r = wrap.getBoundingClientRect(), target = clamp(-r.top / (r.height - innerHeight));
    p += (target - p) * (RM ? 1 : .07);
    const z = camStart + (camEnd - camStart) * p;
    swayX += (((TOUCH ? .5 : M.x) - .5) * 1.6 - swayX) * .05; swayY += (((TOUCH ? .5 : M.y) - .5) * -.8 - swayY) * .05;
    cam.position.set(swayX + Math.sin(t * .4) * .08, -1 + swayY + Math.sin(t * .9) * .04, z);
    cam.lookAt(swayX * .4, -1.1 + swayY * .3, z - 12);
    cam.rotation.z += Math.sin(p * 12) * .01;
    // lights leap-frog onto the rings ahead of the camera
    let k = 0; for (const rz of rings) { if (rz < z + 4 && k < lights.length) { lights[k].position.set(0, RAD - 1.6, rz); k++; } }
    // active cover
    let best = -1, bd = 1e9;
    covers.forEach((c, i) => { const d = c.z - (z - 7); const ad = Math.abs(d); if (ad < bd) { bd = ad; best = i; }
      const a = sm(9, 1, ad); c.act += (a - c.act) * .1;
      c.g.position.x = c.base.x - Math.sign(c.base.x) * c.act * .55; c.g.position.y = c.base.y + c.act * .15;
      c.art.material.emissiveIntensity = c.art.material.map ? .32 + c.act * .45 : 0; c.halo.material.opacity = c.act * .22; });
    if (best !== cur && best >= 0) { cur = best; hudI.textContent = String(best + 1).padStart(2, '0');
      hudN.classList.add('sw'); setTimeout(() => { hudN.textContent = covers[best].name; hudN.classList.remove('sw'); }, 180); }
    hudP.style.width = (p * 100).toFixed(2) + '%';
    dust.position.z = z + 10; dust.rotation.z = t * .01;
    comp.render();
  };
}

const frames = [hero(), tunnel()].filter(Boolean);
(function loop(now) {
  const t = now / 1000; M.x += (M.tx - M.x) * .07; M.y += (M.ty - M.y) * .07; M.h += (M.th - M.h) * .05;
  for (const f of frames) f(t);
  requestAnimationFrame(loop);
})(0);
