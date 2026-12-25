// Mostra o código rodando: a linha da vez, o valor de cada variável e o que apareceu na tela.
import { esc, pinta } from '../cores.js';

// Conta em uma frase o que a última linha fez.
function mudou(antes, agora) {
  if (!agora) return '';
  if (!antes) return 'O programa vai começar por esta linha.';
  if (agora.nivel > antes.nivel) return `Entrou em ${agora.metodo}.`;
  if (agora.nivel < antes.nivel) return `Voltou para ${agora.metodo || 'o programa principal'}.`;
  const velho = new Map(antes.vars), frases = agora.vars.filter(([n, v]) => velho.get(n) !== v).map(([n, v]) => (velho.has(n) ? `${n} mudou de ${velho.get(n)} para ${v}` : `${n} foi criada com ${v}`));
  if (agora.saida.length > antes.saida.length) frases.push(`a tela mostrou ${agora.saida.slice(antes.saida.length).trim().split('\n').join(', ') || 'uma linha vazia'}`);
  if (frases.length) return `Agora, ${frases.join('; ')}.`;
  return agora.linha ? 'Nenhum valor mudou. O programa seguiu para esta linha.' : '';
}

export function mostraPassos(pai, { codigo, lang, gravacao, fim, suave }) {
  const { passos, erro } = gravacao, linhas = codigo.split('\n');
  const lista = [...passos];
  if (erro) lista.push({ ...(lista.at(-1) || { vars: [], saida: '', nivel: 1 }), linha: erro.linha, erro: erro.message });
  if (!lista.length) lista.push({ linha: 0, vars: [], saida: '', nivel: 1 });
  let i = 0, relogio = 0;
  pai.innerHTML = `<section class="passo" aria-label="Execução passo a passo">
<div class="passo-cod"><pre class="cod">${linhas.map((l, k) => `<span data-li="${k + 1}"><em>${k + 1}</em>${pinta(l, lang) || ' '}</span>`).join('')}</pre></div>
<div class="passo-lado"><h3>Variáveis</h3><ul class="vars"></ul><h3>Tela</h3><pre class="tela"></pre></div>
<div class="passo-pe"><p class="conta" aria-live="polite"></p>
<div class="controles"><button class="btn" data-anda="-1">Voltar</button><button class="btn pri" data-anda="1">Avançar</button><button class="btn" data-toca>Rodar devagar</button>
<input type="range" min="0" max="${lista.length - 1}" value="0" aria-label="Passo da execução"><span class="qual"></span></div></div></section>`;
  const $ = s => pai.querySelector(s), barra = $('input'), toca = $('[data-toca]');
  const para = () => { clearInterval(relogio); relogio = 0; toca.textContent = 'Rodar devagar'; };
  function desenha() {
    const p = lista[i], a = lista[i - 1], velho = new Map(a?.nivel === p.nivel ? a.vars : []), ultimo = i === lista.length - 1;
    pai.querySelectorAll('[data-li]').forEach(s => { const on = +s.dataset.li === p.linha; s.classList.toggle('agora', on); s.classList.toggle('falhou', on && !!p.erro); });
    const l = $('.agora'), c = $('.passo-cod'); if (l) c.scrollTo({ top: l.offsetTop - c.clientHeight / 2, behavior: suave() });
    $('.vars').innerHTML = p.vars.map(([n, v]) => `<li class="${velho.get(n) !== v ? 'nova' : ''}"><b>${esc(n)}</b><code>${esc(v)}</code></li>`).join('') || '<li class="vazia">Nenhuma ainda</li>';
    $('.tela').textContent = p.saida || ' ';
    $('.conta').textContent = p.erro ? `O programa parou aqui: ${p.erro}` : ultimo ? `${mudou(a, p)} ${fim || (gravacao.cortado ? 'A gravação para aqui, porque o programa é longo.' : 'Fim do programa.')}`.trim() : mudou(a, p);
    barra.value = i; $('.qual').textContent = `${i + 1} de ${lista.length}`;
    $('[data-anda="-1"]').disabled = !i; $('[data-anda="1"]').disabled = toca.disabled = ultimo; if (ultimo && relogio) para();
  }
  const vai = n => { i = Math.max(0, Math.min(lista.length - 1, n)); desenha(); };
  pai.querySelectorAll('[data-anda]').forEach(b => { b.onclick = () => { para(); vai(i + +b.dataset.anda); }; });
  barra.oninput = () => { para(); vai(+barra.value); };
  toca.onclick = () => { if (relogio) { para(); return; } toca.textContent = 'Pausar'; relogio = setInterval(() => { if (!pai.isConnected) para(); else vai(i + 1); }, 900); };
  desenha();
  pai.firstElementChild.scrollIntoView({ block: 'nearest', behavior: suave() });
}
