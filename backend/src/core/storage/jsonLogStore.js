import fs from 'node:fs/promises';
import path from 'node:path';
import { ENV } from '../config/env.js';

const queues = new Map();

async function appendAtomic(filePath, record) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  let list = [];
  try {
    const current = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(current);
    if (Array.isArray(parsed)) list = parsed;
  } catch {
    list = [];
  }
  list.push(record);
  const tmpPath = `${filePath}.${Date.now()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(list, null, 2), 'utf8');
  await fs.rename(tmpPath, filePath);
}

export function appendJsonRecord(filename, record) {
  const filePath = path.join(ENV.DATA_DIR, filename);
  const prev = queues.get(filePath) || Promise.resolve();
  const next = prev.catch(() => {}).then(() => appendAtomic(filePath, record));
  queues.set(filePath, next);
  return next;
}
