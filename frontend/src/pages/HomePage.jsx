import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronRight, Dices, Link2, ShieldCheck, Sparkles } from 'lucide-react';
import Header from '../components/Header.jsx';
import Dice from '../components/Dice.jsx';
import Card from '../components/Card.jsx';
import Button from '../components/Button.jsx';
import { Field, Input, TextArea } from '../components/Field.jsx';
import { eventsService } from '../services/eventsService.js';
import { storage } from '../services/storage.js';
import { getErrorMessage } from '../services/api.js';
import { useLocalEvents } from '../hooks/useLocalEvents.js';
import { useToast } from '../hooks/useToast.jsx';

const steps = [
  { icon: Sparkles, title: 'Crie o evento', text: 'Dê um nome e adicione os participantes.' },
  { icon: Dices, title: 'Sorteie', text: 'Ninguém tira a si mesmo. Nem você vê os pares.' },
  { icon: Link2, title: 'Envie os links', text: 'Cada pessoa recebe um link secreto pelo WhatsApp.' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const myEvents = useLocalEvents();
  const [form, setForm] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setLoading(true);
    try {
      const { event, adminToken } = await eventsService.create(form);
      storage.save(event.id, { name: event.name, status: event.status, adminToken, createdAt: event.createdAt });
      toast('Evento criado! Guarde o link de administração.');
      navigate(`/organizar/${event.id}`);
    } catch (err) {
      toast(getErrorMessage(err), 'error');
      setLoading(false);
    }
  }

  return (
    <>
      <Header />
      <main className="mx-auto grid w-full max-w-5xl gap-10 px-5 pb-16 pt-4 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-14 lg:pt-10">
        <div className="text-center lg:text-left">
          <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
            O sorteio mais elegante da festa
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.15 }}
            className="mt-4 font-display text-5xl font-semibold leading-[1.02] text-gold-100 sm:text-6xl lg:text-7xl"
          >
            Quem será o seu <span className="text-gold-gradient animate-shimmer italic">amigo secreto</span>?
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
            className="mx-auto mt-5 max-w-md text-base leading-relaxed text-gold-100/60 lg:mx-0"
          >
            Organize o sorteio em minutos. Cada participante recebe um link exclusivo e descobre quem tirou
            num momento de pura expectativa.
          </motion.p>
          <Button
            size="lg" className="mt-7 lg:hidden"
            onClick={() => document.getElementById('criar')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Começar agora <ArrowRight className="size-4" />
          </Button>

          <div className="my-14 lg:my-16"><Dice size={124} /></div>

          <ul className="grid gap-3 text-left sm:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <motion.li
                key={title}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.1 }}
                className="rounded-2xl border border-gold-400/10 bg-black/20 p-4"
              >
                <Icon className="mb-2 size-5 text-gold-400" strokeWidth={1.6} />
                <p className="text-sm font-semibold text-gold-100">{title}</p>
                <p className="mt-1 text-xs leading-relaxed text-gold-100/50">{text}</p>
              </motion.li>
            ))}
          </ul>
        </div>

        <div className="space-y-6">
          <Card delay={0.2} id="criar" className="scroll-mt-6">
            <p className="eyebrow">Novo evento</p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-gold-100">Comece o sorteio</h2>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <Field label="Nome do evento" id="name">
                <Input
                  id="name" required maxLength={120} autoComplete="off"
                  placeholder="Ex.: Confraternização 2026"
                  value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </Field>
              <Field label="Descrição (opcional)" id="description" hint="Valor sugerido, data da troca, local…">
                <TextArea
                  id="description" maxLength={1000}
                  placeholder="Presentes de até R$ 100. Troca no dia 20/12."
                  value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </Field>
              <Button type="submit" size="lg" className="w-full" loading={loading} disabled={!form.name.trim()}>
                Criar evento <ArrowRight className="size-4" />
              </Button>
              <p className="flex items-start gap-2 text-xs text-gold-100/45">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-gold-400/70" />
                Sem cadastro. Você recebe um link secreto de administração para gerenciar o evento.
              </p>
            </form>
          </Card>

          {myEvents.length > 0 && (
            <Card delay={0.3}>
              <p className="eyebrow">Seus eventos neste navegador</p>
              <ul className="mt-4 divide-y divide-gold-400/10">
                {myEvents.map((ev) => (
                  <li key={ev.id}>
                    <Link to={`/organizar/${ev.id}`} className="group flex items-center justify-between gap-3 py-3">
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-gold-100">{ev.name || 'Evento'}</span>
                        <span className="text-xs text-gold-100/45">{ev.status === 'DRAWN' ? 'Sorteio realizado' : 'Aberto'}</span>
                      </span>
                      <ChevronRight className="size-4 text-gold-400/60 transition group-hover:translate-x-1" />
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </main>
    </>
  );
}
