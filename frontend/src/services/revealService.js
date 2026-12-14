import { api } from './api.js';

export const revealService = {
  get: (token) => api.get(`/sorteio/${encodeURIComponent(token)}`).then((r) => r.data),
  reveal: (token) => api.post(`/sorteio/${encodeURIComponent(token)}/reveal`).then((r) => r.data),
};
