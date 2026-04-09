import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';

/**
 * Calculates the SHA-256 hash of a file's content.
 * @param filePath Path to the file to hash
 * @returns SHA-256 hex string
 */
export async function calculateFileHash(filePath: string): Promise<string> {
  try {
    const content = await fs.readFile(filePath);
    return createHash('sha256').update(content).digest('hex');
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to hash ${filePath}: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Validates which lockfiles exist and returns their hashes.
 */
export async function getLockfileHashes(cwd: string): Promise<Record<string, string>> {
  const possibleFiles = ['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock'];
  const hashes: Record<string, string> = {};

  for (const file of possibleFiles) {
    try {
      const path = `${cwd}/${file}`;
      hashes[file] = await calculateFileHash(path);
    } catch {
      // Ignore if file doesn't exist
    }
  }

  return hashes;
}
