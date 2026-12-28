/** WebGL particle field that morphs between three subjects: three-phase power, a compute lattice, a learning network. */
import { AdditiveBlending, BufferAttribute, BufferGeometry, PerspectiveCamera, Points, Scene, ShaderMaterial, Vector2, WebGLRenderer } from 'three';

const TAU = Math.PI * 2;
const r = (s: number) => (Math.random() + Math.random() + Math.random() - 1.5) * s;

function shapes(n: number) {
  const a = new Float32Array(n * 3), b = new Float32Array(n * 3), c = new Float32Array(n * 3);
  const layers = [5, 9, 12, 9, 4].map((k, l) => Array.from({ length: k }, (_, i) => {
    const t = (i / k) * TAU + l * 0.4, rad = 0.55 + k * 0.1;
    return [(l - 2) * 1.35, Math.cos(t) * rad, Math.sin(t) * rad];
  }));
  for (let i = 0; i < n; i++) {
    const t = Math.random() * 2 - 1, ang = t * TAU * 1.25 + ((i % 3) * TAU) / 3;
    a.set([t * 3.4 + r(0.05), Math.cos(ang) * 1.15 + r(0.09), Math.sin(ang) * 1.15 + r(0.09)], i * 3);
    const cell = [Math.floor(Math.random() * 5) - 2, Math.floor(Math.random() * 3) - 1, Math.floor(Math.random() * 2) - 0.5];
    const ax = Math.floor(Math.random() * 3), p = [0, 1, 2].map((k) => (k === ax ? Math.random() - 0.5 : Math.random() < 0.5 ? -0.5 : 0.5) * 0.74 + r(0.008));
    b.set([cell[0] * 1.15 + p[0], cell[1] * 1.15 + p[1], cell[2] * 1.3 + p[2]], i * 3);
    if (i % 5 < 2) {
      const L = layers[i % layers.length], q = L[Math.floor(Math.random() * L.length)];
      c.set(q.map((v) => v + r(0.09)), i * 3);
    } else {
      const l = Math.floor(Math.random() * 4), q = layers[l][Math.floor(Math.random() * layers[l].length)], s = layers[l + 1][Math.floor(Math.random() * layers[l + 1].length)], m = Math.random();
      c.set(q.map((v, k) => v + (s[k] - v) * m + r(0.012)), i * 3);
    }
  }
  return [a, b, c];
}

