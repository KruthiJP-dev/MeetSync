import { GoogleGenAI, Type, Chat, Schema } from "@google/genai";
import { MeetingData } from "../types";

const MODEL_NAME = "gemini-3-pro-preview";

// Schema for structured output
const agendaSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "A concise title for the meeting." },
    summary: { type: Type.STRING, description: "A one-sentence summary of the meeting's purpose." },
    totalDuration: { type: Type.INTEGER, description: "Total estimated duration in minutes." },
    stakeholders: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          role: { type: Type.STRING },
        },
      },
    },
    agenda: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          durationMinutes: { type: Type.INTEGER },
          speaker: { type: Type.STRING },
        },
      },
    },
  },
  required: ["title", "stakeholders", "agenda"],
};

export class GeminiService {
  private ai: GoogleGenAI;
  private chatSession: Chat | null = null;

  constructor() {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.error("API_KEY is missing");
    }
    this.ai = new GoogleGenAI({ apiKey: apiKey || "" });
  }

  async initializeChat() {
    this.chatSession = this.ai.chats.create({
      model: MODEL_NAME,
      config: {
        systemInstruction: `You are an expert executive assistant and meeting facilitator. 
        Your goal is to analyze documents and extract structured meeting agendas, identifying key stakeholders, topics, and time allocations.
        When asked to generate an agenda, strict adherence to the JSON schema is required.
        When asked follow-up questions, respond naturally as a helpful assistant.`,
      },
    });
  }

  async generateMeetingAgenda(file: { data: string; type: string }): Promise<MeetingData> {
    if (!this.chatSession) {
      await this.initializeChat();
    }

    const prompt = "Analyze this document and generate a detailed meeting agenda including stakeholders and time allocations. Return the response in JSON format.";

    try {
        const response = await this.chatSession!.sendMessage({
            message: {
                role: 'user',
                parts: [
                    { text: prompt },
                    {
                        inlineData: {
                            data: file.data,
                            mimeType: file.type
                        }
                    }
                ]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: agendaSchema
            }
        });

        const text = response.text;
        if (!text) throw new Error("No response from AI");
        return JSON.parse(text) as MeetingData;

    } catch (error) {
        console.error("Error generating agenda:", error);
        throw error;
    }
  }

  async sendMessage(message: string): Promise<string> {
    if (!this.chatSession) {
      await this.initializeChat();
    }

    try {
      // For follow-up chat, we don't enforce JSON schema, just plain text
      const response = await this.chatSession!.sendMessage({
        message: message,
        config: {
            responseMimeType: "text/plain" 
        }
      });
      return response.text || "I couldn't generate a response.";
    } catch (error) {
      console.error("Chat error:", error);
      return "Sorry, I encountered an error processing your request.";
    }
  }
}

export const geminiService = new GeminiService();
