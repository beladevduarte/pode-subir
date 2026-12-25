// O tabuleiro do início e a peça das trilhas. Um só desenhista, que muda de lugar na página.
import { WebGLRenderer, Scene, OrthographicCamera, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, ExtrudeGeometry, BoxGeometry, Shape, HemisphereLight, DirectionalLight, Raycaster, Vector2, Vector3, PCFSoftShadowMap, DoubleSide } from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { SIMBOLOS } from './simbolos.js';

const mistura = (a, b, t) => a + (b - a) * t;
const leitor = new SVGLoader();
const tinta = (c, extra) => new MeshStandardMaterial({ color: c, roughness: .42, metalness: .08, ...extra });

// Cada camada do desenho vira uma placa sólida. O tamanho final é de 1 unidade de altura.
function peca(id) {
  const g = new Group();
  for (const l of SIMBOLOS[id]) {
    const vazado = /a\d/.test(l.d) && l.d.split('M').length === 3; // anel: dois círculos, um dentro do outro
    const partes = vazado ? [`<path fill-rule="evenodd" d="${l.d}"/>`] : l.d.split(/(?=M)/).map(d => `<path d="${d}"/>`);
    const camada = new Group();
    for (const c of leitor.parse(`<svg xmlns="http://www.w3.org/2000/svg">${partes.join('')}</svg>`).paths) for (const forma of SVGLoader.createShapes(c)) {
      const m = new Mesh(new ExtrudeGeometry(forma, { depth: l.h, bevelEnabled: true, bevelSize: .8, bevelThickness: 1, bevelSegments: 2, curveSegments: 20 }), tinta(l.c, { side: DoubleSide }));
      m.position.set(-50, -50, l.z - l.h / 2); m.castShadow = m.receiveShadow = true; camada.add(m);
    }
    camada.scale.y = -1; // no SVG, o y cresce para baixo
    g.add(camada);
  }
  g.scale.setScalar(.01);
  return g;
}
function placa(l, a, r, alto) {
  const s = new Shape(), x = -l / 2, y = -a / 2;
  s.moveTo(x + r, y).lineTo(x + l - r, y).quadraticCurveTo(x + l, y, x + l, y + r).lineTo(x + l, y + a - r).quadraticCurveTo(x + l, y + a, x + l - r, y + a).lineTo(x + r, y + a).quadraticCurveTo(x, y + a, x, y + a - r).lineTo(x, y + r).quadraticCurveTo(x, y, x + r, y);
  return new ExtrudeGeometry(s, { depth: alto, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2 }).rotateX(-Math.PI / 2);
}

