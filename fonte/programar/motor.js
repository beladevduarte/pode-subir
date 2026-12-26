// Interpretador de um pedaço de Java e de C#: o suficiente para o curso, com checagem de tipos.
// compila(codigo, 'java' | 'cs') devolve { roda(), chama(nome, args) }. Erros são ErroDeCodigo, com a linha.
// Tipos internos são textos: int, double, boolean, char, String, int[], List<int>, Map<String,int>, StringBuilder.

export class ErroDeCodigo extends Error {
  constructor(msg, linha, rodando = false, tipo) { super(msg); this.linha = linha; this.rodando = rodando; this.tipo = tipo; }
}
const falha = (msg, linha) => { throw new ErroDeCodigo(msg, linha); };
const quebra = (msg, linha, tipo) => { throw new ErroDeCodigo(msg, linha, true, tipo); };

// exceções que o curso conhece, cada uma com a sua mãe, e o nome de cada falha do motor
const EXCECOES = {
  java: { Exception: null, RuntimeException: 'Exception', IllegalArgumentException: 'RuntimeException', IllegalStateException: 'RuntimeException', ArithmeticException: 'RuntimeException', NumberFormatException: 'IllegalArgumentException', NullPointerException: 'RuntimeException', IndexOutOfBoundsException: 'RuntimeException' },
  cs: { Exception: null, ArgumentException: 'Exception', InvalidOperationException: 'Exception', DivideByZeroException: 'Exception', FormatException: 'Exception', NullReferenceException: 'Exception', IndexOutOfRangeException: 'Exception' },
};
const FALHAS = {
  java: { zero: 'ArithmeticException', formato: 'NumberFormatException', nulo: 'NullPointerException', posicao: 'IndexOutOfBoundsException' },
  cs: { zero: 'DivideByZeroException', formato: 'FormatException', nulo: 'NullReferenceException', posicao: 'IndexOutOfRangeException' },
};

const NOMES = {
  java: { int: 'int', double: 'double', boolean: 'boolean', char: 'char', String: 'String', void: 'void', var: 'var', StringBuilder: 'StringBuilder', List: 'List', ArrayList: 'List', Map: 'Map', HashMap: 'Map' },
  cs: { int: 'int', double: 'double', bool: 'boolean', char: 'char', string: 'String', String: 'String', void: 'void', var: 'var', StringBuilder: 'StringBuilder', List: 'List', Dictionary: 'Map' },
};
const CAIXAS = { Integer: 'int', Double: 'double', Boolean: 'boolean', Character: 'char', String: 'String' };
const PRIMITIVOS = new Set(['int', 'double', 'boolean', 'char']);
const RESERVADAS = new Set('if else for foreach while do return break continue new true false null switch class try catch throw public private static final const in this'.split(' '));
const numero = t => t === 'int' || t === 'double' || t === 'char';
const ehLista = t => t.startsWith('List<'), ehMapa = t => t.startsWith('Map<'), ehVetor = t => t.endsWith('[]');
const doVetor = t => t.slice(0, -2), daLista = t => t.slice(5, -1);
const doMapa = t => { const d = t.slice(4, -1), i = d.indexOf(','); return [d.slice(0, i), d.slice(i + 1)]; };

export function nomeTipo(t, lang) {
  if (lang === 'java') {
    const caixa = x => Object.keys(CAIXAS).find(k => CAIXAS[k] === x) || nomeTipo(x, lang);
    if (ehVetor(t)) return nomeTipo(doVetor(t), lang) + '[]';
    if (ehLista(t)) return `List<${caixa(daLista(t))}>`;
    if (ehMapa(t)) return `Map<${doMapa(t).map(caixa).join(', ')}>`;
    return t;
  }
  if (ehVetor(t)) return nomeTipo(doVetor(t), lang) + '[]';
  if (ehLista(t)) return `List<${nomeTipo(daLista(t), lang)}>`;
  if (ehMapa(t)) return `Dictionary<${doMapa(t).map(x => nomeTipo(x, lang)).join(', ')}>`;
  return { boolean: 'bool', String: 'string' }[t] || t;
}

/* ---------- leitura ---------- */
function separa(codigo) {
  const re = /(\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(\d+\.\d+|\d+)|"((?:\\.|[^"\\\n])*)"|'(\\.|[^'\\\n])'|([\p{L}_][\p{L}\d_]*)|(==|!=|<=|>=|&&|\|\||\+\+|--|\+=|-=|\*=|\/=|%=|[-+*/%<>=!?:;,.(){}[\]])/yu;
  const fichas = []; let linha = 1;
  const escapa = s => s.replace(/\\(.)/g, (_, c) => ({ n: '\n', t: '\t' }[c] ?? c));
  while (re.lastIndex < codigo.length) {
    const i = re.lastIndex, m = re.exec(codigo);
    if (!m) {
      const c = codigo[i];
      falha(c === '"' ? 'Este texto não foi fechado. Falta uma aspa dupla.' : c === "'" ? 'Aspas simples guardam um único caractere, como \'a\'. Para textos, use aspas duplas.' : c === '&' || c === '|' ? `Use ${c}${c} para combinar condições.` : `Não entendi o símbolo ${c}`, linha);
    }
    if (m[1] === undefined) fichas.push(m[2] !== undefined ? { k: m[2].includes('.') ? 'real' : 'int', v: Number(m[2]), linha } : m[3] !== undefined ? { k: 'texto', v: escapa(m[3]), linha } : m[4] !== undefined ? { k: 'char', v: escapa(m[4]).charCodeAt(0), linha } : m[5] ? { k: 'nome', v: m[5], linha } : { k: 'op', v: m[6], linha });
    linha += m[0].split('\n').length - 1;
  }
  fichas.push({ k: 'fim', v: 'fim do código', linha });
  return fichas;
}

