// Abre o site em um Chrome sem janela, joga as fases e fotografa as telas principais em capturas/.
// Uso: node testes/navegador.mjs [endereço] [--capa]
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
import puppeteer from 'puppeteer-core';
import { TRILHAS, TODAS } from '../fonte/trilhas.js';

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
async function fotos(p, nome, setores) {
  const foto = n => p.screenshot({ path: join(pasta, `${nome}-${n}.png`) });
  await espera(1500); await foto('inicio'); await mede(p, nome + ' início');
  for (const i of setores) { await p.evaluate(k => document.querySelectorAll('.setor')[k].scrollIntoView({ block: 'center', behavior: 'instant' }), i); await espera(3500); await foto(`setor${i}`); }
  await vai(p, '#/fase/java/4'); await p.evaluate(() => { document.querySelectorAll('[data-l]')[3].click(); document.querySelectorAll('[data-p]')[1].click(); }); await foto('fase');
  await clica(p, 'Pode subir'); await espera(4000); await foto('falhou');
  await vai(p, '#/fase/hacking/2'); await foto('lab');
}
async function telas(p) { // telas que as outras fotos não pegam
  const foto = n => p.screenshot({ path: join(pasta, `tela-${n}.png`) }), solido = i => p.evaluate(k => document.querySelectorAll('.solido')[k].scrollIntoView({ block: 'center', behavior: 'instant' }), i);
  await solido(0); await espera(300); await foto('como'); await solido(1); await espera(300); await foto('levar');
  await vai(p, '#/fase/java/3'); await clica(p, 'Pode subir'); await espera(700); await foto('certo');
  await vai(p, '#/fase/java/1'); await clica(p, 'Não sobe'); await foto('motivo'); await clica(p, TODAS[0].opcoes[0]); await espera(1800); await foto('barrou');
  await p.evaluate(() => scrollTo({ top: 700, behavior: 'instant' })); await espera(300); await foto('licao');
  await vai(p, '#/fase/criptografia/5'); await foto('cripto');
  await vai(p, '#/trilha/java'); await espera(1500); await foto('trilha'); await vai(p, '#/caderno'); await foto('caderno');
}
const tarefas = {
  telas: async () => telas(await pagina(1440, 900, false, true)),
  capa: async () => { const p = await pagina(1200, 630, false, true); await espera(2000); await p.screenshot({ path: join(process.argv.includes('--capa') ? raiz : pasta, 'capa.png') }); },
  joga: async () => joga(await pagina(1280, 800, false, false)),
  jogaCelular: async () => joga(await pagina(360, 740, true, false)),
  computadorA: async () => fotos(await pagina(1440, 900, false, true), 'pc', [0, 1, 2]),
  computadorB: async () => fotos(await pagina(1440, 900, false, true), 'pcb', [4, 5]),
  celular: async () => fotos(await pagina(390, 844, true, true), 'cel', [0]),
};
await Promise.all(Object.entries(tarefas).map(([n, f]) => f().catch(e => problemas.push(`${n}: ${e.message}`))));
await chrome.close(); servidor.close();
console.log(problemas.length ? [...new Set(problemas)].join('\n') : `Tudo certo: ${TODAS.length} fases no computador e no celular.`);
process.exitCode = problemas.length ? 1 : 0;
