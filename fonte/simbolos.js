// Os símbolos das trilhas, desenhados em uma grade de 100 por 100.
// Cada camada tem d (contorno), c (cor), z (quanto avança) e h (espessura). A mesma lista gera a peça 3D e o ícone.
const n = x => +x.toFixed(2);
const circulo = (x, y, r, ry = r) => `M${n(x - r)} ${y}a${r} ${ry} 0 1 0 ${2 * r} 0a${r} ${ry} 0 1 0 ${-2 * r} 0Z`;
const anel = (x, y, r, dentro, ry = r, ryd = dentro) => circulo(x, y, r, ry) + circulo(x, y, dentro, ryd);
function barra(x1, y1, x2, y2, w) {
  const l = Math.hypot(x2 - x1, y2 - y1), a = (y1 - y2) / l * w / 2, b = (x2 - x1) / l * w / 2;
  return `M${n(x1 + a)} ${n(y1 + b)}L${n(x2 + a)} ${n(y2 + b)}L${n(x2 - a)} ${n(y2 - b)}L${n(x1 - a)} ${n(y1 - b)}Z`;
}
const volta = (k, r, extra = 0) => { const a = k / 7 * Math.PI * 2 - Math.PI / 2 + extra; return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r]; };
const camada = (c, d, z = 0, h = 12) => ({ c, d, z, h });

export const SIMBOLOS = {
  java: [
    camada('#dfe7ec', anel(72, 63, 14, 7.5), 1, 10),
    camada('#ffffff', 'M20 48H72V70C72 84 61 90 46 90S20 84 20 70Z', 0, 14),
    camada('#dfe7ec', 'M12 93H80V99H12Z', -3, 20),
    camada('#f89820', 'M36 43C25 32 47 26 36 9C55 20 39 31 46 43Z', 3, 8),
    camada('#f89820', 'M54 43C46 35 63 29 55 17C71 27 58 34 62 43Z', 3, 8),
  ],
  dotnet: [
    camada('#9b4f96', 'M50 3L91 26.5V73.5L50 97L9 73.5V26.5Z'),
    camada('#b86fc0', 'M50 3L91 26.5V73.5L50 50Z', 1),
    camada('#ffffff', 'M54.6 34.4A22 22 0 1 0 54.6 65.6L48.2 59.2A13 13 0 1 1 48.2 40.8Z', 4),
    camada('#ffffff', barra(66, 38, 66, 62, 4) + barra(75, 38, 75, 62, 4) + barra(60, 45, 81, 45, 4) + barra(60, 55, 81, 55, 4), 4),
  ],
  limpo: [
    camada('#a6e22e', 'M40 10H34C24 10 20 16 20 26V36C20 43 17 46 10 46V54C17 54 20 57 20 64V74C20 84 24 90 34 90H40V81H35C31 81 30 79 30 74V62C30 56 27 52 22 50C27 48 30 44 30 38V26C30 21 31 19 35 19H40Z'),
    camada('#a6e22e', 'M60 10H66C76 10 80 16 80 26V36C80 43 83 46 90 46V54C83 54 80 57 80 64V74C80 84 76 90 66 90H60V81H65C69 81 70 79 70 74V62C70 56 73 52 78 50C73 48 70 44 70 38V26C70 21 69 19 65 19H60Z'),
    camada('#ffffff', 'M36 51L42 45L48 51L59 37L66 43L48 64Z', 1, 9),
  ],
  kubernetes: [
    camada('#326ce5', `M${Array.from({ length: 7 }, (_, k) => volta(k, 49).map(n).join(' ')).join('L')}Z`),
    camada('#ffffff', anel(50, 50, 27, 21), 4),
    camada('#ffffff', circulo(50, 50, 7) + Array.from({ length: 7 }, (_, k) => barra(...volta(k, 5), ...volta(k, 36), 4.5)).join(''), 4),
  ],
  linux: [
    camada('#f4f4f4', circulo(50, 50, 50), -3, 8),
    camada('#1d1f22', 'M50 5C34 5 31 18 32 32C32 42 18 56 18 74C18 88 31 93 50 93S82 88 82 74C82 56 68 42 68 32C69 18 66 5 50 5Z'),
    camada('#ffffff', 'M50 41C39 41 30 56 30 72C30 84 39 89 50 89S70 84 70 72C70 56 61 41 50 41Z', 2),
    camada('#ffffff', circulo(43, 20, 5) + circulo(57, 20, 5), 2),
    camada('#1d1f22', circulo(44.5, 21, 2.2) + circulo(55.5, 21, 2.2), 3),
    camada('#fcc624', 'M39 29L50 24L61 29L50 37Z', 5),
    camada('#fcc624', 'M17 90C23 81 36 83 43 92C39 100 21 100 17 90Z', 5),
    camada('#fcc624', 'M83 90C77 81 64 83 57 92C61 100 79 100 83 90Z', 5),
  ],
  hacking: [
    camada('#e6e8eb', 'M29 48V28C29 12 40 3 52 3S75 12 75 27H64C64 18 60 14 52 14S40 18 40 28V48Z', 1, 10),
    camada('#ff4d4f', 'M18 46H82V95H18Z', 0, 16),
    camada('#ffffff', `${circulo(50, 65, 8)}M46 66H54L58 84H42Z`, 2, 16),
  ],
  criptografia: [
    camada('#ff7ab0', anel(50, 26, 24, 11)),
    camada('#ff7ab0', 'M44 48H56V98H44Z'),
    camada('#ffffff', 'M56 70H74V79H56ZM56 86H69V95H56Z', 1, 10),
  ],
  internet: [
    camada('#16b8a6', circulo(50, 50, 47)),
    camada('#ffffff', anel(50, 50, 23, 18.5, 47, 42.5), 3),
    camada('#ffffff', barra(3, 50, 97, 50, 4.5) + barra(50, 3, 50, 97, 4.5) + barra(12, 27, 88, 27, 4.5) + barra(12, 73, 88, 73, 4.5), 3),
  ],
};

export const icone = (id, classe = '') => `<svg class="simbolo ${classe}" viewBox="0 0 100 100" aria-hidden="true">${SIMBOLOS[id].map(l => `<path fill="${l.c}" fill-rule="${/a\d/.test(l.d) && l.d.split('M').length === 3 ? 'evenodd' : 'nonzero'}" d="${l.d}"/>`).join('')}</svg>`;
