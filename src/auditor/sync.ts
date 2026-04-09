import fs from 'node:fs/promises';
import path from 'node:path';

export interface SyncStatus {
  needsInstall: boolean;
  reason?: string;
  cachedHashes?: Record<string, string>;
}

/**
 * Checks if dependencies need to be installed based on a local hash cache.
 * @param cwd Current working directory
 * @param currentHashes A record of current lockfile hashes
 */
export async function checkSyncStatus(
  cwd: string,
  currentHashes: Record<string, string>
): Promise<SyncStatus> {
  const cacheDir = path.join(cwd, '.sentinel');
  const cachePath = path.join(cacheDir, 'cache.json');

  try {
    const data = await fs.readFile(cachePath, 'utf-8');
    const cachedHashes = JSON.parse(data);

    // Compare lockfiles
    for (const [file, hash] of Object.entries(currentHashes)) {
      if (cachedHashes[file] !== hash) {
        return {
          needsInstall: true,
          reason: `Hash mismatch for ${file}`,
          cachedHashes,
        };
      }
    }

    return { needsInstall: false, cachedHashes };
  } catch (error) {
    return {
      needsInstall: true,
      reason: 'No cache found or cache corrupted',
    };
  }
}

/**
 * Updates the local hash cache in .sentinel/cache.json.
 */
export async function updateCache(
  cwd: string,
  hashes: Record<string, string>
): Promise<void> {
  const cacheDir = path.join(cwd, '.sentinel');
  const cachePath = path.join(cacheDir, 'cache.json');

  await fs.mkdir(cacheDir, { recursive: true });
  await fs.writeFile(cachePath, JSON.stringify(hashes, null, 2), 'utf-8');
}
