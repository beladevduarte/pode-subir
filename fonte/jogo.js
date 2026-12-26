import { TRILHAS, TODAS, notaRevisao, notaLab } from './trilhas.js';
import { esc, pinta, bloco } from './cores.js';
import { criaCena } from './tabuleiro.js';
import { icone } from './simbolos.js';
import { criaProgramar } from './programar/telas.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const raiz = document.documentElement, app = $('#app'), casa = $('#casa');
const ENDERECO = 'https://beladevduarte.github.io/pode-subir/';
const guarda = {
  ler: k => { try { return JSON.parse(localStorage.getItem('ps-' + k)); } catch { return null; } },
  por: (k, v) => { try { localStorage.setItem('ps-' + k, JSON.stringify(v)); } catch { /* sem armazenamento */ } if (k === 'notas' || k === 'curso') pintaNivel(true); },
};
raiz.classList.add('js');

/* movimento: respeita o sistema, mas quem joga pode ligar */
let mov = guarda.ler('mov') ?? !matchMedia('(prefers-reduced-motion: reduce)').matches;
const bMov = $('#mov');
const pintaMov = () => { raiz.classList.toggle('parado', !mov); bMov.setAttribute('aria-pressed', mov); $('span', bMov).textContent = mov ? 'Movimento ligado' : 'Ligar movimento'; };
bMov.onclick = () => { mov = !mov; guarda.por('mov', mov); pintaMov(); cena.pede(); };
pintaMov();

/* tema: escuro por padrão; a escolha fica guardada neste navegador */
const bTema = $('#tema');
const pintaTema = claro => { raiz.classList.toggle('claro', claro); $('span', bTema).textContent = claro ? 'Tema escuro' : 'Tema claro'; bTema.setAttribute('aria-label', claro ? 'Mudar para o tema escuro' : 'Mudar para o tema claro'); $('meta[name=theme-color]').content = claro ? '#ffffff' : '#18191b'; };
bTema.onclick = () => { const claro = !raiz.classList.contains('claro'); guarda.por('tema', claro ? 'claro' : 'escuro'); pintaTema(claro); cena.pede(); };
pintaTema(guarda.ler('tema') === 'claro');
const cores = t => `--escuro:${t.cor};--claro:${t.claro};--base:${t.base};--sobre:${t.sobre || '#ffffff'}`;

// sem WebGL, a peça vira desenho e o tabuleiro vira lista
let cena = { pede() {}, tabuleiro() { $('#tabuleiro').classList.add('lista-simples'); }, peca(el, id) { el.innerHTML = icone(id); } };
try { cena = criaCena(TRILHAS, () => mov, () => raiz.classList.contains('claro'), id => { location.hash = `#/trilha/${id}`; }); } catch { /* segue sem 3D */ }

/* progresso */
let notas = guarda.ler('notas') || {};
const feitas = t => t.fases.filter(f => f.id in notas).length;
const media = t => Math.round(t.fases.reduce((s, f) => s + (notas[f.id] || 0), 0) / t.fases.length);
const registra = (f, n) => { notas[f.id] = Math.max(n, notas[f.id] ?? 0); guarda.por('notas', notas); };
const link = f => `#/fase/${f.trilha.id}/${f.n}`;
const seguinte = f => f.trilha.fases[f.n];
const mistura = f => [...f.opcoes].map((o, i) => [o, (i * 7 + f.id.length * 3 + f.n * 5) % 11]).sort((a, b) => a[1] - b[1]).map(o => o[0]);

async function copia(botao, texto) {
  const antes = botao.textContent;
  try { await navigator.clipboard.writeText(texto); botao.textContent = 'Copiado'; } catch { botao.textContent = 'Não foi possível copiar'; }
  setTimeout(() => { botao.textContent = antes; }, 1800);
}

