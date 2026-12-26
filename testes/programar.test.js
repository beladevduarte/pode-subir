import test from 'node:test';
import assert from 'node:assert/strict';
import { compila, ErroDeCodigo } from '../fonte/programar/motor.js';
import { AULAS, EXERCICIOS } from '../fonte/programar/aulas.js';
import { corrige } from '../fonte/programar/corretor.js';
import { MODELOS, confere } from '../fonte/programar/treino.js';
import { avanca, vencido, DIA } from '../fonte/programar/progresso.js';
import { paraCs } from '../fonte/programar/traduz.js';
import { REGRAS } from './regras.js';

const roda = (c, l = 'java') => compila(c, l).roda();
const erro = (c, re, l = 'java') => assert.throws(() => roda(c, l), e => e instanceof ErroDeCodigo && re.test(e.message) && e.linha >= 1, c);

for (const l of ['java', 'cs']) {
  test(`${l}: soluções passam, e o código com erro e o inicial não passam`, () => {
    for (const e of EXERCICIOS.filter(e => e.sol)) {
      const r = corrige(e, e.sol[l], l);
      assert.ok(r.ok, `${e.id} ${l}: ${r.erro?.message || JSON.stringify(r.casos?.find(c => !c.ok))}\n${e.sol[l]}`);
      for (const k of ['cod', 'ini']) if (e[k]) { const s = corrige(e, e[k][l], l); assert.ok(!s.ok, `${e.id} ${k}`); assert.ok(k === 'cod' || !s.erro, `${e.id}: o código inicial não compila: ${s.erro?.message}`); }
    }
  });
  test(`${l}: exemplos, previsões e treino rodam`, () => {
    for (const a of AULAS) assert.ok(roda(a.exemplo[l], l), a.t);
    for (const e of EXERCICIOS.filter(e => e.tipo === 'preveja')) assert.ok(roda(e.cod[l], l), e.id);
    for (let i = 0; i < 40; i++) for (const m of MODELOS) { const j = m(); assert.ok(roda(l === 'java' ? j : paraCs(j), l), j); }
  });
  test(`${l}: trocar uma linha certa pela que não serve faz os testes falharem`, () => {
    for (const e of EXERCICIOS.filter(e => e.tipo === 'monte')) {
      const x = e.extra[l][0].trim(), ls = e.sol[l].split('\n'), chave = x.split('(')[0].split('=')[0];
      const i = ls.findLastIndex(k => k.trim().startsWith(chave)); assert.ok(i > 0, `${e.id}: linha parecida com ${x}`);
      ls[i] = x; assert.ok(!corrige(e, ls.join('\n'), l).ok, e.id);
    }
  });
}

