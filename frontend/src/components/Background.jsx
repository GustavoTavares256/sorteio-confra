import { memo, useMemo } from 'react';

/** Fundo fixo: gradientes vinho, feixe de luz, vinheta e poeira dourada flutuante. */
function Background() {
  const particles = useMemo(
    () => Array.from({ length: 38 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: 1 + Math.random() * 2.6,
      duration: 16 + Math.random() * 22,
      delay: -Math.random() * 30,
      dx: (Math.random() - 0.5) * 120,
      opacity: 0.25 + Math.random() * 0.55,
    })),
    [],
  );
  const stars = useMemo(
    () => Array.from({ length: 26 }, (_, i) => ({
      id: i, top: Math.random() * 100, left: Math.random() * 100, delay: Math.random() * 5, duration: 3 + Math.random() * 4,
    })),
    [],
  );

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden bg-ink">
      {/* brilho vinho principal */}
      <div className="absolute -top-1/3 left-1/2 h-[90vh] w-[120vw] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgb(116_25_63/0.55),rgb(58_13_33/0.25)_55%,transparent)]" />
      <div className="absolute -bottom-1/2 -left-1/4 h-[80vh] w-[80vw] rounded-[50%] bg-[radial-gradient(closest-side,rgb(86_19_48/0.35),transparent)]" />
      <div className="absolute -right-1/4 top-1/3 h-[60vh] w-[60vw] rounded-[50%] bg-[radial-gradient(closest-side,rgb(201_154_69/0.07),transparent)]" />
      {/* feixe de luz dourada */}
      <div className="absolute left-1/2 top-0 h-[70vh] w-[38rem] max-w-[90vw] -translate-x-1/2 bg-[conic-gradient(from_180deg_at_50%_0%,transparent_42%,rgb(236_205_133/0.07)_50%,transparent_58%)] blur-xl" />

      {stars.map((s) => (
        <span
          key={`s${s.id}`}
          className="absolute size-[2px] rounded-full bg-gold-200"
          style={{ top: `${s.top}%`, left: `${s.left}%`, animation: `twinkle ${s.duration}s ease-in-out ${s.delay}s infinite` }}
        />
      ))}
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute rounded-full bg-gold-300 shadow-[0_0_8px_2px_rgb(236_205_133/0.45)]"
          style={{
            left: `${p.left}%`, bottom: '-10px', width: p.size, height: p.size,
            '--dx': `${p.dx}px`, '--o': p.opacity,
            animation: `float-up ${p.duration}s linear ${p.delay}s infinite`,
          }}
        />
      ))}

      {/* textura de ruído + vinheta */}
      <div className="absolute inset-0 opacity-[0.05] mix-blend-overlay [background-image:url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22160%22 height=%22160%22><filter id=%22n%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%223%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/></svg>')]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgb(0_0_0/0.75))]" />
    </div>
  );
}

export default memo(Background);