/* ---------- árvore ---------- */
function monta(codigo, lang) {
  const f = separa(codigo); let i = 0;
  const nomesClasse = new Set(f.flatMap((t, k) => (t.k === 'nome' && t.v === 'class' && f[k + 1].k === 'nome' ? [f[k + 1].v] : [])));
  const ve = v => f[i].v === v && (f[i].k === 'op' || f[i].k === 'nome');
  const come = v => ve(v) && !!++i;
  const pede = (v, dica) => {
    if (come(v)) return;
    if (v === ';') falha('Falta ponto e vírgula no fim desta linha.', f[i - 1]?.linha ?? 1);
    falha(dica || `Esperava ${v}, mas encontrei ${f[i].v}`, f[i].linha);
  };
  const nome = () => { const t = f[i]; if (t.k !== 'nome' || RESERVADAS.has(t.v)) falha(`Esperava um nome, mas encontrei ${t.v}`, t.linha); i++; return t.v; };

  function tipo(dentro) { // devolve o tipo ou null, sem consumir nada se não for um tipo
    const ini = i, t = f[i];
    if (t.k !== 'nome') return null;
    let r = nomesClasse.has(t.v) ? t.v : (lang === 'java' && CAIXAS[t.v]) || NOMES[lang][t.v];
    if (!nomesClasse.has(t.v) && (!r || !Object.hasOwn({ ...NOMES[lang], ...(lang === 'java' ? CAIXAS : {}) }, t.v))) return null;
    if (dentro && lang === 'java' && PRIMITIVOS.has(t.v)) falha(`Dentro de < > o Java pede ${Object.keys(CAIXAS).find(k => CAIXAS[k] === t.v)}, e não ${t.v}.`, t.linha);
    i++;
    if (r === 'List' || r === 'Map') {
      if (!come('<')) { i = ini; return null; }
      if (ve('>')) { i++; return r + '<>'; }
      const a = tipo(true); if (!a) { i = ini; return null; }
      if (r === 'List') r = `List<${a}>`; else { if (!come(',')) { i = ini; return null; } const b = tipo(true); if (!b) { i = ini; return null; } r = `Map<${a},${b}>`; }
      if (!come('>')) { i = ini; return null; }
    }
    while (ve('[') && f[i + 1].v === ']' && f[i + 1].k === 'op') { i += 2; r += '[]'; }
    return r;
  }
  const declara = () => { const ini = i, t = tipo(); if (t && f[i].k === 'nome' && !RESERVADAS.has(f[i].v)) return t; i = ini; return null; };

  /* expressões */
  const no = (k, linha, x) => ({ k, linha, ...x });
  function expr() {
    const alvo = cond(), t = f[i];
    if (t.k === 'op' && ['=', '+=', '-=', '*=', '/=', '%='].includes(t.v)) {
      if (!['var', 'indice', 'campo'].includes(alvo.k)) falha('Só dá para guardar valor em uma variável ou posição.', t.linha);
      i++; return no('atrib', t.linha, { op: t.v.slice(0, -1), alvo, val: expr() });
    }
    return alvo;
  }
  function cond() { const c = bin(0); if (!ve('?')) return c; const l = f[i++].linha, a = expr(); pede(':'); return no('cond', l, { c, a, b: cond() }); }
  const NIVEIS = [['||'], ['&&'], ['==', '!='], ['<', '>', '<=', '>='], ['+', '-'], ['*', '/', '%']];
  function bin(n) {
    if (n === NIVEIS.length) return unario();
    let a = bin(n + 1);
    while (f[i].k === 'op' && NIVEIS[n].includes(f[i].v)) { const t = f[i++]; a = no('bin', t.linha, { op: t.v, a, b: bin(n + 1) }); }
    return a;
  }
  function unario() {
    const t = f[i];
    if (ve('-') && f[i + 1].k === 'int' && f[i + 1].v === 2147483648) { i += 2; return no('lit', t.linha, { t: 'int', v: -2147483648 }); } // o menor int só existe com o sinal
    if (t.k === 'op' && (t.v === '-' || t.v === '!')) { i++; return no('un', t.linha, { op: t.v, a: unario() }); }
    if (t.k === 'op' && (t.v === '++' || t.v === '--')) { i++; return no('inc', t.linha, { d: t.v === '++' ? 1 : -1, pre: true, alvo: unario() }); }
    if (ve('(') && f[i + 1].k === 'nome' && ['int', 'double', 'char'].includes(f[i + 1].v) && f[i + 2].v === ')') { i += 3; return no('molde', t.linha, { t: f[i - 2].v, a: unario() }); }
    return sufixo(base());
  }
  function sufixo(a) {
    for (;;) {
      const t = f[i];
      if (come('.')) { const n = nome(); a = ve('(') ? no('metodo', t.linha, { obj: a, nome: n, args: args() }) : no('campo', t.linha, { obj: a, nome: n }); }
      else if (come('[')) { const x = expr(); pede(']'); a = no('indice', t.linha, { obj: a, x }); }
      else if (t.k === 'op' && (t.v === '++' || t.v === '--')) { i++; a = no('inc', t.linha, { d: t.v === '++' ? 1 : -1, pre: false, alvo: a }); }
      else return a;
    }
  }
  function args() { pede('('); const r = []; if (come(')')) return r; do r.push(expr()); while (come(',')); pede(')', 'Falta fechar o parêntese desta chamada.'); return r; }
  function chaves() { const l = f[i].linha; pede('{'); const r = []; while (!ve('}')) { r.push(expr()); if (!come(',')) break; } pede('}'); return no('chaves', l, { itens: r }); }
  function base() {
    const t = f[i];
    if (t.k === 'int') { i++; if (t.v > 2147483647) falha('Este número não cabe em um int.', t.linha); return no('lit', t.linha, { t: 'int', v: t.v }); }
    if (t.k === 'real') { i++; return no('lit', t.linha, { t: 'double', v: t.v }); }
    if (t.k === 'texto') { i++; return no('lit', t.linha, { t: 'String', v: t.v }); }
    if (t.k === 'char') { i++; return no('lit', t.linha, { t: 'char', v: t.v }); }
    if (come('(')) { const e = expr(); pede(')', 'Falta fechar um parêntese.'); return e; }
    if (ve('{')) return chaves();
    if (come('this')) return no('este', t.linha);
    if (come('true')) return no('lit', t.linha, { t: 'boolean', v: true });
    if (come('false')) return no('lit', t.linha, { t: 'boolean', v: false });
    if (come('null')) return no('lit', t.linha, { t: 'null', v: null });
    if (come('new')) {
      if (ve('(')) { args(); return no('novo', t.linha, { t: null }); }
      const ini = i; let tp = tipo();
      if (!tp) falha(`Não conheço ${f[i].v} neste curso.`, t.linha);
      if (ehVetor(tp)) return no('vetor', t.linha, { t: tp, itens: chaves().itens });
      if (come('[')) { const n = expr(); pede(']'); return no('vetor', t.linha, { t: tp + '[]', n }); }
      if (lang === 'java' && ['List', 'Map'].includes(f[ini].v)) falha(`${f[ini].v} é só o contrato. Crie com new ${f[ini].v === 'List' ? 'ArrayList' : 'HashMap'}<>().`, t.linha);
      const a = args();
      return no('novo', t.linha, { t: tp.endsWith('<>') ? null : tp, familia: tp.split('<')[0], args: a });
    }
    if (t.k === 'nome' && !RESERVADAS.has(t.v)) {
      i++;
      if (ve('(')) return no('chama', t.linha, { nome: t.v, args: args() });
      return no('var', t.linha, { nome: t.v });
    }
    if (t.k === 'nome' && ['bool', 'boolean'].includes(t.v)) falha(`Não esperava ${t.v} aqui.`, t.linha);
    return falha(t.k === 'fim' ? 'O código acabou antes da hora. Confira se falta fechar uma chave ou parêntese.' : `Não esperava ${t.v} aqui.`, t.linha);
  }

  /* comandos */
  function bloco() { const l = f[i].linha; pede('{', 'Falta abrir a chave {'); const r = []; while (!ve('}')) { if (f[i].k === 'fim') falha('Falta fechar uma chave }', l); r.push(comando()); } i++; return no('bloco', l, { itens: r }); }
  function variavel() {
    const l = f[i].linha, fixo = come('final') || come('const');
    const t = declara(); if (!t) return null;
    const itens = [];
    do { const n = nome(); itens.push({ nome: n, val: come('=') ? expr() : null }); } while (come(','));
    return no('decl', l, { t, itens, fixo });
  }
  function simples() {
    const v = variavel(); if (v) return v;
    const l = f[i].linha, e = expr();
    if (!['atrib', 'inc', 'metodo', 'chama'].includes(e.k)) falha('Esta linha calcula algo, mas não faz nada com o resultado.', l);
    return no('expr', l, { e });
  }
  function comando() {
    const t = f[i], l = t.linha;
    if (ve('{')) return bloco();
    if (come(';')) return no('bloco', l, { itens: [] });
    if (come('if')) { pede('(', 'A condição do if fica entre parênteses.'); const c = expr(); pede(')', 'Falta fechar o parêntese da condição.'); const a = comando(); return no('se', l, { c, a, b: come('else') ? comando() : null }); }
    if (come('while')) { pede('('); const c = expr(); pede(')'); return no('enquanto', l, { c, a: comando() }); }
    if (come('do')) { const a = comando(); pede('while'); pede('('); const c = expr(); pede(')'); pede(';'); return no('faca', l, { c, a }); }
    if (ve('for') || ve('foreach')) {
      const each = f[i++].v === 'foreach'; pede('(');
      if (each && lang === 'java') falha('Em Java, escreva for (tipo item : lista).', l);
      const ini = i, tp = declara();
      if (tp && (f[i + 1].v === ':' || f[i + 1].v === 'in')) {
        const n = nome(), sep = f[i++].v;
        if (lang === 'java' ? sep !== ':' : sep !== 'in' || !each) falha(lang === 'java' ? 'Em Java, use dois-pontos: for (tipo item : lista).' : 'Em C#, escreva foreach (tipo item in lista).', l);
        const e = expr(); pede(')'); return no('cada', l, { t: tp, nome: n, e, a: comando() });
      }
      if (each) falha('Escreva foreach (tipo item in lista).', l);
      i = ini;
      const a0 = ve(';') ? null : simples(); pede(';', 'Dentro do for, separe as três partes com ponto e vírgula.');
      const c = ve(';') ? null : expr(); pede(';', 'Dentro do for, separe as três partes com ponto e vírgula.');
      const passos = []; if (!ve(')')) do passos.push(simples()); while (come(','));
      pede(')'); return no('para', l, { ini: a0, c, passos, a: comando() });
    }
    if (come('return')) { const e = ve(';') ? null : expr(); pede(';'); return no('volta', l, { e }); }
    if (come('break')) { pede(';'); return no('para_ja', l); }
    if (come('continue')) { pede(';'); return no('segue', l); }
    if (come('throw')) { pede('new', 'Escreva throw new, o nome da exceção e a mensagem.'); const n = nome(), a = args(); pede(';'); return no('lanca', l, { nome: n, a }); }
    if (come('try')) {
      const a = bloco(), cs = [];
      while (come('catch')) {
        const k = { t: 'Exception', v: null, linha: f[i].linha };
        if (come('(')) { k.t = nome(); if (f[i].k === 'nome') k.v = nome(); pede(')'); if (lang === 'java' && !k.v) falha('No catch, dê um nome para a exceção, como e.', k.linha); } else if (lang === 'java') falha('O catch precisa dizer qual exceção trata, entre parênteses.', k.linha);
        k.corpo = bloco(); cs.push(k);
      }
      if (ve('finally')) falha('Este curso ainda não usa finally. Dá para resolver sem.', f[i].linha);
      if (!cs.length) falha('Depois do try, falta o catch.', l);
      return no('tenta', l, { a, cs });
    }
    if (ve('else')) falha('Este else está sem um if logo antes dele.', l);
    if (ve('catch')) falha('Este catch está sem um try logo antes dele.', l);
    if (['switch'].includes(t.v) && t.k === 'nome') falha(`Este curso ainda não usa ${t.v}. Dá para resolver sem.`, l);
    const s = simples(); pede(';'); return s;
  }

  function params() {
    const ps = []; pede('(');
    if (come(')')) return ps;
    do { const pt = declara(); if (!pt) falha('Cada parâmetro precisa de tipo e nome, como int idade.', f[i].linha); ps.push({ t: pt, nome: nome() }); } while (come(','));
    pede(')'); return ps;
  }
  function classe(l) {
    const n = nome(), c = { nome: n, campos: [], metodos: [], cons: null, linha: l };
    if (Object.hasOwn(NOMES[lang], n)) falha(`${n} já é um tipo da linguagem. Escolha outro nome.`, l);
    if (ve('extends') || ve('implements') || ve(':')) falha('Este curso ainda não usa herança.', l);
    pede('{', 'Falta abrir a chave { da classe.');
    while (!come('}')) {
      const li = f[i].linha; let priv = lang === 'cs', fixo = false;
      if (f[i].k === 'fim') falha('Falta fechar a chave } da classe.', l);
      for (;;) { if (come('public')) priv = false; else if (come('private')) priv = true; else if (come('final') || (lang === 'cs' && come('readonly'))) fixo = true; else if (ve('static')) falha('Neste curso, o que fica dentro da classe não leva static.', li); else break; }
      if (f[i].v === n && f[i + 1].v === '(') { i++; if (c.cons) falha('Neste curso, cada classe tem um construtor só.', li); c.cons = { t: 'void', nome: n, ps: params(), corpo: bloco(), linha: li, priv, cons: true }; continue; }
      const tp = declara(); if (!tp) falha(`Dentro da classe ficam campos, construtor e métodos. Não esperava ${f[i].v} aqui.`, li);
      const m = nome();
      if (ve('(')) c.metodos.push({ t: tp, nome: m, ps: params(), corpo: bloco(), linha: li, priv });
      else { if (tp === 'void' || tp === 'var') falha('Um campo precisa de um tipo, como int ou texto.', li); c.campos.push({ t: tp, nome: m, val: come('=') ? expr() : null, linha: li, priv, fixo }); pede(';'); }
    }
    return c;
  }

  const metodos = [], soltos = [], classes = [];
  while (f[i].k !== 'fim') {
    const ini = i, l = f[i].linha;
    while (['public', 'private', 'static', 'final'].some(come));
    if (come('class')) { classes.push(classe(l)); continue; }
    if (ve('import') || ve('using')) falha('Não precisa importar nada: o que o curso usa já está disponível.', l);
    if (ve('}')) falha('Há uma chave } sobrando.', l);
    const tp = declara();
    if (tp && f[i + 1].v === '(' && f[i + 1].k === 'op') {
      metodos.push({ t: tp, nome: nome(), ps: params(), corpo: bloco(), linha: l });
    } else {
      if (i !== ini && !tp) falha(`Não esperava ${f[i].v} aqui.`, l);
      i = ini; while (['public', 'private', 'static'].some(come)); soltos.push(comando());
    }
  }
  return { metodos, soltos, classes };
}

