import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || '' 
});

/**
 * Transcribes audio data using Gemini 3 Flash.
 * @param base64Audio Base64 encoded audio string
 * @param mimeType Audio MIME type (e.g., 'audio/wav', 'audio/webm')
 * @returns Transcribed text
 */
export async function transcribeAudio(base64Audio: string, mimeType: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType: mimeType,
                data: base64Audio,
              },
            },
            {
              text: "Tolong transkrip rekaman audio ini ke dalam teks dengan TINGKAT AKURASI MAKSIMAL. Audio ini sangat sensitif, jadi pastikan setiap kata, jeda, dan terminologi dicatat dengan benar tanpa ada yang terlewat. Jika audio dalam bahasa Indonesia, gunakan bahasa Indonesia yang formal/sesuai konteks. Jika bahasa Inggris, gunakan bahasa Inggris. Hasilkan hanya teks transkripnya saja tanpa komentar tambahan.",
            },
          ],
        },
      ],
    });

    return response.text || "Transcription failed or returned empty content.";
  } catch (error) {
    console.error("Transcription Error:", error);
    throw new Error("Gagal mentranskripsi audio. Pastikan API Key valid dan audio tidak terlalu panjang.");
  }
}
