import semver from 'semver';

export interface VersionCheckResult {
  satisfied: boolean;
  required: string;
  actual: string;
  name: string;
}

/**
 * Validates a component version against a semver range.
 * @param name The name of the component (node, npm, pnpm, etc.)
 * @param requiredRange The semver range requirement from package.json
 * @param actualVersion The currently installed version
 */
export function validateVersion(
  name: string,
  requiredRange: string,
  actualVersion: string
): VersionCheckResult {
  // Coerce actual version to handle cases like "v20.0.0" -> "20.0.0"
  const coercedVersion = semver.coerce(actualVersion)?.version || actualVersion;
  
  const satisfied = semver.satisfies(coercedVersion, requiredRange);

  return {
    name,
    satisfied,
    required: requiredRange,
    actual: coercedVersion,
  };
}
