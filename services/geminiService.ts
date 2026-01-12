import { GoogleGenAI } from "@google/genai";

// Initialize the client. API_KEY is injected by the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const askAboutVideoFrame = async (
  prompt: string,
  base64Image: string | null
): Promise<string> => {
  try {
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
        systemInstruction: "You are an helpful educational video assistant. Answer questions concisely about the video content. \n\nIMPORTANT FORMATTING RULES:\n- Use Markdown for text formatting (bold, lists, etc.).\n- Use structured TABLES for comparisons or data lists.\n- Use LaTeX for ALL math equations and formulas. Enclose inline math in `$` (e.g., $E=mc^2$) and display math in `$$` (e.g., $$ \\int x dx $$).\n- Keep answers brief and relevant to the learning context."
      }
    });

    return response.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I encountered an error communicating with the AI assistant.";
  }
};