import { api } from './api.js';

const auth = (token) => ({ headers: { Authorization: `Bearer ${token}` } });

export const eventsService = {
  create: (data) => api.post('/events', data).then((r) => r.data),
  get: (id, token) => api.get(`/events/${id}`, auth(token)).then((r) => r.data.event),
  update: (id, token, data) => api.put(`/events/${id}`, data, auth(token)).then((r) => r.data.event),
  remove: (id, token) => api.delete(`/events/${id}`, auth(token)),

  listParticipants: (id, token) => api.get(`/events/${id}/participants`, auth(token)).then((r) => r.data.participants),
  addParticipant: (id, token, data) => api.post(`/events/${id}/participants`, data, auth(token)).then((r) => r.data.participant),
  removeParticipant: (id, token, pid) => api.delete(`/events/${id}/participants/${pid}`, auth(token)),

  draw: (id, token) => api.post(`/events/${id}/draw`, null, auth(token)).then((r) => r.data.links),
  status: (id, token) => api.get(`/events/${id}/status`, auth(token)).then((r) => r.data),
  regenerateLink: (id, token, pid) => api.post(`/events/${id}/participants/${pid}/link`, null, auth(token)).then((r) => r.data.link),
};