/* ---------- partes comuns ---------- */
const topoFase = (f, titulo = '') => `<header class="topo"><div class="wrap">
<div class="migalha"><a href="#/trilha/${f.trilha.id}">${icone(f.trilha.id)}${f.trilha.nome}</a><span>Fase ${f.n} de ${f.trilha.fases.length}</span>
<ol class="passos" aria-hidden="true">${f.trilha.fases.map(x => `<li class="${x === f ? 'on' : x.id in notas ? 'ok' : ''}"></li>`).join('')}</ol></div>${titulo && `<h1 tabindex="-1">${esc(titulo)}</h1>`}</div></header>`;
const CAMINHO = ['Código da IA', 'Sua revisão', 'Testes', 'Produção'];
const esteira = ate => `<ol class="esteira ${ate}">${CAMINHO.map((n, i) => `<li class="${ate === 'barrou' && i > 1 ? 'fora' : ate === 'barrou' && i === 1 ? 'parou' : ate === 'quebra' && i === 3 ? 'ruim' : 'ok'}">${n}</li>`).join('')}</ol>`;
const janela = (arq, corpo, extra = '') => `<div class="ed"><div class="ed-top"><i></i><i></i><i></i><b>${esc(arq)}</b>${extra}</div>${corpo}</div>`;

function resultado(f, { nota, titulo, resumo, bom, ate, diario }) {
  const p = f.palavras, prox = seguinte(f), recorde = notas[f.id];
  registra(f, nota);
  app.innerHTML = `${topoFase(f)}<div class="wrap fase ${f.simples ? 'grande' : ''}">${ate && !f.simples ? esteira(ate) : ''}
<section class="veredito ${bom ? 'bom' : 'ruim'}">
  <div><h1 tabindex="-1">${titulo}</h1><p class="lead">${resumo}</p>
  <p class="nota"><b>${nota}</b> de 100 pontos${recorde > nota ? `. Seu melhor aqui: ${recorde}` : ''}</p>
  <div class="botoes">${prox ? `<a class="btn pri" href="${link(prox)}">Próxima fase</a>` : `<a class="btn pri" href="#/trilha/${f.trilha.id}">Ver resultado da trilha</a>`}<button class="btn" id="denovo">Jogar de novo</button></div></div>
  <div class="vitrine"></div>
</section>
<div class="licao">
  <section class="painel ${diario ? '' : 'largo'}"><h2>Por quê</h2><p>${esc(f.porque)}</p><p class="regra">${esc(f.regra)}</p></section>
  ${diario ? `<section class="painel"><h2>${diario[0]}</h2><ol class="diario">${diario[1].map(([h, x]) => `<li><time>${h}</time><span>${esc(x)}</span></li>`).join('')}</ol></section>` : ''}
  ${f.certo ? `<section class="painel largo"><h2>${f.palavra || p.certo}</h2>${bloco(f.certo, f.lang)}</section>` : ''}
  <section class="painel largo"><h2>${f.simples ? 'Avise a família' : 'Peça assim para a IA'}</h2><p class="peca">${esc(f.peca)}</p><div class="botoes">${f.simples ? `<a class="btn pri" href="https://wa.me/?text=${encodeURIComponent(f.peca)}" target="_blank" rel="noopener">Mandar no WhatsApp</a>` : ''}<button class="btn" id="copia">${f.simples ? 'Copiar recado' : 'Copiar pedido'}</button><a class="btn" href="${f.fonte[1]}" target="_blank" rel="noopener">${esc(f.fonte[0])}</a></div></section>
</div></div>`;
  cena.peca($('.vitrine'), f.trilha.id, ate === 'quebra' ? 'quebra' : bom ? 'sobe' : 'normal');
  $('#denovo').onclick = () => { f.testa ? laboratorio(f) : revisao(f); foca(); };
  $('#copia').onclick = e => copia(e.target, f.peca);
  foca();
}

