import { useMemo } from 'react';
import { motion } from 'framer-motion';

/** Explosão de faíscas douradas a partir do centro. */
export default function GoldBurst({ count = 36 }) {
  const sparks = useMemo(() => Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.3;
    const dist = 120 + Math.random() * 220;
    return { id: i, x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, size: 2 + Math.random() * 4, delay: Math.random() * 0.15 };
  }), [count]);

  return (
    <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2">
      {sparks.map((s) => (
        <motion.span
          key={s.id}
          className="absolute rounded-full bg-gold-200 shadow-[0_0_12px_3px_rgb(236_205_133/0.7)]"
          style={{ width: s.size, height: s.size }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: s.x, y: s.y, opacity: 0, scale: 0.3 }}
          transition={{ duration: 1.6 + Math.random() * 0.6, delay: s.delay, ease: [0.16, 1, 0.3, 1] }}
        />
      ))}
    </div>
  );
}
