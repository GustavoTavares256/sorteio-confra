import crypto from 'node:crypto';

/** Token aleatório criptograficamente seguro (256 bits, base64url). */
export function generateToken() {
  return crypto.randomBytes(32).toString('base64url');
}

/** Hash SHA-256 (hex) — é só isso que vai para o banco. */
export function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

/** Formato válido de token (evita consultas inúteis ao banco). */
export function isWellFormedToken(token) {
  return typeof token === 'string' && /^[A-Za-z0-9_-]{43}$/.test(token);
}
