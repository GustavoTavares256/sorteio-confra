import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Phone, Trash2, Users } from 'lucide-react';
import EmptyState from '../EmptyState.jsx';
import Spinner from '../Spinner.jsx';
import { getErrorMessage } from '../../services/api.js';
import { useToast } from '../../hooks/useToast.jsx';

export function Avatar({ name }) {
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-full border border-gold-400/25 bg-wine-800/70 font-display text-lg font-semibold text-gold-200">
      {name.trim()[0]?.toUpperCase()}
    </span>
  );
}

export default function ParticipantList({ participants, onRemove }) {
  const toast = useToast();
  const [removing, setRemoving] = useState(null);

  async function handleRemove(p) {
    setRemoving(p.id);
    try {
      await onRemove(p.id);
    } catch (err) {
      toast(getErrorMessage(err), 'error');
    } finally {
      setRemoving(null);
    }
  }

  if (participants.length === 0) {
    return (
      <EmptyState icon={Users} title="Nenhum participante ainda">
        Adicione pelo menos 3 pessoas para liberar o sorteio.
      </EmptyState>
    );
  }

  return (
    <ul className="space-y-2">
      <AnimatePresence initial={false}>
        {participants.map((p) => (
          <motion.li
            key={p.id} layout
            initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12, height: 0 }}
            className="flex items-center gap-3 rounded-2xl border border-gold-400/10 bg-black/25 px-3 py-2.5"
          >
            <Avatar name={p.name} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-gold-100">{p.name}</p>
              {p.phone && <p className="flex items-center gap-1 text-xs text-gold-100/45"><Phone className="size-3" />{p.phone}</p>}
            </div>
            <button
              onClick={() => handleRemove(p)} disabled={removing === p.id}
              className="rounded-xl p-2 text-gold-100/40 transition hover:bg-red-500/10 hover:text-red-300"
              aria-label={`Remover ${p.name}`}
            >
              {removing === p.id ? <Spinner className="size-4" /> : <Trash2 className="size-4" />}
            </button>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
