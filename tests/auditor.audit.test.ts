import { describe, it, expect, vi, beforeEach } from 'vitest';
import { runSecurityAudit } from '../src/auditor/security.js';
import { execa } from 'execa';

vi.mock('execa');

describe('Auditor Security Audit', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return critical vulnerabilities found', async () => {
    const mockAuditOutput = JSON.stringify({
      metadata: {
        vulnerabilities: {
          critical: 2,
          high: 5,
        },
      },
    });

    vi.mocked(execa).mockResolvedValue({ stdout: mockAuditOutput } as any);

    const result = await runSecurityAudit();
    expect(result.criticalCount).toBe(2);
    expect(result.isSafe).toBe(false);
  });

  it('should return isSafe=true if no critical vulnerabilities', async () => {
    const mockAuditOutput = JSON.stringify({
      metadata: {
        vulnerabilities: {
          critical: 0,
          high: 1,
        },
      },
    });

    vi.mocked(execa).mockResolvedValue({ stdout: mockAuditOutput } as any);

    const result = await runSecurityAudit();
    expect(result.criticalCount).toBe(0);
    expect(result.isSafe).toBe(true);
  });
});
