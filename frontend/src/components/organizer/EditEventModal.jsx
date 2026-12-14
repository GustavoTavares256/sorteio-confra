import { useEffect, useState } from 'react';
import Modal from '../Modal.jsx';
import Button from '../Button.jsx';
import { Field, Input, TextArea } from '../Field.jsx';
import { getErrorMessage } from '../../services/api.js';
import { useToast } from '../../hooks/useToast.jsx';

export default function EditEventModal({ open, onClose, event, onSave }) {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && event) setForm({ name: event.name, description: event.description || '' });
  }, [open, event]);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await onSave({ name: form.name, description: form.description });
      toast('Evento atualizado');
      onClose();
    } catch (err) {
      toast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Editar evento">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Nome" id="edit-name">
          <Input id="edit-name" required maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </Field>
        <Field label="Descrição" id="edit-desc">
          <TextArea id="edit-desc" maxLength={1000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </Field>
        <Button type="submit" className="w-full" loading={loading} disabled={!form.name.trim()}>Salvar</Button>
      </form>
    </Modal>
  );
}
