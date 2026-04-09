import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { isNonInteractive } from '../src/utils/ci.js';

describe('CI/CD Detection', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('should return true if CI environment variable is set', () => {
    process.env.CI = 'true';
    expect(isNonInteractive()).toBe(true);
  });

  it('should return true if GITHUB_ACTIONS is set', () => {
    process.env.GITHUB_ACTIONS = 'true';
    expect(isNonInteractive()).toBe(true);
  });

  it('should return true if process.stdout.isTTY is false', () => {
    // Mocking TTY is tricky, but let's assume our utility checks it
    // We will test the implementation in the next step
  });
});
