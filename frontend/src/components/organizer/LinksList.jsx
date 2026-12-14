import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Copy, MessageCircle, RefreshCw } from 'lucide-react';
import Button from '../Button.jsx';
import { ConfirmDialog } from '../Modal.jsx';
import { Avatar } from './ParticipantList.jsx';
import { useClipboard } from '../../hooks/useClipboard.js';
import { useToast } from '../../hooks/useToast.jsx';
import { getErrorMessage } from '../../services/api.js';
import { participantMessage, whatsappUrl } from '../../services/share.js';

export default function LinksList({ event, participants, links, onRegenerate }) {
  const copy = useClipboard();
  const toast = useToast();
  const [regenFor, setRegenFor] = useState(null);
  const [loading, setLoading] = useState(false);

  async function confirmRegenerate() {
    setLoading(true);
    try {
      await onRegenerate(regenFor.id);
      toast(`Novo link gerado para ${regenFor.name}`);
      setRegenFor(null);
    } catch (err) {
      toast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <ul className="space-y-2">
        {participants.map((p, i) => {
          const url = links[p.id];
          const message = url && participantMessage({ name: p.name, eventName: event.name, url });
          return (
            <motion.li
              key={p.id}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="flex flex-col gap-3 rounded-2xl border border-gold-400/10 bg-black/25 p-3 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Avatar name={p.name} />
                <div className="min-w-0">
                  <p className="truncate font-medium text-gold-100">{p.name}</p>
                  {p.revealed ? (
                    <p className="flex items-center gap-1 text-xs text-emerald-300/90"><CheckCircle2 className="size-3.5" /> Já revelou</p>
                  ) : (
                    <p className="flex items-center gap-1 text-xs text-gold-100/45"><Clock className="size-3.5" /> Aguardando</p>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {url ? (
                  <>
                    <Button size="sm" variant="ghost" onClick={() => copy(url)} aria-label={`Copiar link de ${p.name}`}>
                      <Copy className="size-4" /> Copiar
                    </Button>
                    <a
                      href={whatsappUrl(p.phone, message)} target="_blank" rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3 text-sm text-emerald-200 transition hover:bg-emerald-500/20"
                    >
                      <MessageCircle className="size-4" /> WhatsApp
                    </a>
                  </>
                ) : (
                  <span className="self-center text-xs text-gold-100/40">Link não salvo neste navegador</span>
                )}
                <Button size="sm" variant="subtle" onClick={() => setRegenFor(p)} aria-label={`Gerar novo link para ${p.name}`} title="Gerar novo link">
                  <RefreshCw className="size-4" />
                </Button>
              </div>
            </motion.li>
          );
        })}
      </ul>

      <ConfirmDialog
        open={Boolean(regenFor)} onClose={() => setRegenFor(null)} onConfirm={confirmRegenerate} loading={loading}
        title="Gerar novo link?"
        confirmLabel="Gerar novo link"
        message={<>O link atual de <strong className="text-gold-100">{regenFor?.name}</strong> deixará de funcionar. O amigo secreto sorteado <strong className="text-gold-100">não muda</strong>.</>}
      />
    </>
  );
}