/* ---------- revisão de código ---------- */
function revisao(f) {
  const p = f.palavras, marcas = new Set(), abertas = new Set();
  app.innerHTML = `${topoFase(f, f.t)}<div class="wrap fase ${f.simples ? 'grande' : ''}">
<div class="mesa">
  <div class="esq">
    ${janela(f.arq, `<div class="linhas ${f.lang === 'texto' ? 'texto' : ''}" role="group" aria-label="Linhas. Selecione as suspeitas.">${f.linhas.map((l, i) => (l.trim() ? `<button class="ln" aria-pressed="false" data-l="${i}"><em>${i + 1}</em><code>${pinta(l, f.lang)}</code></button>` : `<div class="ln"><em>${i + 1}</em><code> </code></div>`)).join('')}</div>`, `<small id="conta">${p.marca}</small>`)}
    <div id="saidas" aria-live="polite"></div>
  </div>
  <aside class="painel lado">
    <h2>${f.simples ? 'O que aconteceu' : 'O pedido'}</h2><p>${esc(f.pedido)}</p>
    <h2>${f.simples ? 'A opinião da IA' : 'A resposta da IA'}</h2><p class="ia">${esc(f.ia)}</p>
    <h2>${f.simples ? 'Conferir antes <small>aqui, conferir não custa pontos</small>' : 'Investigar <small>cada teste custa 10 pontos</small>'}</h2>
    <div class="pistas">${f.pistas.map(([n], i) => `<button class="btn" data-p="${i}">${esc(n)}</button>`).join('')}</div>
    <div id="decisao"><h2>Sua decisão</h2><div class="decide"><button class="btn sim">${p.sim}</button><button class="btn nao">${p.nao}</button></div></div>
  </aside>
</div></div>`;

  $$('.ln[data-l]').forEach(b => {
    b.onclick = () => {
      const i = +b.dataset.l;
      if (marcas.has(i)) marcas.delete(i); else if (marcas.size < 3) marcas.add(i); else return;
      b.setAttribute('aria-pressed', marcas.has(i));
      $('#conta').textContent = marcas.size ? `${marcas.size} de 3 marcadas` : p.marca;
    };
  });
  $$('[data-p]').forEach(b => {
    b.onclick = () => {
      const [n, s] = f.pistas[b.dataset.p]; abertas.add(b.dataset.p); b.disabled = true;
      $('#saidas').insertAdjacentHTML('beforeend', `<figure class="saida"><figcaption>${esc(n)}</figcaption><pre>${esc(s)}</pre></figure>`);
      $('#saidas').lastElementChild.scrollIntoView({ block: 'nearest', behavior: mov ? 'smooth' : 'auto' });
    };
  });

  const fim = (aprovou, motivo) => {
    const nota = notaRevisao(f, { aprovou, marcas: [...marcas], motivo, pistas: abertas.size });
    const diario = [p.evento, f.depois];
    if (aprovou && f.boa) { resultado(f, { nota, bom: true, ate: 'subiu', titulo: 'Tudo certo', resumo: 'Você confiou no que merecia confiança.', diario }); }
    else if (aprovou) { resultado(f, { nota, bom: false, ate: 'quebra', titulo: p.passou || 'Passou, e deu problema', resumo: `O problema: ${esc(f.opcoes[0].charAt(0).toLowerCase() + f.opcoes[0].slice(1))}.`, diario }); }
    else if (f.boa) { resultado(f, { nota, bom: false, ate: 'barrou', titulo: 'Era seguro', resumo: 'Você barrou algo correto. Segurar tudo também tem custo.', diario: null }); }
    else {
      const achou = [...marcas].some(m => f.alvos.includes(m)), sabia = motivo === f.opcoes[0];
      const resumo = sabia && achou ? 'Você achou a linha e o motivo.' : sabia ? `Motivo certo. Faltou marcar a linha ${f.alvos[0] + 1}.` : achou ? 'A linha era essa, mas o motivo era outro.' : 'Boa decisão, mas o motivo era outro.';
      resultado(f, { nota, bom: true, ate: 'barrou', titulo: p.barrou || 'Você barrou a tempo', resumo, diario: ['O que teria acontecido', f.depois] });
    }
  };
  $('.sim').onclick = () => fim(true);
  $('.nao').onclick = () => {
    $('#decisao').innerHTML = `<h2 tabindex="-1">Qual é o problema?</h2><div class="opcoes">${mistura(f).map(o => `<button class="btn">${esc(o)}</button>`).join('')}</div><button class="volta">Voltar</button>`;
    $$('#decisao .opcoes button').forEach(b => { b.onclick = () => fim(false, b.textContent); });
    $('#decisao .volta').onclick = () => { $('#decisao').innerHTML = `<h2 tabindex="-1">Sua decisão</h2><div class="decide"><button class="btn sim">${p.sim}</button><button class="btn nao">${p.nao}</button></div>`; $('.sim').onclick = () => fim(true); $('.nao').onclick = recusa; $('#decisao h2').focus(); };
    $('#decisao h2').focus({ preventScroll: true });
  };
  const recusa = $('.nao').onclick;
}