test('contas seguem as regras de Java e C#', () => {
  assert.equal(roda('System.out.println(7 / 2);System.out.println(-7 / 2);System.out.println(-7 % 3);System.out.println(7 / 2.0);'), '3\n-3\n-1\n3.5\n');
  assert.equal(roda("System.out.println('a' + 1);System.out.println(\"a\" + 1 + 2);System.out.println(1 + 2 + \"a\");System.out.println((char) ('a' + 1));"), '98\na12\n3a\nb\n');
  assert.equal(roda('System.out.println(2147483647 + 1);System.out.println(10.0);System.out.println(12345678.0);'), '-2147483648\n10.0\n1.2345678E7\n');
  assert.equal(roda('Console.WriteLine(10.0);Console.WriteLine(true);Console.WriteLine("abc".Substring(1, 1));', 'cs'), '10\nTrue\nb\n');
  assert.equal(roda('int i = 0; int[] v = new int[2]; v[i++] = i; System.out.println(v[0] + " " + i);'), '1 1\n');
});
test('erros são explicados, com a linha', () => {
  erro('int x = 1\nint y = 2;', /ponto e vírgula/); erro('int x = 2.5;', /\(int\)/); erro('int x = "a";', /precisa ser int/);
  erro('System.out.println(y);', /Não encontrei a variável y/); erro('static int f(int a) { if (a > 1) { return 1; } }', /Falta um return/);
  erro('String a = "x"; if (a == "x") { }', /equals/); erro('while (true) { }', /não terminou/); erro('int[] v = {1}; System.out.println(v[1]);', /Posição 1 não existe/);
  erro('static int f(int a) { return f(a); } System.out.println(f(1));', /sem parar/); erro('int a = 0; System.out.println(1 / a);', /Divisão por zero/);
  erro('int x; System.out.println(x);', /ainda não recebeu/); erro('if (true) { int a = 1;', /fechar uma chave/); erro('int x = 1; int x = 2;', /já existe/);
  erro('List<int> a = new ArrayList<>();', /Integer/); erro('int x = 1; if (x = 2) { }', /use ==/); erro('foo.constructor();', /./); erro('"a".constructor();', /não tem o método/);
  erro('for (int i : v) { }', /foreach/, 'cs'); erro('static int F(int a) { return a; } Console.WriteLine(f(1));', /Quis dizer F/, 'cs');
  try { roda('int a = 1;\nint b = 2;\nc = 3;'); } catch (e) { assert.equal(e.linha, 3); }
});
test('resposta digitada aceita diferença de espaço e maiúscula', () => {
  assert.ok(confere(' 3 \n TRUE', '3\ntrue\n')); assert.ok(!confere('3', '3\n1\n'));
});
test('revisão volta em 1, 3 e 7 dias, e recomeça para quem precisou de ajuda', () => {
  let p = avanca(null, true, 0); assert.equal(p.em, DIA); assert.ok(!vencido(p, DIA - 1)); assert.ok(vencido(p, DIA));
  assert.equal(avanca(p, true, 10), p); p = avanca(p, true, DIA); assert.equal(p.em, 4 * DIA); p = avanca(p, true, p.em); assert.equal(p.em, 11 * DIA);
  assert.equal(avanca(p, false, p.em).em, 12 * DIA);
});
test('classes: private, construtor, this e objetos compartilhados', () => {
  const c = 'class P { private int x; public P(int x) { this.x = x; } public int ver() { return x; } }\n';
  assert.equal(roda(c + 'P a = new P(3); System.out.println(a.ver());'), '3\n');
  erro(c + 'P a = new P(3); a.x = 5;', /private/); erro(c + 'P a = new P(3); System.out.println(a.x);', /private/); erro(c + 'P a = new P();', /espera int/);
  erro(c + 'P a = null; System.out.println(a.ver());', /nulo/); erro(c + 'P a = new P(1); System.out.println(a);', /objeto inteiro/); erro('int y = this;', /this/);
  erro('class A { private final int x = 1; public void m() { x = 2; } }', /final/); erro('class A { int y() { return 1; ', /fechar/); erro('class A { int x; } A a = new A(); a.constructor();', /não tem o método/);
});
test('exceções: catch certo, mãe e filha, e laço sem fim não é capturado', () => {
  assert.equal(roda('try { throw new IllegalStateException("x"); } catch (IllegalArgumentException e) { System.out.println("a"); } catch (RuntimeException e) { System.out.println(e.getMessage()); }'), 'x\n');
  assert.equal(roda('try { int a = Integer.parseInt("z"); } catch (IllegalArgumentException e) { System.out.println("n"); }'), 'n\n');
  erro('foreach (int x in new int[]{1}) { x = 2; }', /foreach/, 'cs');
  assert.equal(roda('int b = 0; try { int a = 1 / b; } catch (DivideByZeroException) { Console.WriteLine("z"); }', 'cs'), 'z\n');
  erro('try { while (true) { } } catch (Exception e) { }', /não terminou/); erro('throw new IllegalStateException("fim");', /IllegalStateException: fim/); erro('try { }', /falta o catch/);
});
test('passo a passo: linha da vez, variáveis, métodos, objetos e erro', () => {
  const g = (c, l = 'java') => { const p = compila(c, l); return p.grava(() => p.roda()); };
  let r = g('int s = 0;\nfor (int i = 1; i <= 2; i++) {\n    s += i;\n}\nSystem.out.println(s);');
  assert.deepEqual(r.passos.map(p => p.linha), [1, 2, 3, 2, 3, 2, 5, 0]);
  assert.deepEqual(r.passos.at(-1).vars, [['s', '3']]); assert.equal(r.passos.at(-1).saida, '3\n');
  assert.deepEqual(r.passos[3].vars, [['s', '1'], ['i', '2']]);
  r = g('static int dobro(int n) {\n    return n * 2;\n}\nint x = dobro(4);');
  assert.deepEqual([r.passos[1].metodo, r.passos[1].nivel, r.passos[1].vars], ['dobro', 2, [['n', '4']]]);
  r = g('class P {\n    private int x = 1;\n    public void mais() {\n        x++;\n    }\n}\nP p = new P();\np.mais();\nList<String> l = new ArrayList<>();\nl.add("a");');
  assert.deepEqual(r.passos.at(-1).vars, [['p', 'P(x: 2)'], ['l', '["a"]']]);
  r = g('int a = 1;\nint b = a / 0;'); assert.equal(r.erro.linha, 2); assert.equal(r.passos.length, 2);
  assert.equal(g('while (true) {\n}').cortado, true);
});
for (const l of ['java', 'cs']) test(`${l}: regras da linguagem`, () => {
  for (const [nome, codigo, esperado] of REGRAS[l]) { const s = roda(codigo, l); if (esperado !== null) assert.equal(s, esperado, nome); }
});
test('o que a linguagem recusa, o curso também recusa', () => {
  erro('final int x = 1; x = 2;', /final/); erro('final int x; x = 1; x = 2;', /final/); erro('const int x = 1; x++;', /const/, 'cs'); erro('const int x;', /mesma linha/, 'cs');
  erro('int x = Math.round(2.5);', /long/); erro('int x = 2147483648;', /não cabe/);
  erro('static int f() { return 1; System.out.println(2); }', /nunca chega/); erro('for (int i = 0; i < 2; i++) { break; i++; }', /nunca chega/);
  erro('try { } catch (RuntimeException e) { } catch (IllegalStateException e) { }', /nunca é usado/);
  erro('static int f(int a) { do { if (a > 1) { continue; } return 1; } while (a > 5); }', /Falta um return/);
});
test('programa pesado para com um erro explicado, sem travar a página', () => {
  const antes = Date.now();
  erro('StringBuilder s = new StringBuilder("");', /crie vazio/);
  erro('StringBuilder s = new StringBuilder(); s.append("abcd"); while (true) { s.append(s.toString()); }', /grande demais/);
  erro('String s = "aa"; while (true) { s = s.replace("a", "aaaaaaaaaa"); }', /grande demais/);
  erro('while (true) { int[] v = new int[1000000]; }', /não terminou/);
  erro('static int f(int n) { for (int i = 0; i < 1; i++) { if (n >= 0) { if (n >= 0) { while (true) { try { return 1 + (2 * (3 + f(n + 1))); } catch (RuntimeException e) { return 0; } } } } } return 0; } System.out.println(f(0));', /sem parar|como parar/);
  assert.ok(Date.now() - antes < 8000);
});
test('refatoração: comentário e caractere não contam como código', () => {
  const e = EXERCICIOS.find(e => e.exige === 'reto');
  assert.ok(corrige(e, e.sol.java + '\n// sem "else, nem if { if {', 'java').ok);
});
