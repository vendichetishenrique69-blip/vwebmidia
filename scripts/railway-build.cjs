const { spawnSync } = require('node:child_process');

const isRailway = Boolean(
  process.env.RAILWAY_PROJECT_ID ||
  process.env.RAILWAY_ENVIRONMENT_ID ||
  process.env.RAILWAY_SERVICE_ID ||
  process.env.RAILWAY_PUBLIC_DOMAIN
);

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit', shell: process.platform === 'win32' });
  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}

if (isRailway) {
  console.log('Railway detectado: compilando backend.');
  run('npm', ['--prefix', 'backend', 'install']);
  run('npm', ['--prefix', 'backend', 'run', 'build']);
} else {
  run('npx', ['vite', 'build']);
}