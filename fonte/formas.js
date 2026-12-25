// Cada figura é uma nuvem de pontos dentro de um cubo de lado 5, centrado na origem.
const { PI, sin, cos, sqrt, random, floor } = Math, TAU = PI * 2;
const r = (a = 1, b = 0) => b + random() * (a - b);
const VERDE = [.25, .88, .56], ROSA = [1, .5, .76], LILAS = [.68, .58, 1], SOL = [1, .72, .36], AZUL = [.35, .62, 1], BRANCO = [.95, .93, 1], ESCURO = [.2, .19, .36];

// partes: [peso, () => [x, y, z], cor ou () => cor]
function monta(partes) {
  const soma = partes.reduce((s, p) => s + p[0], 0);
  return N => {
    const p = new Float32Array(N * 3), c = new Float32Array(N * 3);
    let i = 0;
    partes.forEach(([peso, f, cor], k) => {
      const fim = k === partes.length - 1 ? N : i + floor(N * peso / soma);
      for (; i < fim; i++) { p.set(f(), i * 3); const b = .7 + random() * .5; c.set((typeof cor === 'function' ? cor() : cor).map(v => v * b), i * 3); }
    });
    return { p, c };
  };
}
const anel = (raio, tubo) => { const a = r(TAU), b = r(TAU); return [cos(a) * (raio + tubo * cos(b)), sin(a) * (raio + tubo * cos(b)), tubo * sin(b)]; };
const caixa = (l, a, f) => { // superfície de uma caixa, com arestas reforçadas
  const q = [r(l, -l), r(a, -a), r(f, -f)], m = [l, a, f], e = floor(r(3));
  q[e] = m[e] * (random() < .5 ? -1 : 1);
  if (random() < .3) { const g = (e + 1 + floor(r(2))) % 3; q[g] = m[g] * (random() < .5 ? -1 : 1); }
  return q;
};
const gira = ([x, y, z], a) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), z];
const soma = ([x, y, z], a, b, c = 0) => [x + a, y + b, z + c];

/* foguete: corpo de -1.3 a 2.4 */
const casco = t => .72 * (t < .45 ? .82 + .18 * sin(t / .45 * PI / 2) : sqrt(Math.max(0, 1 - ((t - .45) / .55) ** 2)));
const corpo = (a, b) => () => { const t = r(b, a), g = r(TAU), q = casco(t); return [cos(g) * q, -1.3 + t * 3.7, sin(g) * q]; };
const foguete = monta([
  [36, corpo(0, .72), () => (random() < .1 ? LILAS : BRANCO)],
  [13, corpo(.72, 1), ROSA],
  [5, () => { const g = r(TAU), t = random() < .5 ? .02 : .72, q = casco(t) + .02; return [cos(g) * q, -1.3 + t * 3.7, sin(g) * q]; }, VERDE],
  [6, () => soma(anel(.3, .05), 0, .75, .68), VERDE],
  [16, () => { // três aletas
    const g = floor(r(3)) * TAU / 3 + PI / 2, u = random(), v = random(), x = .6 + u * .85, y = -.35 - u * .95 - v * (.75 - u * .15);
    return [cos(g) * x, y, sin(g) * x];
  }, VERDE],
  [18, () => { const t = random() ** 1.4, g = r(TAU), q = sqrt(random()) * .46 * (1 - t); return [cos(g) * q, -1.5 - t * 1.3, sin(g) * q]; }, () => (random() < .6 ? SOL : ROSA)],
]);

const xicara = monta([
  [44, () => { const t = random(), g = r(TAU), q = 1.02 + .42 * sqrt(t); return [cos(g) * q, -1.5 + t * 2.1, sin(g) * q]; }, SOL],
  [10, () => { const g = r(TAU); return [cos(g) * 1.44, .6 + r(.03, -.03), sin(g) * 1.44]; }, BRANCO],
  [10, () => { const g = r(TAU), q = sqrt(random()) * 1.36; return [cos(g) * q, .42, sin(g) * q]; }, [.6, .33, .18]],
  [10, () => { const g = r(1.75, -1.75), b = r(TAU), q = .58 + .11 * cos(b); return [1.36 + cos(g) * q, -.38 + sin(g) * q, .11 * sin(b)]; }, SOL],
  [14, () => { const g = r(TAU), q = random() < .35 ? 2.2 : sqrt(r(1, .15)) * 2.2; return [cos(g) * q, -1.75 + (q / 2.2) ** 3 * .22, sin(g) * q]; }, LILAS],
  [12, () => { const k = floor(r(3)) - 1, t = random(); return [k * .55 + sin(t * 6 + k) * .17 + r(.05, -.05), .85 + t * 1.55, r(.07, -.07)]; }, ROSA],
]);

