import "dotenv/config";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOpenAI } from "@langchain/openai";

export const ANSWER_MODEL_NAME = "gemini-3.1-flash-lite";
export const GROQ_MODEL_NAME = "openai/gpt-oss-20b";
export const SENSENOVA_MODEL_NAME = "sensenova-6.9-flash";
export const NEMOTRON_MODEL_NAME = "nvidia/nemotron-3.5-lightning-30b-a3b";
export const COHERE_MODEL_NAME = "command-a-03-2025"; 


// 1. Gemini
export const geminiModel = new ChatGoogleGenerativeAI({
    model: ANSWER_MODEL_NAME,
    apiKey: process.env.GEMINI_API_KEY,
    temperature: 0.3,
});

// 2. Groq 
export const groqModel = new ChatOpenAI({
    model: GROQ_MODEL_NAME,
    apiKey: process.env.GROQ_API_KEY,
    temperature: 0.4,
    timeout: 12_000,
    configuration: {
        baseURL: "https://api.groq.com/openai/v1",
    },
});

// 3. SenseNova
export const sensenovaModel = new ChatOpenAI({
    model: SENSENOVA_MODEL_NAME,
    apiKey: process.env.SENSENOVA_API_KEY,
    temperature: 0.4,
    configuration: {
        baseURL: "https://token.sensenova.ai/v1",
    },
});

// 4. NVIDIA Nemotron (30B)
export const nemotronModel = new ChatOpenAI({
    model: NEMOTRON_MODEL_NAME,
    apiKey: process.env.NVIDIA_API_KEY,
    temperature: 0.4,
    configuration: {
        baseURL: "https://integrate.api.nvidia.com/v1",
    },
    modelKwargs: {
        chat_template_kwargs: { enable_thinking: false }, // removes internal reasoning clutter
    },
});


// 5. Cohere (free trial key)
export const cohereModel = new ChatOpenAI({
    model: COHERE_MODEL_NAME,
    apiKey: process.env.COHERE_API_KEY,
    temperature: 0.4,
    configuration: {
        baseURL: "https://api.cohere.ai/compatibility/v1",
    },
});