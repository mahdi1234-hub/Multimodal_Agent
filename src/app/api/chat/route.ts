import { NextRequest, NextResponse } from "next/server";
import { getGroqModel } from "@/lib/groq";
import { generateRAGResponse } from "@/lib/rag";
import { searchWithFirecrawl } from "@/lib/firecrawl-search";
import { searchWithTavily } from "@/lib/tavily-search";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

export async function POST(request: NextRequest) {
  try {
    const { message, mode, fileIds } = await request.json();

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const model = getGroqModel();
    let systemPrompt = "";
    let contextInfo = "";

    if (mode === "search") {
      // Search mode: use configured provider to search the web
      const searchProvider = process.env.SEARCH_PROVIDER || "firecrawl";
      const searchResults = searchProvider === "tavily"
        ? await searchWithTavily(message)
        : await searchWithFirecrawl(message);
      contextInfo = searchResults;
      systemPrompt = `You are a helpful AI assistant with web search capabilities. 
You have searched the web for the user's query and found the following results. 
Use these results to provide an accurate, comprehensive answer. 
Always cite your sources with URLs when possible.

Search Results:
${contextInfo}`;
    } else if (fileIds && fileIds.length > 0) {
      // RAG mode: query documents
      const ragResults = await Promise.all(
        fileIds.map((id: string) => generateRAGResponse(message, id))
      );
      const allContexts = ragResults.map((r) => r.context).join("\n\n");
      contextInfo = allContexts;
      systemPrompt = `You are a helpful AI assistant that answers questions based on uploaded documents.
Use the following context from the uploaded documents to answer the user's question.
If the context doesn't contain enough information, say so honestly.
Always reference which document the information comes from.

Document Context:
${contextInfo}`;
    } else {
      systemPrompt = `You are a helpful, friendly AI assistant. You can help with various tasks including:
- Answering questions about uploaded documents (upload a file first)
- Searching the web for information (use search mode)
- General conversation and assistance
Provide clear, concise, and helpful responses.`;
    }

    const response = await model.invoke([
      new SystemMessage(systemPrompt),
      new HumanMessage(message),
    ]);

    const content = typeof response.content === "string" 
      ? response.content 
      : JSON.stringify(response.content);

    return NextResponse.json({
      message: content,
      mode,
      hasContext: contextInfo.length > 0,
    });
  } catch (error: unknown) {
    console.error("Chat API error:", error);
    const errorMessage = error instanceof Error ? error.message : "An error occurred";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