const sustenido = monta([0, 1, 2, 3].map(k => [25, () => {
  if (k < 2) return soma(gira(caixa(.24, 2.25, .3), -.16), k ? .82 : -.82, 0);
  return soma(caixa(2.1, .24, .3), 0, k === 2 ? .78 : -.78);
}, k < 2 ? LILAS : VERDE]));

const leme = monta([
  [34, () => anel(1.62, .17), AZUL], [6, () => anel(1.62, .23), BRANCO], [12, () => anel(.46, .15), VERDE],
  [30, () => { const b = r(TAU), x = r(1.5, .5); return gira([x, .085 * cos(b), .085 * sin(b)], floor(r(8)) * PI / 4); }, LILAS],
  [18, () => { const t = random(), b = r(TAU), q = .08 + .08 * sin(t * PI); return gira([1.78 + t * .66, q * cos(b), q * sin(b)], floor(r(8)) * PI / 4); }, AZUL],
]);

const cadeado = monta([
  [56, () => soma(caixa(1.5, 1.15, .5), 0, -.95), ROSA],
  [24, () => { const t = random(), b = r(TAU), q = 1 + .16 * cos(b), z = .16 * sin(b); if (t < .62) { const g = t / .62 * PI; return [cos(g) * q, 1 + sin(g) * q, z]; } return t < .87 ? [-q, r(1, .2), z] : [q, r(1, .62), z]; }, BRANCO],
  [12, () => { if (random() < .62) { const g = r(TAU), q = .28 * sqrt(random()); return [cos(g) * q, -.75 + sin(g) * q, .54]; } return [r(.1, -.1), r(-.85, -1.5), .54]; }, VERDE],
  [8, () => soma(caixa(1.62, 1.27, .5), 0, -.95), LILAS],
]);

const chave = monta([
  [34, () => soma(anel(.86, .2), 0, 1.35), [.3, .85, .92]], [8, () => soma(anel(.86, .27), 0, 1.35), BRANCO],
  [30, () => { const b = r(TAU); return [.17 * cos(b), r(.35, -2.3), .17 * sin(b)]; }, [.3, .85, .92]],
  [8, () => { const a = r(TAU), b = r(TAU), q = .24 + .06 * cos(b); return [cos(a) * q, (random() < .5 ? .15 : -.1) + .06 * sin(b), sin(a) * q]; }, ROSA],
  [20, () => { const k = floor(r(3)), l = [.42, .28, .5][k]; return soma(caixa(l, .13, .12), .12 + l, -1.35 - k * .4); }, LILAS],
]);

const terminal = monta([
  [40, () => caixa(2.35, 1.65, .16), [1, .62, .42]],
  [12, () => [r(2.35, -2.35), 1.15 + r(.03, -.03), .17], BRANCO],
  [8, () => { const k = floor(r(3)), g = r(TAU), q = .11 * sqrt(random()); return [-2.02 + k * .36 + cos(g) * q, 1.4 + sin(g) * q, .19]; }, () => [ROSA, SOL, VERDE][floor(r(3))]],
  [28, () => { const t = random(), l = random() < .5 ? 1 : -1; return [-1.65 + t * .85 + r(.09, -.09), l * (.75 - t * .75) - .2 + r(.09, -.09), r(.22, .1)]; }, VERDE],
  [12, () => [r(.75, -.45), -.95 + r(.08, -.08), r(.22, .1)], BRANCO],
]);

