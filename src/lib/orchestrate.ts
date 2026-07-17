import { buildChartCandidates } from "./aggregations";
import { buildLLMContext } from "./context";
import { parseRawText, parseUploadedFile } from "./parsing";
import type { AnalysisResult, ChatMessage, Dataset } from "./types";
import { useDataStore } from "@/store/dataStore";

async function runAnalysis(dataset: Dataset): Promise<void> {
  const store = useDataStore.getState();
  const candidates = buildChartCandidates(dataset);
  const context = buildLLMContext(dataset, candidates);
  store.setAnalyzing(dataset, candidates, context);

  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ context, candidates }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}) as { error?: string });
    throw new Error(body.error ?? "Сервис анализа временно недоступен.");
  }

  const analysis = (await res.json()) as AnalysisResult;
  store.setReady(analysis);
}

export async function processFile(file: File): Promise<void> {
  const store = useDataStore.getState();
  store.setParsing();
  try {
    const dataset = await parseUploadedFile(file);
    await runAnalysis(dataset);
  } catch (error) {
    store.setError(
      error instanceof Error
        ? error.message
        : "Не удалось прочитать файл. Проверьте формат.",
    );
  }
}

export async function processText(text: string): Promise<void> {
  const store = useDataStore.getState();
  store.setParsing();
  try {
    const dataset = parseRawText(text);
    await runAnalysis(dataset);
  } catch (error) {
    store.setError(
      error instanceof Error ? error.message : "Не получилось обработать текст.",
    );
  }
}

export async function sendChatMessage(question: string): Promise<void> {
  const store = useDataStore.getState();
  const { context, chatMessages } = store;
  if (!context) return;

  const userMessage: ChatMessage = {
    id: crypto.randomUUID(),
    role: "user",
    content: question,
  };
  const assistantMessage: ChatMessage = {
    id: crypto.randomUUID(),
    role: "assistant",
    content: "",
  };
  store.addChatMessage(userMessage);
  store.addChatMessage(assistantMessage);
  store.setChatBusy(true);

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        context,
        messages: [...chatMessages, userMessage].map((m) => ({
          role: m.role,
          content: m.content,
        })),
      }),
    });

    if (!res.ok || !res.body) {
      const body = await res.json().catch(() => ({}) as { error?: string });
      throw new Error(body.error ?? "Чат временно недоступен.");
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let accumulated = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      accumulated += decoder.decode(value, { stream: true });
      useDataStore
        .getState()
        .updateAssistantMessage(assistantMessage.id, accumulated);
    }
    if (!accumulated.trim()) {
      useDataStore
        .getState()
        .updateAssistantMessage(
          assistantMessage.id,
          "Не получилось получить ответ — попробуйте задать вопрос ещё раз.",
        );
    }
  } catch (error) {
    useDataStore
      .getState()
      .updateAssistantMessage(
        assistantMessage.id,
        error instanceof Error
          ? `Не получилось получить ответ: ${error.message}`
          : "Не получилось получить ответ.",
      );
  } finally {
    useDataStore.getState().setChatBusy(false);
  }
}
