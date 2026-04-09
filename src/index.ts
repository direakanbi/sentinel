#!/usr/bin/env node
import { Command } from 'commander';
import { runSentinel } from './orchestrator.js';
import chalk from 'chalk';

const program = new Command();

program
  .name('sentinel')
  .description('The Deterministic Development Gateway')
  .version('1.0.0');

program
  .command('dev', { isDefault: true })
  .description('Run the development server with pre-flight checks')
  .argument('[args...]', 'Arguments to pass to the dev server (default: npm run dev)')
  .action(async (args) => {
    try {
      // Default to npm run dev if no args provided
      const targetArgs = args.length > 0 ? args : ['npm', 'run', 'dev'];
      await runSentinel(targetArgs);
    } catch (error) {
      if (error instanceof Error) {
        console.error(chalk.red(`\n💥 Fatal Error: ${error.message}`));
      }
      process.exit(1);
    }
  });

program.parse(process.argv);
