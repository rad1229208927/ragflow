import * as fs from 'fs-extra';
import * as path from 'path';
import { marked } from 'marked';

export interface DocumentChunk {
  content: string;
  metadata: {
    source: string;
    chunkIndex: number;
    totalChunks: number;
    [key: string]: any;
  };
}

export interface ChunkingOptions {
  chunkSize: number;
  chunkOverlap: number;
}

/**
 * Document Processor
 */
export class DocumentProcessor {
  private options: ChunkingOptions;

  constructor(options?: ChunkingOptions) {
    this.options = options || {
      chunkSize: 500,
      chunkOverlap: 50
    };
  }

  /**
   * Process documents from directory
   */
  async processDirectory(dirPath: string): Promise<DocumentChunk[]> {
    const chunks: DocumentChunk[] = [];
    
    // Get all files
    const files = await this.getFiles(dirPath);
    
    for (const file of files) {
      const fileChunks = await this.processFile(file);
      chunks.push(...fileChunks);
    }
    
    return chunks;
  }

  /**
   * Process a single file
   */
  async processFile(filePath: string): Promise<DocumentChunk[]> {
    const ext = path.extname(filePath).toLowerCase();
    
    switch (ext) {
      case '.md':
      case '.markdown':
        return this.processMarkdown(filePath);
      case '.txt':
        return this.processText(filePath);
      case '.pdf':
        return this.processPDF(filePath);
      default:
        console.log(`⚠️  Skipping unsupported file type: ${ext}`);
        return [];
    }
  }

  /**
   * Process Markdown file
   */
  private async processMarkdown(filePath: string): Promise<DocumentChunk[]> {
    const content = await fs.readFile(filePath, 'utf-8');
    const relativePath = path.relative(process.cwd(), filePath);
    
    // Split by headers for better chunks
    const sections = this.splitByHeaders(content);
    
    const chunks: DocumentChunk[] = [];
    let chunkIndex = 0;
    
    for (const section of sections) {
      const sectionChunks = this.chunkText(section.content, chunkIndex);
      
      for (const chunk of sectionChunks) {
        chunks.push({
          content: chunk.text,
          metadata: {
            source: relativePath,
            chunkIndex: chunk.index,
            totalChunks: sectionChunks.length,
            heading: section.heading,
            level: section.level
          }
        });
      }
      
      chunkIndex += sectionChunks.length;
    }
    
    return chunks;
  }

  /**
   * Process text file
   */
  private async processText(filePath: string): Promise<DocumentChunk[]> {
    const content = await fs.readFile(filePath, 'utf-8');
    const relativePath = path.relative(process.cwd(), filePath);
    
    const chunks = this.chunkText(content);
    
    return chunks.map((chunk, i) => ({
      content: chunk.text,
      metadata: {
        source: relativePath,
        chunkIndex: i,
        totalChunks: chunks.length
      }
    }));
  }

  /**
   * Process PDF file (placeholder - would need pdf-parse)
   */
  private async processPDF(filePath: string): Promise<DocumentChunk[]> {
    try {
      const pdfParse = await import('pdf-parse');
      const dataBuffer = await fs.readFile(filePath);
      const data = await pdfParse.default(dataBuffer);
      
      const relativePath = path.relative(process.cwd(), filePath);
      const chunks = this.chunkText(data.text);
      
      return chunks.map((chunk, i) => ({
        content: chunk.text,
        metadata: {
          source: relativePath,
          chunkIndex: i,
          totalChunks: chunks.length,
          pages: data.numpages
        }
      }));
    } catch (error) {
      console.log(`⚠️  PDF parsing requires pdf-parse package. Skipping ${filePath}`);
      return [];
    }
  }

  /**
   * Split markdown by headers
   */
  private splitByHeaders(content: string): Array<{
    heading: string;
    level: number;
    content: string;
  }> {
    const lines = content.split('\n');
    const sections: Array<{
      heading: string;
      level: number;
      content: string;
    }> = [];
    
    let currentSection = {
      heading: 'Introduction',
      level: 0,
      content: ''
    };
    
    for (const line of lines) {
      const headerMatch = line.match(/^(#{1,6})\s+(.+)$/);
      
      if (headerMatch) {
        // Save previous section
        if (currentSection.content.trim()) {
          sections.push({ ...currentSection });
        }
        
        // Start new section
        currentSection = {
          heading: headerMatch[2],
          level: headerMatch[1].length,
          content: ''
        };
      } else {
        currentSection.content += line + '\n';
      }
    }
    
    // Add last section
    if (currentSection.content.trim()) {
      sections.push(currentSection);
    }
    
    return sections;
  }

  /**
   * Chunk text with overlap
   */
  private chunkText(
    text: string,
    startIndex: number = 0
  ): Array<{ text: string; index: number }> {
    const { chunkSize, chunkOverlap } = this.options;
    const chunks: Array<{ text: string; index: number }> = [];
    
    // Clean text
    const cleanedText = text.trim();
    
    if (cleanedText.length <= chunkSize) {
      return [{ text: cleanedText, index: startIndex }];
    }
    
    let start = 0;
    let chunkIndex = startIndex;
    
    while (start < cleanedText.length) {
      let end = start + chunkSize;
      
      // Try to break at sentence boundary
      if (end < cleanedText.length) {
        const lastPeriod = cleanedText.lastIndexOf('.', end);
        const lastNewline = cleanedText.lastIndexOf('\n', end);
        
        if (lastPeriod > start + chunkSize / 2) {
          end = lastPeriod + 1;
        } else if (lastNewline > start + chunkSize / 2) {
          end = lastNewline + 1;
        }
      }
      
      const chunk = cleanedText.substring(start, end).trim();
      
      if (chunk) {
        chunks.push({
          text: chunk,
          index: chunkIndex++
        });
      }
      
      // Move start with overlap
      start = end - chunkOverlap;
      
      // Prevent infinite loop
      if (start >= cleanedText.length) {
        break;
      }
    }
    
    return chunks;
  }

  /**
   * Get all files recursively
   */
  private async getFiles(dir: string): Promise<string[]> {
    const files: string[] = [];
    
    const items = await fs.readdir(dir);
    
    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = await fs.stat(fullPath);
      
      if (stat.isDirectory()) {
        const subFiles = await this.getFiles(fullPath);
        files.push(...subFiles);
      } else {
        files.push(fullPath);
      }
    }
    
    return files;
  }
}
