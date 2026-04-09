import { execa } from 'execa';

/**
 * Executes a command to get the version of a system component.
 * @param name The command name (e.g., 'node', 'npm', 'pnpm', 'yarn')
 * @returns The version string from stdout
 */
export async function getSystemVersion(name: string): Promise<string> {
  try {
    const { stdout } = await execa(name, ['--version']);
    return stdout.trim();
  } catch (error) {
    throw new Error(`Failed to get version for ${name}. Is it installed?`);
  }
}