/* ---------- laboratório de ataque ---------- */
function laboratorio(f) {
  let dicas = 0, viu = false, erros = 0, venceu = false;
  app.innerHTML = `${topoFase(f, f.t)}<div class="wrap fase">
<div class="mesa">
  <div class="esq">
    ${janela(f.arq, `<form class="lab"><label for="valor">${esc(f.campo)}</label>${f.linhas > 1 ? `<textarea id="valor" rows="${f.linhas}" spellcheck="false" autocapitalize="off"></textarea>` : '<input id="valor" spellcheck="false" autocapitalize="off" autocomplete="off">'}
    <p class="rot">${f.rotulo || 'O que o servidor recebe'}</p><pre id="previa"></pre><button class="btn pri">Enviar</button></form>`)}
    <figure class="saida" id="resposta" aria-live="polite"><figcaption>Resposta</figcaption><pre>Envie para ver o que acontece.</pre></figure>
  </div>
  <aside class="painel lado">
    <h2>Seu objetivo</h2><p class="alvo">${esc(f.objetivo)}</p><p>${esc(f.cena)}</p>
    <div id="etapa"><h2>Precisa de ajuda?</h2><div id="dicas"></div><div class="pistas"><button class="btn" id="dica">Ver uma dica (−10)</button><button class="btn" id="ver">Ver a solução (−60)</button></div></div>
    <p class="aviso">Laboratório simulado, que roda só no seu navegador.${f.rotulo ? '</p>' : ` Em sistemas reais, teste apenas com autorização por escrito. Invadir sem permissão é crime (Código Penal, art. 154-A).</p>`}
  </aside>
</div></div>`;
  const campo = $('#valor'), previa = () => { $('#previa').textContent = f.previa(campo.value); };
  campo.value = f.inicial; previa(); campo.oninput = previa;

  $('.lab').onsubmit = e => {
    e.preventDefault();
    const s = f.testa(campo.value), r = $('#resposta');
    r.classList.toggle('invadiu', !!s.ok); $('pre', r).textContent = s.resposta;
    if (s.ok && !venceu) { venceu = true; corrige(); }
  };
  $('#dica').onclick = e => {
    $('#dicas').insertAdjacentHTML('beforeend', `<p class="dica">${esc(f.dicas[dicas++])}</p>`);
    if (dicas === f.dicas.length) e.target.disabled = true;
  };
  $('#ver').onclick = e => { viu = true; e.target.disabled = $('#dica').disabled = true; campo.value = f.solucao; previa(); $('#dicas').insertAdjacentHTML('beforeend', '<p class="dica">A solução está no campo. Leia com calma e toque em Enviar.</p>'); };

  function corrige() {
    $('#etapa').innerHTML = `<h2 tabindex="-1">${f.venceu || 'Você entrou. Agora corrija.'}</h2><p>${f.venceu ? 'Escolha uma resposta.' : 'Qual mudança resolve de verdade?'}</p><div class="opcoes">${mistura(f).map(o => `<button class="btn">${esc(o)}</button>`).join('')}</div><p id="erro" role="status"></p>`;
    $$('#etapa button').forEach(b => {
      b.onclick = () => {
        if (b.textContent !== f.opcoes[0]) { erros++; b.disabled = true; $('#erro').textContent = f.venceu ? 'Ainda não é isso. Tente outra (−20).' : 'Isso atrapalha, mas ainda dá para contornar. Tente outra (−20).'; return; }
        resultado(f, { nota: notaLab({ dicas, viu, erros }), bom: true, titulo: f.titulo || 'Falha explorada e corrigida', resumo: f.titulo ? 'O erro é antigo, mas continua aparecendo.' : 'Quem entende o ataque escreve a defesa certa.' });
      };
    });
    $('#etapa h2').focus({ preventScroll: innerWidth >= 900 });
  }
}

