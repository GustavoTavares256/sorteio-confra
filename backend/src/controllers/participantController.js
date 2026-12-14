import * as participantService from '../services/participantService.js';
import { createParticipantSchema, idSchema } from '../validators/schemas.js';

export async function list(req, res) {
  res.json({ participants: await participantService.listParticipants(req.event.id) });
}

export async function create(req, res) {
  const data = createParticipantSchema.parse(req.body ?? {});
  res.status(201).json({ participant: await participantService.addParticipant(req.event.id, data) });
}

export async function remove(req, res) {
  const participantId = idSchema.parse(req.params.participantId);
  await participantService.removeParticipant(req.event.id, participantId);
  res.status(204).end();
}
