import { env } from '../config/env.js';

/** URL pública do app, usada nos links: PUBLIC_APP_URL ou o domínio da própria requisição. */
export function getBaseUrl(req) {
  if (env.PUBLIC_APP_URL) return env.PUBLIC_APP_URL.replace(/\/+$/, '');
  return `${req.protocol}://${req.get('host')}`;
}