export function criaCena(trilhas, temMovimento, temaClaro, abre) {
  const tela = document.createElement('canvas'); tela.setAttribute('aria-hidden', 'true');
  const r = new WebGLRenderer({ canvas: tela, antialias: true, alpha: true });
  r.shadowMap.enabled = true; r.shadowMap.type = PCFSoftShadowMap;
  const luzes = s => {
    const sol = new DirectionalLight('#ffffff', 2.6); sol.position.set(-5, 12, 9); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
    Object.assign(sol.shadow.camera, { left: -11, right: 11, top: 12, bottom: -12, near: 1, far: 40 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .02;
    s.add(sol, new HemisphereLight('#ffffff', '#55585e', 1.5));
  };

  /* tabuleiro */
  const mesa = new Scene(), iso = new OrthographicCamera(-1, 1, 1, -1, .1, 80), tudo = new Group(); luzes(mesa); mesa.add(tudo);
  let chao = null;
  const casas = trilhas.map(t => {
    const g = new Group(), base = new Mesh(placa(3.25, 4.4, .3, .34), tinta(t.base)), s = peca(t.id);
    base.receiveShadow = base.castShadow = true; s.scale.multiplyScalar(2.25); s.position.set(0, 1.5, -.75); s.rotation.x = -.5; g.add(base, s);
    // um bloco para cada fase, na frente da peça
    const muitas = t.fases.length > 12, porFila = muitas ? 7 : Math.ceil(t.fases.length / 2), passo = muitas ? .33 : .42, lado = muitas ? .24 : .3, blocos = t.fases.map((f, i) => {
      const m = new Mesh(new BoxGeometry(lado, .16, lado), tinta('#1b1c1f')); m.castShadow = true;
      m.position.set((i % porFila - (porFila - 1) / 2) * .42, .46, (muitas ? .36 : .42) + Math.floor(i / porFila) * passo); g.add(m); return m;
    });
    tudo.add(g); return { t, g, s, blocos, y: 0, gira: 0 };
  });
  function arruma(colunas) {
    const filas = Math.ceil(casas.length / colunas), dx = 3.6, dz = 4.95;
    casas.forEach((c, i) => { c.g.position.set((i % colunas - (colunas - 1) / 2) * dx, 0, (Math.floor(i / colunas) - (filas - 1) / 2) * dz); });
    if (chao) { tudo.remove(chao); chao.geometry.dispose(); }
    chao = new Mesh(placa(colunas * dx + .5, filas * dz + .35, .4, .3), tinta('#33363b', { roughness: .8 })); chao.position.y = -.42; chao.receiveShadow = true; tudo.add(chao);
    return [colunas * dx + .5, filas * dz + .35];
  }

  /* peça sozinha */
  const palco = new Scene(), cam = new PerspectiveCamera(32, 1, .1, 60), suporte = new Group(); luzes(palco); palco.add(suporte); const frente = new DirectionalLight('#ffffff', 1.7); frente.position.set(1, 1, 8); palco.add(frente);
  let atual = null, estado = 'normal', desde = 0, giro = .45, inclina = .12, arrasta = null;

  let modo = null, onde = null, rotulos = [], sobre = -1, mira = [0, 0], tamanho = '', ultimo = 0, pedido = false;
  const v = new Vector3(), raio = new Raycaster(), dedo = new Vector2();

  function mede() {
    const l = onde.clientWidth, a = onde.clientHeight, k = `${l}x${a}${modo}`; if (k === tamanho || !l || !a) return; tamanho = k;
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(l, a, false);
    if (modo === 'peca') { cam.aspect = l / a; cam.position.set(0, 0, 5.4 * Math.max(1, .9 / cam.aspect)); cam.updateProjectionMatrix(); return; }
    const [w, d] = arruma(l < 620 ? 2 : 4);
    iso.position.set(-1.6, 20, 15); iso.lookAt(0, 0, 0); iso.updateMatrixWorld();
    const xs = [], ys = [];
    for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) for (const y of [-.4, z < 0 ? 2.75 : .3]) { v.set(x, y, z).applyMatrix4(iso.matrixWorldInverse); xs.push(v.x); ys.push(v.y); }
    const meio = l => (Math.min(...l) + Math.max(...l)) / 2, raioDe = l => (Math.max(...l) - Math.min(...l)) / 2 * 1.04;
    const cx = meio(xs), cy = meio(ys), m = Math.max(raioDe(ys), raioDe(xs) * a / l), n = m * l / a;
    Object.assign(iso, { left: cx - n, right: cx + n, top: cy + m, bottom: cy - m }); iso.updateProjectionMatrix();
  }

  function quadro(agora) {
    pedido = false;
    if (!onde?.isConnected) return;
    const mov = temMovimento(), dt = Math.min(.05, (agora - ultimo) / 1000 || 0); ultimo = agora;
    const cx = onde.getBoundingClientRect();
    if (cx.bottom > 0 && cx.top < innerHeight && cx.width) {
      mede();
      if (modo === 'tabuleiro') {
        const k = mov ? 1 - Math.exp(-dt * 10) : 1;
        casas.forEach((c, i) => {
          c.y = mistura(c.y, i === sobre ? .5 : 0, k); c.g.position.y = c.y; c.gira = mistura(c.gira, i === sobre ? .55 : 0, k);
          c.s.rotation.y = -.23 + c.gira + (mov ? Math.sin(agora / 1400 + i) * .07 : 0);
        });
        tudo.rotation.y = mov ? mistura(tudo.rotation.y, mira[0] * .07, k * .4) : 0;
        tudo.updateMatrixWorld(true);
        casas.forEach((c, i) => {
          if (!rotulos[i]) return;
          v.set(0, .42, 1.58).applyMatrix4(c.g.matrixWorld).project(iso);
          rotulos[i].style.transform = `translate(${((v.x + 1) / 2 * onde.clientWidth).toFixed(1)}px, ${((1 - v.y) / 2 * onde.clientHeight).toFixed(1)}px) translate(-50%, -50%)`;
        });
        chao.material.color.set(temaClaro() ? '#b4bcc6' : '#33363b'); r.render(mesa, iso);
      } else if (atual) {
        const t = mov ? (agora - desde) / 1000 : 9;
        if (mov && !arrasta && estado !== 'quebra') giro += dt * .5;
        let y = 0, extra = 0;
        if (estado === 'sobe' && t < 1.8) { const p = t / 1.8; y = Math.sin(p * Math.PI) * 1.1; extra = (1 - (1 - p) ** 3) * Math.PI * 4; }
        suporte.position.y = y; suporte.rotation.set(inclina, giro + extra, 0);
        atual.children.forEach((p, i) => { // quebrada: cada camada se solta e para no lugar
          const f = estado === 'quebra' ? 1 - (1 - Math.min(1, t / .9)) ** 3 : 0, a = i * 2.4;
          p.position.set(Math.cos(a) * 20 * f, (Math.sin(a) * 12 - 2) * f, i * 6 * f); p.rotation.z = (i % 2 ? .5 : -.4) * f;
        });
        r.render(palco, cam);
      }
    }
    if (mov) pede();
  }
  const pede = () => { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } };

  const local = e => { const c = tela.getBoundingClientRect(); return [(e.clientX - c.left) / c.width * 2 - 1, 1 - (e.clientY - c.top) / c.height * 2]; };
  function acha(e) {
    dedo.set(...local(e)); raio.setFromCamera(dedo, iso);
    const x = raio.intersectObjects(casas.map(c => c.g), true)[0]; if (!x) return -1;
    let o = x.object; while (o.parent !== tudo) o = o.parent; return casas.findIndex(c => c.g === o);
  }
  function aponta(i) { if (i === sobre) return; sobre = i; rotulos.forEach((a, k) => a.classList.toggle('on', k === i)); tela.style.cursor = i >= 0 ? 'pointer' : ''; pede(); }
  tela.addEventListener('pointermove', e => {
    if (modo === 'tabuleiro') { mira = local(e); aponta(acha(e)); } else if (arrasta) { giro += (e.clientX - arrasta[0]) * .012; inclina = Math.max(-.6, Math.min(.8, inclina + (e.clientY - arrasta[1]) * .008)); arrasta = [e.clientX, e.clientY]; pede(); }
  });
  tela.addEventListener('pointerdown', e => { if (modo === 'peca') { arrasta = [e.clientX, e.clientY]; tela.setPointerCapture(e.pointerId); tela.style.cursor = 'grabbing'; } });
  for (const n of ['pointerup', 'pointercancel']) tela.addEventListener(n, () => { arrasta = null; if (modo === 'peca') tela.style.cursor = 'grab'; });
  tela.addEventListener('pointerleave', () => { if (modo === 'tabuleiro') aponta(-1); });
  tela.addEventListener('click', e => { if (modo === 'tabuleiro') { const i = acha(e); if (i >= 0) abre(casas[i].t.id); } });
  addEventListener('resize', pede); addEventListener('scroll', pede, { passive: true });

  const muda = (el, m) => { onde = el; modo = m; tamanho = ''; el.prepend(tela); tela.style.cursor = m === 'peca' ? 'grab' : ''; tela.style.touchAction = m === 'peca' ? 'pan-y' : ''; pede(); };
  return {
    pede,
    tabuleiro(el, links, notas) {
      rotulos = links; sobre = -1;
      casas.forEach(c => c.blocos.forEach((b, i) => { const ok = c.t.fases[i].id in notas; b.material.color.set(ok ? '#ffffff' : '#1b1c1f'); b.scale.y = ok ? 1.9 : 1; }));
      links.forEach((a, i) => { a.onpointerenter = a.onfocusin = () => aponta(i); a.onpointerleave = () => aponta(-1); a.addEventListener('focusin', () => aponta(i)); a.addEventListener('focusout', () => aponta(-1)); });
      muda(el, 'tabuleiro');
    },
    peca(el, id, como = 'normal') {
      if (atual) suporte.remove(atual);
      atual = peca(id); atual.scale.multiplyScalar(2); suporte.add(atual); giro = como === 'quebra' ? -.3 : .45; inclina = .12; estado = como; desde = performance.now(); muda(el, 'peca');
    },
  };
}
