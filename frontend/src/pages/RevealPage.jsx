import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff, Gift, LinkIcon, Lock, RotateCcw, Sparkles } from 'lucide-react';
import Dice from '../components/Dice.jsx';
import Button from '../components/Button.jsx';
import Logo from '../components/Logo.jsx';
import GoldBurst from '../components/GoldBurst.jsx';
import Spinner from '../components/Spinner.jsx';
import { revealService } from '../services/revealService.js';
import { getErrorMessage, getStatus } from '../services/api.js';
import { useSuspenseMessages } from '../hooks/useSuspenseMessages.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const fade = {
  initial: { opacity: 0, y: 14, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -10, filter: 'blur(6px)' },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
};

function RevealedName({ name, hidden }) {
  return (
    <h1 aria-live="polite" className="relative font-display text-5xl font-semibold leading-tight sm:text-7xl">
      <span className={`inline-block transition duration-500 ${hidden ? 'blur-xl select-none' : ''}`}>
        {Array.from(name).map((ch, i) => (
          <motion.span
            key={`${ch}${i}`}
            className="text-gold-gradient animate-shimmer inline-block drop-shadow-[0_0_30px_rgb(236_205_133/0.35)]"
            initial={{ opacity: 0, y: 30, rotateX: -90, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' }}
            transition={{ delay: 0.25 + i * 0.06, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            {ch === ' ' ? '\u00A0' : ch}
          </motion.span>
        ))}
      </span>
    </h1>
  );
}

export default function RevealPage() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  // loading | invalid | error | intro | already | rolling | settling | revealed
  const [phase, setPhase] = useState('loading');
  const [error, setError] = useState('');
  const [hidden, setHidden] = useState(false);
  const suspense = useSuspenseMessages(phase === 'rolling', 1000);

  useEffect(() => {
    let cancelled = false;
    revealService.get(token)
      .then((d) => {
        if (cancelled) return;
        setData(d);
        setPhase(d.revealed ? 'already' : 'intro');
        document.title = `${d.event.name} · Amigo Secreto`;
      })
      .catch((err) => !cancelled && setPhase(getStatus(err) === 404 ? 'invalid' : 'error'));
    return () => { cancelled = true; };
  }, [token]);

  async function handleReveal() {
    setError('');
    setHidden(false);
    setPhase('rolling');
    try {
      // O resultado vem do servidor (fixado no sorteio). A animação só cria o suspense:
      // repetir, recarregar ou perder a conexão sempre leva ao mesmo nome.
      const [result] = await Promise.all([
        data.revealed ? Promise.resolve(data) : revealService.reveal(token),
        wait(data.revealed ? 1400 : 3600),
      ]);
      setData((d) => ({ ...d, ...result }));
      setPhase('settling');
      await wait(1900);
      setPhase('revealed');
    } catch (err) {
      setError(`${getErrorMessage(err)} Fique tranquilo: seu resultado já está guardado e não muda.`);
      setPhase(data.revealed ? 'already' : 'intro');
    }
  }

  if (phase === 'loading') {
    return <div className="grid min-h-dvh place-items-center text-gold-300"><Spinner className="size-8" /></div>;
  }

  if (phase === 'invalid' || phase === 'error') {
    return (
      <main className="grid min-h-dvh place-items-center px-5">
        <motion.div {...fade} className="glass max-w-sm rounded-3xl p-8 text-center">
          <LinkIcon className="mx-auto mb-4 size-10 text-gold-400/70" strokeWidth={1.4} />
          <h1 className="font-display text-3xl font-semibold text-gold-100">
            {phase === 'invalid' ? 'Link inválido' : 'Não foi possível carregar'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-gold-100/60">
            {phase === 'invalid'
              ? 'Este link não existe ou foi substituído por um novo. Peça ao organizador o seu link atualizado.'
              : 'Verifique sua conexão e tente novamente.'}
          </p>
          {phase === 'error' && <Button className="mt-6" onClick={() => window.location.reload()}>Tentar novamente</Button>}
        </motion.div>
      </main>
    );
  }

  const diceState = phase === 'rolling' ? 'rolling' : phase === 'settling' || phase === 'revealed' ? 'settled' : 'idle';
  const firstName = data.participant.name.split(' ')[0];

  return (
    <main className="relative flex min-h-dvh flex-col items-center overflow-hidden px-5 pb-10 pt-6 text-center">
      <Logo asLink={false} />

      {/* clarão dourado no momento da revelação */}
      <AnimatePresence>
        {phase === 'revealed' && (
          <motion.div
            key="flash" aria-hidden
            className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_50%_45%,rgb(246_226_173/0.45),transparent_60%)]"
            initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0.25] }} transition={{ duration: 1.6, times: [0, 0.15, 1] }}
          />
        )}
      </AnimatePresence>

      <div className="relative z-10 flex w-full max-w-xl flex-1 flex-col items-center justify-center">
        <motion.p {...fade} className="eyebrow">{data.event.name}</motion.p>

        <div className="relative my-12 sm:my-16">
          {phase === 'revealed' && <GoldBurst />}
          <Dice size={phase === 'revealed' ? 104 : 150} state={diceState} />
        </div>

        <div className="min-h-[15rem] w-full">
          <AnimatePresence mode="wait">
            {phase === 'intro' && (
              <motion.div key="intro" {...fade} className="space-y-5">
                <p className="text-gold-200/80">Olá, <span className="font-semibold text-gold-100">{firstName}</span></p>
                <h1 className="font-display text-4xl font-semibold leading-tight text-gold-100 sm:text-5xl">
                  Seu amigo secreto está <span className="text-gold-gradient italic">esperando</span> por você
                </h1>
                <p className="mx-auto max-w-sm text-sm text-gold-100/55">Quando estiver pronto, role o dado. Ninguém mais verá o seu resultado.</p>
                <Button size="lg" onClick={handleReveal} className="mt-2">
                  <Sparkles className="size-5" /> Revelar meu amigo secreto
                </Button>
              </motion.div>
            )}

            {phase === 'already' && (
              <motion.div key="already" {...fade} className="space-y-5">
                <p className="text-gold-200/80">Olá de novo, <span className="font-semibold text-gold-100">{firstName}</span></p>
                <h1 className="font-display text-4xl font-semibold leading-tight text-gold-100 sm:text-5xl">
                  Você já descobriu seu <span className="text-gold-gradient italic">amigo secreto</span>
                </h1>
                <p className="mx-auto max-w-sm text-sm text-gold-100/55">Esqueceu? Sem problema: o resultado continua o mesmo.</p>
                <Button size="lg" onClick={handleReveal}>
                  <RotateCcw className="size-5" /> Ver novamente
                </Button>
              </motion.div>
            )}

            {phase === 'rolling' && (
              <motion.div key="rolling" {...fade} className="space-y-3">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={suspense}
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                    className="font-display text-3xl italic text-gold-200 sm:text-4xl">{suspense}</motion.p>
                </AnimatePresence>
                <div className="mx-auto flex w-fit gap-1.5 pt-2">
                  {[0, 1, 2].map((i) => (
                    <motion.span key={i} className="size-1.5 rounded-full bg-gold-300"
                      animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }} />
                  ))}
                </div>
              </motion.div>
            )}

            {phase === 'settling' && (
              <motion.p key="settling" {...fade} className="font-display text-3xl italic text-gold-200 sm:text-4xl">
                Seu amigo secreto é…
              </motion.p>
            )}

            {phase === 'revealed' && (
              <motion.div key="revealed" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
                <p className="font-display text-2xl italic text-gold-200/80">Seu amigo secreto é…</p>
                <RevealedName name={data.secretFriend.name} hidden={hidden} />
                <motion.div
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + data.secretFriend.name.length * 0.06 }}
                  className="space-y-5 pt-2"
                >
                  <div className="glass mx-auto flex max-w-sm items-start gap-3 rounded-2xl px-4 py-3 text-left">
                    <Lock className="mt-0.5 size-5 shrink-0 text-gold-400" strokeWidth={1.6} />
                    <p className="text-sm leading-relaxed text-gold-100/75">
                      <strong className="text-gold-100">Shhh… 🤫</strong> Guarde esse segredo a sete chaves até o grande dia da revelação.
                    </p>
                  </div>
                  {data.event.description && (
                    <p className="mx-auto flex max-w-sm items-start gap-2 text-left text-xs leading-relaxed text-gold-100/50">
                      <Gift className="mt-0.5 size-4 shrink-0 text-gold-400/70" />
                      <span className="whitespace-pre-line">{data.event.description}</span>
                    </p>
                  )}
                  <Button variant="subtle" size="sm" onClick={() => setHidden((h) => !h)}>
                    {hidden ? <Eye className="size-4" /> : <EyeOff className="size-4" />} {hidden ? 'Mostrar nome' : 'Esconder nome'}
                  </Button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} role="alert"
              className="mx-auto mt-5 max-w-sm rounded-xl border border-red-400/20 bg-red-950/30 px-4 py-3 text-sm text-red-200">
              {error}
            </motion.p>
          )}
        </div>
      </div>
    </main>
  );
}
