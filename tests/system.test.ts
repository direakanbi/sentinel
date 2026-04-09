import { describe, it, expect, vi } from 'vitest';
import { getSystemVersion } from '../src/gatekeeper/system.js';

// Mock execa
vi.mock('execa', () => ({
  execa: vi.fn(async (cmd: string) => {
    if (cmd === 'npm') return { stdout: '9.5.0' };
    if (cmd === 'node') return { stdout: 'v18.16.0' };
    throw new Error('Command not found');
  }),
}));

describe('Gatekeeper System Detection', () => {
  it('should return node version', async () => {
    const version = await getSystemVersion('node');
    expect(version).toBe('v18.16.0');
  });

  it('should return npm version', async () => {
    const version = await getSystemVersion('npm');
    expect(version).toBe('9.5.0');
  });

  it('should handle missing command gracefully', async () => {
    await expect(getSystemVersion('unknown')).rejects.toThrow();
  });
});
