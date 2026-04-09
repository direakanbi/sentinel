import fs from 'node:fs/promises';
import path from 'node:path';
import enquirer from 'enquirer';

const { Input } = enquirer as any;

/**
 * Prompts the user to input values for missing environment variables.
 * @param cwd Current working directory
 * @param missingVars List of keys that are missing in .env
 */
export async function provisionMissingVariables(
  cwd: string,
  missingVars: string[]
): Promise<void> {
  const envPath = path.join(cwd, '.env');

  for (const key of missingVars) {
    const prompt = new Input({
      name: 'value',
      message: `Enter value for ${key}:`,
    });

    const value = await prompt.run();
    await fs.appendFile(envPath, `\n${key}=${value}`);
  }
}
