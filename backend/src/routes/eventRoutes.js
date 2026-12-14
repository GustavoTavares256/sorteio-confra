import { Router } from 'express';
import * as events from '../controllers/eventController.js';
import * as participants from '../controllers/participantController.js';
import * as draw from '../controllers/drawController.js';
import { requireEventAdmin } from '../middlewares/requireEventAdmin.js';
import { createEventLimiter } from '../middlewares/rateLimit.js';

const router = Router();

// Público: qualquer pessoa pode criar um evento (recebe o link de administração).
router.post('/', createEventLimiter, events.create);

// Daqui pra baixo: exige o token do link de administração do próprio evento.
router.use('/:id', requireEventAdmin);

router.get('/:id', events.show);
router.put('/:id', events.update);
router.delete('/:id', events.remove);

router.get('/:id/participants', participants.list);
router.post('/:id/participants', participants.create);
router.delete('/:id/participants/:participantId', participants.remove);
router.post('/:id/participants/:participantId/link', draw.regenerateLink);

router.post('/:id/draw', draw.draw);
router.get('/:id/status', draw.status);

export default router;
