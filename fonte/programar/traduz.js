// O curso é escrito uma vez, em Java. Esta tradução cobre só o que as aulas usam,
// e testes/compiladores.mjs confere o resultado com o compilador de C# de verdade.
function fecha(s, i) { let n = 0; for (; i < s.length; i++) { if (s[i] === '(') n++; if (s[i] === ')' && !--n) return i; } return -1; }
function trocaChamada(s, nome, f) { // troca .nome(args) por f(args), com parênteses dentro
  for (let i = s.indexOf(`.${nome}(`); i >= 0; i = s.indexOf(`.${nome}(`, i + 1)) {
    const a = i + nome.length + 1, b = fecha(s, a);
    if (b < 0) break;
    s = s.slice(0, i) + f(s.slice(a + 1, b)) + s.slice(b + 1);
  }
  return s;
}
const virgula = s => { let n = 0; for (let i = 0; i < s.length; i++) { if ('(['.includes(s[i])) n++; if (')]'.includes(s[i])) n--; if (s[i] === ',' && !n) return [s.slice(0, i).trim(), s.slice(i + 1).trim()]; } return [s]; };
export const maiuscula = n => n[0].toUpperCase() + n.slice(1);

const DECLARA = /(?:static|public|private) (?:final )?\w+(?:<[^>]*>)?(?:\[\])* (\w+)\(/g;
export const nomesDe = codigo => [...codigo.matchAll(DECLARA)].map(m => m[1]);

export function paraCs(codigo, nomes = []) {
  const textos = []; // textos entre aspas ficam de fora da tradução
  let s = codigo.replace(/"(?:\\.|[^"\\])*"/g, m => `§${textos.push(m) - 1}§`);
  s = trocaChamada(s, 'put', a => { const [k, v] = virgula(a); return `[${k}] = ${v}`; });
  for (const n of ['charAt', 'get']) s = trocaChamada(s, n, a => `[${a}]`);
  s = trocaChamada(s, 'equals', a => ` == ${a}`);
  s = s.replace(/System\.out\.println/g, 'Console.WriteLine')
    .replace(/for \((\S+(?:<[^>]*>)?) (\w+) : /g, 'foreach ($1 $2 in ')
    .replace(/\.length\(\)|\.length\b/g, '.Length').replace(/\.size\(\)/g, '.Count').replace(/\.keySet\(\)/g, '.Keys')
    .replace(/\.containsKey\(/g, '.ContainsKey(').replace(/\.add\(/g, '.Add(').replace(/\.contains\(/g, '.Contains(')
    .replace(/\.toUpperCase\(\)/g, '.ToUpper()').replace(/\.toLowerCase\(\)/g, '.ToLower()')
    .replace(/Character\.is(\w+)/g, (_, n) => `char.Is${n.replace('Case', '')}`)
    .replace(/Integer\.parseInt/g, 'int.Parse').replace(/Math\.(\w)/g, (_, c) => `Math.${c.toUpperCase()}`)
    .replace(/\.substring\((\w+)\)/g, '.Substring($1)').replace(/\.getMessage\(\)/g, '.Message').replace(/private final/g, 'private readonly')
    .replace(/IllegalArgumentException/g, 'ArgumentException').replace(/IllegalStateException/g, 'InvalidOperationException').replace(/NumberFormatException/g, 'FormatException').replace(/ArithmeticException/g, 'DivideByZeroException')
    .replace(/new (?:ArrayList|HashMap)<>\(\)/g, 'new()').replace(/\bMap</g, 'Dictionary<')
    .replace(/\bInteger\b/g, 'int').replace(/\bBoolean\b|\bboolean\b/g, 'bool').replace(/\bCharacter\b/g, 'char').replace(/\bString\b/g, 'string');
  for (const n of new Set([...nomes, ...nomesDe(codigo)])) s = s.replace(new RegExp(`(?<!\\w)${n}\\(`, 'g'), `${maiuscula(n)}(`);
  return s.replace(/§(\d+)§/g, (_, i) => textos[i]);
}