export function mountField(canvas: HTMLCanvasElement, still: boolean) {
  const gl = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
  const small = innerWidth < 760, n = small ? 7000 : 15000;
  const scene = new Scene(), cam = new PerspectiveCamera(42, 1, 0.1, 50);
  cam.position.z = 8.4;
  const geo = new BufferGeometry(), [a, b, c] = shapes(n);
  geo.setAttribute('position', new BufferAttribute(a, 3));
  geo.setAttribute('b', new BufferAttribute(b, 3));
  geo.setAttribute('c', new BufferAttribute(c, 3));
  geo.setAttribute('seed', new BufferAttribute(Float32Array.from({ length: n }, Math.random), 1));
  const u = { t: { value: 0 }, w: { value: [0, 0, 1] as number[] }, px: { value: 1 }, m: { value: new Vector2(9, 9) }, fade: { value: 1 }, asp: { value: 1 } };
  const mat = new ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: `attribute vec3 b;attribute vec3 c;attribute float seed;uniform float t,px,asp;uniform float w[3];uniform vec2 m;varying float g;
    void main(){vec3 p=position*w[0]+b*w[1]+c*w[2];float mix_=1.-max(w[0],max(w[1],w[2]));
    p+=mix_*2.2*vec3(sin(seed*40.+t),cos(seed*71.+t*.8),sin(seed*97.));p.y+=sin(t*.6+p.x)*.05;
    vec4 v=modelViewMatrix*vec4(p,1.);vec4 q=projectionMatrix*v;vec2 d=(q.xy/q.w-m)*vec2(asp,1.);float near=exp(-dot(d,d)*22.);
    q.xy+=normalize(d+.0001)/vec2(asp,1.)*near*.09*q.w;
    g=pow(.5+.5*sin(p.x*1.9-t*1.6+seed*.7),7.)+near*.6;gl_Position=q;gl_PointSize=px*(1.1+seed*1.5+g*1.6)*(8./-v.z);}`,
    fragmentShader: `uniform float fade;varying float g;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;
    vec3 k=mix(vec3(.60,.65,.72),vec3(.30,.72,1.),clamp(g,0.,1.));gl_FragColor=vec4(k,(1.-d*2.)*(.5+g*.6)*fade);}`,
  });
  const pts = new Points(geo, mat); scene.add(pts);
  let target = 2, w = [0, 0, 1], rx = 0.28, ry = -0.35, vx = 0, vy = 0, drag = false, lx = 0, ly = 0, raf = 0, on = true, last = performance.now(), scroll = 0;
  const size = () => {
    const W = canvas.clientWidth, H = canvas.clientHeight; if (!W || !H) return;
    const dpr = Math.min(devicePixelRatio, small ? 1.5 : 2);
    gl.setPixelRatio(dpr); gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); u.px.value = dpr; u.asp.value = W / H;
    const wide = W / H > 1.15; pts.position.set(wide ? 1.75 : 0, wide ? 0 : -1.25, 0); pts.scale.setScalar(wide ? 0.95 : Math.max(0.42, Math.min(0.8, (W / H) * 0.98)));
    draw(0);
  };
  const draw = (dt: number) => {
    u.t.value += dt; let same = true;
    w = w.map((v, i) => { const g = i === target ? 1 : 0; const z = still ? g : v + (g - v) * Math.min(1, dt * 2.6); if (Math.abs(z - g) > 0.002) same = false; return z; });
    const s = w[0] + w[1] + w[2]; u.w.value = w.map((v) => v / s);
    if (!drag) { vx *= 0.94; vy *= 0.94; ry += vx + (still ? 0 : dt * 0.12); rx += vy; }
    rx = Math.max(-1, Math.min(1, rx));
    pts.rotation.set(rx + scroll * 0.5, ry, scroll * 0.35); cam.position.y = -scroll * 1.6; u.fade.value = Math.max(0, 1 - scroll * 1.1);
    gl.render(scene, cam); return same;
  };
  const loop = (now: number) => { raf = 0; const dt = Math.min(0.05, (now - last) / 1000); last = now; draw(dt); if (on && !still) raf = requestAnimationFrame(loop); };
  const go = () => { if (!raf && on && !still) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const pos = (e: PointerEvent) => { const k = canvas.getBoundingClientRect(); u.m.value.set(((e.clientX - k.left) / k.width) * 2 - 1, 1 - ((e.clientY - k.top) / k.height) * 2); };
  const down = (e: PointerEvent) => { drag = true; lx = e.clientX; ly = e.clientY; };
  const move = (e: PointerEvent) => { pos(e); if (!drag) return; vx = (e.clientX - lx) * 0.005; vy = e.pointerType === 'touch' ? 0 : (e.clientY - ly) * 0.004; ry += vx; rx += vy; lx = e.clientX; ly = e.clientY; if (still) draw(0); };
  const up = () => { drag = false; };
  const onScroll = () => { scroll = Math.min(1, scrollY / (canvas.clientHeight || 1)); };
  const ro = new ResizeObserver(size); ro.observe(canvas);
  const io = new IntersectionObserver((e) => { on = e[0].isIntersecting; go(); }); io.observe(canvas);
  canvas.addEventListener('pointerdown', down); addEventListener('pointermove', move, { passive: true }); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('scroll', onScroll, { passive: true });
  size(); go();
  return {
    set(i: number) { target = i; if (still) draw(0); },
    destroy() { on = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('scroll', onScroll); geo.dispose(); mat.dispose(); gl.dispose(); },
  };
}
