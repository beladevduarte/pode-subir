// Abre o site em um Chrome sem janela, joga as fases e fotografa as telas principais em capturas/.
// Uso: node testes/navegador.mjs [endereço] [--capa] [--so=joga,telas]
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
import puppeteer from 'puppeteer-core';
import { TRILHAS, TODAS } from '../fonte/trilhas.js';
import { AULAS, EXERCICIOS } from '../fonte/programar/aulas.js';
import { compila } from '../fonte/programar/motor.js';

const raiz = join(import.meta.dirname, '..'), pasta = join(raiz, 'capturas');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };
const servidor = createServer(async (q, s) => {
  const nome = new URL(q.url, 'http://x').pathname.replace(/\/$/, '/index.html');
  try { const b = await readFile(join(raiz, nome)); s.writeHead(200, { 'content-type': TIPOS[extname(nome)] || 'text/plain' }).end(b); } catch { s.writeHead(404).end(); }
});
await new Promise(ok => servidor.listen(0, '127.0.0.1', ok));
const base = process.argv.slice(2).find(a => a.startsWith('http')) || `http://127.0.0.1:${servidor.address().port}/`;
await mkdir(pasta, { recursive: true });
const chrome = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const problemas = [], espera = ms => new Promise(ok => setTimeout(ok, ms));

async function pagina(w, h, celular, movimento) {
  const ctx = await chrome.createBrowserContext(), p = await ctx.newPage();
  await p.setViewport({ width: w, height: h, isMobile: celular, hasTouch: celular });
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: movimento ? 'no-preference' : 'reduce' }]);
  p.on('pageerror', e => problemas.push(`erro: ${e.message}`));
  p.on('console', m => m.type() === 'error' && problemas.push(`console: ${m.text()}`));
  await p.goto(base, { waitUntil: 'load' });
  return p;
}
const vai = (p, rota) => p.evaluate(r => { location.hash = r; }, rota).then(() => espera(60));
const mede = async (p, onde) => { const s = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (s > 0) problemas.push(`${onde}: rola ${s}px de lado`); };
const clica = (p, texto) => p.evaluate(t => { const b = [...document.querySelectorAll('#app button')].find(x => x.textContent === t); if (!b) throw Error('sem botão: ' + t); b.click(); }, texto);

