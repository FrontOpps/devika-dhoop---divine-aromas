
import { GoogleGenAI, Type } from "@google/genai";
import { RecommendedScent } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getScentRecommendation = async (mood: string): Promise<RecommendedScent> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `The user is feeling: "${mood}". Based on Ayurvedic aromatherapy, recommend a type of Dhoop/incense scent.`,
    config: {
      systemInstruction: "You are an expert in Vedic Aromatherapy and Pooja rituals. Recommend a specific dhoop scent based on the user's emotional state or intent. Return the response in JSON format.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          scentName: { type: Type.STRING },
          benefit: { type: Type.STRING },
          reasoning: { type: Type.STRING },
          suggestedProduct: { type: Type.STRING }
        },
        required: ["scentName", "benefit", "reasoning", "suggestedProduct"]
      }
    }
  });

  try {
    return JSON.parse(response.text || '{}') as RecommendedScent;
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return {
      scentName: "Sandalwood",
      benefit: "Universal Peace",
      reasoning: "A balanced choice for all moods.",
      suggestedProduct: "Mysore Sandalwood"
    };
  }
};
