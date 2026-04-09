import fs from 'node:fs/promises';
import path from 'node:path';
import dotenv from 'dotenv';

export interface EnvCheckResult {
  missing: string[];
  secrets: SecretDetection[];
}

export interface SecretDetection {
  key: string;
  type: string;
}

/**
 * Compares .env with .env.example and detects missing variables.
 */
export async function checkEnvironment(cwd: string): Promise<EnvCheckResult> {
  const envPath = path.join(cwd, '.env');
  const examplePath = path.join(cwd, '.env.example');

  let exampleContent = '';
  let envContent = '';

  try {
    exampleContent = await fs.readFile(examplePath, 'utf-8');
  } catch {
    // If no example file, skip check
    return { missing: [], secrets: [] };
  }

  try {
    envContent = await fs.readFile(envPath, 'utf-8');
  } catch {
    // If no .env file, specify all as missing
    const exampleVars = Object.keys(dotenv.parse(exampleContent));
    return { missing: exampleVars, secrets: [] };
  }

  const exampleVars = Object.keys(dotenv.parse(exampleContent));
  const envVars = Object.keys(dotenv.parse(envContent));

  const missing = exampleVars.filter((v) => !envVars.includes(v));
  const secrets = detectSecrets(envContent);

  return { missing, secrets };
}

/**
 * Scans environment content for sensitive patterns.
 */
export function detectSecrets(content: string): SecretDetection[] {
  const parsed = dotenv.parse(content);
  const detections: SecretDetection[] = [];

  const patterns = [
    { name: 'AWS Key', regex: /AKIA[0-9A-Z]{16}/ },
    { name: 'Private Key', regex: /-----BEGIN/ },
    { name: 'Generic Secret', regex: /secret|password|token|key/i },
  ];

  for (const [key, value] of Object.entries(parsed)) {
    for (const pattern of patterns) {
      if (pattern.regex.test(key) || pattern.regex.test(value)) {
        // Specifically check if the KEY name suggests it should be secret (standard)
        // or if the VALUE looks like a hardcoded secret where it shouldn't be.
        if (pattern.name === 'Generic Secret' && !/example|test|mock/i.test(value)) {
           // This is just a heuristic for the demo
        }
        
        if (pattern.name !== 'Generic Secret' || (key.toLowerCase().includes('secret') && value.length > 5 && !value.includes('example'))) {
           detections.push({ key, type: pattern.name });
           break;
        }
      }
    }
  }

  return detections;
}
