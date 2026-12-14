// Eventos do organizador ficam salvos apenas neste navegador (não há conta/login).
const KEY = 'amigo-secreto:events';

function read() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || '{}');
    return data && typeof data === 'object' ? data : {};
  } catch {
    return {};
  }
}
function write(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
  window.dispatchEvent(new Event('amigo-secreto:storage'));
}

export const storage = {
  all: () => Object.values(read()).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')),
  get: (id) => read()[id] || null,
  save(id, patch) {
    const data = read();
    data[id] = { ...(data[id] || { id, createdAt: new Date().toISOString() }), ...patch };
    write(data);
    return data[id];
  },
  saveLinks(id, links) {
    const current = this.get(id)?.links || {};
    const next = { ...current };
    for (const l of links) next[l.participantId] = l.url;
    return this.save(id, { links: next });
  },
  remove(id) {
    const data = read();
    delete data[id];
    write(data);
  },
};
