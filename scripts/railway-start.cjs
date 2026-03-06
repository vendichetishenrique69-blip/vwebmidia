const { spawnSync } = require('node:child_process');
const { existsSync } = require('node:fs');

const backendEntry = 'backend/dist/server.js';

if (existsSync(backendEntry) || process.env.RAILWAY_PROJECT_ID || process.env.RAILWAY_ENVIRONMENT_ID) {
  const result = spawnSync('node', [backendEntry], { stdio: 'inherit', shell: process.platform === 'win32' });
  process.exit(result.status || 0);
}

console.error('Arquivo backend/dist/server.js não encontrado.');
process.exit(1);