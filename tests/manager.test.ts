import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getProcessOnPort, killProcess } from '../src/manager/manager.js';
import findProcess from 'find-process';
import fkill from 'fkill';

vi.mock('find-process', () => ({
  default: vi.fn(),
}));

vi.mock('fkill', () => ({
  default: vi.fn(),
}));

describe('Port Manager', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return process info if a port is occupied', async () => {
    const mockProcess = { pid: 1234, name: 'node' };
    vi.mocked(findProcess).mockResolvedValue([mockProcess]);

    const result = await getProcessOnPort(3000);
    expect(result).toEqual(mockProcess);
    expect(findProcess).toHaveBeenCalledWith('port', 3000);
  });

  it('should return null if a port is free', async () => {
    vi.mocked(findProcess).mockResolvedValue([]);

    const result = await getProcessOnPort(3000);
    expect(result).toBeNull();
  });

  it('should call fkill when killing a process', async () => {
    await killProcess(1234);
    expect(fkill).toHaveBeenCalledWith(1234, { force: true });
  });
});
