import "dotenv/config";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOpenAI } from "@langchain/openai";

export const ANSWER_MODEL_NAME = "gemini-3.1-flash-lite";
export const GROQ_MODEL_NAME = "openai/gpt-oss-20b";
export const SENSENOVA_MODEL_NAME = "sensenova-6.9-flash";
export const NEMOTRON_MODEL_NAME = "nvidia/nemotron-3.5-lightning-30b-a3b";
export const COHERE_MODEL_NAME = "command-a-03-2025";

export const MODEL_REGISTRY = [
  {
    id: "gemini-3.1-flash-lite",
    label: "Gemini 3.1 Flash Lite",
    shortLabel: "Gemini Flash",
    provider: "google",
    description: "Fast, lightweight general answers",
    badge: "Fast",
    supportsTools: true,
    modelName: ANSWER_MODEL_NAME,
  },
  {
    id: "openai/gpt-oss-20b",
    label: "GPT-OSS 20B",
    shortLabel: "GPT-OSS 20B",
    provider: "groq",
    description: "Open-weight 20B reasoning & coding",
    badge: "Open",
    supportsTools: true,
    modelName: GROQ_MODEL_NAME,
  },
  {
    id: "sensenova-6.9-flash",
    label: "SenseNova 6.9 Flash",
    shortLabel: "SenseNova",
    provider: "sensenova",
    description: "Multilingual & fast responses",
    badge: "Flash",
    supportsTools: true,
    modelName: SENSENOVA_MODEL_NAME,
  },
  {
    id: "nvidia/nemotron-3.5-lightning-30b-a3b",
    label: "Nemotron 3.5 Lightning 30B",
    shortLabel: "Nemotron 30B",
    provider: "nvidia",
    description: "Strong reasoning MoE model",
    badge: "Smart",
    supportsTools: true,
    modelName: NEMOTRON_MODEL_NAME,
  },
  {
    id: "command-a-03-2025",
    label: "Command A",
    shortLabel: "Command A",
    provider: "cohere",
    description: "Enterprise-grade RAG & writing",
    badge: "Pro",
    supportsTools: true,
    modelName: COHERE_MODEL_NAME,
  },
];

export const DEFAULT_MODEL_ID = "gemini-3.1-flash-lite";

/**
 * Resolves a registry entry and always attaches the runtime `available` flag.
 * Without this, `getModelById(id).available` is `undefined` and every chat
 * request is rejected with "Model … is not available".
 */
export function getModelById(id) {
  const entry =
    MODEL_REGISTRY.find((m) => m.id === id) ||
    MODEL_REGISTRY.find((m) => m.id === DEFAULT_MODEL_ID) ||
    MODEL_REGISTRY[0];

  if (!entry) return entry;
  return { ...entry, available: isModelAvailable(entry) };
}

/**
 * The model used when a request does not specify one: the preferred default
 * when its key is configured, otherwise the first usable model.
 */
export function getDefaultAvailableModelId() {
  const preferred = getModelById(DEFAULT_MODEL_ID);
  if (preferred?.available) return preferred.id;

  const fallback = MODEL_REGISTRY.find((entry) => isModelAvailable(entry));
  return fallback?.id ?? DEFAULT_MODEL_ID;
}

function checkProviderAvailability(provider) {
  switch (provider) {
    case "google":
      return Boolean(process.env.GEMINI_API_KEY);
    case "groq":
      return Boolean(process.env.GROQ_API_KEY);
    case "sensenova":
      return Boolean(process.env.SENSENOVA_API_KEY);
    case "nvidia":
      return Boolean(process.env.NVIDIA_API_KEY);
    case "cohere":
      return Boolean(process.env.COHERE_API_KEY);
    default:
      return false;
  }
}

export function isModelAvailable(entry) {
  return checkProviderAvailability(entry.provider);
}

export function listAvailableModels() {
  return MODEL_REGISTRY.map((entry) => ({
    ...entry,
    available: isModelAvailable(entry),
  }));
}

// Keep existing model instances for backward compatibility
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
    chat_template_kwargs: { enable_thinking: false },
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

// Factory functions for dynamic model instantiation
const agentCache = new Map();

function createModelInstance(modelId) {
  const entry = getModelById(modelId);
  if (!entry) {
    throw new Error(`Unknown model: ${modelId}`);
  }

  if (!isModelAvailable(entry)) {
    throw new Error(`Model ${entry.label} is unavailable: missing API key for ${entry.provider}`);
  }

  switch (entry.provider) {
    case "google":
      return new ChatGoogleGenerativeAI({
        model: entry.modelName,
        apiKey: process.env.GEMINI_API_KEY,
        temperature: 0.3,
      });
    case "groq":
      return new ChatOpenAI({
        model: entry.modelName,
        apiKey: process.env.GROQ_API_KEY,
        temperature: 0.4,
        timeout: 12_000,
        configuration: {
          baseURL: "https://api.groq.com/openai/v1",
        },
      });
    case "sensenova":
      return new ChatOpenAI({
        model: entry.modelName,
        apiKey: process.env.SENSENOVA_API_KEY,
        temperature: 0.4,
        configuration: {
          baseURL: "https://token.sensenova.ai/v1",
        },
      });
    case "nvidia":
      return new ChatOpenAI({
        model: entry.modelName,
        apiKey: process.env.NVIDIA_API_KEY,
        temperature: 0.4,
        configuration: {
          baseURL: "https://integrate.api.nvidia.com/v1",
        },
        modelKwargs: {
          chat_template_kwargs: { enable_thinking: false },
        },
      });
    case "cohere":
      return new ChatOpenAI({
        model: entry.modelName,
        apiKey: process.env.COHERE_API_KEY,
        temperature: 0.4,
        configuration: {
          baseURL: "https://api.cohere.ai/compatibility/v1",
        },
      });
    default:
      throw new Error(`Unsupported provider: ${entry.provider}`);
  }
}

export async function getAgentForModel(modelId) {
  const entry = getModelById(modelId);
  if (!entry) {
    throw new Error(`Unknown model: ${modelId}`);
  }

  // Use cached agent if available
  if (agentCache.has(modelId)) {
    return await agentCache.get(modelId);
  }

  const model = createModelInstance(modelId);
  const agentPromise = Promise.all([
    import("langchain"),
    import("./tools/internet.tool.js"),
  ]).then(([{ createAgent }, { searchInternetTool }]) =>
    createAgent({ model, tools: [searchInternetTool] })
  );

  agentCache.set(modelId, agentPromise);
  try {
    return await agentPromise;
  } catch (error) {
    agentCache.delete(modelId);
    throw error;
  }
}

export function clearAgentCache() {
  agentCache.clear();
}

export { createModelInstance };