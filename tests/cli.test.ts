import { describe, it, expect, vi, beforeEach } from 'vitest';
import { runSentinel } from '../src/orchestrator.js';
import * as validator from '../src/gatekeeper/validator.js';
import * as sync from '../src/auditor/sync.js';
import * as warden from '../src/warden/warden.js';
import * as manager from '../src/manager/manager.js';
import { execa } from 'execa';

vi.mock('../src/gatekeeper/validator.js');
vi.mock('../src/auditor/sync.js');
vi.mock('../src/warden/warden.js');
vi.mock('../src/manager/manager.js');
vi.mock('execa');

describe('Sentinel Orchestrator', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Default success mocks
    vi.mocked(validator.validateEngines).mockResolvedValue([{ name: 'node', satisfied: true, required: '>=18', actual: '20' }]);
    vi.mocked(sync.checkSyncStatus).mockResolvedValue({ needsInstall: false });
    vi.mocked(warden.checkEnvironment).mockResolvedValue({ missing: [], secrets: [] });
    vi.mocked(manager.getProcessOnPort).mockResolvedValue(null);
  });

  it('should spawn the dev process if all checks pass', async () => {
    await runSentinel(['npm', 'run', 'dev']);
    
    expect(execa).toHaveBeenCalledWith('npm', ['run', 'dev'], expect.any(Object));
  });

  it('should not spawn if version check fails', async () => {
    vi.mocked(validator.validateEngines).mockResolvedValue([{ name: 'node', satisfied: false, required: '>=20', actual: '18' }]);
    
    await expect(runSentinel(['npm', 'run', 'dev'])).rejects.toThrow('Version requirements not met');
    
    // Check that the target command was not spawned
    const targetSpawn = vi.mocked(execa).mock.calls.find(call => call[1]?.includes('run') && call[1]?.includes('dev'));
    expect(targetSpawn).toBeUndefined();
  });
});
