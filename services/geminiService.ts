import { GoogleGenAI } from "@google/genai";

export const askAboutVideoFrame = async (
  apiKey: string,
  prompt: string,
  base64Image: string | null
): Promise<string> => {
  if (!apiKey) {
    throw new Error("API Key is missing. Please configure it in settings.");
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    // Select model based on capabilities required
    // gemini-2.5-flash-image is optimized for vision tasks
    // gemini-3-flash-preview is optimized for text/reasoning
    const modelId = base64Image ? 'gemini-2.5-flash-image' : 'gemini-3-flash-preview';
    
    const parts: any[] = [];
    
    if (base64Image) {
      parts.push({
        inlineData: {
          data: base64Image,
          mimeType: 'image/jpeg',
        },
      });
    }
    
    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: parts,
      },
      config: {
        // We use a lower temperature for educational accuracy
        temperature: 0.4,
        systemInstruction: "You are an helpful educational video assistant. Answer questions concisely about the video content. \n\nIMPORTANT FORMATTING RULES:\n- Use Markdown for text formatting (bold, lists, etc.).\n- Use structured TABLES for comparisons or data lists.\n- Use LaTeX for ALL math equations and formulas. Enclose inline math in `$` (e.g., $E=mc^2$) and display math in `$$` (e.g., $$ \\int x dx $$).\n- Keep answers brief and relevant to the learning context."
      }
    });

    return response.text || "I couldn't generate a response.";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    if (error.message?.includes('403') || error.message?.includes('API key')) {
        throw new Error("Invalid API Key. Please check your settings.");
    }
    
    return "Sorry, I encountered an error communicating with the AI assistant. Please check your connection and API key.";
  }
};