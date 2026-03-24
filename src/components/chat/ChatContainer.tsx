"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChatMessage as ChatMessageType, FileAttachment, AgentMode } from "@/types";
import { Bot } from "lucide-react";

export function ChatContainer() {
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFileIds, setUploadedFileIds] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleFileUpload = async (file: File): Promise<FileAttachment | null> => {
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setUploadedFileIds((prev) => [...prev, data.fileId]);

      return {
        id: data.fileId,
        name: data.fileName,
        type: data.fileType,
        size: data.fileSize,
      };
    } catch (error) {
      console.error("File upload error:", error);
      const errorMessage = error instanceof Error ? error.message : "Upload failed";
      alert(`Failed to upload file: ${errorMessage}`);
      return null;
    }
  };

  const handleSend = async (
    message: string,
    attachments: FileAttachment[],
    mode: AgentMode
  ) => {
    if (!message.trim() && attachments.length === 0) return;

    const userMessage: ChatMessageType = {
      id: Date.now().toString(),
      role: "user",
      content: message,
      attachments: attachments.length > 0 ? attachments : undefined,
      timestamp: new Date(),
      isSearchMode: mode === "search",
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const newFileIds = attachments.map((a) => a.id);
      const allFileIds = [...uploadedFileIds, ...newFileIds.filter(id => !uploadedFileIds.includes(id))];

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          mode,
          fileIds: allFileIds.length > 0 ? allFileIds : undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to get response");
      }

      const assistantMessage: ChatMessageType = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.message,
        timestamp: new Date(),
        isSearchMode: mode === "search",
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage = error instanceof Error ? error.message : "An error occurred";

      const errorMsg: ChatMessageType = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `Sorry, I encountered an error: ${errorMessage}. Please try again.`,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <header className="flex items-center justify-center py-4 border-b border-neutral-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <h1 className="text-lg font-semibold text-neutral-900">
            Multimodal Agent
          </h1>
        </div>
      </header>

      {/* Messages area */}
      <ScrollArea className="flex-1">
        <div className="max-w-3xl mx-auto py-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-96 text-center px-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center mb-6">
                <Bot className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-semibold text-neutral-900 mb-2">
                How can I help you today?
              </h2>
              <p className="text-sm text-neutral-500 max-w-md">
                Upload documents to ask questions about them, search the web for
                information, or just chat. Use the buttons below to switch
                modes.
              </p>
              <div className="flex flex-wrap gap-3 mt-6 text-xs text-neutral-500">
                <div className="flex items-center gap-1.5 bg-neutral-50 rounded-full px-3 py-1.5 border border-neutral-200">
                  <span className="font-medium">+</span> Upload files
                </div>
                <div className="flex items-center gap-1.5 bg-neutral-50 rounded-full px-3 py-1.5 border border-neutral-200">
                  <span className="font-medium">🌐</span> Web search
                </div>
                <div className="flex items-center gap-1.5 bg-neutral-50 rounded-full px-3 py-1.5 border border-neutral-200">
                  <span className="font-medium">🎤</span> Voice input
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg) => <ChatMessage key={msg.id} message={msg} />)
          )}
          {isLoading && (
            <div className="flex gap-3 px-4 py-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-neutral-100 rounded-2xl px-4 py-3">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input area */}
      <div className="border-t border-neutral-100 pt-2 bg-white">
        <ChatInput
          onSend={handleSend}
          onFileUpload={handleFileUpload}
          isLoading={isLoading}
        />
        <p className="text-center text-xs text-neutral-400 pb-3">
          Powered by Groq + Pinecone + Firecrawl / Tavily
        </p>
      </div>
    </div>
  );
}
