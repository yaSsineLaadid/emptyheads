// EMPTYHEADS intro head: glass figure, X-ray skull under the cursor,
// the skull scans in as the page "empties" the head on scroll.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const FS = `precision highp float;
uniform sampler2D tG,tX,tD;uniform vec2 uRes,uMouse,uTilt,uC;uniform float uTime,uHover,uScan,uImg,uIn,uScale,uAlpha;varying vec2 vUv;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){
 float rr=uRes.x/uRes.y;
 vec2 q=vUv-uC; q.x*=rr; q/=uScale;            // screen -> figure space, figure height = 1 screen
 vec2 uv=vec2(q.x/uImg,q.y)+.5;
 if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.){gl_FragColor=vec4(0);return;}
 uv.y+=sin(uTime*.7)*.002;
 float d=texture2D(tD,uv).r; uv+=uTilt*(d-.4)*vec2(-.04,.03); d=texture2D(tD,uv).r;
 vec2 e=vec2(1.5/1288.,1.5/724.);
 float dx=texture2D(tD,uv+vec2(e.x,0)).r-texture2D(tD,uv-vec2(e.x,0)).r;
 float dy=texture2D(tD,uv+vec2(0,e.y)).r-texture2D(tD,uv-vec2(0,e.y)).r;
 vec3 n=normalize(vec3(-dx*9.,-dy*9.,1.));
 vec3 L=normalize(vec3((uMouse.x-.5)*2.2,(uMouse.y-.5)*2.,1.1));
 float spec=pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),28.),fres=pow(1.-n.z,2.);
 vec3 gc=texture2D(tG,uv).rgb,xr=texture2D(tX,uv).rgb;
 vec2 p=vUv-uMouse;p.x*=rr;float R=.14*uHover;
 float lens=smoothstep(R,R*.55,length(p)+(vn(vUv*9.+uTime*.4)-.5)*.04);
 float sy=1.-uv.y,edge=uScan*1.25-.1+(vn(vec2(uv.x*6.,uTime*.3))-.5)*.035;
 float m=max(lens,smoothstep(edge,edge-.05,sy));
 vec3 xs=1.-(1.-gc*.5)*(1.-xr*1.06);vec3 col=mix(gc,xs,m);
 float rim=smoothstep(0.,.5,m)*smoothstep(1.,.5,m);
 float sl=exp(-pow((sy-edge)*120.,2.))*step(.001,uScan)*step(uScan,.97);
 float body=max(smoothstep(.025,.12,lum(gc)),smoothstep(.025,.12,lum(xr))*m);body=max(body,smoothstep(.7,.95,d)*.6);
 float rise=uIn*1.3-.15;body*=smoothstep(rise,rise-.08,uv.y*-1.+1.+(vn(uv*14.)-.5)*.08);
 vec3 ice=vec3(.62,.84,1.),warm=vec3(1.,.37,.33);
 col+=ice*(spec*.55+fres*.12)*body*(1.-m*.5);
 col+=mix(ice,warm,.35)*(rim*.9+sl*.9);
 col+=(h21(vUv*uRes+fract(uTime))-.5)*.02;
 float a=clamp(body+rim*.6+sl,0.,1.)*uAlpha;
 gl_FragColor=vec4(col*a,a);
}`;

export function create({ canvas, mobile }) {
  let R; try { R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
  R.setClearColor(0, 0);
  const U = { tG: { value: null }, tX: { value: null }, tD: { value: null }, uRes: { value: new THREE.Vector2() }, uMouse: { value: new THREE.Vector2(.5, .5) },
    uTilt: { value: new THREE.Vector2() }, uC: { value: new THREE.Vector2(.66, .48) }, uTime: { value: 0 }, uHover: { value: 0 }, uScan: { value: 0 },
    uImg: { value: 2576 / 1449 }, uIn: { value: 0 }, uScale: { value: 1 }, uAlpha: { value: 1 } };
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, transparent: true, premultipliedAlpha: true,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.);}', fragmentShader: FS })));
  const L = new THREE.TextureLoader(), load = (u, srgb) => new Promise(r => L.load(u, t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; r(t); }, undefined, () => r(null)));
  const M = { x: .5, y: .5, tx: .5, ty: .5, h: 0, th: 0 }, P = { sc: 1, al: 1, scan: 0, scanT: 0, on: true };
  addEventListener('pointermove', e => { M.tx = e.clientX / innerWidth; M.ty = e.clientY / innerHeight; M.th = 1; }, { passive: true });
  document.addEventListener('pointerleave', () => { M.th = 0; });
  function size() { const w = innerWidth, h = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2)); R.setSize(w, h, false); U.uRes.value.set(w, h);
    U.uC.value.set(w / h > 1.05 ? .66 : .5, w / h > 1.05 ? .47 : .56); }
  size(); addEventListener('resize', size);
  let ready = false;
  Promise.all([load('media/head/glass.webp', 1), load('media/head/xray.webp', 1), load('media/head/depth.webp', 0)]).then(([g, x, d]) => {
    if (!g) return; U.tG.value = g; U.tX.value = x || g; U.tD.value = d || g; U.uImg.value = g.image.width / g.image.height; ready = true;
    const t0 = performance.now(); (function grow() { U.uIn.value = Math.min(1, (performance.now() - t0) / 2600); if (U.uIn.value < 1) requestAnimationFrame(grow); })();
  });
  (function loop(now) {
    requestAnimationFrame(loop);
    M.x += (M.tx - M.x) * .07; M.y += (M.ty - M.y) * .07; M.h += (M.th - M.h) * .05; P.scan += (P.scanT - P.scan) * .08;
    if (!ready || !P.on || P.al < .002) return;
    const t = now / 1000;
    U.uTime.value = t; U.uMouse.value.set(mobile ? .5 + Math.sin(t * .45) * .12 : M.x, 1 - (mobile ? .42 + Math.sin(t * .7) * .08 : M.y));
    U.uTilt.value.set(M.x - .5, M.y - .5); U.uHover.value = mobile ? 1 : M.h; U.uScan.value = P.scan;
    U.uScale.value = P.sc * (innerWidth / innerHeight > 1.05 ? 1.02 : .7); U.uAlpha.value = P.al;
    R.render(scene, cam);
  })(0);
  return {
    setPose({ sc, al, scan }) { P.sc = Math.max(.05, sc); P.al = al; P.scanT = scan; canvas.style.opacity = al > .002 ? 1 : 0; },
    setActive(on) { P.on = on; },
  };
}
