import { Router } from 'express';
import eventRoutes from './eventRoutes.js';
import publicRoutes from './publicRoutes.js';

const router = Router();
router.get('/health', (req, res) => res.json({ status: 'ok' }));
router.use('/events', eventRoutes);
router.use('/sorteio', publicRoutes);
export default router;
