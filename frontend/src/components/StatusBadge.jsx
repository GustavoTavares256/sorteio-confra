import { Lock, Users } from 'lucide-react';

export default function StatusBadge({ status }) {
  const drawn = status === 'DRAWN';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium
      ${drawn ? 'border-gold-400/40 bg-gold-400/10 text-gold-200' : 'border-white/10 bg-white/5 text-gold-100/70'}`}>
      {drawn ? <Lock className="size-3.5" /> : <Users className="size-3.5" />}
      {drawn ? 'Sorteio realizado' : 'Aberto para participantes'}
    </span>
  );
}