/* ---------- métodos prontos de cada linguagem ---------- */
const letra = c => String.fromCharCode(c), ehLetra = c => /\p{L}/u.test(letra(c)), ehDigito = c => c >= 48 && c <= 57;
function fatia(s, a, b, l) { if (a < 0 || b > s.length || a > b) quebra(`Posição fora do texto: ele tem ${s.length} caracteres.`, l, 'posicao'); return s.slice(a, b); }
function naPosicao(s, i, l) { if (i < 0 || i >= s.length) quebra(`Posição ${i} não existe: o texto vai de 0 a ${s.length - 1}.`, l, 'posicao'); return s.charCodeAt(i); }
function item(v, i, l) { if (v == null) quebra('A variável está nula (null).', l, 'nulo'); if (i < 0 || i >= v.length) quebra(`Posição ${i} não existe: há ${v.length} ${v.length === 1 ? 'item, na posição 0' : `itens, de 0 a ${v.length - 1}`}.`, l, 'posicao'); return v[i]; }
const LIMITE = 1e6; // tamanho máximo de um texto
const grande = l => quebra('O texto ficou grande demais.', l);
function inteiro(s, l, j) {
  const n = /^[+-]?\d+$/.test(j ? s : s?.trim()) ? Number(s) : NaN;
  if (Number.isNaN(n)) quebra(`"${s}" não é um número inteiro.`, l, 'formato');
  if (n > 2147483647 || n < -2147483648) quebra(`"${s}" não cabe em um int.`, l, j ? 'formato' : undefined);
  return n;
}
function troca(s, a, b, l) { if (s.length + (s.split(a).length - 1) * b.length > LIMITE) grande(l); return s.replaceAll(a, () => b); }
// Em Java, split recebe uma expressão regular e descarta os textos vazios do fim.
function divide(s, x, l) {
  let re; try { re = new RegExp(x, 'g'); } catch { quebra(`"${x}" não é um separador válido. Em Java, split recebe uma expressão regular.`, l); }
  const r = []; let i = 0;
  for (const m of s.matchAll(re)) { if (!m.index && !m[0]) continue; r.push(s.slice(i, m.index)); i = m.index + m[0].length; }
  if (!r.length) return [s];
  r.push(s.slice(i)); while (r.length && !r.at(-1)) r.pop();
  return r;
}
// O HashMap do Java não guarda a ordem de chegada: percorre as chaves pela posição do hash.
const DUPLO = new DataView(new ArrayBuffer(8));
function espalha(c) {
  let h = c;
  if (typeof c === 'string') { h = 0; for (let i = 0; i < c.length; i++) h = (Math.imul(h, 31) + c.charCodeAt(i)) | 0; }
  else if (typeof c === 'boolean') h = c ? 1231 : 1237;
  return h ^ (h >>> 16);
}
function emOrdem(m, k, j) {
  if (!j) return [...m];
  let casas = 16; while (m.size > casas * .75) casas *= 2;
  const casa = c => { if (k === 'double') { DUPLO.setFloat64(0, c); c = DUPLO.getInt32(0) ^ DUPLO.getInt32(4); } return espalha(c) & (casas - 1); };
  return [...m].sort((a, b) => casa(a[0]) - casa(b[0]));
}
const S = 'String', I = 'int', B = 'boolean', C = 'char', D = 'double';

