import { paraCs } from './traduz.js';
import { compila } from './motor.js';

// Treino sem fim: cada modelo sorteia números, e o motor calcula a resposta.
const s = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), um = l => l[s(0, l.length - 1)];
const p = x => `System.out.println(${x});`;
export const MODELOS = [
  () => `int a = ${s(10, 40)};\nint b = ${s(3, 7)};\n${p('a / b')}\n${p('a % b')}`,
  () => `int x = ${s(2, 9)};\nx += ${s(2, 6)};\nx = x * 2;\n${p('x')}`,
  () => { const n = s(3, 9); return `int n = ${n + s(-1, 1)};\nif (n > ${n}) {\n    ${p('"maior"')}\n} else if (n == ${n}) {\n    ${p('"igual"')}\n} else {\n    ${p('"menor"')}\n}`; },
  () => `int total = 0;\nfor (int i = ${s(0, 2)}; i < ${s(4, 7)}; i++) {\n    total += i;\n}\n${p('total')}`,
  () => `int n = ${s(20, 90)};\nint voltas = 0;\nwhile (n > ${s(3, 9)}) {\n    n = n / 2;\n    voltas++;\n}\n${p('voltas')}\n${p('n')}`,
  () => `static int conta(int a, int b) {\n    return a * 2 - b;\n}\n\nint r = conta(${s(2, 9)}, ${s(1, 5)});\n${p(`conta(r, ${s(1, 6)})`)}`,
  () => { const w = um(['codigo', 'teclado', 'janela', 'rede', 'nuvem', 'dados']); return `String s = "${w}";\n${p('s.length()')}\n${p(`s.charAt(${s(0, w.length - 1)})`)}`; },
  () => { const w = um(['banana', 'arara', 'abacaxi', 'senha', 'cabana']); return `String s = "${w}";\nint c = 0;\nfor (int i = 0; i < s.length(); i++) {\n    if (s.charAt(i) == 'a') {\n        c++;\n    }\n}\n${p('c')}`; },
  () => { const i = s(0, 3); return `int[] v = {${s(1, 9)}, ${s(1, 9)}, ${s(1, 9)}, ${s(1, 9)}};\nv[${i}] = v[${(i + s(1, 3)) % 4}] + ${s(1, 5)};\n${p(`v[${i}]`)}`; },
  () => `int[] v = {${s(1, 9)}, ${s(1, 9)}, ${s(1, 9)}};\nint x = v[0];\nfor (int n : v) {\n    if (n ${um(['<', '>'])} x) {\n        x = n;\n    }\n}\n${p('x')}`,
  () => `boolean a = ${s(2, 9)} > ${s(2, 9)};\nboolean b = ${s(2, 9)} != ${s(2, 9)};\n${p(`a ${um(['&&', '||'])} ${um(['', '!'])}b`)}`,
  () => `Map<String, Integer> m = new HashMap<>();\nm.put("x", ${s(1, 5)});\nm.put("y", ${s(6, 9)});\nm.put("${um(['x', 'y', 'z'])}", ${s(10, 20)});\n${p('m.size()')}\n${p('m.get("x") + m.get("y")')}`,
  () => `int c = 0;\nfor (int i = 0; i < ${s(2, 4)}; i++) {\n    for (int j = 0; j < ${s(2, 5)}; j++) {\n        c++;\n    }\n}\n${p('c')}`,
  () => `static int f(int n) {\n    if (n <= 1) {\n        return ${s(1, 3)};\n    }\n    return n + f(n - 1);\n}\n\n${p(`f(${s(3, 5)})`)}`,
  () => `class Pote {\n    private int balas = ${s(3, 9)};\n\n    public void tirar(int n) {\n        if (n <= balas) {\n            balas -= n;\n        }\n    }\n\n    public int restam() {\n        return balas;\n    }\n}\n\nPote a = new Pote();\nPote b = ${um(['a', 'new Pote()'])};\na.tirar(${s(1, 6)});\nb.tirar(${s(1, 4)});\n${p('a.restam()')}\n${p('b.restam()')}`,
  () => `int x = ${s(5, 20)};\ntry {\n    x = x / ${s(0, 2)};\n    ${p('"calculou"')}\n} catch (ArithmeticException e) {\n    ${p('"erro"')}\n}\n${p('x')}`,
];

export function sorteia(lang, antes = -1) {
  let i; do i = s(0, MODELOS.length - 1); while (i === antes);
  const java = MODELOS[i](), cod = lang === 'java' ? java : paraCs(java);
  return { i, cod, resposta: compila(cod, lang).roda() };
}
// Compara a resposta digitada com a saída, sem exigir maiúsculas nem espaços exatos.
const limpa = t => t.trim().toLowerCase().split(/\s*\n\s*/).join('\n').replace(/[ \t]+/g, ' ');
export const confere = (digitado, saida) => limpa(digitado) === limpa(saida);
