import { describe, it, expect, vi, beforeEach } from 'vitest';
import { detectTargetPort } from '../src/utils/port-detect.js';

describe('Dynamic Port Detection', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  it('should detect port from process.env.PORT', () => {
    process.env.PORT = '5000';
    expect(detectTargetPort({})).toBe(5000);
  });

  it('should detect port from package.json scripts with PORT= variable', () => {
    const pkg = {
      scripts: {
        dev: 'PORT=4000 next dev',
      },
    };
    expect(detectTargetPort(pkg)).toBe(4000);
  });

  it('should detect port from package.json scripts with --port flag', () => {
    const pkg = {
      scripts: {
        start: 'vite --port 8080',
      },
    };
    expect(detectTargetPort(pkg)).toBe(8080);
  });

  it('should default to 3000 if no port is found', () => {
    expect(detectTargetPort({})).toBe(3000);
  });
});
