import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message } from "../types";

export class GeminiService {
  private ai: GoogleGenAI | null = null;

  initialize(apiKey: string) {
    this.ai = new GoogleGenAI({ apiKey });
  }

  async *streamResponse(
    history: Message[], 
    newMessage: string,
    modelName: string = "gemini-3-flash-preview"
  ): AsyncGenerator<string, void, unknown> {
    if (!this.ai) {
      throw new Error("API kľúč nie je nastavený.");
    }

    try {
      // Transform internal message format to Gemini chat format
      const chat = this.ai.chats.create({
        model: modelName,
        history: history.map(msg => ({
          role: msg.role,
          parts: [{ text: msg.content }]
        }))
      });

      const result = await chat.sendMessageStream({ 
        message: newMessage 
      });

      for await (const chunk of result) {
        const c = chunk as GenerateContentResponse;
        if (c.text) {
            yield c.text;
        }
      }
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  }
  
  async generateTitle(firstMessage: string): Promise<string> {
      if (!this.ai) return "Nový chat";
      try {
        const response = await this.ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `Generate a very short, 3-5 word title for a chat that starts with this message: "${firstMessage}". Return only the title text, no quotes.`,
        });
        return response.text?.trim() || "Nový chat";
      } catch (e) {
          return "Nový chat";
      }
  }
}

export const geminiService = new GeminiService();