/* ---------- trilha e caderno ---------- */
function trilha(t) {
  const n = feitas(t), fim = n === t.fases.length, prox = t.fases.find(f => !(f.id in notas)) || t.fases[0];
  const frase = `Terminei a trilha de ${t.nome} no Pode Subir? com ${media(t)} de 100. ${ENDERECO}`;
  app.innerHTML = `<section class="topo capa"><div class="wrap veredito">
  <div><h1 tabindex="-1">${t.nome}</h1><p class="lead">${t.resumo}</p>
  <p class="nota">${fim ? `Trilha concluída: <b>${media(t)}</b> de 100` : `<b>${n}</b> de ${t.fases.length} fases concluídas`}</p>
  <div class="botoes"><a class="btn pri" href="${link(prox)}">${fim ? 'Melhorar a nota' : n ? 'Continuar' : 'Começar'}</a>${fim ? '<button class="btn" id="copia">Copiar resultado</button>' : ''}</div></div>
  <div class="vitrine"></div>
</div></section><div class="wrap fase">
${(t.partes || [['', '', t.fases]]).map(([nome, texto, fases]) => `${nome && `<h2 class="sub">${nome}<small>${texto}</small></h2>`}<ol class="lista">${fases.map(f => `<li><a href="${link(f)}"><em>${f.n}</em><b>${esc(f.t)}</b><span>${f.id in notas ? `${notas[f.id]} pontos` : 'Jogar'}</span></a></li>`).join('')}</ol>`).join('')}</div>`;
  $('#copia')?.addEventListener('click', e => copia(e.target, frase));
  cena.peca($('.vitrine'), t.id);
}

function caderno() {
  const minhas = TODAS.filter(f => f.id in notas);
  app.innerHTML = `<header class="topo"><div class="wrap"><h1 tabindex="-1">Caderno de revisão</h1></div></header><div class="wrap fase">
<p class="lead">${minhas.length ? `${minhas.length} de ${TODAS.length} regras reunidas. Use antes de aprovar um código de verdade.` : 'Cada fase concluída guarda aqui uma regra e um pedido pronto para a IA.'}</p>
<div class="botoes">${minhas.length ? '<button class="btn pri" id="copia">Copiar tudo</button>' : `<a class="btn pri" href="${link(TODAS[0])}">Jogar a primeira fase</a>`}${minhas.length || curso.tem() ? '<button class="btn" id="zera">Apagar progresso</button>' : ''}</div>
${TRILHAS.map(t => { const fs = t.fases.filter(f => f.id in notas); return fs.length ? `<section class="folha" style="${cores(t)}"><h2>${icone(t.id)}${t.nome}</h2><ul>${fs.map(f => `<li><b>${esc(f.regra)}</b><p>${esc(f.peca)}</p></li>`).join('')}</ul></section>` : ''; }).join('')}</div>`;
  $('#copia')?.addEventListener('click', e => copia(e.target, minhas.map(f => `[ ] ${f.regra}\n    ${f.simples ? 'Recado' : 'Pedido'}: ${f.peca}`).join('\n\n')));
  $('#zera')?.addEventListener('click', e => {
    if (e.target.dataset.certeza) { notas = {}; guarda.por('notas', notas); curso.zera(); caderno(); foca(); } else { e.target.dataset.certeza = 1; e.target.textContent = 'Toque de novo para apagar jogo e curso'; }
  });
}

/* ---------- curso de programação ---------- */
const curso = criaProgramar({ app, $, $$, guarda, janela, abre: () => abre(), foca: () => foca(), suave: () => (mov ? 'smooth' : 'auto') });

/* ---------- nível de quem joga ---------- */
const NIVEIS = [['Estágio', 0], ['Júnior', 600], ['Pleno', 2500], ['Sênior', 5500], ['Tech lead', 8500]];
let nivelAntes = null;
function pintaNivel(avisa) {
  const pts = Object.values(notas).reduce((a, b) => a + b, 0) + curso.pontos(), i = NIVEIS.findLastIndex(n => pts >= n[1]), prox = NIVEIS[i + 1];
  $('#nivel').innerHTML = `<b>${NIVEIS[i][0]}</b><i class="medidor"><i style="width:${prox ? (pts - NIVEIS[i][1]) / (prox[1] - NIVEIS[i][1]) * 100 : 100}%"></i></i><span>${pts} pontos</span>`;
  $('#nivel').title = prox ? `Faltam ${prox[1] - pts} pontos para ${prox[0]}` : 'Nível máximo';
  if (avisa && nivelAntes !== null && i > nivelAntes) { const a = $('#aviso'); a.textContent = `Você subiu de nível: ${NIVEIS[i][0]}`; a.classList.add('on'); setTimeout(() => a.classList.remove('on'), 4000); }
  nivelAntes = i;
}

