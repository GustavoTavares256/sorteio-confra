// Formatos de saída da API. Nunca incluem hashes nem o par sorteado.

export function serializeEvent(event, participantCount) {
  return {
    id: event.id,
    name: event.name,
    description: event.description,
    status: event.status,
    drawDate: event.drawDate,
    createdAt: event.createdAt,
    ...(participantCount !== undefined && { participantCount }),
  };
}

export function serializeParticipant(p) {
  return {
    id: p.id,
    name: p.name,
    phone: p.phone,
    revealed: Boolean(p.revealedAt),
    revealedAt: p.revealedAt,
    createdAt: p.createdAt,
  };
}