function doObjeto(t, nome, lang, texto) { // lista de [parâmetros, retorno, função(obj, args, linha)]
  const j = lang === 'java';
  if (t === S) return {
    [j ? 'charAt' : '-']: [[[I], C, (s, [i], l) => naPosicao(s, i, l)]],
    [j ? 'length' : '-l']: [[[], I, s => s.length]],
    [j ? 'equals' : 'Equals']: [[[S], B, (s, [o]) => s === o]],
    equalsIgnoreCase: j && [[[S], B, (s, [o]) => s.toLowerCase() === o?.toLowerCase()]],
    isEmpty: j && [[[], B, s => !s.length]], isBlank: j && [[[], B, s => !s.trim()]],
    [j ? 'toUpperCase' : 'ToUpper']: [[[], S, s => s.toUpperCase()]], [j ? 'toLowerCase' : 'ToLower']: [[[], S, s => s.toLowerCase()]],
    [j ? 'trim' : 'Trim']: [[[], S, s => s.trim()]],
    [j ? 'substring' : 'Substring']: [[[I], S, (s, [a], l) => fatia(s, a, s.length, l)], [[I, I], S, (s, [a, b], l) => fatia(s, a, j ? b : a + b, l)]],
    [j ? 'contains' : 'Contains']: [[[S], B, (s, [o]) => s.includes(o)], ...(j ? [] : [[[C], B, (s, [c]) => s.includes(letra(c))]])],
    [j ? 'indexOf' : 'IndexOf']: [[[S], I, (s, [o]) => s.indexOf(o)], [[C], I, (s, [c]) => s.indexOf(letra(c))]],
    [j ? 'startsWith' : 'StartsWith']: [[[S], B, (s, [o]) => s.startsWith(o)]], [j ? 'endsWith' : 'EndsWith']: [[[S], B, (s, [o]) => s.endsWith(o)]],
    [j ? 'replace' : 'Replace']: [[[S, S], S, (s, [a, b], l) => troca(s, a, b ?? '', l)], [[C, C], S, (s, [a, b]) => s.replaceAll(letra(a), letra(b))]],
    [j ? 'split' : 'Split']: [[[S], S + '[]', (s, [x], l) => (j ? divide(s, x, l) : s.split(x))], ...(j ? [] : [[[C], S + '[]', (s, [x]) => s.split(letra(x))]])],
    repeat: j && [[[I], S, (s, [n], l) => { if (n < 0 || n * s.length > 1e6) quebra('Quantidade de repetições inválida.', l); return s.repeat(n); }]],
  }[nome];
  if (t === 'Exception') return { getMessage: j && [[[], S, e => e.msg]] }[nome];
  if (t === 'StringBuilder') return {
    [j ? 'append' : 'Append']: [S, C, I, D, B].map(x => [[x], t, (b, [v], l) => { b.s += texto(x)(v); if (b.s.length > LIMITE) grande(l); return b; }]),
    [j ? 'toString' : 'ToString']: [[[], S, b => b.s]], [j ? 'length' : '-']: [[[], I, b => b.s.length]],
    reverse: j && [[[], t, b => { b.s = [...b.s].reverse().join(''); return b; }]],
  }[nome];
  if (ehLista(t)) {
    const e = daLista(t), tem = [[[e], B, (v, [x]) => v.includes(x)]];
    return j ? {
      add: [[[e], B, (v, [x]) => { v.push(x); return true; }]], get: [[[I], e, (v, [i], l) => item(v, i, l)]], set: [[[I, e], e, (v, [i, x], l) => { const a = item(v, i, l); v[i] = x; return a; }]],
      size: [[[], I, v => v.length]], isEmpty: [[[], B, v => !v.length]], contains: tem,
    }[nome] : { Add: [[[e], 'void', (v, [x]) => { v.push(x); }]], Contains: tem, RemoveAt: [[[I], 'void', (v, [i], l) => { item(v, i, l); v.splice(i, 1); }]] }[nome];
  }
  if (ehMapa(t)) {
    const [k, x] = doMapa(t), tem = [[[k], B, (m, [c]) => m.has(c)]];
    return j ? {
      put: [[[k, x], x, (m, [c, v]) => { const a = m.get(c) ?? null; m.set(c, v); return a; }]],
      get: [[[k], x, (m, [c], l) => (m.has(c) ? m.get(c) : quebra(`A chave ${texto(k)(c)} não está no mapa. Confira antes com containsKey.`, l))]],
      getOrDefault: [[[k, x], x, (m, [c, v]) => (m.has(c) ? m.get(c) : v)]], containsKey: tem,
      size: [[[], I, m => m.size]], isEmpty: [[[], B, m => !m.size]], keySet: [[[], `List<${k}>`, m => emOrdem(m, k, j).map(p => p[0])]], values: [[[], `List<${x}>`, m => emOrdem(m, k, j).map(p => p[1])]],
    }[nome] : { ContainsKey: tem, GetValueOrDefault: [[[k, x], x, (m, [c, v]) => (m.has(c) ? m.get(c) : v)]],
      Add: [[[k, x], 'void', (m, [c, v], l) => { if (m.has(c)) quebra(`A chave ${texto(k)(c)} já existe. Use mapa[chave] = valor.`, l); m.set(c, v); }]] }[nome];
  }
}
function campoDe(t, nome, lang) {
  if (ehVetor(t) && nome === (lang === 'java' ? 'length' : 'Length')) return [I, v => v.length];
  if (lang === 'java') return null;
  if (t === 'Exception' && nome === 'Message') return [S, e => e.msg];
  if (t === S && nome === 'Length') return [I, s => s.length];
  if (t === 'StringBuilder' && nome === 'Length') return [I, b => b.s.length];
  if (ehLista(t) && nome === 'Count') return [I, v => v.length];
  if (ehMapa(t)) { const [k, x] = doMapa(t); return { Count: [I, m => m.size], Keys: [`List<${k}>`, m => [...m.keys()]], Values: [`List<${x}>`, m => [...m.values()]] }[nome]; }
  return null;
}
function daClasse(classe, nome, lang, texto) {
  const j = lang === 'java', n = j ? nome : nome[0].toLowerCase() + nome.slice(1);
  if (!j && nome[0] !== nome[0].toUpperCase()) return null;
  if (classe === 'Math') {
    const dois = g => [[[I, I], I, (_, [a, b]) => g(a, b)], [[D, D], D, (_, [a, b]) => g(a, b)]];
    return { max: dois(Math.max), min: dois(Math.min), abs: [[[I], I, (_, [a]) => Math.abs(a) | 0], [[D], D, (_, [a]) => Math.abs(a)]], sqrt: [[[D], D, (_, [a]) => Math.sqrt(a)]], pow: [[[D, D], D, (_, [a, b]) => a ** b]], floor: [[[D], D, (_, [a]) => Math.floor(a)]], [j ? 'ceil' : 'ceiling']: [[[D], D, (_, [a]) => Math.ceil(a)]], round: j && [[[D], I, (_, [a]) => Math.floor(a + .5)]] }[n];
  }
  if (classe === (j ? 'Character' : 'char')) return {
    isDigit: [[[C], B, (_, [c]) => ehDigito(c)]], isLetter: [[[C], B, (_, [c]) => ehLetra(c)]], isLetterOrDigit: [[[C], B, (_, [c]) => ehLetra(c) || ehDigito(c)]],
    [j ? 'isUpperCase' : 'isUpper']: [[[C], B, (_, [c]) => ehLetra(c) && letra(c) !== letra(c).toLowerCase()]], [j ? 'isLowerCase' : 'isLower']: [[[C], B, (_, [c]) => ehLetra(c) && letra(c) !== letra(c).toUpperCase()]],
    [j ? 'toUpperCase' : 'toUpper']: [[[C], C, (_, [c]) => letra(c).toUpperCase().charCodeAt(0)]], [j ? 'toLowerCase' : 'toLower']: [[[C], C, (_, [c]) => letra(c).toLowerCase().charCodeAt(0)]],
    [j ? 'getNumericValue' : '-']: [[[C], I, (_, [c]) => (ehDigito(c) ? c - 48 : -1)]],
  }[n];
  if (classe === (j ? 'Integer' : 'int') && n === (j ? 'parseInt' : 'parse')) return [[[S], I, (_, [s], l) => inteiro(s, l, j)]];
  if (j && classe === S && n === 'valueOf') return [C, I, D, B].map(x => [[x], S, (_, [v]) => texto(x)(v)]);
  if (!j && (classe === 'string' || classe === S) && n === 'isNullOrEmpty') return [[[S], B, (_, [s]) => !s]];
  return null;
}

