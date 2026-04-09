import { describe, it, expect, vi, beforeEach } from 'vitest';
import { validateEngines } from '../src/gatekeeper/validator.js';
import * as system from '../src/gatekeeper/system.js';

// Mock system calls
vi.mock('../src/gatekeeper/system.js', () => ({
  getSystemVersion: vi.fn(),
}));

describe('Gatekeeper Engine Validator', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should pass if all engines satisfy requirements', async () => {
    const engines = { node: '>=18.0.0', npm: '>=9.0.0' };
    vi.mocked(system.getSystemVersion).mockImplementation(async (name) => {
      if (name === 'node') return '20.0.0';
      if (name === 'npm') return '10.0.0';
      return '0.0.0';
    });

    const results = await validateEngines(engines);
    expect(results.every(r => r.satisfied)).toBe(true);
    expect(results.length).toBe(2);
  });

  it('should fail if one engine does not satisfy requirements', async () => {
    const engines = { node: '>=20.0.0' };
    vi.mocked(system.getSystemVersion).mockImplementation(async () => '18.0.0');

    const results = await validateEngines(engines);
    expect(results[0].satisfied).toBe(false);
    expect(results[0].name).toBe('node');
  });

  it('should handle missing engines gracefully', async () => {
    const engines = {};
    const results = await validateEngines(engines);
    expect(results).toEqual([]);
  });
});
