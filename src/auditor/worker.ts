import { parentPort, workerData } from 'node:worker_threads';
import { createHash } from 'node:crypto';
import fs from 'node:fs';

/**
 * Worker thread logic for hashing files.
 */
if (parentPort && workerData) {
  const { files } = workerData;
  const hashes: Record<string, string> = {};

  for (const file of files) {
    try {
      const content = fs.readFileSync(file);
      const hash = createHash('sha256').update(content).digest('hex');
      hashes[file] = hash;
    } catch {
      // Skip if file cannot be read
    }
  }

  parentPort.postMessage(hashes);
}
