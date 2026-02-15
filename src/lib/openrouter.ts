import OpenAI from "openai";

const openrouter = new OpenAI({
  baseURL: process.env.OPENROUTER_BASE_URL,
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL,
    "X-Title": "AI Job Portal",
  },
});

export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    // Truncate text if too long (max ~8000 tokens for text-embedding-3-small)
    const maxLength = 30000; // characters
    const truncatedText =
      text.length > maxLength ? text.substring(0, maxLength) : text;

    const response = await openrouter.embeddings.create({
      model: "openai/text-embedding-3-small",
      input: truncatedText,
    });

    return response.data[0].embedding;
  } catch (error: any) {
    console.error("OpenRouter embedding error:", error);
    throw new Error(`Failed to generate embedding: ${error.message}`);
  }
}

export async function generateBatchEmbeddings(
  texts: string[]
): Promise<number[][]> {
  try {
    // Truncate texts
    const maxLength = 30000;
    const truncatedTexts = texts.map((text) =>
      text.length > maxLength ? text.substring(0, maxLength) : text
    );

    const response = await openrouter.embeddings.create({
      model: "openai/text-embedding-3-small",
      input: truncatedTexts,
    });

    return response.data.map((d) => d.embedding);
  } catch (error: any) {
    console.error("OpenRouter batch embedding error:", error);
    throw new Error(`Failed to generate batch embeddings: ${error.message}`);
  }
}
