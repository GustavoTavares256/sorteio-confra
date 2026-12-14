import { execSync } from 'node:child_process';
import fs from 'node:fs';

// Recria o banco de teste do zero a cada execução.
export default function setup() {
  for (const f of ['test.db', 'test.db-journal']) fs.rmSync(f, { force: true });
  execSync('npx prisma migrate deploy', {
    stdio: 'ignore',
    env: { ...process.env, DATABASE_URL: 'file:./test.db' },
  });
}