/* ---------- rotas ---------- */
const TITULO = document.title;
const foca = () => { scrollTo({ top: 0, behavior: 'instant' }); $('h1', app)?.focus({ preventScroll: true }); };
function abre() {
  const [, tipo, id, n] = location.hash.split('/'), t = TRILHAS.find(x => x.id === id), f = t?.fases[n - 1], aprende = curso.rota(tipo, id, n);
  const interna = (tipo === 'trilha' && t) || (tipo === 'fase' && f) || tipo === 'caderno' || aprende;
  casa.hidden = !!interna; app.hidden = !interna; 
  // cada parte usa as cores do seu símbolo; o curso usa as da linguagem escolhida
  const tom = interna && (t || (aprende && TRILHAS[curso.lingua() === 'cs' ? 1 : 0]));
  raiz.style.cssText = tom ? cores(tom) : '';
  $$('nav [data-rota]').forEach(a => a.classList.toggle('on', a.dataset.rota === (aprende ? 'programar' : tipo === 'fase' ? 'trilha' : interna ? tipo : '')));
  document.title = interna ? `${aprende ? aprende[0] : f ? f.t : t ? t.nome : 'Caderno'} | Pode Subir?` : TITULO;
  if (!interna) {
    app.innerHTML = ''; progressoCasa();
    const alvo = location.hash.length > 1 && !location.hash.includes('/') ? document.getElementById(location.hash.slice(1)) : null;
    if (alvo) alvo.scrollIntoView(); else scrollTo({ top: 0, behavior: 'instant' });
    return;
  }
  if (aprende) aprende[1](); else if (tipo === 'caderno') caderno(); else if (f) (f.testa ? laboratorio : revisao)(f); else trilha(t);
  foca();
}
function progressoCasa() {
  for (const t of TRILHAS) { const n = feitas(t), el = $(`[data-prog="${t.id}"]`); if (el) el.textContent = n ? `${n} de ${t.fases.length} concluídas` : `${t.fases.length} fases`; }
  $('#atalhos').innerHTML = TRILHAS.map(t => `<li style="${cores(t)}"><a href="#/trilha/${t.id}" aria-label="${t.nome}: ${feitas(t)} de ${t.fases.length} fases concluídas"><b>${t.nome}</b><span>${feitas(t)} de ${t.fases.length}</span></a></li>`).join('');
  cena.tabuleiro($('#tabuleiro'), $$('#atalhos li'), notas);
  const prox = TODAS.find(f => !(f.id in notas));
  if (Object.keys(notas).length && prox) { const b = $('#comecar'); b.textContent = 'Continuar revisando'; b.href = link(prox); }
  const c = curso.resumo(), p = $('#programar');
  if (c.feitos) { p.textContent = c.prox ? 'Continuar o curso' : 'Rever o curso'; p.href = c.prox ? c.link(c.prox) : '#/programar'; }
  if (!$('#demo .editor')) curso.experimenta($('#demo'), curso.exemplo());
}
for (const s of $$('.setor')) { const t = TRILHAS.find(x => x.id === s.dataset.t); s.style.cssText = cores(t); s.insertAdjacentHTML('afterbegin', icone(t.id)); }
addEventListener('hashchange', abre);
// outra aba salvou: sem reler, esta gravaria por cima e apagaria o progresso feito lá
addEventListener('storage', e => {
  if (e.key && !['ps-notas', 'ps-curso', 'ps-codigo'].includes(e.key)) return;
  notas = guarda.ler('notas') || {}; curso.recarrega(); pintaNivel(); if (!casa.hidden) progressoCasa();
});
abre(); pintaNivel();
