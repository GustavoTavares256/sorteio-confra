import { useState } from 'react';
import { Copy, Eye, EyeOff, KeyRound } from 'lucide-react';
import Button from '../Button.jsx';
import { useClipboard } from '../../hooks/useClipboard.js';

export default function AdminLinkBox({ eventId, token }) {
  const [show, setShow] = useState(false);
  const copy = useClipboard();
  const url = `${window.location.origin}/organizar/${eventId}#${token}`;

  return (
    <div className="rounded-2xl border border-gold-400/20 bg-gold-400/[0.04] p-4">
      <div className="flex items-start gap-3">
        <KeyRound className="mt-0.5 size-5 shrink-0 text-gold-400" strokeWidth={1.6} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-gold-100">Link de administração</p>
          <p className="mt-0.5 text-xs leading-relaxed text-gold-100/55">
            É a única forma de gerenciar este evento em outro aparelho. Guarde-o em local seguro e não o compartilhe.
          </p>
          <code className="mt-3 block truncate rounded-xl bg-black/40 px-3 py-2 text-xs text-gold-200/80">
            {show ? url : `${window.location.origin}/organizar/${eventId}#${'•'.repeat(16)}`}
          </code>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant="ghost" onClick={() => copy(url, 'Link de administração copiado!')}>
              <Copy className="size-4" /> Copiar
            </Button>
            <Button size="sm" variant="subtle" onClick={() => setShow((s) => !s)}>
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />} {show ? 'Ocultar' : 'Mostrar'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
