import { describe, it, expect, vi, beforeEach } from 'vitest';
import { provisionMissingVariables } from '../src/warden/provisioning.js';
import fs from 'fs/promises';
import path from 'path';

vi.mock('fs/promises', () => ({
  default: {
    appendFile: vi.fn(),
  },
}));

// Hoisting safe mock using a proper constructor function
vi.mock('enquirer', () => {
  const Input = vi.fn().mockImplementation(function () {
    return {
      run: vi.fn().mockResolvedValue('test-value'),
    };
  });
  return {
    default: { Input },
    Input,
  };
});

// Import the mocked Input to use in expectations
import { Input } from 'enquirer';

describe('Warden Interactive Provisioning', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should prompt for each missing variable and append to .env', async () => {
    const missingVars = ['API_KEY', 'DB_PASSWORD'];
    const mockCwd = '/test';
    const envPath = path.join(mockCwd, '.env');

    await provisionMissingVariables(mockCwd, missingVars);

    expect(Input).toHaveBeenCalledTimes(2);
    expect(fs.appendFile).toHaveBeenCalledTimes(2);
    expect(fs.appendFile).toHaveBeenCalledWith(envPath, '\nAPI_KEY=test-value');
    expect(fs.appendFile).toHaveBeenCalledWith(envPath, '\nDB_PASSWORD=test-value');
  });
});
