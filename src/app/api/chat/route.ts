import { createTextStreamResponse, streamText } from "ai";
import { chatModel } from "@/lib/ai/client";
import { CHAT_SYSTEM_PROMPT } from "@/lib/ai/prompts";

interface ChatRequestMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const context = body?.context;
  const messages = body?.messages as ChatRequestMessage[] | undefined;

  if (!context || typeof context !== "string" || !messages?.length) {
    return Response.json(
      { error: "Некорректный запрос к чату." },
      { status: 400 },
    );
  }

  const result = streamText({
    model: chatModel,
    system: `${CHAT_SYSTEM_PROMPT}\n\nДанные отчёта:\n\n${context}`,
    messages,
  });

  return createTextStreamResponse({ stream: result.textStream });
}
