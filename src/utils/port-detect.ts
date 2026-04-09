/**
 * Attempts to detect the target port from environment variables or package.json scripts.
 * @param pkg The parsed package.json object
 * @returns Detected port number or 3000 as default
 */
export function detectTargetPort(pkg: any): number {
  // 1. Check process.env.PORT
  if (process.env.PORT) {
    const port = parseInt(process.env.PORT, 10);
    if (!isNaN(port)) return port;
  }

  // 2. Scan scripts for common patterns
  const scripts = pkg.scripts || {};
  const scriptValues = Object.values(scripts).join(' ');

  // Look for PORT=xxxx
  const portEnvMatch = scriptValues.match(/PORT=(\d+)/);
  if (portEnvMatch) {
    return parseInt(portEnvMatch[1], 10);
  }

  // Look for --port xxxx or -p xxxx
  const portFlagMatch = scriptValues.match(/(?:--port|-p)\s+(\d+)/);
  if (portFlagMatch) {
    return parseInt(portFlagMatch[1], 10);
  }

  // Default
  return 3000;
}
