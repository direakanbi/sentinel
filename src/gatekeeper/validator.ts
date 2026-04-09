import { getSystemVersion } from './system.js';
import { validateVersion, VersionCheckResult } from './version.js';

/**
 * Validates multiple system engines against requirements.
 * @param engines An object where keys are component names and values are semver ranges
 * @returns An array of validation results
 */
export async function validateEngines(
  engines: Record<string, string>
): Promise<VersionCheckResult[]> {
  const componentNames = Object.keys(engines);
  
  const results = await Promise.all(
    componentNames.map(async (name) => {
      try {
        const requiredRange = engines[name];
        const actualVersion = await getSystemVersion(name);
        return validateVersion(name, requiredRange, actualVersion);
      } catch (error) {
        // Return a failed result if system detection fails
        return {
          name,
          satisfied: false,
          required: engines[name],
          actual: 'not found',
        };
      }
    })
  );

  return results;
}
