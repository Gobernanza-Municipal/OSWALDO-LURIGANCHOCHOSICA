import { exec } from 'node:child_process';
import { createApp } from './src/app.js';
import { ENV } from './src/core/config/env.js';

const server = createApp();

server.listen(ENV.PORT, ENV.HOST, () => {
  const url = `http://${ENV.HOST}:${ENV.PORT}`;
  console.log('\n====================================================');
  console.log(`  Portal Oswaldo Vargas activo en: ${url}`);
  console.log(`  Topología A | Frontend: ${ENV.FRONTEND_DIR}`);
  console.log('  Autoría: Ricardo Alonso Rodriguez Malaver (DNI: 74909613)');
  console.log('  Presiona Ctrl + C para detener el servidor.');
  console.log('====================================================\n');

  if (ENV.AUTO_OPEN) {
    const cmd = process.platform === 'win32' ? `start ${url}` : `open ${url}`;
    exec(cmd, () => {});
  }
});

export { server };
