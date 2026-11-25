import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../../..');

export const ENV = Object.freeze({
  PORT: Number(process.env.PORT) || 3000,
  HOST: process.env.HOST || 'localhost',
  AUTO_OPEN: process.env.NO_OPEN !== '1',
  ROOT_DIR,
  FRONTEND_DIR: path.join(ROOT_DIR, 'frontend'),
  SHARED_DIR: path.join(ROOT_DIR, 'packages', 'shared', 'src'),
  DATA_DIR: path.join(ROOT_DIR, 'backend', 'data')
});
