import java from './fases/java.js';
import dotnet from './fases/dotnet.js';
import limpo from './fases/limpo.js';
import kubernetes from './fases/kubernetes.js';
import linux from './fases/linux.js';
import hacking from './fases/hacking.js';
import criptografia from './fases/criptografia.js';
import maisjava from './fases/mais-java.js';
import maisdotnet from './fases/mais-dotnet.js';
import maislimpo from './fases/mais-limpo.js';
import maiskubernetes from './fases/mais-kubernetes.js';
import maislinux from './fases/mais-linux.js';
import maishacking from './fases/mais-hacking.js';
import maiscriptografia from './fases/mais-criptografia.js';
import golpes from './fases/golpes.js';
import internet from './fases/internet.js';

const codigo = { sim: 'Pode subir', nao: 'Não sobe', marca: 'Marque até 3 linhas suspeitas', evento: 'Diário de produção', certo: 'Uma versão correta' };
const vida = { sim: 'Pode seguir', nao: 'Paro aqui', marca: 'Marque até 3 linhas suspeitas', evento: 'O que aconteceu depois', certo: 'O que fazer' };
// fases escritas para qualquer idade: letra maior, conferir não custa pontos e o recado vai para a família
const familia = { ...vida, sim: 'É seguro', nao: 'É golpe', marca: 'Toque no que parece estranho', barrou: 'Você não caiu no golpe', passou: 'Era golpe' };
golpes.forEach((f, i) => { f.id = `golpes-${i + 1}`; f.simples = true; f.palavras = familia; });

export const TRILHAS = [
  { id: 'java', nome: 'Java', cor: '#f89820', claro: '#2b5f87', base: '#2f6690', resumo: 'Permissão, dinheiro, datas, transações, concorrência e testes que provam alguma coisa.', palavras: codigo, fases: [...java, ...maisjava] },
  { id: 'dotnet', nome: 'C# e .NET', cor: '#d08fe0', claro: '#5a2ca0', base: '#5a2ca0', resumo: 'Entity Framework, dados de entrada, async, permissões, desempenho e regras sem repetição.', palavras: codigo, fases: [...dotnet, ...maisdotnet] },
  { id: 'limpo', nome: 'Código limpo', cor: '#a6e22e', claro: '#41611a', base: '#45661a', resumo: 'Nomes, comentários, efeitos escondidos, refatoração segura, arquitetura e leitura de erros.', palavras: codigo, fases: [...limpo, ...maislimpo] },
  { id: 'kubernetes', nome: 'Kubernetes', cor: '#7aa8ff', claro: '#2459c4', base: '#326ce5', resumo: 'Segredos, permissões, limites, publicação sem queda, tarefas agendadas e diagnóstico de falhas.', palavras: codigo, fases: [...kubernetes, ...maiskubernetes] },
  { id: 'linux', nome: 'Linux e terminal', cor: '#fcc624', claro: '#725400', base: '#fcc624', sobre: '#1d1f22', resumo: 'Registros, permissões, disco cheio, firewall, scripts que apagam demais e backup.', palavras: codigo, fases: [...linux, ...maislinux] },
  { id: 'hacking', nome: 'Hacking ético', cor: '#ff7072', claro: '#a8242b', base: '#a8242b', resumo: 'Doze laboratórios para explorar e corrigir, e o limite que separa teste de invasão.', palavras: codigo, fases: [...hacking, ...maishacking] },
  { id: 'criptografia', nome: 'Criptografia', cor: '#ff7ab0', claro: '#96245a', base: '#96245a', resumo: 'Quebre códigos históricos e reconheça os mesmos erros no código de hoje.', palavras: codigo, fases: [...criptografia, ...maiscriptografia] },
  { id: 'internet', nome: 'Segurança na internet', cor: '#2fd3bf', claro: '#0b6c61', base: '#0b7468', resumo: 'Golpes por telefone, mensagem e vídeo. Depois, senhas, códigos de acesso e o que não colar no chat.', palavras: vida, fases: [...golpes, ...internet],
    partes: [
      ['Golpes do dia a dia', 'Para pais, avós e quem ajuda a família com o celular. Letra maior, sem termos técnicos, e conferir não custa pontos.', golpes],
      ['Senhas, links e trabalho', 'Para quem usa a internet todos os dias, em casa e no serviço.', internet],
    ] },
];

for (const t of TRILHAS) t.fases.forEach((f, i) => {
  // o progresso salvo depende do id: cada parte conta as suas fases, e a ordem na tela pode mudar
  f.id ??= `${t.id}-${(t.partes?.[1][2] || t.fases).indexOf(f) + 1}`; f.n = i + 1; f.trilha = t;
  if (!f.simples) f.palavras = f.palavras === 'vida' ? vida : t.palavras;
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
  return Math.max(10, n - (f.simples ? 0 : pistas * 10));
}
export const notaLab = ({ dicas = 0, viu = false, erros = 0 }) => Math.max(10, 100 - (viu ? 60 : dicas * 10) - erros * 20);
