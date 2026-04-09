import { describe, it, expect, vi, beforeEach } from 'vitest';
import { checkSyncStatus, updateCache } from '../src/auditor/sync.js';
import fs from 'fs/promises';
import path from 'path';

vi.mock('fs/promises', () => ({
  default: {
    readFile: vi.fn(),
    writeFile: vi.fn(),
    mkdir: vi.fn(),
  },
}));

describe('Auditor Sync Status', () => {
  const mockCwd = '/test/project';
  const cachePath = path.join(mockCwd, '.sentinel', 'cache.json');

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return needsInstall=true if cache file is missing', async () => {
    vi.mocked(fs.readFile).mockRejectedValue(new Error('ENOENT'));
    
    const currentHashes = { 'package-lock.json': 'abc' };
    const status = await checkSyncStatus(mockCwd, currentHashes);
    
    expect(status.needsInstall).toBe(true);
    expect(status.reason).toContain('No cache found');
  });

  it('should return needsInstall=true if hashes mismatch', async () => {
    const cachedHashes = JSON.stringify({ 'package-lock.json': 'old' });
    vi.mocked(fs.readFile).mockResolvedValue(cachedHashes);
    
    const currentHashes = { 'package-lock.json': 'new' };
    const status = await checkSyncStatus(mockCwd, currentHashes);
    
    expect(status.needsInstall).toBe(true);
    expect(status.reason).toContain('mismatch');
  });

  it('should return needsInstall=false if hashes match', async () => {
    const cachedHashes = JSON.stringify({ 'package-lock.json': 'match' });
    vi.mocked(fs.readFile).mockResolvedValue(cachedHashes);
    
    const currentHashes = { 'package-lock.json': 'match' };
    const status = await checkSyncStatus(mockCwd, currentHashes);
    
    expect(status.needsInstall).toBe(false);
  });
});
