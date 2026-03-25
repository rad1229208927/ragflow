# RAGFlow 🌊

> **让 RAG 开发像搭积木一样简单**

Visual RAG Application Builder - Build RAG applications without complexity.

![Version](https://img.shields.io/badge/version-0.1.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

---

## 📖 目录

- [简介](#-简介)
- [解决痛点](#-解决痛点)
- [功能特性](#-功能特性)
- [快速开始](#-快速开始)
- [使用示例](#-使用示例)
- [配置说明](#-配置说明)
- [架构设计](#-架构设计)
- [开发计划](#-开发计划)

---

## 🎯 简介

RAGFlow 是一个可视化 RAG (Retrieval-Augmented Generation) 应用构建平台，让开发者无需深入理解向量数据库、嵌入模型等底层技术，就能快速搭建高质量的 AI 知识库应用。

### 解决什么问题？

```
❌ 传统 RAG 开发:
   - 需要理解向量嵌入、相似度搜索
   - 多种数据库选择困难
   - 配置复杂，500+ 行代码起步
   - 效果难以评估

✅ 使用 RAGFlow:
   - 可视化工作流编辑
   - 一键部署
   - 3 个命令搞定
   - 实时效果评估
```

---

## 🔴 解决痛点

### 1. 技术门槛高
- ✅ 抽象底层复杂度
- ✅ 智能推荐配置
- ✅ 开箱即用

### 2. 开发效率低
- ✅ 可视化工作流
- ✅ 预制模板
- ✅ 实时预览

### 3. 数据管理复杂
- ✅ 统一数据管道
- ✅ 自动同步更新
- ✅ 智能元数据

### 4. 效果评估困难
- ✅ 实时质量评分
- ✅ A/B 测试框架
- ✅ 可视化 Dashboard

---

## ✨ 功能特性

### 📁 多数据源支持
- PDF 文档
- Markdown 文件
- Web 页面
- Notion
- GitHub Repos

### 🔧 智能处理管道
- 自动文档解析
- 智能分块策略
- 自动元数据提取
- 增量更新

### 📊 多向量数据库
- Chroma (本地优先)
- Qdrant
- Pinecone
- Milvus (计划中)

### 🤖 多 LLM 支持
- OpenAI GPT-4/3.5
- Anthropic Claude
- 本地模型 (Ollama)

### 📈 效果评估
- 检索质量评分
- 回答准确度
- A/B 测试
- 实时监控

---

## 🚀 快速开始

### 1️⃣ 安装

```bash
# 克隆项目
git clone https://github.com/rad1229208927/ragflow.git
cd ragflow

# 安装依赖
npm install

# 全局安装（推荐）
npm link
```

### 2️⃣ 创建项目

```bash
# 创建 RAG 项目
ragflow create my-kb --template qa

# 进入项目目录
cd my-kb

# 安装项目依赖
npm install
```

### 3️⃣ 配置 API Key

```bash
# 复制环境变量示例
cp .env.example .env

# 编辑 .env 文件，填入 OpenAI API Key
vim .env
```

### 4️⃣ 导入文档

```bash
# 导入文档到知识库
ragflow ingest ./docs

# 支持多个文件/目录
ragflow ingest ./docs ./notes ./research.pdf
```

### 5️⃣ 开始问答

```bash
# 提问
ragflow query "什么是 RAG？"

# 指定返回数量
ragflow query "RAG 的工作原理" --top-k 5

# 流式输出
ragflow query "解释向量数据库" --stream
```

### 6️⃣ 评估效果

```bash
# 运行评估
ragflow evaluate

# 生成评估报告
ragflow evaluate --output report.json
```

---

## 📖 使用示例

### 示例 1: 创建企业知识库

```bash
# 创建项目
ragflow create company-kb --template qa

# 导入公司文档
ragflow ingest ./company-docs ./handbook ./policies

# 测试问答
ragflow query "公司的年假政策是什么？"
ragflow query "如何申请报销？"
```

### 示例 2: 个人知识管理

```bash
# 创建个人知识库
ragflow create my-brain --template chat

# 导入笔记
ragflow ingest ~/notes ~/articles

# 对话式查询
ragflow query "我之前学过的机器学习知识点"
```

### 示例 3: 技术文档问答

```bash
# 创建文档问答系统
ragflow create docs-qa --template search

# 导入 API 文档
ragflow ingest ./api-docs ./sdk-docs

# 部署为 API
ragflow deploy --target docker --port 3000
```

---

## ⚙️ 配置说明

### 项目配置 (.ragflow/config.json)

```json
{
  "name": "my-kb",
  "template": "qa",
  "database": {
    "type": "chroma",
    "collectionName": "my-collection"
  },
  "llm": {
    "model": "gpt-3.5-turbo",
    "temperature": 0.7,
    "maxTokens": 1000
  },
  "embedding": {
    "model": "text-embedding-ada-002",
    "dimensions": 1536
  },
  "chunking": {
    "chunkSize": 500,
    "chunkOverlap": 50
  },
  "retrieval": {
    "topK": 3,
    "similarityThreshold": 0.7
  }
}
```

### 环境变量 (.env)

```bash
# OpenAI API Key (必需)
OPENAI_API_KEY=sk-your-key-here

# ChromaDB (可选，默认本地)
CHROMA_URL=http://localhost:8000

# Qdrant (可选)
QDRANT_URL=http://localhost:6333
QDRANT_API_KEY=your-key

# Pinecone (可选)
PINECONE_API_KEY=your-key
PINECONE_ENVIRONMENT=us-west1-gcp
```

---

## 🏗️ 架构设计

```
┌─────────────────────────────────────────────┐
│              RAGFlow Platform               │
├─────────────────────────────────────────────┤
│  🎨 CLI / Web UI                            │
│  - 项目管理                                 │
│  - 工作流编辑                               │
│  - 效果 Dashboard                           │
├─────────────────────────────────────────────┤
│  ⚙️ Core Engine                             │
│  - RAG Engine                               │
│  - Document Processor                       │
│  - Embedding Generator                      │
├─────────────────────────────────────────────┤
│  🔌 Integrations                            │
│  - Vector DB: Chroma, Qdrant, Pinecone      │
│  - LLM: OpenAI, Claude, Ollama              │
│  - Data: Files, Web, Notion, GitHub         │
├─────────────────────────────────────────────┤
│  📊 Monitoring                              │
│  - 效果评估                                 │
│  - 使用统计                                 │
│  - 成本分析                                 │
└─────────────────────────────────────────────┘
```

---

## 🗺️ 开发计划

### Phase 1: MVP ✅ (进行中)
- [x] CLI 框架
- [x] 基础数据管道
- [x] Chroma 集成
- [x] OpenAI 集成
- [ ] 基础文档
- [ ] 示例项目

### Phase 2: 可视化 (2 周)
- [ ] Web UI 框架
- [ ] 工作流编辑器
- [ ] 效果 Dashboard
- [ ] 更多数据源

### Phase 3: 高级功能 (2 周)
- [ ] A/B 测试
- [ ] 多模型对比
- [ ] 团队协作
- [ ] 云部署

---

## 🛠️ 开发

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建
npm run build

# 测试
npm test

# Lint
npm run lint
```

---

## 📄 许可证

MIT License

---

## 🔗 相关链接

- [GitHub](https://github.com/rad1229208927/ragflow)
- [RAG 最佳实践](https://github.com/rad1229208927/ragflow/wiki)
- [问题反馈](https://github.com/rad1229208927/ragflow/issues)

---

<div align="center">

**Made with 🦞 by OpenClaw**

如果这个项目对你有帮助，请给一个 ⭐ Star！

</div>
