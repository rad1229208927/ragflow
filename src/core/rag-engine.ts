import { ChromaClient, Collection } from 'chromadb';
import { OpenAI } from 'openai';
import * as fs from 'fs-extra';
import * as path from 'path';

export interface RAGConfig {
  database: {
    type: string;
    collectionName: string;
  };
  llm: {
    model: string;
    temperature: number;
    maxTokens: number;
  };
  embedding: {
    model: string;
    dimensions: number;
  };
  chunking: {
    chunkSize: number;
    chunkOverlap: number;
  };
  retrieval: {
    topK: number;
    similarityThreshold: number;
  };
}

export interface RAGResult {
  answer: string;
  sources: Array<{
    content: string;
    metadata: Record<string, any>;
    score: number;
  }>;
  latency: {
    retrieval: number;
    generation: number;
    total: number;
  };
}

/**
 * RAG Engine
 */
export class RAGEngine {
  private config: RAGConfig;
  private chromaClient: ChromaClient | null = null;
  private collection: Collection | null = null;
  private openai: OpenAI | null = null;

  constructor(config: RAGConfig) {
    this.config = config;
  }

  /**
   * Initialize connections
   */
  async initialize(): Promise<void> {
    // Initialize ChromaDB
    if (this.config.database.type === 'chroma') {
      this.chromaClient = new ChromaClient({
        path: process.env.CHROMA_URL || 'http://localhost:8000'
      });
      
      // Get or create collection
      try {
        this.collection = await this.chromaClient.getCollection({
          name: this.config.database.collectionName
        });
      } catch {
        this.collection = await this.chromaClient.createCollection({
          name: this.config.database.collectionName
        });
      }
    }
    
    // Initialize OpenAI
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
      });
    }
  }

  /**
   * Add documents to knowledge base
   */
  async addDocuments(
    documents: string[],
    metadatas?: Record<string, any>[],
    ids?: string[]
  ): Promise<void> {
    if (!this.collection) {
      throw new Error('RAG engine not initialized');
    }
    
    // Generate embeddings
    const embeddings = await this.generateEmbeddings(documents);
    
    // Generate IDs if not provided
    const docIds = ids || documents.map((_, i) => `doc-${Date.now()}-${i}`);
    
    // Add to collection
    await this.collection.add({
      ids: docIds,
      embeddings: embeddings,
      documents: documents,
      metadatas: metadatas
    });
  }

  /**
   * Query the knowledge base
   */
  async query(question: string, topK?: number): Promise<RAGResult> {
    const startTime = Date.now();
    
    if (!this.collection || !this.openai) {
      throw new Error('RAG engine not initialized');
    }
    
    const k = topK || this.config.retrieval.topK;
    
    // Step 1: Generate query embedding
    const queryEmbedding = await this.generateEmbeddings([question]);
    
    // Step 2: Retrieve relevant documents
    const retrievalStart = Date.now();
    const results = await this.collection.query({
      queryEmbeddings: queryEmbedding,
      nResults: k
    });
    const retrievalTime = Date.now() - retrievalStart;
    
    // Step 3: Generate answer using LLM
    const generationStart = Date.now();
    const answer = await this.generateAnswer(question, results.documents[0] || []);
    const generationTime = Date.now() - generationStart;
    
    const totalTime = Date.now() - startTime;
    
    return {
      answer,
      sources: (results.documents[0] || []).map((doc, i) => ({
        content: doc,
        metadata: results.metadatas?.[0]?.[i] || {},
        score: results.distances?.[0]?.[i] || 0
      })),
      latency: {
        retrieval: retrievalTime,
        generation: generationTime,
        total: totalTime
      }
    };
  }

  /**
   * Generate embeddings using OpenAI
   */
  private async generateEmbeddings(texts: string[]): Promise<number[][]> {
    if (!this.openai) {
      throw new Error('OpenAI client not initialized');
    }
    
    const response = await this.openai.embeddings.create({
      model: this.config.embedding.model,
      input: texts
    });
    
    return response.data.map(item => item.embedding);
  }

  /**
   * Generate answer using LLM
   */
  private async generateAnswer(question: string, contexts: string[]): Promise<string> {
    if (!this.openai) {
      throw new Error('OpenAI client not initialized');
    }
    
    // Build prompt with context
    const contextText = contexts.join('\n\n');
    const prompt = `You are a helpful assistant. Use the following context to answer the question. If you cannot find the answer in the context, say so.

Context:
${contextText}

Question: ${question}

Answer:`;
    
    const response = await this.openai.chat.completions.create({
      model: this.config.llm.model,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: this.config.llm.temperature,
      max_tokens: this.config.llm.maxTokens
    });
    
    return response.choices[0].message.content || 'I could not generate an answer.';
  }

  /**
   * Get collection statistics
   */
  async getStats(): Promise<{
    documentCount: number;
    collectionName: string;
  }> {
    if (!this.collection) {
      throw new Error('RAG engine not initialized');
    }
    
    const collection = await this.chromaClient!.getCollection({
      name: this.config.database.collectionName
    });
    
    return {
      documentCount: (await collection.get()).ids.length,
      collectionName: this.config.database.collectionName
    };
  }
}

/**
 * Load RAG configuration from project
 */
export async function loadRAGConfig(projectDir: string): Promise<RAGConfig> {
  const configPath = path.join(projectDir, '.ragflow', 'config.json');
  
  if (!(await fs.pathExists(configPath))) {
    throw new Error(`Config file not found: ${configPath}`);
  }
  
  const config = await fs.readJson(configPath);
  return config as RAGConfig;
}
