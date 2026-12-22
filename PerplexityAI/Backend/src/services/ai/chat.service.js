import { ANSWER_MODEL_NAME, DEFAULT_MODEL_ID, getModelById, getDefaultAvailableModelId } from "./models.js";
import { extractText, toLangchainMessages } from "./messages.js";
import { mergeSources, parseToolPayload, toSources } from "./sources.js";
import { getAgentForModel } from "./models.js";

/** Non-streaming answer generation (fallback path). */
export async function generateResponse(messages, options = {}) {
  const { modelId = ANSWER_MODEL_NAME } = options;
  const agent = await getAgentForModel(modelId);

  const response = await agent.invoke({
    messages: toLangchainMessages(messages),
  });

  const last = response?.messages?.[response.messages.length - 1];
  const text = extractText(last?.content);

  // Extract sources from tool messages in the response
  let sources = [];
  for (const msg of response?.messages ?? []) {
    const type = typeof msg?.getType === "function" ? msg.getType() : msg?.type;
    if (type === "tool") {
      const payload = parseToolPayload(extractText(msg?.content));
      if (payload) sources = mergeSources(sources, toSources(payload));
    }
  }

  const entry = getModelById(modelId);
  return { text, sources, model: entry?.modelName || modelId };
}

export function isCurrentDateQuestion(message) {
  return /\b(?:what(?:'s| is) (?:the )?date (?:today|right now)|what is today'?s date|what day is it today|today'?s date|current date)\b/i.test(
    String(message ?? "")
  );
}

/** Yields `{ chunk, metadata }` from the LangChain agent in message mode. */
export async function* defaultStream(messages, signal) {
  // This is the legacy streamer using the default agent
  const { agent } = await import("./agent.service.js");
  const stream = await agent.stream(
    { messages: toLangchainMessages(messages) },
    { streamMode: "messages", signal }
  );

  for await (const item of stream) {
    if (Array.isArray(item)) {
      const [chunk, metadata] = item;
      yield { chunk, metadata };
    } else {
      yield { chunk: item, metadata: null };
    }
  }
}

/** Creates a model-specific streamer for the given modelId. */
function createModelStreamer(modelId) {
  return async function* streamMessages(messages, signal) {
    const agent = await getAgentForModel(modelId);
    const stream = await agent.stream(
      { messages: toLangchainMessages(messages) },
      { streamMode: "messages", signal }
    );

    for await (const item of stream) {
      if (Array.isArray(item)) {
        const [chunk, metadata] = item;
        yield { chunk, metadata };
      } else {
        yield { chunk: item, metadata: null };
      }
    }
  };
}

function readToolCalls(chunk) {
  const calls = [];

  for (const call of chunk?.tool_calls ?? []) {
    if (call?.name) calls.push({ id: call.id, name: call.name, args: call.args });
  }

  for (const raw of chunk?.tool_call_chunks ?? []) {
    if (raw?.name) calls.push({ id: raw.id, name: raw.name, args: raw.args });
  }

  return calls;
}

function readQuery(args) {
  if (!args) return "";
  if (typeof args === "object") return String(args.query ?? "");
  if (typeof args === "string") {
    try {
      return String(JSON.parse(args)?.query ?? "");
    } catch {
      const match = args.match(/"query"\s*:\s*"([^"]*)/);
      return match ? match[1] : "";
    }
  }
  return "";
}

/**
 * Streams an agent answer and reports progress through `emit`.
 * Emits: "token" { content }, "tool" { name, query }.
 * Returns: { text, sources }.
 *
 * @param {{ messages: Array<{role: string, content: string}>, emit?: (event: string, data: object) => void, streamer?: Function, signal?: AbortSignal, modelId?: string }} options
 */
export async function streamAnswer({
  messages,
  emit = () => {},
  streamer,
  signal,
  modelId = ANSWER_MODEL_NAME,
}) {
  const latestUserMessage = [...messages].reverse().find((message) => message.role === "user");
  const isDateQuestion = isCurrentDateQuestion(latestUserMessage?.content);

  if (isDateQuestion) {
    const date = new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(new Date());
    const text = `Today is ${date}.`;
    emit("token", { content: text });
    return { text, sources: [], model: modelId };
  }

  // Use model-specific streamer if not provided
  const activeStreamer = streamer || createModelStreamer(modelId);

  let text = "";
  let sources = [];
  const seenTools = new Set();

  for await (const item of activeStreamer(messages, signal)) {
    if (signal?.aborted) throw signal.reason ?? new Error("Response generation was cancelled.");

    const chunk = item?.chunk ?? item;
    const type = typeof chunk?.getType === "function" ? chunk.getType() : chunk?.type;

    if (type === "tool") {
      const payload = parseToolPayload(extractText(chunk?.content));
      if (payload) sources = mergeSources(sources, toSources(payload));
      continue;
    }

    for (const call of readToolCalls(chunk)) {
      const key = call.id || `${call.name}:${readQuery(call.args)}`;
      if (seenTools.has(key)) continue;
      seenTools.add(key);
      emit("tool", { name: call.name, query: readQuery(call.args) });
    }

    const piece = extractText(chunk?.content);
    if (piece) {
      text += piece;
      emit("token", { content: piece });
    }
  }

  const entry = getModelById(modelId);
  return { text: text.trim(), sources, model: entry?.modelName || modelId };
}

export { ANSWER_MODEL_NAME, DEFAULT_MODEL_ID, getModelById, getDefaultAvailableModelId };