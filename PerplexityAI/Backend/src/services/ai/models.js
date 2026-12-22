import "dotenv/config";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

export const ANSWER_MODEL_NAME = "gemini-3.1-flash-lite";
export const GROQ_MODEL_NAME = "openai/gpt-oss-20b";

export const geminiModel = new ChatGoogleGenerativeAI({
    model: ANSWER_MODEL_NAME,
    apiKey: process.env.GEMINI_API_KEY,
    temperature: 0.3,
});

export const groqModel = {
    async invoke(messages) {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
                "Content-Type": "application/json",
            },
            signal: AbortSignal.timeout(12_000),
            body: JSON.stringify({
                model: GROQ_MODEL_NAME,
                messages: messages.map((message) => ({
                    role: message.getType() === "human"
                        ? "user"
                        : message.getType() === "ai"
                            ? "assistant"
                            : "system",
                    content: message.content,
                })),
                temperature: 0.4,
            }),
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data?.error?.message || `Groq request failed (${response.status})`);
        }

        return { content: data.choices?.[0]?.message?.content ?? "" };
    },
};
