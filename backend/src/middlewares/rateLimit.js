import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';

const make = (windowMs, limit) => rateLimit({
  windowMs,
  limit: env.NODE_ENV === 'test' ? 10_000 : limit,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: { code: 'TOO_MANY_REQUESTS', message: 'Muitas requisições. Tente novamente em instantes.' } },
});

export const apiLimiter = make(15 * 60 * 1000, 600);      // geral
export const createEventLimiter = make(60 * 60 * 1000, 20); // criação de eventos
export const publicLimiter = make(15 * 60 * 1000, 60);      // links de participantes
