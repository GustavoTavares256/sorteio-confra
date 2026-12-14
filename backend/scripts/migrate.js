/**
 * Aplica as migrações de prisma/migrations no banco de DATABASE_URL.
 * Funciona com arquivo SQLite local e com Turso (libsql://), onde o
 * `prisma migrate deploy` não consegue se conectar diretamente.
 * Idempotente: registra o que já foi aplicado na tabela _app_migrations
 * (e respeita a _prisma_migrations, se o banco foi criado pelo Prisma CLI).
 */
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@libsql/client';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../prisma/migrations');
const db = createClient({ url: process.env.DATABASE_URL, authToken: process.env.DATABASE_AUTH_TOKEN || undefined });

await db.execute(`CREATE TABLE IF NOT EXISTS _app_migrations (
  name TEXT PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`);

const applied = new Set((await db.execute('SELECT name FROM _app_migrations')).rows.map((r) => r.name));
const prismaTable = await db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='_prisma_migrations'");
if (prismaTable.rows.length) {
  const rows = await db.execute('SELECT migration_name FROM _prisma_migrations WHERE finished_at IS NOT NULL');
  rows.rows.forEach((r) => applied.add(r.migration_name));
}

const pending = fs.readdirSync(dir)
  .filter((d) => fs.existsSync(path.join(dir, d, 'migration.sql')))
  .sort()
  .filter((d) => !applied.has(d));

for (const name of pending) {
  const sql = fs.readFileSync(path.join(dir, name, 'migration.sql'), 'utf8');
  await db.executeMultiple(`BEGIN;\n${sql}\nINSERT INTO _app_migrations (name) VALUES ('${name}');\nCOMMIT;`);
  console.log(`✔ Migração aplicada: ${name}`);
}
console.log(pending.length ? `${pending.length} migração(ões) aplicada(s).` : 'Banco já está atualizado.');
db.close();
