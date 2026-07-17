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

  // streamText swallows mid-stream failures internally (they don't throw on
  // textStream) — the only reliable way to observe them is this callback.
  // Without it, a provider error after we've already returned 200 just drops
  // the connection with zero bytes, which the browser reads as a normal empty
  // completion (an assistant bubble stuck forever on "...").
  let streamError: unknown = null;

  const result = streamText({
    model: chatModel,
    system: `${CHAT_SYSTEM_PROMPT}\n\nДанные отчёта:\n\n${context}`,
    messages,
    onError: ({ error }) => {
      streamError = error;
    },
  });

  const stream = new ReadableStream<string>({
    async start(controller) {
      let emittedAny = false;
      try {
        for await (const chunk of result.textStream) {
          emittedAny = true;
          controller.enqueue(chunk);
        }
      } catch (error) {
        streamError = error;
      }
      if (streamError && !emittedAny) {
        console.error("chat stream error", streamError);
        controller.enqueue(
          "Не получилось получить ответ — провайдер сейчас перегружен или недоступен. Попробуйте ещё раз через несколько секунд.",
        );
      }
      controller.close();
    },
  });

  return createTextStreamResponse({ stream });
}
