import { describe, it, expect, vi } from 'vitest';
import { runHashingWorker } from '../src/auditor/worker-client.js';
import path from 'path';

describe('Auditor Worker Thread', () => {
  it('should run hashing in a worker thread and return result', async () => {
    // This test actually spawns a worker, so it's more of an integration test
    // For TDD purposes, we want to ensure the client-worker communication works
    const testFile = path.resolve(process.cwd(), 'package.json');
    const hashes = await runHashingWorker([testFile]);
    
    expect(hashes).toBeDefined();
    expect(typeof hashes[testFile]).toBe('string');
  });
});
