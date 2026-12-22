import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PORT: z.coerce.number().int().positive().default(8000),
    MONGO_URI: z.string().min(1, "MONGO_URI is required"),
    JWT_SECRET: z.string().min(16, "JWT_SECRET must be at least 16 chars"),
    GEMINI_API_KEY: z.string().min(1, "GEMINI_API_KEY is required"),
    MISTRAL_API_KEY: z.string().min(1, "MISTRAL_API_KEY is required"),
    TAVILY_API_KEY: z.string().min(1, "TAVILY_API_KEY is required"),
    RESEND_API_KEY: z.string().min(1, "RESEND_API_KEY is required"),
    CLIENT_URL: z.string().min(1, "CLIENT_URL is required"),
    SERVER_URL: z.string().min(1, "SERVER_URL is required"),
    MAIL_FROM: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    const issues = parsed.error.issues
        .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
        .join("\n");
    throw new Error(`Invalid environment configuration:\n${issues}`);
}

export const env = parsed.data;

export default env;
