import { describe, it, expect, vi } from 'vitest';
import { calculateFileHash } from '../src/auditor/hashing.js';
import fs from 'fs/promises';

// Mock fs
vi.mock('fs/promises', () => ({
  default: {
    readFile: vi.fn(),
  },
}));

describe('Auditor Hashing Logic', () => {
  it('should calculate consistent SHA-256 hash for file content', async () => {
    const mockContent = JSON.stringify({ name: 'test-pkg', version: '1.0.0' });
    vi.mocked(fs.readFile).mockResolvedValue(mockContent);

    const hash1 = await calculateFileHash('package-lock.json');
    const hash2 = await calculateFileHash('package-lock.json');

    expect(hash1).toBeDefined();
    expect(hash1).toBe(hash2);
    expect(hash1.length).toBe(64); // SHA-256 hex length
  });

  it('should throw if file cannot be read', async () => {
    vi.mocked(fs.readFile).mockRejectedValue(new Error('File not found'));
    await expect(calculateFileHash('non-existent.json')).rejects.toThrow();
  });
});
