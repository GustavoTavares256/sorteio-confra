import request from 'supertest';
import { createApp } from '../src/app.js';

export const app = createApp();
export const api = () => request(app);

export async function createEvent(name = 'Confra') {
  const res = await api().post('/api/events').send({ name });
  return { id: res.body.event.id, token: res.body.adminToken, body: res.body };
}

export const auth = (token) => ({ Authorization: `Bearer ${token}` });
