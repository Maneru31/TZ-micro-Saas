import { generateText } from "ai";
import { analysisModel } from "@/lib/ai/client";
import { extractJsonObject } from "@/lib/ai/parseJson";
import { ANALYSIS_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { analysisSchema } from "@/lib/ai/schemas";
import type { ChartCandidate, ChartSpec } from "@/lib/types";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const context = body?.context;
  const candidates = (body?.candidates ?? []) as ChartCandidate[];

  if (!context || typeof context !== "string") {
    return Response.json(
      { error: "Некорректные данные для анализа." },
      { status: 400 },
    );
  }

  try {
    const { text } = await generateText({
      model: analysisModel,
      system: ANALYSIS_SYSTEM_PROMPT,
      prompt: [
        `Данные для анализа:\n\n${context}`,
        `Доступные id агрегаций для charts: ${
          candidates.length ? candidates.map((c) => c.id).join(", ") : "нет"
        }.`,
      ].join("\n\n"),
    });

    const parsed = analysisSchema.safeParse(extractJsonObject(text));
    if (!parsed.success) {
      console.error("analyze route: invalid model output", parsed.error, text);
      return Response.json(
        { error: "Модель вернула неожиданный формат ответа. Попробуйте ещё раз." },
        { status: 502 },
      );
    }
    const object = parsed.data;

    const candidateById = new Map(candidates.map((c) => [c.id, c]));
    const charts: ChartSpec[] = object.charts.flatMap((chart) => {
      const candidate = candidateById.get(chart.candidateId);
      if (!candidate) return [];
      return [
        {
          candidateId: chart.candidateId,
          chartType: chart.chartType,
          title: chart.title || candidate.title,
          data: candidate.data,
        },
      ];
    });

    return Response.json({
      narrative: object.narrative,
      insights: object.insights,
      charts,
    });
  } catch (error) {
    console.error("analyze route error", error);
    return Response.json(
      { error: "Не получилось проанализировать данные. Попробуйте ещё раз." },
      { status: 500 },
    );
  }
}
