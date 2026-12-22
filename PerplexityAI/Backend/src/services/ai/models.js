import "dotenv/config";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatMistralAI } from "@langchain/mistralai";

export const ANSWER_MODEL_NAME = "gemini-2.5-flash-lite";
export const TITLE_MODEL_NAME = "mistral-small-latest";

export const geminiModel = new ChatGoogleGenerativeAI({
    model: ANSWER_MODEL_NAME,
    apiKey: process.env.GEMINI_API_KEY,
    temperature: 0.3,
});

// Mistral small is used for cheap, short tasks (titles, follow-ups).
export const mistralModel = new ChatMistralAI({
    model: TITLE_MODEL_NAME,
    apiKey: process.env.MISTRAL_API_KEY,
    temperature: 0.4,
});
