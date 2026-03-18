# Multimodal Agent

An AI-powered chat application with document RAG, web search, and voice input capabilities. Built with Next.js 14, shadcn/ui, Groq, Pinecone, Firecrawl, and LangChain.

## Features

- **Document Q&A (RAG)** - Upload PDF or DOCX files. The agent extracts text, embeds it in Pinecone, and answers questions about the content.
- **Web Search Mode** - Toggle search mode to query the web via Firecrawl. The agent synthesizes results into a coherent answer.
- **Voice Input** - Click the microphone button to dictate messages using the browser's Web Speech API.
- **Fast AI Responses** - Powered by Groq's llama-3.3-70b-versatile model for low-latency inference.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui |
| LLM | Groq (llama-3.3-70b-versatile) |
| Vector DB | Pinecone (multilingual-e5-large embeddings) |
| Web Search | Firecrawl |
| Framework | LangChain |
| Speech | Web Speech API |

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your API keys:

```bash
cp .env.example .env.local
```

Required keys:
- `PINECONE_API_KEY` - Your Pinecone API key
- `PINECONE_INDEX_NAME` - Pinecone index name (default: `rag-knowledge-base`)
- `GROQ_API_KEY` - Your Groq API key
- `FIRECRAWL_API_KEY` - Your Firecrawl API key

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
  app/
    api/
      chat/route.ts      # Chat endpoint (Groq + RAG + Search)
      upload/route.ts     # File upload and embedding
      search/route.ts     # Web search via Firecrawl
    page.tsx              # Main page
    layout.tsx            # Root layout
  components/
    chat/
      ChatContainer.tsx   # Main chat orchestrator
      ChatInput.tsx       # Input bar with all action buttons
      ChatMessage.tsx     # Individual message bubble
    ui/                   # shadcn/ui components
  lib/
    groq.ts               # Groq LLM client
    pinecone.ts           # Pinecone client
    embeddings.ts         # Pinecone inference embeddings
    rag.ts                # RAG pipeline (embed + query)
    document-processor.ts # PDF/DOCX text extraction
    firecrawl-search.ts   # Firecrawl web search
  types/
    index.ts              # TypeScript interfaces
    speech.d.ts           # Web Speech API types
```

## Usage

| Action | How |
|--------|-----|
| Chat | Type a message and press Enter or click Send |
| Upload a file | Click the **+** button and select a PDF/DOCX/TXT file |
| Search the web | Click the **globe** icon to toggle search mode, then send a query |
| Voice input | Click the **microphone** icon and speak |

## License

MIT
