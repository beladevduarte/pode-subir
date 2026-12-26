import { compila } from './motor.js';

const igual = (a, b) => {
  if (typeof a === 'number' && typeof b === 'number') return a === b || Math.abs(a - b) < 1e-9;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => igual(x, b[i]));
  if (a && b && typeof a === 'object' && typeof b === 'object') { const k = Object.keys(a); return k.length === Object.keys(b).length && k.every(x => x in b && igual(a[x], b[x])); }
  return a === b;
};
const escreve = (v, t) => {
  if (v == null) return 'null';
  if (t === 'char') return `'${v}'`;
  if (typeof v === 'string') return `"${v}"`;
  if (Array.isArray(v)) return `[${v.map(x => escreve(x, t.endsWith('[]') ? t.slice(0, -2) : t.slice(5, -1))).join(', ')}]`;
  if (typeof v === 'object') return `{${Object.entries(v).map(([k, x]) => `${k}: ${x}`).join(', ')}}`;
  return t === 'double' && Number.isInteger(v) ? v.toFixed(1) : String(v);
};

// Exigências sobre a forma do código, para os exercícios de refatoração.
const EXIGENCIAS = {
  reto(codigo) {
    const c = codigo.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])'|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, ''); // textos e comentários não contam
    if (/\belse\b/.test(c)) return 'O resultado está certo. Agora tire o else: depois de um return, ele não é necessário.';
    let fundo = 0, dentro = 0;
    for (const m of c.matchAll(/[{}]|\bif\b/g)) { if (m[0] === '{') fundo++; else if (m[0] === '}') fundo--; else if (fundo > 1) dentro++; }
    return dentro ? 'O resultado está certo. Falta tirar o if que está dentro de outro.' : '';
  },
};

// Roda os testes de um exercício. Devolve { erro } ou { casos: [{ chamada, esperado, veio, ok, erro }] }.
export function corrige(e, codigo, lang) {
  let prog;
  try { prog = compila(e.apoio ? `${codigo}\n\n${e.apoio[lang]}` : codigo, lang); prog.metodos.some(m => m.nome === e.fn[lang]) || prog.chama(e.fn[lang], [], e.ps, e.t0); } catch (x) { return { erro: x }; }
  const casos = [];
  for (const [args, esperado] of e.testes) {
    const caso = { chamada: `${e.fn[lang]}(${args.map((a, i) => escreve(a, e.ps[i])).join(', ')})`, esperado: escreve(esperado, e.t0) };
    try { const { valor } = prog.chama(e.fn[lang], args, e.ps, e.t0); caso.veio = escreve(valor, e.t0); caso.ok = igual(valor, esperado); } catch (x) {
      if (x.linha === undefined) throw x;
      if (!x.rodando) return { erro: x };
      caso.erro = x; caso.ok = false;
    }
    casos.push(caso);
  }
  const falta = e.exige && casos.every(c => c.ok) ? EXIGENCIAS[e.exige](codigo) : '';
  return { casos, falta, ok: !falta && casos.every(c => c.ok) };
}
