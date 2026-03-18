export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  attachments?: FileAttachment[];
  timestamp: Date;
  isSearchMode?: boolean;
}

export interface FileAttachment {
  name: string;
  type: string;
  size: number;
  id: string;
}

export type AgentMode = "chat" | "search";
