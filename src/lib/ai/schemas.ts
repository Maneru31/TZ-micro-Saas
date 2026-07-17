import { z } from "zod";

export const chartTypeSchema = z.enum(["bar", "pie", "line"]);

export const analysisSchema = z.object({
  narrative: z
    .string()
    .describe(
      "2-3 предложения главного инсайта на русском языке, в стиле делового саммари",
    ),
  insights: z
    .array(z.string())
    .min(1)
    .max(5)
    .describe("Короткие дополнительные наблюдения, каждое одним предложением"),
  charts: z
    .array(
      z.object({
        candidateId: z
          .string()
          .describe("id одной из предложенных агрегаций-кандидатов"),
        chartType: chartTypeSchema,
        title: z.string(),
      }),
    )
    .min(0)
    .max(3)
    .describe(
      "2-3 лучших графика из предложенных кандидатов; пустой массив, если кандидатов нет",
    ),
});

export type AnalysisOutput = z.infer<typeof analysisSchema>;
