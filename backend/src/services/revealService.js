import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { hashToken, isWellFormedToken } from '../utils/tokens.js';

const NOT_FOUND = 'Link inválido ou expirado';

async function findByToken(token) {
  if (!isWellFormedToken(token)) throw AppError.notFound(NOT_FOUND);
  const participant = await prisma.participant.findUnique({
    where: { tokenHash: hashToken(token) },
    include: {
      event: { select: { name: true, description: true, status: true } },
      assignedParticipant: { select: { name: true } },
    },
  });
  if (!participant || participant.event.status !== 'DRAWN' || !participant.assignedParticipant) {
    throw AppError.notFound(NOT_FOUND);
  }
  return participant;
}

/** Dados da página do participante. Só inclui o resultado se ele já revelou. */
export async function getParticipantView(token) {
  const p = await findByToken(token);
  return {
    event: { name: p.event.name, description: p.event.description },
    participant: { name: p.name },
    revealed: Boolean(p.revealedAt),
    revealedAt: p.revealedAt,
    ...(p.revealedAt && { secretFriend: { name: p.assignedParticipant.name } }),
  };
}

/**
 * Revela o amigo secreto. Idempotente: o par foi fixado no sorteio, então
 * chamadas repetidas (refresh, falha de rede, clique duplo) devolvem sempre
 * o mesmo nome. Só a primeira chamada registra revealedAt.
 */
export async function reveal(token) {
  const p = await findByToken(token);
  let revealedAt = p.revealedAt;
  if (!revealedAt) {
    revealedAt = new Date();
    await prisma.participant.updateMany({ where: { id: p.id, revealedAt: null }, data: { revealedAt } });
  }
  return {
    event: { name: p.event.name },
    participant: { name: p.name },
    revealed: true,
    revealedAt,
    secretFriend: { name: p.assignedParticipant.name },
  };
}
