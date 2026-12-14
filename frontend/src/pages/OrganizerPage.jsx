import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Dices, KeyRound, Lock, Pencil, RefreshCw, ShieldAlert, Trash2 } from 'lucide-react';
import Header from '../components/Header.jsx';
import Card from '../components/Card.jsx';
import Button from '../components/Button.jsx';
import Dice from '../components/Dice.jsx';
import Spinner from '../components/Spinner.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { ConfirmDialog } from '../components/Modal.jsx';
import AdminLinkBox from '../components/organizer/AdminLinkBox.jsx';
import ParticipantForm from '../components/organizer/ParticipantForm.jsx';
import ParticipantList from '../components/organizer/ParticipantList.jsx';
import LinksList from '../components/organizer/LinksList.jsx';
import EditEventModal from '../components/organizer/EditEventModal.jsx';
import { useOrganizerEvent } from '../hooks/useOrganizerEvent.js';
import { useToast } from '../hooks/useToast.jsx';
import { getErrorMessage } from '../services/api.js';

const MIN = 3;

function CenteredMessage({ icon: Icon, title, children }) {
  return (
    <main className="mx-auto max-w-md px-5 pt-16">
      <Card className="text-center">
        <Icon className="mx-auto mb-4 size-10 text-gold-400/70" strokeWidth={1.4} />
        <h1 className="font-display text-3xl font-semibold text-gold-100">{title}</h1>
        <div className="mt-3 text-sm leading-relaxed text-gold-100/60">{children}</div>
        <Link to="/" className="mt-6 inline-block text-sm text-gold-300 underline-offset-4 hover:underline">Voltar ao início</Link>
      </Card>
    </main>
  );
}

