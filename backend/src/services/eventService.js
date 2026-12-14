import { prisma } from '../config/prisma.js';
import { generateToken, hashToken } from '../utils/tokens.js';
import { serializeEvent } from './serializers.js';

export function buildAdminUrl(baseUrl, eventId, adminToken) {
  // Token no fragmento (#): o navegador não o envia em requisições nem no Referer.
  return `${baseUrl}/organizar/${eventId}#${adminToken}`;
}

export async function createEvent({ name, description }, baseUrl) {
  const adminToken = generateToken();
  const event = await prisma.event.create({
    data: { name, description, adminTokenHash: hashToken(adminToken) },
  });
  // O token em claro só é devolvido aqui, uma única vez.
  return {
    event: serializeEvent(event, 0),
    adminToken,
    adminUrl: buildAdminUrl(baseUrl, event.id, adminToken),
  };
}

export async function getEvent(event) {
  const count = await prisma.participant.count({ where: { eventId: event.id } });
  return serializeEvent(event, count);
}

export async function updateEvent(event, data) {
  const updated = await prisma.event.update({
    where: { id: event.id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
    },
  });
  return getEvent(updated);
}

export async function deleteEvent(event) {
  await prisma.event.delete({ where: { id: event.id } });
}
