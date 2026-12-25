export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

const PALAVRAS = {
  java: 'char var break continue public private protected static final class record interface new return if else for while try catch throw throws void int long double boolean null true false this import extends implements',
  cs: 'char break continue switch case default virtual override enum public private protected static readonly const class record interface new return if else foreach for while try catch throw async await void int long decimal double bool string var null true false this using out get set is in',
  js: 'const let var function return if else for of new null true false',
  sh: 'if then else fi for in do done case esac exit set',
};
const REGRAS = {
  java: /(?<c>\/\/.*)|(?<s>"(?:\\.|[^"\\])*")|(?<n>\b\d[\d.]*m?\b)|(?<a>@\w+)|(?<w>\b[A-Za-z_]\w*\b)/g,
  cs: /(?<c>\/\/.*)|(?<s>\$?"(?:\\.|[^"\\])*")|(?<n>\b\d[\d.]*m?\b)|(?<a>^\s*\[\w+)|(?<w>\b[A-Za-z_]\w*\b)/g,
  js: /(?<c>\/\/.*)|(?<s>'[^']*'|"[^"]*")|(?<n>\b\d+\b)|(?<a>@\w+)|(?<w>\b[A-Za-z_]\w*\b)/g,
  sh: /(?<c>(?:^|\s)#.*)|(?<s>"(?:\\.|[^"\\])*"|'[^']*')|(?<a>\$\{?\w+\}?)|(?<n>\b\d+\b)|(?<w>\b[A-Za-z_]\w*\b)/g,
  yaml: /(?<c>#.*)|(?<s>"[^"]*")|(?<a>[\w.-]+(?=:(?:\s|$)))|(?<n>\b\d[\w.]*\b)|(?<w>\btrue\b|\bfalse\b)/g,
};
const CHAVES = Object.fromEntries(Object.entries(PALAVRAS).map(([k, v]) => [k, new Set(v.split(' '))]));

export function pinta(linha, lang) {
  const re = REGRAS[lang];
  if (!re) return esc(linha);
  let saida = '', i = 0;
  for (const m of linha.matchAll(re)) {
    const g = m.groups, w = g.w;
    const classe = g.c ? 'c' : g.s ? 's' : g.n ? 'n' : g.a ? 'a' : !CHAVES[lang] || CHAVES[lang].has(w) ? 'k' : /^[A-Z]/.test(w) ? 't' : '';
    saida += esc(linha.slice(i, m.index)) + (classe ? `<i class="${classe}">${esc(m[0])}</i>` : esc(m[0]));
    i = m.index + m[0].length;
  }
  return saida + esc(linha.slice(i));
}
export const bloco = (texto, lang) => `<pre class="cod" tabindex="0">${texto.split('\n').map(l => `<span>${pinta(l, lang) || ' '}</span>`).join('')}</pre>`;
