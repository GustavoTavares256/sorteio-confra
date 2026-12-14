import { useEffect, useState } from 'react';
import { storage } from '../services/storage.js';

/** Lista reativa dos eventos salvos neste navegador. */
export function useLocalEvents() {
  const [events, setEvents] = useState(() => storage.all());
  useEffect(() => {
    const refresh = () => setEvents(storage.all());
    window.addEventListener('amigo-secreto:storage', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('amigo-secreto:storage', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return events;
}
