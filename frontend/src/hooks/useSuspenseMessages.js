import { useEffect, useState } from 'react';

const MESSAGES = [
  'Embaralhando os destinos…',
  'O dado está decidindo…',
  'Consultando as estrelas…',
  'Quase lá…',
];

/** Alterna mensagens de suspense enquanto `active` for verdadeiro. */
export function useSuspenseMessages(active, interval = 1100) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!active) return undefined;
    setIndex(0);
    const t = setInterval(() => setIndex((i) => Math.min(i + 1, MESSAGES.length - 1)), interval);
    return () => clearInterval(t);
  }, [active, interval]);
  return MESSAGES[index];
}
