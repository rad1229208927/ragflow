#!/usr/bin/env node

/**
 * RAGFlow 🌊
 * 
 * Visual RAG Application Builder
 * Let RAG development be as simple as building blocks
 */

import { Command } from 'commander';
import chalk from 'chalk';
import { createProject } from './commands/create.js';
import { ingestData } from './commands/ingest.js';
import { queryRAG } from './commands/query.js';
import { evaluateProject } from './commands/evaluate.js';
import { deployProject } from './commands/deploy.js';

const program = new Command();

program
  .name('ragflow')
  .description(chalk.cyan('🌊 Visual RAG Application Builder - Let RAG development be as simple as building blocks'))
  .version('0.1.0');

// Create command
program
  .command('create')
  .alias('init')
  .description('📁 Create a new RAG project')
  .argument('<name>', 'Project name')
  .option('-t, --template <template>', 'Template: qa|chat|search', 'qa')
  .option('-d, --database <db>', 'Vector database: chroma|qdrant|pinecone', 'chroma')
  .option('-m, --model <model>', 'LLM model: gpt-4|gpt-3.5|claude', 'gpt-3.5-turbo')
  .action(async (name, options) => {
    try {
      await createProject(name, options);
    } catch (error) {
      console.error(chalk.red(`❌ Error: ${error.message}`));
      process.exit(1);
    }
  });

// Ingest command
program
  .command('ingest')
  .alias('add')
  .description('📄 Ingest documents into knowledge base')
  .argument('<paths...>', 'Files or directories to ingest')
  .option('-p, --project <project>', 'Project directory', '.')
  .option('-c, --chunk-size <size>', 'Chunk size', '500')
  .option('-o, --chunk-overlap <overlap>', 'Chunk overlap', '50')
  .action(async (paths, options) => {
    try {
      await ingestData(paths, options);
    } catch (error) {
      console.error(chalk.red(`❌ Error: ${error.message}`));
      process.exit(1);
    }
  });

// Query command
program
  .command('query')
  .alias('ask')
  .description('💬 Query your RAG system')
  .argument('<question>', 'Your question')
  .option('-p, --project <project>', 'Project directory', '.')
  .option('-k, --top-k <k>', 'Number of results', '3')
  .option('--stream', 'Stream response')
  .action(async (question, options) => {
    try {
      await queryRAG(question, options);
    } catch (error) {
      console.error(chalk.red(`❌ Error: ${error.message}`));
      process.exit(1);
    }
  });

// Evaluate command
program
  .command('evaluate')
  .alias('eval')
  .description('📊 Evaluate RAG performance')
  .option('-p, --project <project>', 'Project directory', '.')
  .option('-n, --num-questions <n>', 'Number of test questions', '10')
  .action(async (options) => {
    try {
      await evaluateProject(options);
    } catch (error) {
      console.error(chalk.red(`❌ Error: ${error.message}`));
      process.exit(1);
    }
  });

// Deploy command
program
  .command('deploy')
  .description('🚀 Deploy RAG application')
  .option('-p, --project <project>', 'Project directory', '.')
  .option('-t, --target <target>', 'Deployment target: local|docker|cloud', 'local')
  .option('--port <port>', 'Port for local deployment', '3000')
  .action(async (options) => {
    try {
      await deployProject(options);
    } catch (error) {
      console.error(chalk.red(`❌ Error: ${error.message}`));
      process.exit(1);
    }
  });

// Parse and run
await program.parseAsync(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp((text) => {
    return chalk.white(text)
      .replace(/(Usage:)/, chalk.cyan('$1'))
      .replace(/(Commands:)/, chalk.cyan('$1'))
      .replace(/(Options:)/, chalk.cyan('$1'))
      .replace(/(ragflow)/, chalk.green('$1'));
  });
  
  console.log(chalk.yellow('\n💡 Quick Start:'));
  console.log(chalk.white('  ragflow create my-kb --template qa'));
  console.log(chalk.white('  cd my-kb'));
  console.log(chalk.white('  ragflow ingest ./docs'));
  console.log(chalk.white('  ragflow query "What is RAG?"'));
  console.log();
}
