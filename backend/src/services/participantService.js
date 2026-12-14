import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { serializeParticipant } from './serializers.js';

export const MAX_PARTICIPANTS = 200;

export async function listParticipants(eventId) {
  const list = await prisma.participant.findMany({
    where: { eventId },
    orderBy: { createdAt: 'asc' },
  });
  return list.map(serializeParticipant);
}

export async function addParticipant(eventId, { name, phone }) {
  // Transação: status e limite são conferidos junto com a inserção.
  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({ where: { id: eventId } });
    if (!event) throw AppError.notFound('Evento não encontrado');
    if (event.status !== 'OPEN') throw AppError.conflict('O sorteio já foi realizado; não é possível adicionar participantes');

    const count = await tx.participant.count({ where: { eventId } });
    if (count >= MAX_PARTICIPANTS) throw AppError.conflict(`Limite de ${MAX_PARTICIPANTS} participantes atingido`);

    const exists = await tx.participant.findUnique({ where: { eventId_name: { eventId, name } } });
    if (exists) throw AppError.conflict('Já existe um participante com esse nome');

    const p = await tx.participant.create({ data: { eventId, name, phone } });
    return serializeParticipant(p);
  });
}

export async function removeParticipant(eventId, participantId) {
  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({ where: { id: eventId } });
    if (event.status !== 'OPEN') throw AppError.conflict('O sorteio já foi realizado; não é possível remover participantes');

    const { count } = await tx.participant.deleteMany({ where: { id: participantId, eventId } });
    if (count === 0) throw AppError.notFound('Participante não encontrado');
  });
}
