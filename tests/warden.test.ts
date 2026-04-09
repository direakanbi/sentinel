import { describe, it, expect, vi, beforeEach } from 'vitest';
import { checkEnvironment, detectSecrets } from '../src/warden/warden.js';
import fs from 'fs/promises';

vi.mock('fs/promises', () => ({
  default: {
    readFile: vi.fn(),
  },
}));

describe('Warden Environment Check', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should identify missing variables from .env.example', async () => {
    const example = 'API_URL=\nAPI_KEY=';
    const actual = 'API_URL=https://api.com';
    
    vi.mocked(fs.readFile).mockResolvedValueOnce(example); // .env.example
    vi.mocked(fs.readFile).mockResolvedValueOnce(actual);  // .env

    const result = await checkEnvironment('/test');
    expect(result.missing).toContain('API_KEY');
    expect(result.missing.length).toBe(1);
  });

  it('should detect sensitive keys hardcoded in .env', () => {
    const envContent = 'AWS_SECRET_ACCESS_KEY=AKIA1234567890EXAMPLE\nSAFE_VAR=hello';
    const secrets = detectSecrets(envContent);
    
    expect(secrets.length).toBe(1);
    expect(secrets[0].key).toBe('AWS_SECRET_ACCESS_KEY');
  });

  it('should detect private keys in .env', () => {
    const envContent = 'PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\nabc\n-----END RSA PRIVATE KEY-----"';
    const secrets = detectSecrets(envContent);
    
    expect(secrets.length).toBe(1);
    expect(secrets[0].key).toBe('PRIVATE_KEY');
  });
});
