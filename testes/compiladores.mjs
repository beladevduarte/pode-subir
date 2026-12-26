// Confere o motor do curso com os compiladores oficiais: gera um programa com todos os exemplos,
// previsões, soluções e rodadas de treino, executa e compara com a saída do motor.
// Uso: node testes/compiladores.mjs java   ou   node testes/compiladores.mjs cs
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { compila, nomeTipo } from '../fonte/programar/motor.js';
import { AULAS, EXERCICIOS } from '../fonte/programar/aulas.js';
import { MODELOS } from '../fonte/programar/treino.js';
import { paraCs } from '../fonte/programar/traduz.js';
import { REGRAS } from './regras.js';

const lang = process.argv[2], j = lang === 'java';
if (!['java', 'cs'].includes(lang)) throw Error('Diga java ou cs');
const mostra = j ? 'System.out.println' : 'Console.WriteLine';
const tira = v => (v.startsWith('List<') ? v.slice(5, -1) : v.slice(0, -2));
function literal(v, t) {
  if (t === 'char') return `'${v}'`;
  if (t === 'String') return JSON.stringify(v);
  if (t.endsWith('[]')) return `new ${nomeTipo(t, lang)}{${v.map(x => literal(x, tira(t))).join(', ')}}`;
  return String(v);
}
// listas e mapas viram texto igual nas duas linguagens, com chaves em ordem
const texto = (v, t) => (t.startsWith('List<') || t.endsWith('[]') ? v.join(',') : t.startsWith('Map<') ? Object.entries(v).map(([a, b]) => `${a}=${b}`).sort().join(',') : null);
const embrulha = (x, t) => (t.endsWith('[]') ? (j ? `Arrays.stream(${x}).mapToObj(String::valueOf).collect(Collectors.joining(","))` : `string.Join(",", ${x})`) : t.startsWith('List<') ? (j ? `juntaLista(${x})` : `string.Join(",", ${x})`) : t.startsWith('Map<') ? (j ? `juntaMapa(${x})` : `string.Join(",", ${x}.Select(p => p.Key + "=" + p.Value).OrderBy(s => s, StringComparer.Ordinal))`) : x);

const programas = [];
const programa = (nome, codigo) => programas.push({ nome, codigo, esperado: compila(codigo, lang).roda() });
for (const [nome, codigo] of REGRAS[lang]) programa(`regra: ${nome}`, codigo);
for (const a of AULAS) programa(`exemplo ${a.n}`, a.exemplo[lang]);
for (const e of EXERCICIOS) {
  if (e.tipo === 'preveja') { programa(e.id, e.cod[lang]); continue; }
  // código inicial e solução, com os mesmos argumentos dos testes
  for (const [qual, codigo] of [['solução', e.sol[lang]], ['código inicial', (e.ini || e.cod)?.[lang]]]) {
    if (!codigo) continue;
    const completo = e.apoio ? `${codigo}\n\n${e.apoio[lang]}` : codigo;
    const m = compila(completo, lang);
    // o código com defeito pode quebrar de propósito: aí não há saída para comparar
    if (qual !== 'solução') try { e.testes.forEach(([args]) => m.chama(e.fn[lang], args, e.ps, e.t0)); } catch { continue; }
    const chamadas = e.testes.map(([args]) => `${mostra}(${embrulha(`${e.fn[lang]}(${args.map((x, i) => literal(x, e.ps[i])).join(', ')})`, e.t0)});`);
    const esperado = e.testes.map(([args]) => {
      const { valor } = m.chama(e.fn[lang], args, e.ps, e.t0), t = texto(valor, e.t0);
      return t ?? (e.t0 === 'boolean' && !j ? (valor ? 'True' : 'False') : e.t0 === 'double' && j && Number.isInteger(valor) ? valor.toFixed(1) : String(valor));
    }).join('\n') + '\n';
    programas.push({ nome: `${e.id} ${qual}`, codigo: `${completo}\n\n${chamadas.join('\n')}`, esperado });
  }
}
MODELOS.forEach((m, i) => { for (let k = 0; k < 6; k++) { const c = m(); programa(`treino ${i}.${k}`, j ? c : paraCs(c)); } });

const classes = programas.map((p, i) => {
  const metodos = []; const resto = p.codigo.replace(/^(?:static|class) [\s\S]*?^}\n?/gm, x => { metodos.push(j ? x.replace(/^class /, 'static class ') : x); return ''; });
  return `static class P${i} {\n${metodos.join('\n')}\n${j ? 'static void principal()' : 'public static void Principal()'} {\n${resto}\n}\n}`;
});
const chama = programas.map((_, i) => `${mostra}("#${i}");\n${j ? `P${i}.principal();` : `P${i}.Principal();`}`).join('\n');
const pasta = mkdtempSync(join(tmpdir(), 'pode-subir-'));
let saida;
try {
  if (j) {
    writeFileSync(join(pasta, 'Todos.java'), `import java.util.*;\nimport java.util.stream.*;\npublic class Todos {
static String juntaLista(List<?> l) { return l.stream().map(String::valueOf).collect(Collectors.joining(",")); }
static String juntaMapa(Map<?, ?> m) { return m.entrySet().stream().map(e -> e.getKey() + "=" + e.getValue()).sorted().collect(Collectors.joining(",")); }
${classes.join('\n')}\npublic static void main(String[] a) {\n${chama}\n}\n}`);
    execFileSync('javac', ['-encoding', 'UTF-8', '-d', pasta, join(pasta, 'Todos.java')], { stdio: 'inherit' });
    saida = execFileSync('java', ['-Dfile.encoding=UTF-8', '-Dstdout.encoding=UTF-8', '-cp', pasta, 'Todos'], { encoding: 'utf8' });
  } else {
    writeFileSync(join(pasta, 'global.json'), '{"sdk":{"version":"8.0.100","rollForward":"latestFeature"}}');
    writeFileSync(join(pasta, 'todos.csproj'), '<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net8.0</TargetFramework><ImplicitUsings>enable</ImplicitUsings><InvariantGlobalization>true</InvariantGlobalization><NoWarn>$(NoWarn);CS0162</NoWarn></PropertyGroup></Project>');
    writeFileSync(join(pasta, 'Program.cs'), `Console.OutputEncoding = new System.Text.UTF8Encoding(false);\n${chama}\n${classes.join('\n')}`);
    saida = execFileSync('dotnet', ['run', '--project', pasta], { encoding: 'utf8', cwd: pasta, env: { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1' } });
  }
} catch (e) { console.error(e.stdout || e.message); process.exit(1); } finally { rmSync(pasta, { recursive: true, force: true }); }

const partes = saida.replaceAll('\r\n', '\n').split(/^#\d+\n/m).slice(1);
const ruins = programas.filter((p, i) => partes[i] !== p.esperado).map(p => `${p.nome}\n  compilador: ${JSON.stringify(partes[programas.indexOf(p)])}\n  motor:      ${JSON.stringify(p.esperado)}`);
console.log(ruins.length ? ruins.join('\n') : `${j ? 'Java' : 'C#'}: ${programas.length} programas, todos com a mesma saída do compilador oficial.`);
process.exitCode = ruins.length ? 1 : 0;
