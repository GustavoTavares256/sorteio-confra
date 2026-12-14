import { useCallback, useEffect, useState } from 'react';
import { eventsService } from '../services/eventsService.js';
import { storage } from '../services/storage.js';
import { getStatus } from '../services/api.js';

/** Lê o token do link de administração (#token) e o guarda neste navegador. */
function resolveToken(id) {
  const fromHash = window.location.hash.slice(1);
  if (/^[A-Za-z0-9_-]{43}$/.test(fromHash)) {
    storage.save(id, { adminToken: fromHash });
    // Tira o token da barra de endereço (evita aparecer em prints/compartilhamentos).
    window.history.replaceState(null, '', window.location.pathname);
    return fromHash;
  }
  return storage.get(id)?.adminToken || null;
}

export function useOrganizerEvent(id) {
  const [token] = useState(() => resolveToken(id));
  const [event, setEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [links, setLinks] = useState(() => storage.get(id)?.links || {});
  const [state, setState] = useState(token ? 'loading' : 'no-token'); // loading | ready | no-token | denied | error

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!token) return;
    if (!silent) setState('loading');
    try {
      const [ev, list] = await Promise.all([eventsService.get(id, token), eventsService.listParticipants(id, token)]);
      setEvent(ev);
      setParticipants(list);
      storage.save(id, { name: ev.name, status: ev.status });
      setState('ready');
    } catch (err) {
      const s = getStatus(err);
      if (s === 401 || s === 403 || s === 404) setState('denied');
      else if (!silent) setState('error');
    }
  }, [id, token]);

  useEffect(() => { load(); }, [load]);

  // Depois do sorteio, atualiza periodicamente quem já revelou.
  useEffect(() => {
    if (event?.status !== 'DRAWN') return undefined;
    const t = setInterval(() => load({ silent: true }), 20000);
    return () => clearInterval(t);
  }, [event?.status, load]);

  const addParticipant = async (data) => {
    const p = await eventsService.addParticipant(id, token, data);
    setParticipants((list) => [...list, p]);
    setEvent((e) => ({ ...e, participantCount: (e.participantCount || 0) + 1 }));
  };

  const removeParticipant = async (pid) => {
    await eventsService.removeParticipant(id, token, pid);
    setParticipants((list) => list.filter((p) => p.id !== pid));
  };

  const draw = async () => {
    const newLinks = await eventsService.draw(id, token);
    setLinks(storage.saveLinks(id, newLinks).links);
    await load({ silent: true });
  };

  const regenerateLink = async (pid) => {
    const link = await eventsService.regenerateLink(id, token, pid);
    setLinks(storage.saveLinks(id, [link]).links);
    return link;
  };

  const updateEvent = async (data) => {
    const ev = await eventsService.update(id, token, data);
    setEvent(ev);
    storage.save(id, { name: ev.name });
  };

  const deleteEvent = async () => {
    await eventsService.remove(id, token);
    storage.remove(id);
  };

  return { token, event, participants, links, state, reload: load, addParticipant, removeParticipant, draw, regenerateLink, updateEvent, deleteEvent };
}
