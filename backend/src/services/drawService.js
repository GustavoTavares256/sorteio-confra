import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { generateToken, hashToken } from '../utils/tokens.js';
import { generateDerangement, isValidDerangement } from './drawAlgorithm.js';

export const MIN_PARTICIPANTS = 3;

export function buildParticipantUrl(baseUrl, token) {
  return `${baseUrl}/sorteio/${token}`;
}

const toLink = (baseUrl, p, token) => ({
  participantId: p.id,
  name: p.name,
  phone: p.phone,
  url: buildParticipantUrl(baseUrl, token),
});

/**
 * Realiza o sorteio do evento, uma única vez, dentro de uma transação.
 * Devolve os links individuais (o token em claro só existe nesta resposta).
 */
export async function performDraw(eventId, baseUrl) {
  return prisma.$transaction(async (tx) => {
    // Trava otimista: só um processo consegue mudar OPEN -> DRAWN.
    const { count } = await tx.event.updateMany({
      where: { id: eventId, status: 'OPEN' },
      data: { status: 'DRAWN', drawDate: new Date() },
    });
    if (count === 0) throw AppError.conflict('O sorteio deste evento já foi realizado');

    const participants = await tx.participant.findMany({ where: { eventId }, orderBy: { createdAt: 'asc' } });
    if (participants.length < MIN_PARTICIPANTS) {
      // O throw desfaz a transação (o evento volta a OPEN).
      throw AppError.badRequest(`São necessários pelo menos ${MIN_PARTICIPANTS} participantes para o sorteio`);
    }

    const perm = generateDerangement(participants.length);
    if (!isValidDerangement(perm)) throw new Error('Sorteio inválido');

    const links = [];
    for (let i = 0; i < participants.length; i++) {
      const token = generateToken();
      await tx.participant.update({
        where: { id: participants[i].id },
        data: { tokenHash: hashToken(token), assignedParticipantId: participants[perm[i]].id },
      });
      links.push(toLink(baseUrl, participants[i], token));
    }
    return links;
  });
}

/** Gera um novo link para um participante, invalidando o anterior. O resultado não muda. */
export async function regenerateLink(eventId, participantId, baseUrl) {
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (event.status !== 'DRAWN') throw AppError.conflict('Os links só existem depois do sorteio');

  const participant = await prisma.participant.findFirst({ where: { id: participantId, eventId } });
  if (!participant) throw AppError.notFound('Participante não encontrado');

  const token = generateToken();
  await prisma.participant.update({ where: { id: participant.id }, data: { tokenHash: hashToken(token) } });
  return toLink(baseUrl, participant, token);
}

export async function getDrawStatus(event) {
  const [total, revealed] = await Promise.all([
    prisma.participant.count({ where: { eventId: event.id } }),
    prisma.participant.count({ where: { eventId: event.id, revealedAt: { not: null } } }),
  ]);
  return { status: event.status, drawDate: event.drawDate, total, revealed };
}
