import {validateContent} from "../utils/validation.js";
const Gemini_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent";
export const generateGeminiResponse = async (prompt) => {
  try {
    const response = await fetch(
      `${Gemini_URL}?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        signal:AbortSignal.timeout(60000),
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          generationConfig:{responseMimeType:"application/json"},
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
        }),
      },
    );
    if (!response.ok) {
      const err = await response.text();
      throw new Error(err);
    }
    const data = await response.json();
    const text = data.candidates?.[0]?.content.parts?.[0]?.text;
    if (!text) throw new Error("No text returned from gemini");
    const cleanText = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();
    return validateContent(JSON.parse(cleanText));
  } catch (err) {
    console.error("Gemini request failed");
    throw new Error("Gemini api fetch failed");
  }
};
