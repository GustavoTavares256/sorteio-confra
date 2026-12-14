import { Router } from 'express';
import * as reveal from '../controllers/revealController.js';
import { publicLimiter } from '../middlewares/rateLimit.js';

// Área do participante: autenticado apenas pelo token do link.
const router = Router();
router.use(publicLimiter);
router.get('/:token', reveal.show);
router.post('/:token/reveal', reveal.reveal);
export default router;
