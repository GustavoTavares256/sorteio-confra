import { Link } from 'react-router-dom';
import { Gift } from 'lucide-react';

export default function Logo({ asLink = true }) {
  const content = (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl border border-gold-400/40 bg-wine-900/70 shadow-[0_0_20px_rgb(220_178_98/0.2)]">
        <Gift className="size-[18px] text-gold-300" strokeWidth={1.6} />
      </span>
      <span className="font-display text-xl font-semibold tracking-wide text-gold-100">
        Amigo <span className="text-gold-gradient italic">Secreto</span>
      </span>
    </span>
  );
  return asLink ? <Link to="/" className="rounded-xl">{content}</Link> : content;
}
