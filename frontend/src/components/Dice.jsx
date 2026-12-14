import { useEffect } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { Gift } from 'lucide-react';

// Posições dos pontos numa grade 3x3 (índices 0..8)
const PIPS = { 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

function Face({ transform, children }) {
  return (
    <div
      className="absolute inset-0 grid place-items-center rounded-[18%] border border-gold-400/50
                 bg-[radial-gradient(circle_at_30%_25%,#7a1d45,#3a0d21_60%,#1c0610)]
                 shadow-[inset_0_0_25px_rgb(0_0_0/0.65),inset_0_0_0_1px_rgb(246_226_173/0.08)]"
      style={{ transform, backfaceVisibility: 'hidden' }}
    >
      {children}
    </div>
  );
}

function Pips({ n }) {
  return (
    <div className="grid size-[70%] grid-cols-3 grid-rows-3 place-items-center">
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={i}
          className={PIPS[n].includes(i)
            ? 'size-[62%] rounded-full bg-[radial-gradient(circle_at_35%_30%,#fbf1d6,#dcb262_55%,#7d5a22)] shadow-[0_0_10px_rgb(236_205_133/0.55)]'
            : ''}
        />
      ))}
    </div>
  );
}

/**
 * Dado 3D. state: 'idle' (flutua girando devagar) | 'rolling' (gira rápido) | 'settled' (para mostrando o presente).
 */
export default function Dice({ size = 140, state = 'idle' }) {
  const reduce = useReducedMotion();
  const rx = useMotionValue(-22);
  const ry = useMotionValue(32);
  const rz = useMotionValue(0);
  const transform = useTransform([rx, ry, rz], ([x, y, z]) => `rotateX(${x}deg) rotateY(${y}deg) rotateZ(${z}deg)`);

  useEffect(() => {
    let controls = [];
    const stop = () => controls.forEach((c) => c.stop());

    if (state === 'idle' && !reduce) {
      controls = [
        animate(ry, ry.get() + 360, { duration: 16, ease: 'linear', repeat: Infinity }),
        animate(rx, [-22, -32, -22], { duration: 7, ease: 'easeInOut', repeat: Infinity }),
      ];
    } else if (state === 'rolling') {
      controls = [
        animate(rx, rx.get() + 360 * 40, { duration: 40, ease: [0.4, 0, 1, 1] }),
        animate(ry, ry.get() + 360 * 52, { duration: 40, ease: [0.4, 0, 1, 1] }),
        animate(rz, rz.get() + 360 * 18, { duration: 40, ease: [0.4, 0, 1, 1] }),
      ];
    } else if (state === 'settled') {
      // Desacelera até a face do presente (frente), com algumas voltas extras.
      const target = (v, offset, turns) => Math.ceil(v.get() / 360) * 360 + 360 * turns + offset;
      const t = { duration: reduce ? 0 : 1.8, ease: [0.16, 1, 0.3, 1] };
      controls = [
        animate(rx, target(rx, -14, 2), t),
        animate(ry, target(ry, 20, 2), t),
        animate(rz, target(rz, 0, 1), t),
      ];
    }
    return stop;
  }, [state, reduce, rx, ry, rz]);

  const half = size / 2;
  const rolling = state === 'rolling';

  return (
    <motion.div
      className="relative mx-auto"
      style={{ width: size, height: size, perspective: size * 6 }}
      animate={state === 'idle' && !reduce ? { y: [0, -14, 0] } : rolling ? { y: [0, -8, 0], scale: 1.06 } : { y: 0, scale: 1 }}
      transition={state === 'idle' ? { duration: 5, repeat: Infinity, ease: 'easeInOut' } : rolling ? { duration: 0.45, repeat: Infinity } : { type: 'spring', stiffness: 120, damping: 14 }}
    >
      {/* halo de luz */}
      <motion.div
        className="absolute -inset-[60%] rounded-full bg-[radial-gradient(closest-side,rgb(236_205_133/0.32),rgb(116_25_63/0.18)_55%,transparent)] blur-md"
        animate={{ opacity: rolling ? [0.6, 1, 0.6] : state === 'settled' ? 1 : [0.45, 0.7, 0.45], scale: rolling ? [1, 1.15, 1] : 1 }}
        transition={{ duration: rolling ? 0.8 : 4, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* sombra no chão */}
      <motion.div
        className="absolute left-1/2 top-[118%] h-[14%] w-[80%] -translate-x-1/2 rounded-[50%] bg-black/70 blur-md"
        animate={{ scale: state === 'idle' ? [1, 0.82, 1] : 1, opacity: rolling ? 0.4 : 0.8 }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div className="relative size-full" style={{ transformStyle: 'preserve-3d', transform }}>
        <Face transform={`translateZ(${half}px)`}>
          <Gift className="size-[52%] text-gold-300 drop-shadow-[0_0_12px_rgb(236_205_133/0.7)]" strokeWidth={1.4} />
        </Face>
        <Face transform={`rotateY(180deg) translateZ(${half}px)`}><Pips n={6} /></Face>
        <Face transform={`rotateY(90deg) translateZ(${half}px)`}><Pips n={3} /></Face>
        <Face transform={`rotateY(-90deg) translateZ(${half}px)`}><Pips n={4} /></Face>
        <Face transform={`rotateX(90deg) translateZ(${half}px)`}><Pips n={5} /></Face>
        <Face transform={`rotateX(-90deg) translateZ(${half}px)`}><Pips n={2} /></Face>
      </motion.div>
    </motion.div>
  );
}
