import { GoogleGenAI } from "@google/genai";
import { Vault } from "../types";

// Initialize Gemini Client
// NOTE: In a real production app, you would handle this via a backend proxy to hide the key.
// For this frontend-only demo, we use the env var directly as per instructions.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getStrategyInsight = async (vault: Vault): Promise<string> => {
  try {
    const prompt = `
      Act as a senior DeFi risk analyst. Analyze the following strategy data:
      
      Strategy Name: ${vault.name}
      APY: ${vault.apy}%
      TVL: $${vault.tvl.toLocaleString()}
      Risk Level: ${vault.risk}
      Description: ${vault.description}
      30 Day Performance: ${vault.perf30d}%
      
      Provide a concise "Key Insight" (max 25 words) highlighting the primary opportunity or risk factor. 
      Focus on alpha and risk-adjusted returns. Do not state obvious facts like "APY is high".
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Insight currently unavailable.";
  } catch (error) {
    console.error("Error fetching AI insight:", error);
    return "AI analysis temporarily unavailable. Proceed with standard due diligence.";
  }
};