async function joga(p) { // joga todas as fases da forma certa
  for (const f of TODAS) {
    await vai(p, `#/fase/${f.trilha.id}/${f.n}`); await mede(p, f.id);
    if (f.testa) {
      await p.evaluate(v => { const c = document.querySelector('#valor'); c.value = v; c.dispatchEvent(new Event('input')); }, f.solucao);
      await clica(p, 'Enviar'); await clica(p, f.opcoes[0]);
    } else if (f.boa) await clica(p, f.palavras.sim);
    else { await p.evaluate(l => document.querySelector(`[data-l="${l}"]`).click(), f.alvos[0]); await clica(p, f.palavras.nao); await clica(p, f.opcoes[0]); }
    const nota = await p.$eval('.nota b', e => e.textContent);
    if (nota !== '100') problemas.push(`${f.id}: nota ${nota}`);
    await mede(p, f.id + ' resultado');
  }
  for (const t of TRILHAS) { await vai(p, `#/trilha/${t.id}`); await mede(p, t.id); if (!(await p.$eval('.nota', e => e.textContent)).includes('concluída')) problemas.push(`${t.id}: não concluiu`); }
  await vai(p, '#/caderno'); await mede(p, 'caderno');
  if (await p.$$eval('.folha li', l => l.length) !== TODAS.length) problemas.push('caderno incompleto');
}
const pecas = (p, linhas) => p.evaluate(n => { for (const i of n) document.querySelector(`[data-peca="${i}"]`).click(); document.querySelector('#app .rodar').click(); }, linhas.map((l, i) => i));
const passou = async (p, onde) => { if (!(await p.$('.feito'))) problemas.push(`${onde}: não concluiu: ${await p.$eval('#testes', e => e.textContent)}`); };
async function programa(p, lang, nome) { // resolve o curso inteiro em uma linguagem
  await p.evaluate(l => localStorage.setItem('ps-lang', JSON.stringify(l)), lang); await p.reload({ waitUntil: 'load' });
  const foto = n => p.screenshot({ path: join(pasta, `${nome}-${n}.png`) });
  await vai(p, '#/programar'); await mede(p, nome + ' curso'); await foto('curso');
  for (const a of AULAS) {
    await vai(p, `#/aula/${a.n}`); await mede(p, `${nome} aula ${a.n}`); await p.$eval('#app .rodar', b => b.click());
    if (!(await p.$eval('#app .resultado pre', e => e.textContent)).startsWith(compila(a.exemplo[lang], lang).roda().trim().split('\n')[0])) problemas.push(`${nome}: exemplo ${a.n}`);
    await p.$eval('#app .ver', b => b.click()); // o passo a passo termina com a mesma saída do programa
    await p.$eval('#app .passo input', b => { b.value = b.max; b.dispatchEvent(new Event('input')); });
    const fim = await p.$eval('#app .passo', e => [e.querySelector('.tela').textContent.trim(), e.querySelector('.conta').textContent]);
    if (fim[0] !== compila(a.exemplo[lang], lang).roda().trim() || !fim[1].includes('Fim do programa')) problemas.push(`${nome}: passo a passo ${a.n}: ${fim[1]}`);
    await mede(p, `${nome} passo ${a.n}`); if (a.n === 3) await foto('aula');
  }
  for (const e of EXERCICIOS) {
    await vai(p, `#/exercicio/${e.aula.n}/${e.n}`); await mede(p, `${nome} ${e.id}`);
    if (e.tipo === 'preveja') { await p.type('#previsao', compila(e.cod[lang], lang).roda().trim()); if (e.aula.n === 5) await foto('preveja'); await clica(p, 'Conferir'); }
    else if (e.tipo === 'monte') { if (e.id === 'aula6-2') { await p.evaluate(() => { for (const i of [0, 1, 2]) document.querySelector(`[data-peca="${i}"]`).click(); }); await foto('monte'); await p.evaluate(() => { while (document.querySelector('[data-tira]')) document.querySelector('[data-tira]').click(); }); } await pecas(p, e.sol[lang].split('\n')); }
    else {
      await p.$eval('#app .rodar', b => b.click()); if (await p.$('.feito')) problemas.push(`${e.id}: o código inicial passou`);
      const filme = await p.$('#app [data-caso]'); if (filme) { await filme.evaluate(b => b.click()); if (!(await p.$('#filme .passo'))) problemas.push(`${nome} ${e.id}: sem passo a passo do teste`); await mede(p, `${nome} ${e.id} filme`); }
      if (e.id === 'aula5-3') await foto('erro');
      await p.evaluate(c => document.querySelector('#app .editor').editor.poe(c), e.sol[lang]); await p.$eval('#app .rodar', b => b.click());
      if (e.id === 'aula9-6') await foto('feito');
    }
    await passou(p, `${nome} ${e.id}`); await mede(p, `${nome} ${e.id} feito`);
  }
  await vai(p, '#/programar'); if (!(await p.$eval('.barra-curso span', e => e.textContent)).startsWith(`${EXERCICIOS.length} de ${EXERCICIOS.length}`)) problemas.push(nome + ': curso incompleto');
  // digitação de verdade e rascunho guardado
  await vai(p, '#/exercicio/1/4'); await p.click('#app .cm-content'); await p.keyboard.press('End'); await p.keyboard.type(' // oi'); await vai(p, '#/programar'); await vai(p, '#/exercicio/1/4');
  if (!(await p.evaluate(() => document.querySelector('#app .editor').editor.pega())).includes('// oi')) problemas.push(nome + ': rascunho perdido');
  // peças no lugar da solução
  await clica(p, 'Transformar em peças para montar'); await foto('pecas'); await pecas(p, EXERCICIOS[3].sol[lang].split('\n')); await passou(p, nome + ' peças');
  // revisão: finge que o tempo passou
  await p.evaluate(l => { const c = JSON.parse(localStorage.getItem('ps-curso')); c[`${l}:aula1-1`].em = 0; localStorage.setItem('ps-curso', JSON.stringify(c)); }, lang); await p.reload({ waitUntil: 'load' });
  await vai(p, '#/revisao'); await p.type('#previsao', '3\n1'); await clica(p, 'Conferir'); await clica(p, 'Terminar'); await vai(p, '#/revisao');
  if (!(await p.$eval('#app h1', e => e.textContent)).includes('Nada para revisar')) problemas.push(nome + ': revisão não avançou');
  await vai(p, '#/treino'); await mede(p, nome + ' treino'); for (let i = 0; i < 6; i++) { await p.type('#previsao', '0'); await clica(p, 'Conferir'); if (i === 5) await foto('treino'); await clica(p, 'Próximo código'); }
}
async function fotos(p, nome, setores) {
  const foto = n => p.screenshot({ path: join(pasta, `${nome}-${n}.png`) });
  await espera(1500); await foto('inicio'); await mede(p, nome + ' início');
  for (const i of setores) { await p.evaluate(k => document.querySelectorAll('.setor')[k].scrollIntoView({ block: 'center', behavior: 'instant' }), i); await espera(300); await foto(`setor${i}`); }
  await vai(p, '#/'); await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await espera(400);
  const casa = await p.$$eval('#atalhos a', l => l.map(a => { const c = a.getBoundingClientRect(); return [c.x + c.width / 2, c.y + c.height / 2]; }));
  if (!nome.startsWith('cel')) { await p.mouse.move(...casa[1]); await espera(300); await foto('aponta'); await p.mouse.click(casa[1][0], casa[1][1] - 40); await espera(200); if (await p.evaluate(() => location.hash) !== '#/trilha/dotnet') problemas.push(nome + ': clicar na peça não abriu a trilha'); await foto('trilha'); }
  await vai(p, '#/fase/java/4'); await p.evaluate(() => { document.querySelectorAll('[data-l]')[3].click(); document.querySelectorAll('[data-p]')[1].click(); }); await foto('fase');
  await clica(p, 'Pode subir'); await espera(4000); await foto('falhou');
  await vai(p, '#/fase/hacking/2'); await foto('lab');
}
async function telas(p) { // telas que as outras fotos não pegam
  const foto = n => p.screenshot({ path: join(pasta, `tela-${n}.png`) }), solido = i => p.evaluate(k => document.querySelectorAll('.solido')[k].scrollIntoView({ block: 'center', behavior: 'instant' }), i);
  await solido(0); await espera(300); await foto('demo'); await solido(1); await espera(300); await foto('levar');
  await vai(p, '#/fase/java/3'); await clica(p, 'Pode subir'); await espera(700); await foto('certo');
  await vai(p, '#/fase/java/1'); await clica(p, 'Não sobe'); await foto('motivo'); await clica(p, TODAS[0].opcoes[0]); await espera(1800); await foto('barrou');
  await p.evaluate(() => scrollTo({ top: 700, behavior: 'instant' })); await espera(300); await foto('licao');
  await vai(p, '#/fase/limpo/8'); await foto('erro');
  await p.click('#tema'); await p.reload({ waitUntil: 'load' }); if (!(await p.evaluate(() => document.documentElement.classList.contains('claro')))) problemas.push('o tema claro não ficou guardado');
  await vai(p, '#/'); await espera(700); await foto('claro'); await p.click('#tema');
  await vai(p, '#/trilha/java'); await espera(1500); await foto('trilha'); await vai(p, '#/caderno'); await foto('caderno');
}
async function abas(p) { // duas abas abertas: o que uma salva não pode apagar o que a outra salvou
  const q = await p.browserContext().newPage(); await q.goto(base, { waitUntil: 'load' });
  const passa = async (x, f) => { await vai(x, `#/fase/${f.trilha.id}/${f.n}`); await clica(x, f.palavras.sim); await espera(200); };
  const boas = TODAS.filter(f => f.boa).slice(0, 2); await passa(p, boas[0]); await passa(q, boas[1]);
  const salvas = await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('ps-notas'))));
  if (salvas.length !== 2) problemas.push(`abas: ficou só ${salvas}`);
  await p.goto(base + '#1invalido', { waitUntil: 'load' }); await p.reload({ waitUntil: 'load' });
  if (!(await p.$eval('#nivel', e => e.textContent)).includes('200 pontos')) problemas.push('endereço com # desconhecido quebrou a página');
}
const tarefas = {
  abas: async () => abas(await pagina(1280, 800, false, false)),
  telas: async () => telas(await pagina(1440, 900, false, true)),
  capa: async () => { const p = await pagina(1200, 630, false, true); await espera(2000); await p.screenshot({ path: join(process.argv.includes('--capa') ? raiz : pasta, 'capa.png') }); },
  joga: async () => joga(await pagina(1280, 800, false, false)),
  jogaCelular: async () => joga(await pagina(360, 740, true, false)),
  programaJava: async () => programa(await pagina(1440, 900, false, false), 'java', 'java'),
  programaCs: async () => programa(await pagina(360, 740, true, false), 'cs', 'cs'),
  computadorA: async () => fotos(await pagina(1440, 900, false, true), 'pc', [0, 1]),
  computadorB: async () => fotos(await pagina(1440, 900, false, true), 'pcb', [2, 5]),
  celular: async () => fotos(await pagina(390, 844, true, true), 'cel', [0]),
};
const so = process.argv.find(a => a.startsWith('--so='))?.slice(5).split(',');
await Promise.all(Object.entries(tarefas).filter(([n]) => !so || so.includes(n)).map(([n, f]) => f().catch(e => problemas.push(`${n}: ${e.message}`))));
await chrome.close(); servidor.close();
console.log(problemas.length ? [...new Set(problemas)].join('\n') : `Tudo certo: ${TODAS.length} fases e ${EXERCICIOS.length} exercícios, no computador e no celular.`);
process.exitCode = problemas.length ? 1 : 0;
