import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { hashToken, isWellFormedToken } from '../utils/tokens.js';

/**
 * Autoriza o organizador pelo token secreto do link de administração
 * (header "Authorization: Bearer <token>"). Conhecer o ID do evento não basta:
 * o token precisa corresponder ao evento acessado.
 * Coloca o evento em req.event.
 */
export async function requireEventAdmin(req, res, next) {
  const [scheme, token] = (req.get('authorization') || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw AppError.unauthorized('Link de administração ausente');
  if (!isWellFormedToken(token)) throw AppError.unauthorized('Link de administração inválido');

  const event = await prisma.event.findUnique({ where: { adminTokenHash: hashToken(token) } });
  if (!event) throw AppError.unauthorized('Link de administração inválido');

  // Para rotas /events/:id, o token tem que ser deste evento.
  if (req.params.id && req.params.id !== event.id) throw AppError.forbidden();

  req.event = event;
  next();
}
