"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  Plus,
  Zap,
  Globe,
  Clock,
  Mic,
  MicOff,
  Send,
  X,
  FileText,
  Loader2,
} from "lucide-react";
import { FileAttachment, AgentMode } from "@/types";

interface ChatInputProps {
  onSend: (message: string, attachments: FileAttachment[], mode: AgentMode) => void;
  onFileUpload: (file: File) => Promise<FileAttachment | null>;
  isLoading: boolean;
  disabled?: boolean;
}

export function ChatInput({ onSend, onFileUpload, isLoading, disabled }: ChatInputProps) {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<AgentMode>("chat");
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 150) + "px";
    }
  }, [input]);

  const handleSend = useCallback(() => {
    if (!input.trim() && attachments.length === 0) return;
    if (isLoading) return;
    onSend(input.trim(), attachments, mode);
    setInput("");
    setAttachments([]);
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
    }
  }, [input, attachments, mode, isLoading, onSend]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const attachment = await onFileUpload(file);
      if (attachment) {
        setAttachments((prev) => [...prev, attachment]);
      }
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const toggleSpeech = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in your browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setInput((prev) => {
        const base = prev.endsWith(" ") ? prev : prev + " ";
        return (base + transcript).trim();
      });
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  return (
    <TooltipProvider delayDuration={200}>
      <div className="w-full max-w-3xl mx-auto px-4 pb-4">
        {/* Attachments preview */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2 px-1">
            {attachments.map((att) => (
              <div
                key={att.id}
                className="flex items-center gap-1.5 bg-neutral-100 rounded-lg px-3 py-1.5 text-xs text-neutral-700 border border-neutral-200"
              >
                <FileText className="w-3.5 h-3.5 text-neutral-500" />
                <span className="truncate max-w-40">{att.name}</span>
                <button
                  onClick={() => removeAttachment(att.id)}
                  className="ml-1 hover:text-red-500 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Main input container */}
        <div className="relative flex flex-col bg-white border border-neutral-200 rounded-2xl shadow-sm focus-within:border-neutral-400 transition-colors">
          {/* Textarea */}
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything"
            rows={1}
            disabled={disabled || isLoading}
            className="w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none disabled:opacity-50"
          />

          {/* Bottom toolbar */}
          <div className="flex items-center justify-between px-2 pb-2">
            <div className="flex items-center gap-0.5">
              {/* Attach file button */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-neutral-500 hover:text-neutral-900"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading || isLoading}
                  >
                    {isUploading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Attach file</TooltipContent>
              </Tooltip>

              {/* Agent mode button */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "h-8 w-8",
                      mode === "chat"
                        ? "text-neutral-500 hover:text-neutral-900"
                        : "text-neutral-500 hover:text-neutral-900"
                    )}
                    onClick={() => setMode("chat")}
                  >
                    <Zap className={cn("w-4 h-4", mode === "chat" && "text-amber-500")} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Agent mode</TooltipContent>
              </Tooltip>

              {/* Search mode button */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-neutral-500 hover:text-neutral-900"
                    onClick={() => setMode(mode === "search" ? "chat" : "search")}
                  >
                    <Globe
                      className={cn("w-4 h-4", mode === "search" && "text-blue-500")}
                    />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {mode === "search" ? "Disable search mode" : "Enable search mode"}
                </TooltipContent>
              </Tooltip>

              {/* History button */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-neutral-500 hover:text-neutral-900"
                    onClick={() => setShowHistory(!showHistory)}
                  >
                    <Clock className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>History</TooltipContent>
              </Tooltip>
            </div>

            <div className="flex items-center gap-1">
              {/* Mode indicator */}
              {mode === "search" && (
                <span className="text-xs text-blue-500 font-medium mr-2 flex items-center gap-1">
                  <Globe className="w-3 h-3" />
                  Search
                </span>
              )}

              {/* Speech button */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "h-8 w-8",
                      isListening
                        ? "text-red-500 hover:text-red-600 bg-red-50"
                        : "text-neutral-500 hover:text-neutral-900"
                    )}
                    onClick={toggleSpeech}
                  >
                    {isListening ? (
                      <MicOff className="w-4 h-4" />
                    ) : (
                      <Mic className="w-4 h-4" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {isListening ? "Stop recording" : "Voice input"}
                </TooltipContent>
              </Tooltip>

              {/* Send button */}
              {(input.trim() || attachments.length > 0) && (
                <Button
                  size="icon"
                  className="h-8 w-8 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white"
                  onClick={handleSend}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.docx,.doc,.txt,.md"
          onChange={handleFileSelect}
        />
      </div>
    </TooltipProvider>
  );
}
