import { execa } from 'execa';
import fs from 'node:fs/promises';
import path from 'node:path';
import chalk from 'chalk';
import enquirer from 'enquirer';
import { validateEngines } from './gatekeeper/validator.js';
import { runHashingWorker } from './auditor/worker-client.js';
import { checkSyncStatus, updateCache } from './auditor/sync.js';
import { runSecurityAudit } from './auditor/security.js';
import { checkEnvironment } from './warden/warden.js';
import { provisionMissingVariables } from './warden/provisioning.js';
import { getProcessOnPort, killProcess } from './manager/manager.js';
import { isNonInteractive } from './utils/ci.js';
import { detectTargetPort } from './utils/port-detect.js';

const { Confirm } = enquirer as any;

/**
 * The unified orchestrator for Sentinel.
 */
export async function runSentinel(args: string[]): Promise<void> {
  const cwd = process.cwd();
  const isCI = isNonInteractive();
  
  console.log(chalk.cyan('🛡️  Sentinel: Starting pre-flight sequence...'));
  if (isCI) console.log(chalk.dim('Detected non-interactive/CI environment. Pre-flight will fail-hard on all issues.'));

  // 1. Load package.json
  const pkgPath = path.join(cwd, 'package.json');
  let pkg;
  try {
    const pkgData = await fs.readFile(pkgPath, 'utf-8');
    pkg = JSON.parse(pkgData);
  } catch {
    throw new Error('Could not find package.json in the current directory.');
  }

  const startTime = Date.now();

  // 2. Parallel Foundation Checks
  const existingLockfiles: string[] = [];
  for (const f of ['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock']) {
    try {
      await fs.access(path.join(cwd, f));
      existingLockfiles.push(path.join(cwd, f));
    } catch {}
  }

  // Detect port early
  const port = detectTargetPort(pkg);

  const [engineResults, currentHashes, envStatus, processOnPort, securityAudit] = await Promise.all([
    validateEngines(pkg.engines || {}),
    existingLockfiles.length > 0 ? runHashingWorker(existingLockfiles) : Promise.resolve({}),
    checkEnvironment(cwd),
    getProcessOnPort(port),
    runSecurityAudit(),
  ]);

  // 3. Engine Validation (Fatal)
  const failedEngines = engineResults.filter(r => !r.satisfied);
  if (failedEngines.length > 0) {
    console.error(chalk.red('\n❌ Version requirements not met:'));
    failedEngines.forEach(r => console.error(`  - ${r.name}: required ${r.required}, found ${r.actual}`));
    throw new Error('Version requirements not met');
  }

  // 4. Security Audit (Warning/Fatal in CI)
  if (!securityAudit.isSafe) {
    console.warn(chalk.red(`\n🛡️  Critical Security Alert: Found ${securityAudit.criticalCount} critical vulnerabilities.`));
    if (isCI) {
      throw new Error('CI Mode: Failing due to critical vulnerabilities.');
    }
  }

  // 5. Environment Warden (Interactive Provisioning)
  if (envStatus.missing.length > 0) {
    if (isCI) {
      throw new Error(`CI Mode: Missing environment variables: ${envStatus.missing.join(', ')}`);
    }
    console.log(chalk.yellow(`\n⚠️  Missing environment variables: ${envStatus.missing.join(', ')}`));
    await provisionMissingVariables(cwd, envStatus.missing);
  }

  if (envStatus.secrets.length > 0) {
    console.warn(chalk.red(`\n🛡️  Security Risk: Potential hardcoded secrets found in .env`));
    envStatus.secrets.forEach(s => console.warn(`  - [${s.type}] in ${s.key}`));
  }

  // 6. Port Management (Clean Slate)
  if (processOnPort) {
    console.log(chalk.red(`\n🚫 Port ${port} is occupied by ${processOnPort.name} (PID: ${processOnPort.pid})`));
    if (isCI) {
      throw new Error('CI Mode: Port occupied. Failing-hard.');
    }

    const prompt = new Confirm({
      name: 'kill',
      message: `Would you like to kill process ${processOnPort.name} and continue?`,
    });

    if (await prompt.run()) {
      console.log(chalk.dim(`Killing process ${processOnPort.pid}...`));
      await killProcess(processOnPort.pid);
    } else {
      throw new Error('Port remains occupied. Exiting.');
    }
  }

  // 7. Sync Status (Auto-Install)
  const syncStatus = await checkSyncStatus(cwd, currentHashes);
  if (syncStatus.needsInstall) {
    console.log(chalk.yellow(`\n📦 Dependencies out of sync: ${syncStatus.reason}`));
    const pm = pkg.engines?.pnpm ? 'pnpm' : (pkg.engines?.yarn ? 'yarn' : 'npm');
    console.log(chalk.dim(`Running ${pm} install...`));
    await execa(pm, ['install'], { stdio: 'inherit' });
    await updateCache(cwd, currentHashes);
  }

  const duration = (Date.now() - startTime) / 1000;
  console.log(chalk.green(`\n✨ Pre-flight successful! (took ${duration.toFixed(2)}s)`));

  // 8. Spawn target process
  if (args.length > 0) {
    const [command, ...cmdArgs] = args;
    await execa(command, cmdArgs, { stdio: 'inherit' });
  }
}
