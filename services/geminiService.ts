

// FIX: Use GoogleGenAI instead of the deprecated GoogleGenerativeAI.
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

// FIX: Safely initialize the GoogleGenAI client only when the API key is available
// to prevent runtime errors. The original code could crash if `process.env.API_KEY` was undefined.
// FIX: Use GoogleGenAI instead of the deprecated GoogleGenerativeAI.
let ai: GoogleGenAI | null = null;
if (API_KEY) {
  // FIX: Use GoogleGenAI instead of the deprecated GoogleGenerativeAI.
  ai = new GoogleGenAI({ apiKey: API_KEY });
} else {
  console.warn("Gemini API key not found. Description generation will be disabled.");
}

export const generateDescription = async (itemName: string): Promise<string> => {
  // FIX: Check for the created `ai` instance rather than just the API key string for robustness.
  if (!ai) {
    return "API Key not configured. Cannot generate description.";
  }
  
  try {
    const prompt = `Generate a concise and compelling product description for the following item: "${itemName}". The description should be suitable for an e-commerce inventory system, highlighting key features and benefits in about 2-3 sentences.`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    // FIX: Use response.text directly as per Gemini API guidelines.
    return response.text;
  } catch (error) {
    console.error("Error generating description with Gemini API:", error);
    return "Failed to generate description. Please try again.";
  }
};
