import { describe, it, expect, vi } from 'vitest';
import { validateVersion, VersionCheckResult } from '../src/gatekeeper/version.js';

describe('Gatekeeper Version Enforcement', () => {
  it('should pass if node version satisfies the range', () => {
    const result: VersionCheckResult = validateVersion('node', '>=18.0.0', '20.0.0');
    expect(result.satisfied).toBe(true);
  });

  it('should fail if node version is below the range', () => {
    const result: VersionCheckResult = validateVersion('node', '>=20.0.0', '18.0.0');
    expect(result.satisfied).toBe(false);
    expect(result.required).toBe('>=20.0.0');
    expect(result.actual).toBe('18.0.0');
  });

  it('should pass if npm version satisfies the range', () => {
    const result: VersionCheckResult = validateVersion('npm', '>=9.0.0', '10.0.0');
    expect(result.satisfied).toBe(true);
  });

  it('should fail if package manager version is below the range', () => {
    const result: VersionCheckResult = validateVersion('pnpm', '>=8.0.0', '7.0.0');
    expect(result.satisfied).toBe(false);
  });
});
