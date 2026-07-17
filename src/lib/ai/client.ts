import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

const gateway = createOpenAICompatible({
  name: "ai-gateway",
  baseURL: process.env.AI_BASE_URL ?? "https://api.agentplatform.ru/v1",
  apiKey: process.env.AI_API_KEY,
});

const MODEL_ID = process.env.AI_MODEL_ID ?? "anthropic/claude-haiku-4.5";

export const analysisModel = gateway(MODEL_ID);
export const chatModel = gateway(MODEL_ID);
