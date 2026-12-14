import { describe, it, expect } from 'vitest';
import { generateDerangement, isValidDerangement } from '../src/services/drawAlgorithm.js';

describe('generateDerangement', () => {
  it('nunca sorteia a própria pessoa e usa cada pessoa exatamente uma vez', () => {
    for (let n = 2; n <= 40; n++) {
      for (let run = 0; run < 50; run++) {
        const p = generateDerangement(n);
        expect(p).toHaveLength(n);
        expect(new Set(p).size).toBe(n);                 // cada um sorteado uma vez
        p.forEach((v, i) => expect(v).not.toBe(i));      // ninguém tira a si mesmo
        expect(isValidDerangement(p)).toBe(true);
      }
    }
  });

  it('funciona com grupos grandes', () => {
    expect(isValidDerangement(generateDerangement(1000))).toBe(true);
  });

  it('rejeita menos de 2 participantes', () => {
    expect(() => generateDerangement(1)).toThrow();
    expect(() => generateDerangement(0)).toThrow();
  });

  it('é uniforme entre os desarranjos possíveis (n=4 tem 9)', () => {
    const counts = new Map();
    const runs = 18_000;
    for (let i = 0; i < runs; i++) {
      const key = generateDerangement(4).join('');
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    expect(counts.size).toBe(9); // inclui trocas em pares, ex.: 1032
    for (const c of counts.values()) {
      expect(c).toBeGreaterThan((runs / 9) * 0.85);
      expect(c).toBeLessThan((runs / 9) * 1.15);
    }
  });

  it('isValidDerangement detecta permutações inválidas', () => {
    expect(isValidDerangement([1, 0])).toBe(true);
    expect(isValidDerangement([0, 1])).toBe(false);    // ponto fixo
    expect(isValidDerangement([1, 1, 0])).toBe(false); // repetido
    expect(isValidDerangement([1])).toBe(false);
  });
});
