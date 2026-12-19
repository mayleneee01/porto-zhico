const { execFileSync, spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { loadEnvConfig } = require('@next/env');
const [mode, ...args] = process.argv.slice(2);
const hosted = Boolean(process.env.VERCEL);
loadEnvConfig(process.cwd(), mode === 'dev');

async function localDatabase() {
  const root = path.resolve('.local-data');
  fs.mkdirSync(root, { recursive: true, mode: 0o700 });
  const data = path.join(root, 'pg');
  const bin = execFileSync('pg_config', ['--bindir'], { encoding: 'utf8' }).trim();
  const run = (tool, ...params) => execFileSync(path.join(bin, tool), ['-D', data, ...params], {stdio:'inherit'});
  if (!fs.existsSync(path.join(data, 'PG_VERSION'))) {
    run('initdb', '-U', 'zhico', '--auth-local=trust', '--auth-host=reject', '-E', 'UTF8');
  }
  const socketFile = path.join(root, 'socket');
  const running = require('node:child_process').spawnSync(path.join(bin,'pg_ctl'), ['-D',data,'status']).status === 0;
  if (!running) {
    const socket = fs.mkdtempSync('/tmp/portfolio-');
    run('pg_ctl', '-o', "-k "+socket+" -c listen_addresses=''", '-l', path.join(root,'log'), '-w', 'start');
    fs.writeFileSync(socketFile, socket);
  }
  const url = 'postgresql://zhico@localhost:5432/postgres?host='+fs.readFileSync(socketFile,'utf8');
  process.env.DATABASE_POSTGRES_PRISMA_URL = process.env.DATABASE_POSTGRES_URL_NON_POOLING = url;
  process.env.PORTFOLIO_LOCAL = '1';
  process.env.VERCEL = '';
  execFileSync('./node_modules/.bin/prisma', ['db','push','--skip-generate'], {stdio:'inherit'});
  const marker = path.join(data,'portfolio-seeded');
  if (!fs.existsSync(marker)) {
    const db = new (require('../src/generated/prisma').PrismaClient)();
    try {
      await db.$transaction(Object.entries(require('../src/lib/portfolio-preview.json')).map(([model, rows]) =>
        db[model].createMany({data: rows.map((row, order) => ({...row, order})), skipDuplicates:true})));
      fs.writeFileSync(marker, '1');
    } finally { await db.$disconnect(); }
  }
  if (!args.includes('-H') && !args.includes('--hostname')) args.push('-H','127.0.0.1');
}

(async () => {
  if (!hosted && !process.env.DATABASE_POSTGRES_PRISMA_URL) await localDatabase();
  const server = spawn('./node_modules/.bin/next', [mode,...args], {stdio:'inherit'});
  for (const sig of ['SIGTERM','SIGINT']) process.on(sig, () => server.kill(sig));
  server.on('exit', code => process.exitCode = code ?? 0);
})();
