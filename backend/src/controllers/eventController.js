import * as eventService from '../services/eventService.js';
import { getBaseUrl } from '../utils/baseUrl.js';
import { createEventSchema, updateEventSchema } from '../validators/schemas.js';

export async function create(req, res) {
  const data = createEventSchema.parse(req.body ?? {});
  res.status(201).json(await eventService.createEvent(data, getBaseUrl(req)));
}

export async function show(req, res) {
  res.json({ event: await eventService.getEvent(req.event) });
}

export async function update(req, res) {
  const data = updateEventSchema.parse(req.body ?? {});
  res.json({ event: await eventService.updateEvent(req.event, data) });
}

export async function remove(req, res) {
  await eventService.deleteEvent(req.event);
  res.status(204).end();
}
