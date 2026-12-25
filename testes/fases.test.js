import test from 'node:test';
import assert from 'node:assert/strict';
import { TRILHAS, TODAS, notaRevisao, notaLab } from '../fonte/trilhas.js';
import { avaliaLogin } from '../fonte/fases/sql.js';

test('toda fase tem o conteúdo completo', () => {
  for (const f of TODAS) {
    for (const k of ['t', 'arq', 'porque', 'regra', 'peca']) assert.ok(f[k], `${f.id}: falta ${k}`);
    assert.equal(new Set(f.opcoes).size, 4, `${f.id}: opções`);
    assert.match(f.fonte[1], /^https:\/\//, f.id);
    if (f.testa) continue;
    assert.equal(f.pistas.length, 2, f.id);
    assert.ok(f.depois.length >= 3, f.id);
    assert.ok(f.boa || f.certo, `${f.id}: falta a correção`);
  }
});

test('toda trilha de revisão tem código com e sem problema', () => {
  for (const t of TRILHAS.filter(t => t.id !== 'hacking')) assert.equal(new Set(t.fases.filter(f => !f.testa).map(f => f.boa)).size, 2, t.id);
});

test('laboratório: o valor inicial não resolve e a solução resolve', () => {
  for (const f of TODAS.filter(f => f.testa)) {
    assert.ok(!f.testa(f.inicial).ok, `${f.id} inicial`);
    assert.ok(f.testa(f.solucao).ok, `${f.id} solução`);
    assert.ok(!f.testa('').ok, `${f.id} vazio`);
  }
});

test('login: o SQL é avaliado como um banco faria', () => {
  assert.ok(avaliaLogin("' OR 1=1 --").ok);
  assert.ok(avaliaLogin("x' OR '1'='1' OR '1'='1").ok);
  assert.ok(!avaliaLogin("' OR '1'='1").ok, 'AND vem antes de OR');
  assert.match(avaliaLogin("d'agua").resposta, /Erro no SQL/);
  assert.match(avaliaLogin("carla@loja.example' --").resposta, /carla/);
  assert.match(avaliaLogin("'").resposta, /Erro no SQL/);
});

test('nota da revisão', () => {
  const ruim = TODAS.find(f => f.boa === false), boa = TODAS.find(f => f.boa);
  assert.equal(notaRevisao(ruim, { aprovou: false, marcas: [ruim.alvos[0]], motivo: ruim.opcoes[0] }), 100);
  assert.equal(notaRevisao(ruim, { aprovou: false, motivo: ruim.opcoes[1], pistas: 2 }), 30);
  assert.equal(notaRevisao(ruim, { aprovou: true }), 0);
  assert.equal(notaRevisao(boa, { aprovou: true, pistas: 1 }), 90);
  assert.equal(notaRevisao(boa, { aprovou: false }), 0);
  assert.equal(notaLab({}), 100);
  assert.equal(notaLab({ viu: true, erros: 3 }), 10);
});

test('golpes: conferir não tira pontos e o progresso antigo continua valendo', () => {
  const g = TODAS.find(f => f.id === 'golpes-1');
  assert.equal(notaRevisao(g, { aprovou: false, marcas: [g.alvos[0]], motivo: g.opcoes[0], pistas: 2 }), 100);
  assert.equal(TODAS.find(f => f.id === 'internet-1').t, 'A taxa da encomenda');
  assert.equal(TODAS.find(f => f.id === 'internet-8').t, 'O Wi-Fi com nome conhecido');
  assert.equal(new Set(TODAS.map(f => f.id)).size, TODAS.length);
});
