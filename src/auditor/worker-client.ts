import { Worker } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Runs the hashing logic in a separate worker thread.
 * @param files Array of absolute file paths to hash
 * @returns A record of file path to hash string
 */
export async function runHashingWorker(files: string[]): Promise<Record<string, string>> {
  return new Promise((resolve, reject) => {
    // Determine worker path.
    const isTs = import.meta.url.endsWith('.ts') || process.env.VITEST;
    let workerPath = path.resolve(__dirname, isTs ? 'worker.ts' : 'worker.js');

    // If bundled, it might be in an auditor subfolder
    if (!isTs && !fs.existsSync(workerPath)) {
      workerPath = path.resolve(__dirname, 'auditor', 'worker.js');
    }

    // Still not found? Fallback to same dir (for flattened builds)
    if (!isTs && !fs.existsSync(workerPath)) {
        workerPath = path.resolve(__dirname, 'worker.js');
    }

    const worker = new Worker(workerPath, {
      workerData: { files },
      execArgv: isTs ? ['--import', 'tsx'] : [],
    });

    worker.on('message', resolve);
    worker.on('error', reject);
    worker.on('exit', (code) => {
      if (code !== 0) reject(new Error(`Worker stopped with exit code ${code}`));
    });
  });
}
