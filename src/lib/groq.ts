import { ChatGroq } from "@langchain/groq";

let groqModel: ChatGroq | null = null;

export function getGroqModel(): ChatGroq {
  if (!groqModel) {
    groqModel = new ChatGroq({
      apiKey: process.env.GROQ_API_KEY!,
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
      maxTokens: 2048,
    });
  }
  return groqModel;
}
