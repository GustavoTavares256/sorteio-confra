import { PrismaLibSql } from '@prisma/adapter-libsql';
import { PrismaClient } from '@prisma/client';
import { env } from './env.js';

// libSQL funciona com arquivo local (file:./dev.db) e com Turso na nuvem (libsql://...).
const adapter = new PrismaLibSql({
  url: env.DATABASE_URL,
  ...(env.DATABASE_AUTH_TOKEN && { authToken: env.DATABASE_AUTH_TOKEN }),
});

export const prisma = new PrismaClient({ adapter });
