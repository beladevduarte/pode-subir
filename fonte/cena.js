import { WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute, ShaderMaterial, Points, LineSegments, Group, AdditiveBlending, Vector2 } from 'three';
import { FORMAS } from './formas.js';

const lerp = (a, b, t) => a + (b - a) * t, lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = t => { t = lim(t); return t * t * (3 - 2 * t); };
const FUNDO = 0x080a12;

// A figura ocupa o elemento [data-forma] mais perto do centro da tela. Sem nenhum à vista, ela some.
export function criaCena(tela, temMovimento) {
  const r = new WebGLRenderer({ canvas: tela, antialias: false, powerPreference: 'high-performance' });
  r.setClearColor(FUNDO, 1);
  const cena = new Scene(), cam = new PerspectiveCamera(45, 1, .1, 120);
  cam.position.z = 8;
  const movel = Math.min(innerWidth, innerHeight) < 700, N = movel ? 8000 : 17000, ALT = 16 * Math.tan(Math.PI / 8);

  const u = Object.fromEntries(['uT', 'uMix', 'uPx', 'uPo', 'uFogo', 'uRuim', 'uVe'].map(k => [k, { value: 0 }]));
  u.uMouse = { value: new Vector2(99, 99) };
  const g = new BufferGeometry(), atr = k => { const a = new BufferAttribute(new Float32Array(N * 3), 3); g.setAttribute(k, a); return a; };
  const pA = atr('position'), pB = atr('pb'), cA = atr('ca'), cB = atr('cb');
  const rnd = new Float32Array(N * 3).map(() => Math.random());
  g.setAttribute('rnd', new BufferAttribute(rnd, 3));
  const pontos = new Points(g, new ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: `
attribute vec3 pb, ca, cb, rnd; varying vec3 vC; varying float vA;
uniform float uT, uMix, uPx, uPo, uFogo, uRuim, uVe; uniform vec2 uMouse;
void main() {
  float m = smoothstep(rnd.x * .45, rnd.x * .45 + .55, uMix), meio = sin(m * 3.14159);
  vec3 p = mix(position, pb, m);
  p += vec3(sin(p.y * 2. + rnd.y * 6.), cos(p.x * 2. + rnd.z * 6.), sin(p.x + p.y + rnd.x * 6.)) * meio * .85;
  float chama = uFogo * step(p.y, -1.45) * step(length(p.xz), .5);
  p.y -= chama * fract(rnd.x + uT * (1.2 + rnd.y)) * .8;
  p.xz *= 1. + chama * .25 * sin(uT * 18. + rnd.z * 6.);
  p += normalize(rnd - .5 + vec3(0., .1, 0.)) * uPo * (1. + rnd.y * 4.5);
  vec4 w = modelMatrix * vec4(p, 1.);
  vec2 d = w.xy - uMouse; float l = length(d);
  w.xy += normalize(d + 1e-4) * exp(-l * l * 3.) * .4;
  vC = mix(ca, cb, m);
  vC = mix(vC, vec3(1., .26 + rnd.x * .3, .3) * (.4 + dot(vC, vec3(.3))), uRuim);
  vA = (.55 + .45 * rnd.z) * uVe * mix(.25, 1., smoothstep(-1.6, 1.2, w.z)) * (1. - min(uPo, 1.) * .4);
  vec4 mv = viewMatrix * w;
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uPx * (.7 + rnd.y * .9) / -mv.z;
}`,
    fragmentShader: 'varying vec3 vC; varying float vA; void main() { gl_FragColor = vec4(vC, smoothstep(.5, .05, length(gl_PointCoord - .5)) * vA); }',
  }));
  pontos.frustumCulled = false;
  const corpo = new Group(); corpo.add(pontos); cena.add(corpo);

  const E = movel ? 400 : 900, ep = new Float32Array(E * 6), ef = new Float32Array(E * 2);
  for (let i = 0; i < E; i++) {
    const a = Math.random() * 6.283, d = 2.5 + Math.random() * 26, q = [Math.cos(a) * d, Math.sin(a) * d * .75, -Math.random() * 90];
    ep.set([...q, ...q], i * 6); ef[i * 2 + 1] = 1;
  }
  const eg = new BufferGeometry(), eu = { uZ: { value: 0 }, uR: { value: .1 } };
  eg.setAttribute('position', new BufferAttribute(ep, 3)); eg.setAttribute('fim', new BufferAttribute(ef, 1));
  const estrelas = new LineSegments(eg, new ShaderMaterial({
    uniforms: eu, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: 'attribute float fim; uniform float uZ, uR; varying float vA; void main() { vec3 p = position; p.z = mod(p.z + uZ, 90.) - 84.; vA = smoothstep(-84., -50., p.z) * (1. - fim * .85); p.z -= fim * uR; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
    fragmentShader: 'varying float vA; void main() { gl_FragColor = vec4(.85, .8, 1., vA * .5); }',
  }));
  estrelas.frustumCulled = false; cena.add(estrelas);

  const cache = {}, pega = k => (cache[k] ||= FORMAS[k].f(N));
  let L = 0, A = 0, t = 0, ant = performance.now(), forma = null, antes = null, mix = 1, ve = 0, base = null, vel = 0, yAnt = scrollY;
  let voo = -1, po = 0, poAlvo = 0, ruim = 0, ruimAlvo = 0, teto = 1.75, lento = 0, quadros = 0;
  const mouse = { x: 99, y: 99, nx: 0, ny: 0 }, lugar = { x: 0, y: 0, s: 1 };

  function tamanho() {
    const w = innerWidth, h = innerHeight;
    if (w === L && (h === A || (movel && Math.abs(h - A) < 120))) return;
    L = w; A = h;
    const dpr = Math.min(devicePixelRatio || 1, teto);
    r.setPixelRatio(dpr); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    u.uPx.value = h * dpr * (movel ? .034 : .031);
  }
  function troca(nova, direto) {
    const y = pega(nova);
    if (!forma || direto) { pA.array.set(y.p); cA.array.set(y.c); } else { // congela onde cada ponto está e parte dali
      for (let i = 0; i < N; i++) {
        const a = rnd[i * 3] * .45, m = suave((mix - a) / .55);
        for (let k = i * 3; k < i * 3 + 3; k++) { pA.array[k] = lerp(pA.array[k], pB.array[k], m); cA.array[k] = lerp(cA.array[k], cB.array[k], m); }
      }
    }
    pB.array.set(y.p); cB.array.set(y.c);
    pA.needsUpdate = pB.needsUpdate = cA.needsUpdate = cB.needsUpdate = true;
    antes = forma || nova; forma = nova; mix = direto ? 1 : 0;
  }
  const alvoAtual = () => {
    let melhor = null, dist = 1e9;
    for (const el of document.querySelectorAll('[data-forma]')) {
      const b = el.getBoundingClientRect();
      if (!b.width || b.bottom < 0 || b.top > A) continue;
      const d = Math.abs((b.top + b.bottom) / 2 - A / 2);
      if (d < dist) { dist = d; melhor = { el, b }; }
    }
    return melhor;
  };

  function quadro(agora) {
    requestAnimationFrame(quadro);
    const real = agora - ant; ant = agora;
    if (document.hidden) return;
    if (real < 250) { lento += real; if (++quadros === 70) { if (lento / 70 > 27 && teto > .75) { teto = teto > 1 ? 1 : .75; L = 0; } lento = quadros = 0; } }
    const dt = Math.min(.05, real / 1000), mov = temMovimento();
    tamanho();
    if (mov) t += dt;
    const salto = Math.abs(scrollY - yAnt) > A * .6, v = salto ? 0 : (scrollY - yAnt) / Math.max(dt, .008) / A; // troca de tela não conta como rolagem yAnt = scrollY; vel = lerp(vel, lim(v, -12, 12), .12);

    const alvo = alvoAtual();
    if (alvo) {
      const { el, b } = alvo, k = el.dataset.forma, u1 = ALT / A;
      if (k !== forma) troca(k, !mov || ve < .05);
      const q = { x: (b.left + b.width / 2 - L / 2) * u1, y: (A / 2 - b.top - b.height / 2) * u1, s: Math.min(b.width, b.height) * u1 / 6.1 };
      q.y += (FORMAS[k].sobe || 0) * q.s;
      if (el !== base) { lugar.dx = ve < .05 ? 0 : lugar.x - q.x; lugar.dy = ve < .05 ? 0 : lugar.y - q.y; lugar.ds = ve < .05 ? 0 : lugar.s - q.s; base = el; }
      const f = mov ? Math.exp(-dt * 4.5) : 0;
      lugar.dx *= f; lugar.dy *= f; lugar.ds *= f;
      lugar.x = q.x + lugar.dx; lugar.y = q.y + lugar.dy; lugar.s = q.s + lugar.ds;
    } else base = null;
    ve = mov && alvo ? lerp(ve, 1, .1) : +!!alvo; // ao trocar de tela, some na hora para não passar por trás do texto
    mix = Math.min(1, mix + dt / 1.3);

    // decolagem: sobe, sai da tela e volta por baixo
    let dy = 0;
    if (voo >= 0) { voo += dt / 3; dy = voo < .55 ? (voo / .55) ** 2.6 * 9 : -5 * (1 - suave((voo - .55) / .45)); if (voo >= 1) { voo = -1; dy = 0; } }
    po = mov ? lerp(po, poAlvo, .09) : poAlvo; ruim = mov ? lerp(ruim, ruimAlvo, .08) : ruimAlvo;

    const fa = FORMAS[antes] || {}, fb = FORMAS[forma] || {}, k = suave(mix);
    const ang = f => (f.giro ? t * f.giro : Math.sin(t * .4) * .35 + .25);
    corpo.position.set(lugar.x, lugar.y + dy + (mov ? Math.sin(t * .9) * .05 : 0), 0); corpo.scale.setScalar(lugar.s);
    corpo.rotation.set(lerp(fa.incl || 0, fb.incl || 0, k) + (mov ? mouse.ny * .1 : 0), lerp(ang(fa), ang(fb), k) + (mov ? mouse.nx * .16 : 0), lerp(fa.rola ? t * fa.rola : 0, fb.rola ? t * fb.rola : 0, k));
    u.uT.value = t; u.uMix.value = mix; u.uVe.value = ve; u.uPo.value = po; u.uRuim.value = ruim; u.uMouse.value.set(mouse.x, mouse.y);
    u.uFogo.value = lerp(fa.fogo || 0, fb.fogo || 0, k) * (mov ? 1 : 0);
    eu.uZ.value += mov ? dt * (1 + Math.abs(vel) * 5 + (voo >= 0 ? 12 : 0)) : 0;
    eu.uR.value = lerp(eu.uR.value, .12 + (mov ? Math.min(12, Math.abs(vel) * 1.6) + (voo >= 0 ? 1.6 : 0) : 0), .12);
    corpo.visible = ve > .01;
    r.render(cena, cam);
  }
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mouse.nx = e.clientX / L * 2 - 1; mouse.ny = e.clientY / A * 2 - 1;
    mouse.x = mouse.nx * ALT / 2 * L / A; mouse.y = -mouse.ny * ALT / 2;
  }, { passive: true });
  requestAnimationFrame(quadro);

  return {
    normal() { poAlvo = ruimAlvo = 0; voo = -1; },
    decola() { poAlvo = ruimAlvo = 0; if (temMovimento()) voo = 0; },
    explode() { voo = -1; ruimAlvo = 1; poAlvo = temMovimento() ? .85 : .12; setTimeout(() => { if (ruimAlvo) poAlvo = .12; }, 900); },
  };
}