const naEsfera = (la, lo, q) => [cos(la) * cos(lo) * q, sin(la) * q, cos(la) * sin(lo) * q];
const pontas = Array.from({ length: 14 }, () => [r(1.1, -1.1), r(TAU)]);
const globo = monta([
  [24, () => naEsfera(floor(r(7, -0)) * PI / 7 - 3 * PI / 7, r(TAU), 2), VERDE],
  [24, () => naEsfera(r(PI / 2, -PI / 2), floor(r(12)) * PI / 6, 2), VERDE],
  [18, () => naEsfera(Math.asin(r(1, -1)), r(TAU), 1.96), ESCURO],
  [24, () => { const k = floor(r(13)), t = random(), [a, b] = pontas[k], [c, d] = pontas[k + 1]; return naEsfera(a + (c - a) * t, b + (d - b) * t, 2.02 + sin(t * PI) * .45); }, () => (random() < .5 ? ROSA : LILAS)],
  [10, () => { const [a, b] = pontas[floor(r(14))]; return soma(naEsfera(a, b, 2.03), r(.09, -.09), r(.09, -.09), r(.09, -.09)); }, SOL],
]);

const larg = y => (y > .5 ? 1.75 : 1.75 * sqrt(Math.max(0, 1 - ((.5 - y) / 2.75) ** 1.7)));
const curva = (x, y) => .55 * (1 - (x / 1.9) ** 2) - .06 * y * y;
const trecho = (a, b, c, d) => { const t = random(); return [a + (c - a) * t + r(.13, -.13), b + (d - b) * t + r(.13, -.13)]; };
const escudo = monta([
  [38, () => { const y = r(1.95, -2.2), x = r(1, -1) * larg(y); return [x, y, curva(x, y)]; }, () => (random() < .75 ? ESCURO : LILAS)],
  [30, () => { if (random() < .28) { const x = r(1.75, -1.75); return [x, 1.95 + r(.05, -.05), curva(x, 1.95)]; } const y = r(1.95, -2.25), x = larg(y) * (random() < .5 ? -1 : 1) * r(1.02, .95); return [x, y, curva(x, y)]; }, VERDE],
  [32, () => { const [x, y] = random() < .35 ? trecho(-.85, .05, -.2, -.65) : trecho(-.2, -.65, 1, .85); return [x, y, curva(x, y) + .12]; }, VERDE],
]);

// diamante: coroa e pavilhão com oito lados, arestas marcadas
const LIMAO = [.82, .93, .38], lado = (k, q, y) => { const a = k * PI / 4; return [cos(a) * q, y, sin(a) * q]; };
const liga = (a, b, t, s = 0) => a.map((v, i) => v + (b[i] - v) * t + r(s, -s));
const faces = (q1, y1, q2, y2) => () => { const k = floor(r(8)), t = random(), u = random(); return liga(liga(lado(k, q1, y1), lado(k + 1, q1, y1), u), liga(lado(k, q2, y2), lado(k + 1, q2, y2), u), t); };
const arestas = (q1, y1, q2, y2) => () => { const k = floor(r(8)); return liga(lado(k, q1, y1), lado(k, q2, y2), random(), .025); };
const volta = (q, y) => () => { const k = floor(r(8)); return liga(lado(k, q, y), lado(k + 1, q, y), random(), .03); };
const diamante = monta([
  [16, faces(1.15, 1.45, 2.05, .6), LILAS], [22, faces(2.05, .6, 0, -2.2), ESCURO],
  [12, volta(1.15, 1.45), BRANCO], [16, volta(2.05, .6), LIMAO],
  [12, arestas(1.15, 1.45, 2.05, .6), LIMAO], [22, arestas(2.05, .6, 0, -2.2), LIMAO],
]);

export const FORMAS = {
  diamante: { f: diamante, incl: .28, giro: .25 },
  foguete: { f: foguete, fogo: 1, sobe: .55 }, xicara: { f: xicara, incl: .32 }, sustenido: { f: sustenido }, leme: { f: leme, rola: .25 },
  cadeado: { f: cadeado }, terminal: { f: terminal }, chave: { f: chave, incl: .1 }, globo: { f: globo, giro: .22 }, escudo: { f: escudo },
};
