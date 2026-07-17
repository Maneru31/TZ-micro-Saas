import type { ChartCandidate, DataRow, Dataset } from "./types";

const TEXT_CONTEXT_LIMIT = 12_000;
const SAMPLE_ROW_COUNT = 30;

function sampleRows(rows: DataRow[], n: number): DataRow[] {
  if (rows.length <= n) return rows;
  const headCount = Math.ceil(n / 2);
  const head = rows.slice(0, headCount);
  const rest = rows.slice(headCount);
  const remaining = n - head.length;
  const step = Math.max(1, Math.floor(rest.length / remaining));
  const picked: DataRow[] = [];
  for (let i = 0; i < rest.length && picked.length < remaining; i += step) {
    picked.push(rest[i]);
  }
  return [...head, ...picked];
}

export function buildLLMContext(
  dataset: Dataset,
  candidates: ChartCandidate[],
): string {
  if (dataset.sourceType === "text") {
    const truncated = (dataset.rawText ?? "").slice(0, TEXT_CONTEXT_LIMIT);
    const isTruncated = (dataset.rawText ?? "").length > TEXT_CONTEXT_LIMIT;
    return [
      "Тип данных: неструктурированный текст (без таблицы).",
      `Текст отчёта${isTruncated ? " (обрезан до " + TEXT_CONTEXT_LIMIT + " символов)" : ""}:`,
      `"""\n${truncated}\n"""`,
    ].join("\n\n");
  }

  const schema = dataset.columns
    .map(
      (c) =>
        `- ${c.name} (${c.type}${c.type === "category" ? `, ${c.uniqueCount} уник. значений` : ""}${c.missingCount ? `, пропусков: ${c.missingCount}` : ""})`,
    )
    .join("\n");

  const sample = sampleRows(dataset.rows, SAMPLE_ROW_COUNT);

  const candidatesText = candidates.length
    ? candidates
        .map(
          (c) =>
            `- id="${c.id}" — ${c.title} — топ значения: ${c.data
              .slice(0, 5)
              .map((d) => `${d.label}=${d.value}`)
              .join(", ")}`,
        )
        .join("\n")
    : "(нет доступных агрегаций)";

  return [
    `Тип данных: таблица. Всего строк: ${dataset.rowCount}.`,
    `Колонки:\n${schema}`,
    `Пример строк (не полный набор, только выборка для понимания структуры):\n${JSON.stringify(sample)}`,
    `Готовые агрегации (числа посчитаны точно программно, НЕ пересчитывай и не изменяй их):\n${candidatesText}`,
  ].join("\n\n");
}
