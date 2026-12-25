import java from './fases/java.js';
import dotnet from './fases/dotnet.js';
import limpo from './fases/limpo.js';
import kubernetes from './fases/kubernetes.js';
import linux from './fases/linux.js';
import hacking from './fases/hacking.js';
import criptografia from './fases/criptografia.js';
import internet from './fases/internet.js';

const codigo = { sim: 'Pode subir', nao: 'Não sobe', marca: 'Marque até 3 linhas suspeitas', evento: 'Diário de produção', certo: 'Uma versão correta' };
const vida = { sim: 'Pode seguir', nao: 'Paro aqui', marca: 'Marque até 3 linhas suspeitas', evento: 'O que aconteceu depois', certo: 'O que fazer' };

export const TRILHAS = [
  { id: 'java', nome: 'Java', cor: '#f89820', base: '#2f6690', resumo: 'Permissão, dinheiro, comparações, exceções, concorrência e testes que provam alguma coisa.', palavras: codigo, fases: java },
  { id: 'dotnet', nome: 'C# e .NET', cor: '#d08fe0', base: '#5a2ca0', resumo: 'Entity Framework, dados de entrada, conexões, desempenho e regras sem repetição.', palavras: codigo, fases: dotnet },
  { id: 'limpo', nome: 'Código limpo', cor: '#a6e22e', base: '#45661a', resumo: 'Nomes, comentários, efeitos escondidos, refatoração segura, arquitetura e leitura de erros.', palavras: codigo, fases: limpo },
  { id: 'kubernetes', nome: 'Kubernetes', cor: '#7aa8ff', base: '#326ce5', resumo: 'Segredos, permissões, limites, dados que somem, escala e diagnóstico de falhas.', palavras: codigo, fases: kubernetes },
  { id: 'linux', nome: 'Linux e terminal', cor: '#fcc624', base: '#fcc624', sobre: '#1d1f22', resumo: 'Registros, permissões, scripts que apagam demais, instalação segura e backup.', palavras: codigo, fases: linux },
  { id: 'hacking', nome: 'Hacking ético', cor: '#ff7072', base: '#a8242b', resumo: 'Sete laboratórios para explorar e corrigir, e o limite que separa teste de invasão.', palavras: codigo, fases: hacking },
  { id: 'criptografia', nome: 'Criptografia', cor: '#ff7ab0', base: '#96245a', resumo: 'Quebre códigos históricos e reconheça os mesmos erros no código de hoje.', palavras: codigo, fases: criptografia },
  { id: 'internet', nome: 'Segurança na internet', cor: '#2fd3bf', base: '#0b7468', resumo: 'Mensagens falsas, senhas, códigos de acesso, pacotes inventados e o que não colar no chat.', palavras: vida, fases: internet },
];

for (const t of TRILHAS) t.fases.forEach((f, i) => {
  f.id = `${t.id}-${i + 1}`; f.n = i + 1; f.trilha = t;
  f.palavras = f.palavras === 'vida' ? vida : t.palavras;
  if (f.testa) return;
  const linhas = f.cod.split('\n');
  f.alvos = linhas.flatMap((l, k) => (l.startsWith('»') ? [k] : []));
  f.linhas = linhas.map(l => l.replace(/^»/, ''));
  f.boa = !f.alvos.length;
});

export const TODAS = TRILHAS.flatMap(t => t.fases);

// Nota de 0 a 100. Acertar a decisão vale metade; achar a linha e o motivo, a outra metade.
export function notaRevisao(f, { aprovou, marcas = [], motivo, pistas = 0 }) {
  if (aprovou !== f.boa) return 0;
  let n = 100;
  if (!f.boa) {
    const certas = marcas.filter(m => f.alvos.includes(m)).length;
    n = 50 + (certas ? (certas === marcas.length ? 25 : 15) : 0) + (motivo === f.opcoes[0] ? 25 : 0);
  }
  return Math.max(10, n - pistas * 10);
}
export const notaLab = ({ dicas = 0, viu = false, erros = 0 }) => Math.max(10, 100 - (viu ? 60 : dicas * 10) - erros * 20);
