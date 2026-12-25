// Revisão espaçada: cada exercício resolvido volta depois de 1, 3, 7, 16 e 35 dias.
// Quem resolve sem ajuda avança; quem precisou de ajuda vê de novo no dia seguinte.
export const DIAS = [1, 3, 7, 16, 35], DIA = 864e5;

export function avanca(atual, sozinho, agora) {
  if (!atual) return { n: 0, em: agora + DIA };
  if (atual.em > agora) return atual; // refazer antes da hora não muda a data
  const n = sozinho ? Math.min(atual.n + 1, DIAS.length - 1) : 0;
  return { n, em: agora + DIAS[n] * DIA };
}
export const vencido = (p, agora) => !!p && p.em <= agora;
