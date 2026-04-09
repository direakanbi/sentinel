import isInteractive from 'is-interactive';

/**
 * Detects if the current environment is non-interactive (CI/CD or piped).
 * @returns true if non-interactive
 */
export function isNonInteractive(): boolean {
  // If explicitly in CI, it's non-interactive
  if (process.env.CI === 'true' || process.env.GITHUB_ACTIONS === 'true') {
    return true;
  }

  // Check if current stdout is a TTY and interactive
  return !isInteractive();
}
