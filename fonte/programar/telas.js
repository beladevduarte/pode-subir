import { esc, bloco } from '../cores.js';
import { compila } from './motor.js';
import { AULAS, EXERCICIOS, ROTULOS } from './aulas.js';
import { corrige } from './corretor.js';
import { sorteia, confere } from './treino.js';
import { criaEditor } from './editor.js';
import { avanca, vencido } from './progresso.js';
import { mostraPassos } from './passos.js';

const LINGUAS = { java: 'Java', cs: 'C#' };
const TAREFA = {
  preveja: 'Leia o código e escreva o que ele mostra na tela. Siga uma linha por vez, anotando quanto vale cada variável.',
};
const FAZER = { preveja: 'Ler e prever o resultado', monte: 'Montar com peças', conserte: 'Achar e consertar o erro', escreva: 'Escrever o código' };

export function criaProgramar({ app, $, $$, guarda, foca, abre, janela, suave }) {
  let lang = guarda.ler('lang') === 'cs' ? 'cs' : 'java';
  let feitos = guarda.ler('curso') || {}, rascunhos = guarda.ler('codigo') || {};
  const chave = e => `${lang}:${e.id}`, feito = e => chave(e) in feitos;
  const link = e => `#/exercicio/${e.aula.n}/${e.n}`;
  const proximo = () => EXERCICIOS.find(e => !feito(e));
  const pendentes = () => EXERCICIOS.filter(e => vencido(feitos[chave(e)], Date.now()));
  const arquivo = () => (lang === 'java' ? 'Exercicio.java' : 'Exercicio.cs');

  const seletor = () => `<div class="escolha" role="group" aria-label="Linguagem">${Object.entries(LINGUAS).map(([k, n]) => `<button data-lang="${k}" aria-pressed="${k === lang}">${n}</button>`).join('')}</div>`;
  function ligaSeletor() {
    $$('[data-lang]', app).forEach(b => { b.onclick = () => { if (b.dataset.lang === lang) return; lang = b.dataset.lang; guarda.por('lang', lang); abre(); $(`[data-lang="${lang}"]`, app)?.focus({ preventScroll: true }); }; });
  }
  const mostra = el => el.scrollIntoView({ block: 'nearest', behavior: suave() });
  const saida = (alvo, titulo, texto, ruim) => { alvo.innerHTML = `<figure class="saida ${ruim ? 'invadiu' : ''}"><figcaption>${esc(titulo)}</figcaption><pre>${esc(texto)}</pre></figure>`; mostra(alvo); };
  function mostraErro(alvo, x, editor) {
    if (x.linha === undefined) throw x;
    editor?.erro(x.linha);
    saida(alvo, `Erro na linha ${x.linha}`, (x.saida ? x.saida + '\n' : '') + x.message, true);
  }

  // roda o programa inteiro, ou uma chamada só, e mostra cada linha
  function passoAPasso(alvo, codigo, l, chamada, fim) {
    const prog = compila(codigo, l);
    mostraPassos(alvo, { codigo, lang: l, gravacao: prog.grava(() => (chamada ? prog.chama(...chamada) : prog.roda())), fim, suave });
  }

  /* editor livre: roda e mostra a saída */
  function experimenta(pai, codigo, l = lang) {
    pai.innerHTML = `${janela(l === 'java' ? 'Exemplo.java' : 'Exemplo.cs', '<div class="editor"></div>', '<button class="btn ver">Passo a passo</button><button class="btn pri rodar">Rodar</button>')}<div class="resultado" aria-live="polite"></div>`;
    const alvo = $('.resultado', pai);
    const roda = () => { ed.erro(0); try { saida(alvo, 'O que apareceu na tela', compila(ed.pega(), l).roda() || '(nada foi mostrado)'); } catch (x) { mostraErro(alvo, x, ed); } };
    const ed = criaEditor($('.editor', pai), { codigo, lang: l, rotulo: 'Exemplo editável', aoRodar: roda });
    $('.rodar', pai).onclick = roda;
    $('.ver', pai).onclick = () => { ed.erro(0); try { passoAPasso(alvo, ed.pega(), l); } catch (x) { mostraErro(alvo, x, ed); } };
  }

  /* ---------- início do curso ---------- */
  function curso() {
    const n = EXERCICIOS.filter(feito).length, prox = proximo(), rev = pendentes().length;
    app.innerHTML = `<header class="topo"><div class="wrap"><h1 tabindex="-1">Aprenda programando</h1></div></header><div class="wrap fase">
<p class="lead estreito">Da primeira variável até classes, exceções e a validação de um CPF, em ${AULAS.length} aulas curtas. Você escreve código, roda aqui mesmo e recebe a correção na hora.</p>
<div class="barra-curso">${seletor()}<div class="medidor" role="img" aria-label="${n} de ${EXERCICIOS.length} exercícios"><i style="width:${n / EXERCICIOS.length * 100}%"></i></div><span>${n} de ${EXERCICIOS.length} exercícios</span></div>
<div class="botoes">${prox ? `<a class="btn pri" href="${n ? link(prox) : '#/aula/1'}">${n ? 'Continuar' : 'Começar a primeira aula'}</a>` : '<a class="btn pri" href="#trilhas">Agora, revise código de verdade</a>'}<a class="btn" href="#/treino">Treino rápido</a>${rev ? `<a class="btn" href="#/revisao">Revisar ${rev} ${rev === 1 ? 'exercício' : 'exercícios'}</a>` : ''}</div>
<ol class="lista aulas">${AULAS.map(a => { const k = a.ex.filter(feito).length; return `<li><a href="#/aula/${a.n}"><em>${a.n}</em><b>${a.t}<small>${a.resumo}</small></b><span class="pontos" aria-label="${k} de ${a.ex.length} feitos">${a.ex.map(e => `<i class="${feito(e) ? 'ok' : ''}"></i>`).join('')}</span></a></li>`; }).join('')}</ol>
<section class="painel como"><h2>Como cada aula funciona</h2><p>Primeiro você lê um código e prevê o resultado. Depois mexe nele, monta um, conserta outro e, por fim, escreve o seu. Se travar, há uma dica. Se precisar, o exercício vira peças para ordenar.</p><p>O que você resolve volta para revisão em 1 dia, depois em 3, 7, 16 e 35. É para lembrar, e não só para passar.</p></section></div>`;
    ligaSeletor();
  }

  /* ---------- aula ---------- */
  function aula(n) {
    const a = AULAS[n - 1], prox = a.ex.find(e => !feito(e));
    app.innerHTML = `<header class="topo"><div class="wrap"><div class="migalha"><a href="#/programar">Curso</a><span>Aula ${a.n} de ${AULAS.length}</span>${seletor()}</div>
<h1 tabindex="-1">${a.t}</h1></div></header><div class="wrap fase">
<div class="mesa aula"><div class="esq texto-aula">${a.texto.map(p => `<p>${esc(p)}</p>`).join('')}</div>
<div><div id="exemplo"></div><p class="mude"><b>Agora mexa.</b> ${esc(a.mude)}</p></div></div>
<h2 class="sub">Exercícios</h2>
<ol class="lista">${a.ex.map(e => `<li><a href="${link(e)}"><em>${e.n}</em><b>${esc(e.t)}<small>${FAZER[e.tipo]}</small></b><span>${feito(e) ? 'Feito' : 'Resolver'}</span></a></li>`).join('')}</ol>
<div class="botoes">${prox ? `<a class="btn pri" href="${link(prox)}">Ir para os exercícios</a>` : a.n < AULAS.length ? `<a class="btn pri" href="#/aula/${a.n + 1}">Próxima aula</a>` : '<a class="btn pri" href="#/programar">Voltar ao curso</a>'}</div></div>`;
    ligaSeletor(); experimenta($('#exemplo'), a.exemplo[lang]);
  }

  /* ---------- exercício ---------- */
  function exercicio(e, revisando) {
    let ajuda = false, erros = 0, acabou = false;
    app.innerHTML = `<header class="topo"><div class="wrap"><div class="migalha"><a href="#/aula/${e.aula.n}">Aula ${e.aula.n}: ${e.aula.t}</a><span>${revisando ? 'Revisão' : `Exercício ${e.n} de ${e.aula.ex.length}`}</span>${seletor()}</div>
<h1 tabindex="-1">${esc(e.t)}</h1></div></header><div class="wrap fase">
<div class="mesa"><div class="esq"><div id="area"></div><div id="testes" aria-live="polite"></div></div>
<aside class="painel lado"><div id="tarefa"><h2>${ROTULOS[e.tipo]}</h2>${(e.pedido || TAREFA[e.tipo]).split('\n\n').map(p => `<p>${esc(p)}</p>`).join('')}${e.apoio ? `<details><summary>Ver o código que usa o seu</summary>${bloco(e.apoio[lang], lang)}</details>` : ''}</div>
<div id="ajuda"><h2>Travou?</h2><div id="dicas"></div><div class="pistas"></div></div><div id="fim"></div></aside></div></div>`;
    ligaSeletor();
    const area = $('#area'), testes = $('#testes'), pistas = $('#ajuda .pistas');
    const dica = t => { $('#dicas').insertAdjacentHTML('beforeend', `<p class="dica">${esc(t)}</p>`); };
    const botao = (texto, f) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = texto; b.onclick = () => f(b); pistas.append(b); return b; };

    function concluir(texto) {
      if (acabou) return; acabou = true;
      feitos[chave(e)] = avanca(feitos[chave(e)], !ajuda, Date.now()); guarda.por('curso', feitos);
      const prox = e.aula.ex[e.n], fila = pendentes().length;
      $('#ajuda').remove();
      $('#fim').innerHTML = `<div class="feito"><h2 tabindex="-1">${e.tipo === 'preveja' ? 'É isso mesmo' : 'Passou em todos os testes'}</h2><p>${esc(texto)}</p>
${e.sol ? `<details><summary>Comparar com uma solução possível</summary>${bloco(e.sol[lang], lang)}</details>` : '<button class="btn" id="assiste">Ver passo a passo</button>'}
<div class="botoes">${revisando ? `<button class="btn pri" id="segue">${fila ? 'Próxima revisão' : 'Terminar'}</button>` : `<a class="btn pri" href="${prox ? link(prox) : e.aula.n < AULAS.length ? `#/aula/${e.aula.n + 1}` : '#/programar'}">${prox ? 'Próximo exercício' : e.aula.n < AULAS.length ? 'Próxima aula' : 'Concluir o curso'}</a>`}</div></div>`;
      $('#assiste')?.addEventListener('click', () => passoAPasso(testes, e.cod[lang], lang));
      $('#segue')?.addEventListener('click', () => { if (fila) { abre(); foca(); } else location.hash = '#/programar'; });
      $('#fim h2').focus({ preventScroll: true }); $('#fim').scrollIntoView({ block: 'nearest', behavior: suave() });
    }

    function avalia(codigo, ed) {
      ed?.erro(0);
      const r = corrige(e, codigo, lang);
      const total = codigo.split('\n').length, fora = x => x.linha > total; // o erro pode aparecer no código que usa a classe
      if (r.erro) { erros++; if (fora(r.erro)) saida(testes, 'O código que usa o seu não funcionou', r.erro.message, true); else mostraErro(testes, r.erro, ed); return; }
      const bons = r.casos.filter(c => c.ok).length;
      testes.innerHTML = `<figure class="saida testes"><figcaption>${bons} de ${r.casos.length} testes passaram</figcaption><ul>${r.casos.map(c => `<li class="${c.ok ? 'ok' : 'nao-ok'}"><b>${c.ok ? 'Passou' : 'Falhou'}</b><code>${esc(c.chamada)}</code>${c.ok ? '' : `<span>${c.erro ? `${fora(c.erro) ? '' : `Linha ${c.erro.linha}: `}${esc(c.erro.message)}` : `Esperado: ${esc(c.esperado)}. Veio: ${esc(c.veio)}.`}</span><button class="btn" data-caso="${r.casos.indexOf(c)}">Ver passo a passo</button>`}</li>`).join('')}</ul></figure><div id="filme"></div>${r.falta ? `<p class="dica">${esc(r.falta)}</p>` : ''}`;
      $$('[data-caso]', testes).forEach(b => { b.onclick = () => { const x = r.casos[b.dataset.caso]; passoAPasso($('#filme'), e.apoio ? `${codigo}\n\n${e.apoio[lang]}` : codigo, lang, [e.fn[lang], e.testes[b.dataset.caso][0], e.ps, e.t0], x.erro ? '' : `O método devolveu ${x.veio}, e o esperado era ${x.esperado}.`); }; });
      const ruim = r.casos.find(c => c.erro && !fora(c.erro)); if (ruim) ed?.erro(ruim.erro.linha);
      mostra(testes);
      if (r.ok) concluir(ajuda ? 'Com um pouco de ajuda. Ele volta amanhã, para você tentar sem ela.' : 'Você resolveu por conta própria.'); else erros++;
    }

    if (e.tipo === 'preveja') {
      const certa = compila(e.cod[lang], lang).roda();
      area.innerHTML = `${janela(arquivo(), bloco(e.cod[lang], lang))}<form class="resposta"><label for="previsao">O que aparece na tela?</label><textarea id="previsao" rows="${certa.trim().split('\n').length + 1}" spellcheck="false" autocapitalize="off"></textarea><button class="btn pri">Conferir</button></form>`;
      $('.resposta').onsubmit = ev => {
        ev.preventDefault();
        if (confere($('#previsao').value, certa)) { saida(testes, 'Saída do programa', certa); concluir(e.porque); } else {
          erros++; saida(testes, 'Ainda não', certa.trim().includes('\n') && !$('#previsao').value.trim().includes('\n') ? 'O programa mostra mais de uma linha. Escreva cada uma na sua.' : 'Refaça uma linha por vez, anotando o valor de cada variável.', true);
          if (erros === 2) botao('Rodar e ver a resposta', () => { ajuda = true; saida(testes, 'Saída do programa', certa); concluir(e.porque); });
        }
      };
      $('#ajuda h2').textContent = 'Acertou na primeira? Ótimo.'; dica('Errar aqui também ensina: você descobre qual parte do código entendeu diferente.');
    } else if (e.tipo === 'monte') {
      montagem([...e.sol[lang].split('\n'), ...e.extra[lang]], `Há ${e.extra[lang].length === 1 ? 'uma linha que sobra' : 'linhas que sobram'}.`);
      botao('Ver uma dica', b => { dica(e.dica[lang]); b.remove(); });
      botao('Ver a solução', b => { ajuda = true; $('#dicas').insertAdjacentHTML('beforeend', bloco(e.sol[lang], lang)); b.remove(); });
    } else editor();

    function editor() {
      const base = e.tipo === 'conserte' ? e.cod[lang] : e.ini[lang], k = chave(e);
      area.innerHTML = `${janela(arquivo(), '<div class="editor"></div>', '<button class="btn pri rodar">Testar</button>')}<p class="atalho">Ctrl + Enter também testa. Para sair do editor pelo teclado, aperte Esc e depois Tab.</p>`;
      const ed = criaEditor($('.editor', area), {
        codigo: revisando ? base : rascunhos[k] ?? base, lang, rotulo: 'Seu código', aoRodar: () => avalia(ed.pega(), ed),
        aoMudar: s => { if (revisando) return; if (s === base) delete rascunhos[k]; else rascunhos[k] = s; guarda.por('codigo', rascunhos); },
      });
      $('.rodar', area).onclick = () => avalia(ed.pega(), ed);
      pistas.innerHTML = '';
      botao('Ver uma dica', b => { dica(e.dica[lang]); b.remove(); });
      if (e.tipo === 'escreva') botao('Transformar em peças para montar', () => { ajuda = true; testes.innerHTML = ''; pistas.innerHTML = ''; montagem(e.sol[lang].split('\n'), 'Todas as linhas são usadas.'); botao('Voltar ao editor', () => { testes.innerHTML = ''; editor(); }); });
      else botao('Ver a solução', b => { ajuda = true; $('#dicas').insertAdjacentHTML('beforeend', bloco(e.sol[lang], lang)); b.remove(); });
      botao('Recomeçar do código inicial', () => { ed.poe(base); testes.innerHTML = ''; });
    }

    // Peças: toque em uma linha para usar, e nas setas para mudar de lugar. O recuo é automático.
    function montagem(todas, aviso) {
      const linhas = todas.map((t, i) => ({ t: t.trim(), i })).filter(l => l.t), usadas = [];
      const banco = [...linhas].map(l => [Math.random(), l]).sort((a, b) => a[0] - b[0]).map(l => l[1]);
      area.innerHTML = `<div class="ed"><div class="ed-top"><i></i><i></i><i></i><b>${arquivo()}</b><button class="btn pri rodar">Testar</button></div><ol class="usadas" aria-label="Seu código"></ol></div><h2 class="sub">Peças <small>Toque na ordem certa. ${aviso}</small></h2><div class="banco"></div>`;
      const codigo = () => { let r = 0; return usadas.map(l => { if (l.t.startsWith('}')) r--; const s = '    '.repeat(Math.max(r, 0)) + l.t; if (l.t.endsWith('{')) r++; return s; }); };
      function pinta(foco) {
        const c = codigo();
        $('.usadas', area).innerHTML = c.length ? c.map((t, i) => `<li>${bloco(t, lang).replace('<pre class="cod" tabindex="0">', '<pre class="cod">')}<span><button data-sobe="${i}" aria-label="Subir linha ${i + 1}" ${i ? '' : 'disabled'}>↑</button><button data-desce="${i}" aria-label="Descer linha ${i + 1}" ${i < c.length - 1 ? '' : 'disabled'}>↓</button><button data-tira="${i}" aria-label="Tirar linha ${i + 1}">×</button></span></li>`).join('') : '<li class="vazio">Seu código aparece aqui.</li>';
        $('.banco', area).innerHTML = banco.filter(l => !usadas.includes(l)).map(l => `<button data-peca="${l.i}"><code>${esc(l.t)}</code></button>`).join('') || '<p>Todas as peças foram usadas.</p>';
        const muda = (a, d) => { [usadas[a], usadas[a + d]] = [usadas[a + d], usadas[a]]; pinta(d < 0 ? `[data-sobe="${a + d}"]` : `[data-desce="${a + d}"]`); };
        $$('[data-peca]', area).forEach(b => { b.onclick = () => { usadas.push(linhas.find(l => l.i === +b.dataset.peca)); pinta('[data-peca]'); }; });
        $$('[data-sobe]', area).forEach(b => { b.onclick = () => muda(+b.dataset.sobe, -1); });
        $$('[data-desce]', area).forEach(b => { b.onclick = () => muda(+b.dataset.desce, 1); });
        $$('[data-tira]', area).forEach(b => { b.onclick = () => { usadas.splice(+b.dataset.tira, 1); pinta('[data-peca]'); }; });
        if (foco) $(foco, area)?.focus({ preventScroll: true });
      }
      $('.rodar', area).onclick = () => { if (usadas.length) avalia(codigo().join('\n')); else saida(testes, 'Nada para testar', 'Toque nas peças para montar o código.', true); };
      pinta();
    }
  }

  function revisao() {
    const e = pendentes()[0];
    if (e) { exercicio(e, true); return; }
    app.innerHTML = `<header class="topo"><div class="wrap"><h1 tabindex="-1">Nada para revisar hoje</h1></div></header><div class="wrap fase"><p class="lead estreito">Os exercícios que você resolve voltam depois de 1, 3, 7, 16 e 35 dias.</p><div class="botoes"><a class="btn pri" href="#/programar">Continuar o curso</a><a class="btn" href="#/treino">Treino rápido</a></div></div>`;
  }

  /* ---------- treino sem fim ---------- */
  let seguidas = 0;
  function treino() {
    let q = null, respondeu = false;
    app.innerHTML = `<header class="topo"><div class="wrap"><div class="migalha"><a href="#/programar">Curso</a><span>Treino rápido</span>${seletor()}</div>
<h1 tabindex="-1">O que este código mostra?</h1></div></header><div class="wrap fase">
<div class="mesa"><div class="esq"><div id="area"></div><form class="resposta"><label for="previsao">Sua resposta, uma linha para cada saída</label><textarea id="previsao" rows="2" spellcheck="false" autocapitalize="off"></textarea><button class="btn pri">Conferir</button></form><div id="testes" aria-live="polite"></div></div>
<aside class="painel lado placar"><h2>Acertos seguidos</h2><p class="grande" id="seq"></p><p id="rec"></p><p>Os números mudam a cada rodada, então não dá para decorar. Dá para entender.</p></aside></div></div>`;
    ligaSeletor();
    const placar = () => { const r = Math.max(guarda.ler('recorde') || 0, seguidas); guarda.por('recorde', r); $('#seq').textContent = seguidas; $('#rec').textContent = `Seu recorde: ${r}`; };
    function nova() {
      q = sorteia(lang, q?.i); respondeu = false;
      $('#area').innerHTML = janela(arquivo(), bloco(q.cod, lang)); $('#testes').innerHTML = ''; $('#previsao').value = ''; $('#previsao').readOnly = false; $('.resposta button').textContent = 'Conferir';
    }
    $('.resposta').onsubmit = ev => {
      ev.preventDefault();
      if (respondeu) { nova(); $('#previsao').focus(); return; }
      const v = $('#previsao').value; if (!v.trim()) return;
      const ok = confere(v, q.resposta); respondeu = true; seguidas = ok ? seguidas + 1 : 0; placar();
      $('#previsao').readOnly = true; $('.resposta button').textContent = 'Próximo código';
      saida($('#testes'), ok ? 'Certo. A saída é' : 'Não foi dessa vez. A saída é', q.resposta, !ok);
      $('#testes').insertAdjacentHTML('beforeend', '<button class="btn" id="assiste">Ver passo a passo</button><div id="filme"></div>');
      $('#assiste').onclick = () => passoAPasso($('#filme'), q.cod, lang);
    };
    nova(); placar();
  }

  return {
    experimenta, exemplo: () => AULAS[2].exemplo[lang], lingua: () => lang,
    resumo: () => ({ feitos: EXERCICIOS.filter(feito).length, total: EXERCICIOS.length, prox: proximo(), link }),
    zera() { feitos = {}; rascunhos = {}; guarda.por('curso', feitos); guarda.por('codigo', rascunhos); },
    recarrega() { feitos = guarda.ler('curso') || {}; rascunhos = guarda.ler('codigo') || {}; },
    pontos: () => Object.keys(feitos).length * 50,
    tem: () => Object.keys(feitos).length > 0,
    // devolve [título, função que desenha] ou null
    rota(tipo, a, b) {
      if (tipo === 'programar') return ['Aprenda programando', curso];
      if (tipo === 'treino') return ['Treino rápido', treino];
      if (tipo === 'revisao') return ['Revisão', revisao];
      const x = AULAS[a - 1], e = x?.ex[b - 1];
      if (tipo === 'aula' && x) return [x.t, () => aula(x.n)];
      return tipo === 'exercicio' && e ? [e.t, () => exercicio(e)] : null;
    },
  };
}
