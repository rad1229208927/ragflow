import chalk from 'chalk';
import ora from 'ora';
import * as fs from 'fs-extra';
import * as path from 'path';

interface CreateOptions {
  template?: string;
  database?: string;
  model?: string;
}

/**
 * Create a new RAG project
 */
export async function createProject(name: string, options: CreateOptions): Promise<void> {
  const spinner = ora('Creating RAG project...').start();
  
  try {
    const projectDir = path.join(process.cwd(), name);
    
    // Check if directory exists
    if (await fs.pathExists(projectDir)) {
      spinner.stop();
      console.log(chalk.red(`❌ Directory "${name}" already exists`));
      return;
    }
    
    // Create project structure
    spinner.text = 'Creating project structure...';
    await createProjectStructure(projectDir, options);
    
    // Create configuration
    spinner.text = 'Creating configuration...';
    await createConfig(projectDir, options);
    
    // Create example documents
    spinner.text = 'Adding example documents...';
    await createExamples(projectDir);
    
    // Create README
    spinner.text = 'Creating documentation...';
    await createReadme(projectDir, options);
    
    spinner.stop();
    
    console.log(chalk.green('\n✅ RAG project created successfully!\n'));
    console.log(chalk.white(`📁 Project directory: ${projectDir}`));
    console.log(chalk.white(`🎨 Template: ${options.template}`));
    console.log(chalk.white(`📊 Database: ${options.database}`));
    console.log(chalk.white(`🤖 Model: ${options.model}\n`));
    
    console.log(chalk.cyan('📖 Next steps:\n'));
    console.log(chalk.white(`  1. cd ${name}`));
    console.log(chalk.white('  2. npm install'));
    console.log(chalk.white('  3. Set your API keys in .env'));
    console.log(chalk.white('  4. ragflow ingest ./docs'));
    console.log(chalk.white('  5. ragflow query "Your question"\n'));
    
  } catch (error: any) {
    spinner.stop();
    throw error;
  }
}

/**
 * Create project directory structure
 */
async function createProjectStructure(projectDir: string, options: CreateOptions): Promise<void> {
  const directories = [
    'docs',
    'src',
    'data',
    'evaluations',
    '.ragflow'
  ];
  
  for (const dir of directories) {
    await fs.ensureDir(path.join(projectDir, dir));
  }
  
  // Create .gitignore
  const gitignore = `node_modules/
dist/
.env
.ragflow/
*.log
.DS_Store
`;
  await fs.writeFile(path.join(projectDir, '.gitignore'), gitignore);
  
  // Create .env.example
  const envExample = `# OpenAI API Key
OPENAI_API_KEY=sk-your-key-here

# Chroma DB (optional, for remote)
CHROMA_URL=http://localhost:8000

# Qdrant (optional)
QDRANT_URL=http://localhost:6333
QDRANT_API_KEY=your-key

# Pinecone (optional)
PINECONE_API_KEY=your-key
PINECONE_ENVIRONMENT=us-west1-gcp
`;
  await fs.writeFile(path.join(projectDir, '.env.example'), envExample);
}

/**
 * Create configuration file
 */
async function createConfig(projectDir: string, options: CreateOptions): Promise<void> {
  const config = {
    name: path.basename(projectDir),
    template: options.template || 'qa',
    database: {
      type: options.database || 'chroma',
      collectionName: 'ragflow-collection'
    },
    llm: {
      model: options.model || 'gpt-3.5-turbo',
      temperature: 0.7,
      maxTokens: 1000
    },
    embedding: {
      model: 'text-embedding-ada-002',
      dimensions: 1536
    },
    chunking: {
      chunkSize: 500,
      chunkOverlap: 50
    },
    retrieval: {
      topK: 3,
      similarityThreshold: 0.7
    }
  };
  
  await fs.writeFile(
    path.join(projectDir, '.ragflow', 'config.json'),
    JSON.stringify(config, null, 2)
  );
}

/**
 * Create example documents
 */
async function createExamples(projectDir: string): Promise<void> {
  const exampleDoc = `# Welcome to RAGFlow

This is an example document to help you get started with your RAG project.

## What is RAG?

RAG (Retrieval-Augmented Generation) is a technique that combines information retrieval with text generation. It allows AI models to access external knowledge bases when generating responses.

## How RAGFlow Works

1. **Ingest**: Add your documents to the knowledge base
2. **Process**: Documents are chunked and embedded
3. **Store**: Embeddings are stored in a vector database
4. **Query**: When you ask a question, relevant chunks are retrieved
5. **Generate**: The LLM generates a response using the retrieved context

## Getting Started

### Ingest Documents

\`\`\`bash
ragflow ingest ./docs
\`\`\`

### Query Your Knowledge Base

\`\`\`bash
ragflow query "What is RAG?"
\`\`\`

### Evaluate Performance

\`\`\`bash
ragflow evaluate
\`\`\`

## Support

For more information, visit our documentation.
`;
  
  await fs.writeFile(
    path.join(projectDir, 'docs', 'welcome.md'),
    exampleDoc
  );
}

/**
 * Create README file
 */
async function createReadme(projectDir: string, options: CreateOptions): Promise<void> {
  const readme = `# ${path.basename(projectDir)}

RAG Knowledge Base powered by RAGFlow 🌊

## Quick Start

\`\`\`bash
# Install dependencies
npm install

# Ingest documents
ragflow ingest ./docs

# Query your knowledge base
ragflow query "Your question"

# Evaluate performance
ragflow evaluate
\`\`\`

## Configuration

Edit \`.ragflow/config.json\` to customize:
- Vector database settings
- LLM model and parameters
- Chunking strategy
- Retrieval settings

## Documents

Add your documents to the \`docs/\` directory:
- PDF files
- Markdown files
- Text files

## Deployment

\`\`\`bash
# Local deployment
ragflow deploy --target local

# Docker deployment
ragflow deploy --target docker
\`\`\`

## Learn More

- [RAGFlow Documentation](https://github.com/rad1229208927/ragflow)
- [RAG Best Practices](https://github.com/rad1229208927/ragflow/wiki)

---

Made with 🦞 by RAGFlow
`;
  
  await fs.writeFile(path.join(projectDir, 'README.md'), readme);
}