/* ---------- checagem e execução ---------- */
export function compila(codigo, lang, limite = 2e6) {
  const { metodos, soltos, classes } = monta(codigo, lang), j = lang === 'java', tipos = new Map();
  const mostra = t => nomeTipo(t, lang), tabela = new Map();
  let passos = 0, fundo = 0, saida = [], ultima = 1;
  // criar vetores e textos grandes também gasta passos: sem isso, um laço com eles congelaria a página
  const tique = (l, custo = 1) => { ultima = l; if ((passos += custo) > limite) quebra('O programa não terminou. Confira se a repetição tem como acabar.', l, 'fatal'); };

  const real = v => {
    if (!Number.isFinite(v)) return Number.isNaN(v) ? 'NaN' : j ? (v > 0 ? 'Infinity' : '-Infinity') : v > 0 ? '∞' : '-∞';
    if (Object.is(v, -0)) return j ? '-0.0' : '-0';
    if (!j) { const [m, e] = v.toExponential().split('e'), n = Number(e); return v && (n >= 17 || n < -4) ? `${m}E${n < 0 ? '-' : '+'}${String(Math.abs(n)).padStart(2, '0')}` : String(v); }
    const a = Math.abs(v);
    if (a && (a >= 1e7 || a < 1e-3)) { let [m, e] = v.toExponential().split('e'); if (!m.includes('.')) m += '.0'; return `${m}E${Number(e)}`; }
    return Number.isInteger(v) ? v.toFixed(1) : String(v);
  };
  const texto = t => v => {
    if (v == null) return j ? 'null' : '';
    if (t === D) return real(v);
    if (t === C) return letra(v);
    if (t === B) return j ? String(v) : v ? 'True' : 'False';
    if (t === 'StringBuilder') return v.s;
    if (ehLista(t) && j) return `[${v.map(texto(daLista(t))).join(', ')}]`;
    if (ehMapa(t) && j) return `{${emOrdem(v, doMapa(t)[0], j).map(([a, b]) => `${texto(doMapa(t)[0])(a)}=${texto(doMapa(t)[1])(b)}`).join(', ')}}`;
    return String(v);
  };

  // texto(), com aviso para o que a linguagem não mostra de um jeito útil
  function escrito(t, l) {
    if (t.split(/[<>,[]/).some(x => tipos.has(x) || x === 'Exception')) falha('Um objeto inteiro não vira texto. Mostre um campo ou o resultado de um método.', l);
    if (ehVetor(t) || (!j && (ehLista(t) || ehMapa(t)))) falha('Mostrar tudo de uma vez não funciona aqui. Percorra os itens com uma repetição.', l);
    return texto(t);
  }
  function converte(e, para, linha) { // e = { t, f }
    const de = e.t;
    if (e.longo && para === I) falha('Em Java, Math.round devolve long, que não cabe em um int. Use (int) na frente.', linha);
    if (de === para || para === 'var') return e.f;
    if (de === 'null' && !PRIMITIVOS.has(para)) return e.f;
    if ((de === 'int' || de === 'char') && para === 'double') return e.f;
    if (de === 'char' && para === 'int') return e.f;
    if (de === 'void') falha('Este método não devolve nada, então não há valor para usar.', linha);
    const dica = de === 'double' && para === 'int' ? ' Para descartar a parte decimal, use (int).' : de === 'String' && para === 'char' ? " Um caractere usa aspas simples, como 'a'." : de === 'char' && para === 'String' ? ' Textos usam aspas duplas.' : '';
    return falha(`Aqui precisa ser ${mostra(para)}, mas o valor é ${mostra(de)}.${dica}`, linha);
  }
  const cabe = (de, para) => de === para || (de === 'null' && !PRIMITIVOS.has(para)) || (['int', 'char'].includes(de) && para === 'double') || (de === 'char' && para === 'int');
  function escolhe(opcoes, args, linha, nome) {
    const o = opcoes.find(([ps]) => ps.length === args.length && ps.every((p, i) => p === args[i].t)) || opcoes.find(([ps]) => ps.length === args.length && ps.every((p, i) => cabe(args[i].t, p)));
    if (o) return [o, args.map(a => a.f)];
    const ps = opcoes[0][0];
    return falha(`${nome} espera ${ps.length ? ps.map(mostra).join(', ') : 'nenhum valor'}, mas recebeu ${args.length ? args.map(a => mostra(a.t)).join(', ') : 'nada'}.`, linha);
  }
  const conta = (op, l) => ({
    '+': [(a, b) => (a + b) | 0, (a, b) => a + b], '-': [(a, b) => (a - b) | 0, (a, b) => a - b], '*': [Math.imul, (a, b) => a * b],
    '/': [(a, b) => (b === 0 ? quebra('Divisão por zero.', l, 'zero') : (a / b) | 0), (a, b) => a / b], '%': [(a, b) => (b === 0 ? quebra('Divisão por zero.', l, 'zero') : (a % b) | 0), (a, b) => a % b],
  }[op]);

  // Gravação: guarda a linha da vez e o valor das variáveis visíveis nela.
  let gravando = null;
  function valor(v, t, fundura = 0) {
    if (v == null) return 'null';
    if (t === S) return JSON.stringify(v);
    if (t === C) return `'${letra(v)}'`;
    if (t === 'Exception') return v.msg;
    if (t === 'StringBuilder') return texto(t) ? JSON.stringify(String(texto(t)(v))) : '';
    if (ehVetor(t) || ehLista(t)) return `[${v.map(x => valor(x, ehVetor(t) ? doVetor(t) : daLista(t), fundura + 1)).join(', ')}]`;
    if (ehMapa(t)) return `{${emOrdem(v, doMapa(t)[0], j).map(([a, b]) => `${valor(a, doMapa(t)[0])}: ${valor(b, doMapa(t)[1], fundura + 1)}`).join(', ')}}`;
    if (tipos.has(t)) return fundura > 1 ? t : `${t}(${[...tipos.get(t).mapa.values()].map(k => `${k.nome}: ${valor(v.c[k.nome], k.t, fundura + 1)}`).join(', ')})`;
    return t === B ? String(v) : texto(t)(v);
  }
  function anota(linha, q, vis, m) {
    if (!gravando) return;
    if (gravando.passos.length >= 400) { gravando.cortado = true; return; }
    const vars = vis.filter(([, v]) => q[v.i] !== undefined).map(([n, v]) => [n, valor(q[v.i], v.t)]);
    if (q.eu) for (const k of tipos.get(q.eu.tipo)?.mapa.values() || []) vars.push([`this.${k.nome}`, valor(q.eu.c[k.nome], k.t)]);
    gravando.passos.push({ linha, vars, saida: saida.join(''), metodo: m.nome === 'principal' ? '' : m.nome, nivel: fundo });
  }
  const semNulo = (v, l) => (v == null ? quebra('O objeto está nulo (null). Ele foi criado com new?', l, 'nulo') : v);
  function compilaMetodo(m, cls) {
    const escopos = [new Map()]; let vagas = 0;
    const acha = n => { for (let i = escopos.length - 1; i >= 0; i--) if (escopos[i].has(n)) return escopos[i].get(n); return null; };
    const nova = (n, t, l) => { if (acha(n)) falha(`A variável ${n} já existe. Para mudar o valor, tire o tipo.`, l); const v = { t, i: vagas++ }; escopos.at(-1).set(n, v); return v; };
    const visiveis = () => escopos.flatMap(e => [...e]);
    const dentro = g => { escopos.push(new Map()); const r = g(); escopos.pop(); return r; };

    const proprio = n => cls?.mapa.get(n);
    function campoDoObjeto(t, n, l) {
      const k = tipos.get(t).mapa.get(n); if (!k) falha(`${t} não tem o campo ${n}.${tipos.get(t).metodos.has(n) ? ' É um método: abra parênteses.' : ''}`, l);
      if (k.priv && cls?.nome !== t) falha(`${n} é private: só o código da classe ${t} pode usar.`, l);
      return k;
    }
    const podeMudar = (k, l) => { if (k.fixo && !(m.cons && proprio(k.nome) === k)) falha(`${k.nome} é ${j ? 'final' : 'readonly'}: só recebe valor no construtor.`, l); };
    function lugar(e) { // devolve { t, abre(q) -> { le, poe } }
      if (e.k === 'campo') {
        const o = expr(e.obj); if (!tipos.has(o.t)) falha('Só dá para mudar uma variável, um campo ou uma posição.', e.linha);
        const k = campoDoObjeto(o.t, e.nome, e.linha), n = e.nome; podeMudar(k, e.linha);
        return { t: k.t, abre: q => { const c = semNulo(o.f(q), e.linha).c; return { le: () => c[n], poe: x => (c[n] = x) }; } };
      }
      if (e.k === 'var' && !acha(e.nome) && proprio(e.nome)) { const k = proprio(e.nome), n = e.nome; podeMudar(k, e.linha); return { t: k.t, abre: q => ({ le: () => q.eu.c[n], poe: x => (q.eu.c[n] = x) }) }; }
      if (e.k === 'var') {
        const v = acha(e.nome); if (!v) falha(`Não encontrei a variável ${e.nome}.`, e.linha);
        const outro = `${e.nome} é ${j ? 'final' : 'const'}: não pode receber outro valor.`; if (v.fim && v.valor) falha(outro, e.linha);
        if (v.fixo) falha(`Em C#, a variável do foreach (${e.nome}) não pode receber outro valor.`, e.linha);
        return { t: v.t, abre: q => ({ le: () => lido(q, v, e), poe: x => { if (v.fim && q[v.i] !== undefined) quebra(outro, e.linha); return (q[v.i] = x); } }) };
      }
      if (e.k !== 'indice') falha('Só dá para mudar uma variável ou posição.', e.linha);
      const o = expr(e.obj), l = e.linha;
      if (ehMapa(o.t) && !j) { const [kt, vt] = doMapa(o.t), x = converte(expr(e.x), kt, l); return { t: vt, abre: q => { const m = o.f(q), k = x(q); return { le: () => (m.has(k) ? m.get(k) : quebra(`A chave ${texto(kt)(k)} não está no dicionário. Confira antes com ContainsKey.`, l)), poe: v => { m.set(k, v); return v; } }; } }; }
      const x = converte(expr(e.x), 'int', l);
      if (o.t === S) falha(j ? 'Em Java, use charAt(posição) para ler um caractere do texto.' : 'Um texto não pode ser alterado por posição.', l);
      const t = ehVetor(o.t) ? doVetor(o.t) : ehLista(o.t) && !j ? daLista(o.t) : falha(ehLista(o.t) ? 'Em Java, listas usam get(posição) e set(posição, valor).' : `${mostra(o.t)} não tem posições.`, l);
      return { t, abre: q => { const v = o.f(q), i = x(q); return { le: () => item(v, i, l), poe: n => { item(v, i, l); return (v[i] = n); } }; } };
    }
    const lido = (q, v, e) => { const x = q[v.i]; return x === undefined ? quebra(`${e.nome} ainda não recebeu nenhum valor.`, e.linha) : x; };

    function binario(e) {
      const { op, linha: l } = e, a = expr(e.a), b = expr(e.b);
      if (op === '&&' || op === '||') { const x = converte(a, B, l), y = converte(b, B, l); return { t: B, f: op === '&&' ? q => x(q) && y(q) : q => x(q) || y(q) }; }
      if (a.t === 'void' || b.t === 'void') falha('Este método não devolve nada, então não há valor para usar.', l);
      if (op === '==' || op === '!=') {
        if (a.t === S && b.t === S && j) falha('Em Java, compare textos com equals. O == pergunta se são o mesmo objeto.', l);
        if (!(numero(a.t) && numero(b.t)) && !cabe(a.t, b.t) && !cabe(b.t, a.t)) falha(`Não dá para comparar ${mostra(a.t)} com ${mostra(b.t)}.`, l);
        return { t: B, f: op === '==' ? q => a.f(q) === b.f(q) : q => a.f(q) !== b.f(q) };
      }
      if (op === '+' && (a.t === S || b.t === S)) { const x = escrito(a.t, l), y = escrito(b.t, l); return { t: S, f: q => junta(x(a.f(q)), y(b.f(q)), l) }; }
      if (!numero(a.t) || !numero(b.t)) falha(`Não dá para usar ${op} entre ${mostra(a.t)} e ${mostra(b.t)}.`, l);
      if ('<><=>='.includes(op)) return { t: B, f: { '<': q => a.f(q) < b.f(q), '>': q => a.f(q) > b.f(q), '<=': q => a.f(q) <= b.f(q), '>=': q => a.f(q) >= b.f(q) }[op] };
      const d = a.t === D || b.t === D, g = conta(op, l)[+d];
      return { t: d ? D : I, f: q => g(a.f(q), b.f(q)) };
    }
    const molda = (x, t) => (t === D ? x : Math.max(-2147483648, Math.min(2147483647, Math.trunc(x))) & (t === C ? 0xffff : -1));
    const junta = (a, b, l) => (a.length + b.length > LIMITE ? grande(l) : a + b);

    function expr(e, alvo) {
      const l = e.linha;
      switch (e.k) {
        case 'lit': return { t: e.t, f: () => e.v };
        case 'var': {
          const v = acha(e.nome); if (!v && proprio(e.nome)) { const n = e.nome; return { t: proprio(n).t, f: q => q.eu.c[n] }; }
          if (!v) falha(tabela.has(e.nome) || cls?.metodos.has(e.nome) ? `${e.nome} é um método. Para usar, abra parênteses.` : `Não encontrei a variável ${e.nome}. Confira a escrita e se ela foi criada antes.`, l);
          return { t: v.t, f: q => lido(q, v, e) };
        }
        case 'este': return cls ? { t: cls.nome, f: q => q.eu } : falha('this só existe dentro de uma classe.', l);
        case 'bin': return binario(e);
        case 'un': { const a = expr(e.a); if (e.op === '!') { const f = converte(a, B, l); return { t: B, f: q => !f(q) }; } if (!numero(a.t)) falha(`Não dá para usar - em ${mostra(a.t)}.`, l); return a.t === D ? { t: D, f: q => -a.f(q) } : { t: I, f: q => -a.f(q) | 0 }; }
        case 'cond': { const c = converte(expr(e.c), B, l), a = expr(e.a, alvo), b = expr(e.b, alvo), t = cabe(a.t, b.t) ? b.t : cabe(b.t, a.t) ? a.t : falha('Os dois lados do ? : precisam ter o mesmo tipo.', l); return { t, f: q => (c(q) ? a.f(q) : b.f(q)) }; }
        case 'molde': { const a = expr(e.a); if (!numero(a.t)) falha(`Não dá para transformar ${mostra(a.t)} em ${e.t} assim.`, l); return { t: e.t, f: q => molda(a.f(q), e.t) }; }
        case 'indice': {
          const o = expr(e.obj);
          if (o.t === S && !j) { const x = converte(expr(e.x), I, l); return { t: C, f: q => naPosicao(o.f(q), x(q), l) }; }
          const g = lugar(e); return { t: g.t, f: q => g.abre(q).le() };
        }
        case 'atrib': {
          const g = lugar(e.alvo);
          if (!e.op) { const v = converte(expr(e.val, g.t), g.t, l); return { t: g.t, f: q => { const x = g.abre(q); return x.poe(v(q)); } }; }
          const v = expr(e.val);
          if (g.t === S && e.op === '+') { const y = escrito(v.t, l); return { t: S, f: q => { const x = g.abre(q); return x.poe(junta(texto(S)(x.le()), y(v.f(q)), l)); } }; }
          if (!numero(g.t) || !numero(v.t)) falha(`Não dá para usar ${e.op}= entre ${mostra(g.t)} e ${mostra(v.t)}.`, l);
          if (!j && g.t !== D && v.t === D) converte(v, I, l);
          const d = g.t === D || v.t === D, h = conta(e.op, l)[+d];
          return { t: g.t, f: q => { const x = g.abre(q), r = h(x.le(), v.f(q)); return x.poe(molda(r, g.t)); } };
        }
        case 'inc': { const g = lugar(e.alvo); if (!numero(g.t)) falha(`Não dá para somar 1 em ${mostra(g.t)}.`, l); return { t: g.t, f: q => { const x = g.abre(q), a = x.le(), b = g.t === D ? a + e.d : g.t === C ? (a + e.d) & 0xffff : (a + e.d) | 0; x.poe(b); return e.pre ? b : a; } }; }
        case 'chaves': { if (!alvo || !ehVetor(alvo)) falha('Use chaves só para criar um vetor, como int[] notas = {7, 9}.', l); return expr({ ...e, k: 'vetor', t: alvo }); }
        case 'vetor': {
          const t = doVetor(e.t);
          if (e.n) { const n = converte(expr(e.n), I, l), z = t === B ? false : numero(t) ? 0 : null; return { t: e.t, f: q => { const k = n(q); if (k < 0 || k > 1e6) quebra('Tamanho de vetor inválido.', l); tique(l, k / 100); return Array(k).fill(z); } }; }
          const fs = e.itens.map(x => converte(expr(x, t), t, x.linha)); return { t: e.t, f: q => fs.map(f => f(q)) };
        }
        case 'novo': {
          const t = e.t || alvo; if (!t || t === 'var' || (e.familia && !t.startsWith(e.familia))) falha('Diga o tipo do que está criando.', l);
          if (tipos.has(t)) {
            const c = tipos.get(t); if (c.cons?.priv && cls !== c) falha(`O construtor de ${t} precisa ser public.`, l);
            const [, fs] = escolhe([[(c.cons?.ps || []).map(p => p.t)]], (e.args || []).map(a => expr(a)), l, `new ${t}`);
            return { t, f: q => { const as = fs.map(f => f(q)), eu = { c: Object.create(null), tipo: t }; for (const k of c.campos) eu.c[k.nome] = k.t === B ? false : numero(k.t) ? 0 : null; executa(c.inicio, [], l, eu); if (c.cons) executa(c.cons, as, l, eu); return eu; } };
          }
          if (e.args?.length) falha('Neste curso, crie vazio e adicione depois.', l);
          if (ehLista(t)) return { t, f: () => [] }; if (ehMapa(t)) return { t, f: () => new Map() }; if (t === 'StringBuilder') return { t, f: () => ({ s: '' }) };
          return falha(`Não dá para criar ${mostra(t)} com new.`, l);
        }
        case 'campo': {
          const o = expr(e.obj);
          if (tipos.has(o.t)) { const k = campoDoObjeto(o.t, e.nome, l), n = e.nome; return { t: k.t, f: q => semNulo(o.f(q), l).c[n] }; }
          const c = campoDe(o.t, e.nome, lang);
          if (!Array.isArray(c)) falha(e.nome.toLowerCase() === 'length' ? (j ? 'Em Java, texto usa length() com parênteses e lista usa size().' : 'Em C#, texto e vetor usam Length; lista usa Count.') : `${mostra(o.t)} não tem ${e.nome}.`, l);
          return { t: c[0], f: q => { const v = o.f(q); return v == null ? quebra('A variável está nula (null).', l, 'nulo') : c[1](v); } };
        }
        case 'chama': {
          const meu = cls?.metodos.get(e.nome);
          if (meu) { const [, fs] = escolhe([[meu.ps.map(p => p.t)]], e.args.map(a => expr(a)), l, e.nome); return { t: meu.t, f: q => executa(meu, fs.map(f => f(q)), l, q.eu) }; }
          const m2 = tabela.get(e.nome); if (!m2) { const perto = [...tabela.keys()].find(k => k.toLowerCase() === e.nome.toLowerCase()); falha(`Não encontrei o método ${e.nome}.${perto ? ` Quis dizer ${perto}? Maiúsculas fazem diferença.` : ''}`, l); }
          const [, fs] = escolhe([[m2.ps.map(p => p.t), m2.t]], e.args.map(a => expr(a)), l, e.nome);
          return { t: m2.t, f: q => executa(m2, fs.map(f => f(q)), l) };
        }
        case 'metodo': return metodo(e);
        default: return falha('Não entendi esta linha.', l);
      }
    }
    function metodo(e) {
      const l = e.linha, o = e.obj, args = () => e.args.map(a => expr(a));
      const caminho = o.k === 'campo' && o.obj.k === 'var' ? `${o.obj.nome}.${o.nome}` : null;
      const imprime = j ? caminho === 'System.out' && ['println', 'print'].includes(e.nome) : o.k === 'var' && o.nome === 'Console' && ['WriteLine', 'Write'].includes(e.nome);
      if (imprime) {
        const a = args(), fim = /ln$|Line$/.test(e.nome) ? '\n' : ''; if (a.length > 1) falha(`${e.nome} recebe um valor só. Junte com +.`, l);
        if (a[0]?.t === 'void') falha('Este método não devolve nada para mostrar.', l);
        const mostrar = a[0] && escrito(a[0].t, l);
        return { t: 'void', f: q => { if (saida.length > 2000) quebra('O programa escreveu linhas demais.', l, 'fatal'); saida.push((a[0] ? mostrar(a[0].f(q)) : '') + fim); } };
      }
      if (o.k === 'var' && !acha(o.nome) && !proprio(o.nome)) {
        const op = daClasse(o.nome, e.nome, lang, texto);
        if (Array.isArray(op)) { const [[, t, g], fs] = escolhe(op, args(), l, `${o.nome}.${e.nome}`); return { t, f: q => g(null, fs.map(f => f(q)), l), longo: j && o.nome === 'Math' && e.nome === 'round' }; }
        if (tipos.has(o.nome)) falha(`${o.nome} é uma classe. Crie um objeto com new ${o.nome}(...) e use a variável.`, l);
        if (/^\p{Lu}/u.test(o.nome) || ['char', 'int', 'string'].includes(o.nome)) falha(`Não conheço ${o.nome}.${e.nome} neste curso. Confira a escrita.`, l);
      }
      const a = expr(o);
      if (tipos.has(a.t)) {
        const m2 = tipos.get(a.t).metodos.get(e.nome); if (!m2) falha(`${a.t} não tem o método ${e.nome}.`, l);
        if (m2.priv && cls?.nome !== a.t) falha(`${e.nome} é private: só o código da classe ${a.t} pode usar.`, l);
        const [, fs] = escolhe([[m2.ps.map(p => p.t)]], args(), l, e.nome);
        return { t: m2.t, f: q => { const v = semNulo(a.f(q), l); return executa(m2, fs.map(f => f(q)), l, v); } };
      }
      if (!j && e.nome === 'ToString' && !e.args.length) { const y = escrito(a.t, l); return { t: S, f: q => y(a.f(q)) }; }
      const op = !e.nome.startsWith('-') && doObjeto(a.t, e.nome, lang, texto);
      if (!Array.isArray(op)) falha(`${mostra(a.t)} não tem o método ${e.nome}.`, l);
      const [[, t, g], fs] = escolhe(op, args(), l, e.nome);
      return { t, f: q => { const v = a.f(q); return v == null ? quebra('A variável está nula (null).', l, 'nulo') : pronto(g, v, fs.map(f => f(q)), l, a.t === S && !/^(equals|Replace$)/i.test(e.nome)); } };
    }
    // método pronto da linguagem: texto nulo quebra, como na linguagem, e resultado grande gasta passos
    function pronto(g, v, args, l, exige) {
      if (exige && args.includes(null)) quebra('O valor entre parênteses está nulo (null).', l, 'nulo');
      const r = g(v, args, l); if (r?.length > 100) tique(l, r.length / 100);
      return r;
    }

    /* comandos devolvem 0 (segue), 1 (break), 2 (continue) ou 3 (return) */
    let laco = 0;
    const emLaco = g => { laco++; const r = g(); laco--; return r; };
    function bloco(itens) { return dentro(() => { const fs = itens.map((c, i) => { if (j && i && (!segue(itens[i - 1]) || ['para_ja', 'segue'].includes(itens[i - 1].k))) falha('O programa nunca chega a esta linha. O Java não aceita código assim.', c.linha); return cmd(c); }), f = q => { for (let i = 0; i < fs.length; i++) { const r = fs[i](q); if (r) return r; } return 0; }; f.vis = visiveis(); return f; }); }
    const corpo = c => dentro(() => { if (c.k === 'decl') falha('Coloque chaves { } em volta desta linha.', c.linha); return cmd(c); });
    const gira = (c, a, passo, l, depois, vis = visiveis()) => q => { let primeiro = depois; for (;;) { tique(l); if (!primeiro) anota(l, q, vis, m); if (!primeiro && !c(q)) return 0; primeiro = false; const r = a(q); if (r === 1) return 0; if (r === 3) return 3; passo?.(q); } };
    function cmd(c) {
      const vis = visiveis(), f = comando(c);
      return ['bloco', 'enquanto', 'para', 'cada', 'faca'].includes(c.k) ? f : q => { anota(c.linha, q, vis, m); return f(q); };
    }
    function comando(c) {
      const l = c.linha;
      switch (c.k) {
        case 'bloco': return bloco(c.itens);
        case 'decl': {
          const fs = c.itens.map(d => {
            if (c.t === 'void') falha('Uma variável não pode ser void.', l);
            if (!d.val) { if (c.t === 'var') falha('Com var, é preciso dar um valor na mesma linha.', l); if (c.fixo && !j) falha('Um const precisa receber o valor na mesma linha.', l); const v = nova(d.nome, c.t, l); v.fim = c.fixo; return q => { q[v.i] = undefined; }; }
            const e = expr(d.val, c.t === 'var' ? undefined : c.t), g = converte(e, c.t, l);
            if (c.t === 'var' && (e.t === 'null' || e.t === 'void')) falha('Com var, o valor precisa ter um tipo.', l);
            const v = nova(d.nome, c.t === 'var' ? e.t : c.t, l); v.fim = c.fixo; v.valor = true; return q => { q[v.i] = g(q); };
          });
          return q => { for (const g of fs) g(q); return 0; };
        }
        case 'expr': { const e = expr(c.e); return q => { e.f(q); return 0; }; }
        case 'se': { if (c.c.k === 'atrib') falha('Para comparar, use ==. Um = sozinho guarda valor.', l); const x = converte(expr(c.c), B, l), a = corpo(c.a), b = c.b && corpo(c.b); return q => (x(q) ? a(q) : b ? b(q) : 0); }
        case 'enquanto': { const x = converte(expr(c.c), B, l); return gira(x, emLaco(() => corpo(c.a)), null, l); }
        case 'faca': { const a = emLaco(() => corpo(c.a)), x = converte(expr(c.c), B, l); return gira(x, a, null, l, true); }
        case 'para': return dentro(() => { const i = c.ini && comando(c.ini), x = c.c ? converte(expr(c.c), B, l) : () => true, ps = c.passos.map(comando), a = emLaco(() => corpo(c.a)), g = gira(x, a, q => ps.forEach(p => p(q)), l); return q => { i?.(q); return g(q); }; });
        case 'cada': {
          const o = expr(c.e), t = o.t === S && !j ? C : ehVetor(o.t) ? doVetor(o.t) : ehLista(o.t) ? daLista(o.t) : falha(o.t === S ? 'Em Java, percorra o texto com texto.toCharArray() ou por posição, com charAt.' : `Não dá para percorrer ${mostra(o.t)}.`, l);
          if (c.t !== 'var') converte({ t, f: null }, c.t, l);
          return dentro(() => {
            const v = nova(c.nome, c.t === 'var' ? t : c.t, l); v.fixo = !j; const vis = visiveis(), a = emLaco(() => corpo(c.a));
            return q => { const xs = o.f(q); if (xs == null) quebra('A lista está nula (null).', l); const n = xs.length; for (let i = 0; i < xs.length; i++) { tique(l); q[v.i] = o.t === S ? xs.charCodeAt(i) : xs[i]; anota(l, q, vis, m); const r = a(q); if (r === 1) break; if (r === 3) return 3; if (xs.length !== n) quebra('A lista mudou de tamanho enquanto era percorrida.', l); } return 0; };
          });
        }
        case 'volta': {
          if (m.t === 'void') { if (c.e) falha('Este método é void, então não devolve valor.', l); return () => 3; }
          if (!c.e) falha(`Este método precisa devolver ${mostra(m.t)}.`, l);
          const g = converte(expr(c.e, m.t), m.t, l); return q => { q.r = g(q); return 3; };
        }
        case 'lanca': {
          if (!Object.hasOwn(EXCECOES[lang], c.nome)) falha(`Não conheço a exceção ${c.nome} neste curso.`, l);
          if (j && c.nome === 'Exception') falha('Em Java, Exception obriga a declarar throws. Use IllegalArgumentException ou IllegalStateException.', l);
          if (c.a.length > 1) falha('A exceção recebe só a mensagem.', l);
          const g = c.a[0] ? converte(expr(c.a[0]), S, l) : () => c.nome;
          return q => { const msg = g(q), x = new ErroDeCodigo(`${c.nome}: ${msg}`, l, true); x.exc = c.nome; x.msg = msg; throw x; };
        }
        case 'tenta': {
          const filha = (n, de) => { for (; n; n = EXCECOES[lang][n]) if (n === de) return true; return false; };
          c.cs.forEach((k, i) => { const antes = c.cs.slice(0, i).find(x => filha(k.t, x.t)); if (antes) falha(`Este catch nunca é usado: o de ${antes.t}, acima, já trata ${k.t}. Deixe o mais específico primeiro.`, k.linha); });
          const a = cmd(c.a), cs = c.cs.map(k => { if (!Object.hasOwn(EXCECOES[lang], k.t)) falha(`Não conheço a exceção ${k.t} neste curso.`, k.linha); return dentro(() => { const v = k.v && nova(k.v, 'Exception', k.linha); return { t: k.t, v, f: cmd(k.corpo) }; }); });
          return q => {
            const antes = fundo;
            try { return a(q); } catch (x) {
              if (!(x instanceof ErroDeCodigo) || !x.rodando || x.tipo === 'fatal') throw x;
              const mae = EXCECOES[lang]; let n = x.exc || FALHAS[lang][x.tipo] || (j ? 'RuntimeException' : 'Exception'), k;
              for (; n && !k; n = mae[n]) k = cs.find(y => y.t === n);
              if (!k) throw x;
              fundo = antes; if (k.v) q[k.v.i] = { msg: x.msg ?? x.message };
              return k.f(q);
            }
          };
        }
        case 'para_ja': if (!laco) falha('break só funciona dentro de uma repetição.', l); return () => 1;
        case 'segue': if (!laco) falha('continue só funciona dentro de uma repetição.', l); return () => 2;
        default: return falha('Não entendi esta linha.', l);
      }
    }
    m.ps.forEach(p => nova(p.nome, p.t, m.linha));
    m.f = bloco(m.corpo.itens);
    if (m.t !== 'void' && segue(m.corpo)) falha(`Nem todo caminho de ${m.nome} devolve um valor. Falta um return.`, m.linha);
  }
  const sempre = c => !c || (c.k === 'lit' && c.v === true);
  const temSaida = (c, k) => !!c && (c.k === k || (c.k === 'bloco' && c.itens.some(x => temSaida(x, k))) || (c.k === 'se' && (temSaida(c.a, k) || temSaida(c.b, k))) || (c.k === 'tenta' && (temSaida(c.a, k) || c.cs.some(x => temSaida(x.corpo, k)))));
  const temBreak = c => temSaida(c, 'para_ja');
  function segue(c) { // o comando pode terminar sem return?
    if (c.k === 'volta' || c.k === 'lanca') return false;
    if (c.k === 'tenta') return segue(c.a) || c.cs.some(k => segue(k.corpo));
    if (c.k === 'bloco') return c.itens.every(segue);
    if (c.k === 'se') return !c.b || segue(c.a) || segue(c.b);
    if (c.k === 'enquanto' || c.k === 'para') return !sempre(c.c) || temBreak(c.a);
    if (c.k === 'faca') return temBreak(c.a) || (!sempre(c.c) && (segue(c.a) || temSaida(c.a, 'segue')));
    return true;
  }
  function executa(m, args, l, eu) {
    tique(l);
    if (++fundo > 800) { fundo = 0; quebra(`${m.nome} chamou a si mesmo sem parar: passou de 800 chamadas, o limite deste curso.`, l, 'fatal'); }
    const q = [...args]; q.r = undefined; q.eu = eu; m.f(q); if (m === principal) anota(0, q, m.f.vis, m); fundo--; return q.r;
  }

  for (const m of metodos) { if (tabela.has(m.nome)) falha(`O método ${m.nome} aparece duas vezes.`, m.linha); tabela.set(m.nome, m); }
  const principal = { t: 'void', nome: 'principal', ps: [], corpo: { k: 'bloco', itens: soltos, linha: 1 }, linha: 1 };
  for (const c of classes) {
    if (tipos.has(c.nome)) falha(`A classe ${c.nome} aparece duas vezes.`, c.linha);
    c.mapa = new Map(c.campos.map(k => [k.nome, k])); const ms = c.metodos; c.metodos = new Map(ms.map(m => [m.nome, m]));
    if (c.mapa.size < c.campos.length || c.metodos.size < ms.length) falha(`Há um campo ou método repetido em ${c.nome}.`, c.linha);
    if (!j) for (const m of ms) if (c.mapa.has(m.nome) || m.nome === c.nome) falha(`Em C#, ${m.nome} não pode ter o mesmo nome de um campo ou da classe.`, m.linha);
    c.inicio = { t: 'void', nome: c.nome, ps: [], linha: c.linha, cons: true, corpo: { k: 'bloco', linha: c.linha, itens: c.campos.filter(k => k.val).map(k => ({ k: 'expr', linha: k.linha, e: { k: 'atrib', linha: k.linha, op: '', alvo: { k: 'var', nome: k.nome, linha: k.linha }, val: k.val } })) } };
    tipos.set(c.nome, c);
  }
  for (const c of classes) [c.inicio, c.cons, ...c.metodos.values()].forEach(m => m && compilaMetodo(m, c));
  [...metodos, principal].forEach(m => compilaMetodo(m));

  const entra = (v, t) => (t === C ? v.charCodeAt(0) : ehVetor(t) ? v.map(x => entra(x, doVetor(t))) : ehLista(t) ? v.map(x => entra(x, daLista(t))) : v);
  const sai = (v, t) => (v == null ? null : t === C ? letra(v) : ehVetor(t) ? v.map(x => sai(x, doVetor(t))) : ehLista(t) ? v.map(x => sai(x, daLista(t))) : ehMapa(t) ? Object.fromEntries([...v].map(([a, b]) => [sai(a, doMapa(t)[0]), sai(b, doMapa(t)[1])])) : v);
  const zera = () => { passos = fundo = 0; saida = []; };
  // o navegador também tem limites de pilha e de memória: eles viram um erro explicado, e não uma tela muda
  const protege = g => { try { return g(); } catch (e) { if (!(e instanceof RangeError)) throw e; return quebra(/stack/i.test(e.message) ? 'O programa chamou métodos demais, um dentro do outro. Confira se a repetição tem como parar.' : 'O programa usou memória demais.', ultima, 'fatal'); } };
  return {
    // grava(() => prog.roda()) devolve os passos, o que foi mostrado e o erro, se houve
    grava(acao) {
      gravando = { passos: [], cortado: false }; let erro = null;
      try { acao(); } catch (e) { if (!(e instanceof ErroDeCodigo)) throw e; erro = e; }
      const g = gravando; gravando = null; return { ...g, erro: g.cortado ? null : erro };
    },
    metodos: metodos.map(m => ({ nome: m.nome, t: m.t, ps: m.ps })),
    roda() { zera(); try { protege(() => executa(principal, [], 1)); } catch (e) { e.saida = saida.join(''); throw e; } return saida.join(''); },
    chama(nome, args, ps, t) {
      const m = tabela.get(nome);
      if (!m) falha(`Os testes procuram o método ${nome}, e ele não está no código. Mantenha esse nome.`, 1);
      if (m.ps.length !== ps.length || m.ps.some((p, i) => p.t !== ps[i]) || m.t !== t) falha(`Mantenha a primeira linha de ${nome} como estava: ela recebe ${ps.map(mostra).join(', ')} e devolve ${mostra(t)}.`, m.linha);
      zera(); const v = sai(protege(() => executa(m, args.map((a, i) => entra(a, ps[i])), m.linha)), t);
      return { valor: v, saida: saida.join('') };
    },
  };
}
