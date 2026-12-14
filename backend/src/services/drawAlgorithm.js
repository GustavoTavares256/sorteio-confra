import crypto from 'node:crypto';

/**
 * Gera um desarranjo aleatório uniforme de tamanho n: uma permutação `p`
 * em que p[i] !== i para todo i (ninguém tira a si mesmo) e cada índice
 * aparece exatamente uma vez (cada pessoa é sorteada exatamente uma vez).
 *
 * Método: embaralhamento Fisher–Yates com aleatoriedade criptográfica,
 * repetido até não haver pontos fixos. A probabilidade de sucesso por
 * tentativa tende a 1/e (~37%), então em média ~2,7 tentativas bastam.
 * Diferente da técnica de "ciclo único", todos os desarranjos possíveis
 * têm a mesma chance (incluindo trocas entre pares).
 *
 * @param {number} n quantidade de participantes (>= 2)
 * @param {(max:number)=>number} randomInt fonte de aleatoriedade (injetável para testes)
 * @returns {number[]}
 */
export function generateDerangement(n, randomInt = crypto.randomInt) {
  if (!Number.isInteger(n) || n < 2) throw new Error('São necessários pelo menos 2 participantes');

  for (let attempt = 0; attempt < 10_000; attempt++) {
    const p = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
      const j = randomInt(i + 1); // 0..i
      [p[i], p[j]] = [p[j], p[i]];
    }
    if (p.every((v, i) => v !== i)) return p;
  }
  // Estatisticamente impossível (probabilidade ~ 0.63^10000).
  throw new Error('Falha ao gerar o sorteio');
}

/** Verifica se `p` é um desarranjo válido (usado como checagem final). */
export function isValidDerangement(p) {
  const n = p.length;
  const seen = new Set(p);
  return n >= 2 && seen.size === n && p.every((v, i) => Number.isInteger(v) && v >= 0 && v < n && v !== i);
}