export default function OrganizerPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const org = useOrganizerEvent(id);
  const { event, participants, links, state } = org;

  const [confirmDraw, setConfirmDraw] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [rolling, setRolling] = useState(false);

  if (state === 'no-token') {
    return (<><Header /><CenteredMessage icon={KeyRound} title="Acesso restrito">
      Para gerenciar este evento, abra o <strong className="text-gold-200">link de administração</strong> que você recebeu ao criá-lo.
    </CenteredMessage></>);
  }
  if (state === 'denied') {
    return (<><Header /><CenteredMessage icon={ShieldAlert} title="Link inválido">
      Este link de administração não é válido ou o evento foi excluído.
    </CenteredMessage></>);
  }
  if (state === 'error') {
    return (<><Header /><CenteredMessage icon={ShieldAlert} title="Não foi possível carregar">
      Verifique sua conexão. <button className="text-gold-300 underline" onClick={() => org.reload()}>Tentar novamente</button>
    </CenteredMessage></>);
  }
  if (state === 'loading' || !event) {
    return (<><Header /><div className="grid place-items-center pt-32 text-gold-300"><Spinner className="size-8" /></div></>);
  }

  const drawn = event.status === 'DRAWN';
  const revealedCount = participants.filter((p) => p.revealed).length;

  async function handleDraw() {
    setBusy(true);
    setRolling(true);
    try {
      // Pequena pausa dramática enquanto o servidor sorteia.
      await Promise.all([org.draw(), new Promise((r) => setTimeout(r, 1600))]);
      setConfirmDraw(false);
      toast('Sorteio realizado! Agora envie os links.');
    } catch (err) {
      toast(getErrorMessage(err), 'error');
      setConfirmDraw(false);
      org.reload({ silent: true });
    } finally {
      setBusy(false);
      setRolling(false);
    }
  }

  async function handleDelete() {
    setBusy(true);
    try {
      await org.deleteEvent();
      toast('Evento excluído');
      navigate('/');
    } catch (err) {
      toast(getErrorMessage(err), 'error');
      setBusy(false);
    }
  }

  return (
    <>
      <Header>
        <Button size="sm" variant="subtle" onClick={() => org.reload({ silent: true })} aria-label="Atualizar">
          <RefreshCw className="size-4" /> <span className="hidden sm:inline">Atualizar</span>
        </Button>
      </Header>

      <main className="mx-auto w-full max-w-5xl space-y-6 px-5 pb-20 sm:px-8">
        <Card>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <StatusBadge status={event.status} />
              <h1 className="mt-3 break-words font-display text-4xl font-semibold leading-tight text-gold-100 sm:text-5xl">{event.name}</h1>
              {event.description && <p className="mt-2 max-w-2xl whitespace-pre-line text-sm leading-relaxed text-gold-100/60">{event.description}</p>}
            </div>
            <div className="flex shrink-0 gap-2">
              <Button size="sm" variant="ghost" onClick={() => setEditing(true)}><Pencil className="size-4" /> Editar</Button>
              <Button size="sm" variant="danger" onClick={() => setConfirmDelete(true)} aria-label="Excluir evento"><Trash2 className="size-4" /></Button>
            </div>
          </div>
          <div className="mt-6"><AdminLinkBox eventId={event.id} token={org.token} /></div>
        </Card>

        {!drawn ? (
          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <Card delay={0.05}>
              <div className="mb-5 flex items-baseline justify-between">
                <h2 className="font-display text-2xl font-semibold text-gold-100">Participantes</h2>
                <span className="text-sm text-gold-100/50">{participants.length}</span>
              </div>
              <ParticipantForm onAdd={org.addParticipant} />
              <div className="mt-5"><ParticipantList participants={participants} onRemove={org.removeParticipant} /></div>
            </Card>

            <Card delay={0.1} className="flex flex-col items-center text-center lg:sticky lg:top-6 lg:self-start">
              <div className="my-8"><Dice size={96} state={rolling ? 'rolling' : 'idle'} /></div>
              <h2 className="font-display text-2xl font-semibold text-gold-100">Pronto para sortear?</h2>
              <p className="mt-2 text-sm leading-relaxed text-gold-100/55">
                {participants.length < MIN
                  ? `Adicione mais ${MIN - participants.length} participante${MIN - participants.length > 1 ? 's' : ''} para liberar o sorteio.`
                  : 'Depois do sorteio a lista fica travada e cada pessoa recebe seu link secreto.'}
              </p>
              <Button size="lg" className="mt-6 w-full" disabled={participants.length < MIN} onClick={() => setConfirmDraw(true)}>
                <Dices className="size-5" /> Realizar sorteio
              </Button>
            </Card>
          </div>
        ) : (
          <Card delay={0.05}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-semibold text-gold-100">Links individuais</h2>
                <p className="mt-1 max-w-xl text-sm text-gold-100/55">
                  Envie a cada pessoa o próprio link. Você acompanha quem já revelou, mas os pares continuam em segredo, inclusive para você.
                </p>
              </div>
              <div className="min-w-48">
                <div className="flex justify-between text-xs text-gold-100/60">
                  <span>Revelados</span><span className="font-semibold text-gold-200">{revealedCount}/{participants.length}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/40">
                  <motion.div
                    className="h-full rounded-full bg-[linear-gradient(90deg,#a77a30,#f6e2ad)]"
                    initial={{ width: 0 }} animate={{ width: `${participants.length ? (revealedCount / participants.length) * 100 : 0}%` }}
                    transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </div>
            </div>
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-black/25 px-3 py-2 text-xs text-gold-100/50">
              <Lock className="mt-0.5 size-3.5 shrink-0 text-gold-400/70" />
              Os links ficam salvos apenas neste navegador. Em outro aparelho, use o botão ↻ para gerar um novo link. O resultado não muda.
            </p>
            <div className="mt-5">
              <LinksList event={event} participants={participants} links={links} onRegenerate={org.regenerateLink} />
            </div>
          </Card>
        )}
      </main>

      <ConfirmDialog
        open={confirmDraw} onClose={() => setConfirmDraw(false)} onConfirm={handleDraw} loading={busy}
        title="Realizar o sorteio?"
        confirmLabel="Sortear agora"
        message={<>Serão sorteados <strong className="text-gold-100">{participants.length} participantes</strong>. Depois disso não será possível adicionar ou remover pessoas, nem sortear novamente.</>}
      />
      <ConfirmDialog
        open={confirmDelete} onClose={() => setConfirmDelete(false)} onConfirm={handleDelete} loading={busy}
        variant="danger" title="Excluir evento?" confirmLabel="Excluir definitivamente"
        message="O evento, os participantes e todos os links serão apagados. Essa ação não pode ser desfeita."
      />
      <EditEventModal open={editing} onClose={() => setEditing(false)} event={event} onSave={org.updateEvent} />
    </>
  );
}
