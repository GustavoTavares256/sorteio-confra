import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { apiLimiter } from './middlewares/rateLimit.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';

const FRONTEND_DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend/dist');

export function createApp() {
  const app = express();

  if (env.TRUST_PROXY) app.set('trust proxy', env.TRUST_PROXY);
  app.use(helmet()); // inclui Referrer-Policy: no-referrer (os links têm tokens)
  app.use(cors({ origin: env.corsOrigins }));
  app.use(express.json({ limit: '20kb' }));

  app.use('/api', apiLimiter, routes);
  app.use('/api', notFoundHandler);

  // Em produção, serve o frontend compilado (um único serviço/domínio).
  if (fs.existsSync(path.join(FRONTEND_DIST, 'index.html'))) {
    app.use('/assets', express.static(path.join(FRONTEND_DIST, 'assets'), { immutable: true, maxAge: '1y' }));
    app.use(express.static(FRONTEND_DIST, { index: false, maxAge: '1h' }));
    // SPA: qualquer outra rota GET devolve o index.html
    app.get('/{*splat}', (req, res) => {
      res.set('Cache-Control', 'no-cache');
      res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
