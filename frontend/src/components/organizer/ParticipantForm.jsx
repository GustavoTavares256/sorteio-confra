import { useRef, useState } from 'react';
import { UserPlus } from 'lucide-react';
import Button from '../Button.jsx';
import { Input } from '../Field.jsx';
import { getErrorMessage } from '../../services/api.js';
import { useToast } from '../../hooks/useToast.jsx';

export default function ParticipantForm({ onAdd }) {
  const toast = useToast();
  const nameRef = useRef(null);
  const [form, setForm] = useState({ name: '', phone: '' });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setLoading(true);
    try {
      await onAdd({ name: form.name, phone: form.phone || null });
      setForm({ name: '', phone: '' });
      nameRef.current?.focus();
    } catch (err) {
      toast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-[1.3fr_1fr_auto]">
      <Input
        ref={nameRef} aria-label="Nome do participante" placeholder="Nome" maxLength={80} required autoComplete="off"
        value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
      />
      <Input
        aria-label="WhatsApp (opcional)" placeholder="WhatsApp" inputMode="tel" maxLength={20} autoComplete="off"
        value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
      />
      <Button type="submit" className="h-12" loading={loading} disabled={!form.name.trim()}>
        <UserPlus className="size-4" /> Adicionar
      </Button>
    </form>
  );
}
