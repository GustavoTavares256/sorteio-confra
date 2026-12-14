import * as drawService from '../services/drawService.js';
import { getBaseUrl } from '../utils/baseUrl.js';
import { idSchema } from '../validators/schemas.js';

export async function draw(req, res) {
  const links = await drawService.performDraw(req.event.id, getBaseUrl(req));
  res.status(201).json({ links });
}

export async function status(req, res) {
  res.json(await drawService.getDrawStatus(req.event));
}

export async function regenerateLink(req, res) {
  const participantId = idSchema.parse(req.params.participantId);
  res.json({ link: await drawService.regenerateLink(req.event.id, participantId, getBaseUrl(req)) });
}
