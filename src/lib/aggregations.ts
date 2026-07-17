import type { ChartCandidate, ChartDataPoint, DataRow, Dataset } from "./types";

const MAX_CATEGORIES = 8;
const MAX_CANDIDATES = 12;
const OTHER_LABEL = "Остальное";
const EMPTY_LABEL = "(пусто)";

function labelFor(value: string | number | null): string {
  if (value === null || String(value).trim() === "") return EMPTY_LABEL;
  return String(value);
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function topCategoryCounts(
  rows: DataRow[],
  column: string,
  limit = MAX_CATEGORIES,
): ChartDataPoint[] {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const label = labelFor(row[column]);
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, limit);
  const restSum = sorted.slice(limit).reduce((sum, [, v]) => sum + v, 0);
  const data: ChartDataPoint[] = top.map(([label, value]) => ({ label, value }));
  if (restSum > 0) data.push({ label: OTHER_LABEL, value: restSum });
  return data;
}

function sumByCategory(
  rows: DataRow[],
  categoryColumn: string,
  numberColumn: string,
  limit = MAX_CATEGORIES,
): ChartDataPoint[] {
  const sums = new Map<string, number>();
  for (const row of rows) {
    const num = Number(row[numberColumn]);
    if (!Number.isFinite(num)) continue;
    const label = labelFor(row[categoryColumn]);
    sums.set(label, (sums.get(label) ?? 0) + num);
  }
  const sorted = [...sums.entries()].sort((a, b) => b[1] - a[1]);
  return sorted
    .slice(0, limit)
    .map(([label, value]) => ({ label, value: round(value) }));
}

function parseDateSafe(value: string | number | null): Date | null {
  if (value === null) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function buildTimeSeries(
  rows: DataRow[],
  dateColumn: string,
  numberColumn?: string,
): ChartDataPoint[] {
  const parsed = rows
    .map((row) => ({
      date: parseDateSafe(row[dateColumn]),
      num: numberColumn ? Number(row[numberColumn]) : 1,
    }))
    .filter((d): d is { date: Date; num: number } => d.date !== null);
  if (parsed.length === 0) return [];

  const times = parsed.map((d) => d.date.getTime());
  const spanDays = (Math.max(...times) - Math.min(...times)) / 86_400_000;
  const bucketKey = (d: Date) =>
    spanDays > 60
      ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
      : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  const buckets = new Map<string, number>();
  for (const { date, num } of parsed) {
    const key = bucketKey(date);
    const inc = Number.isFinite(num) ? num : 1;
    buckets.set(key, (buckets.get(key) ?? 0) + inc);
  }

  return [...buckets.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, value]) => ({ label, value: round(value) }));
}

export function buildChartCandidates(dataset: Dataset): ChartCandidate[] {
  if (dataset.sourceType !== "table" || dataset.rows.length === 0) return [];

  const candidates: ChartCandidate[] = [];
  const categoryColumns = dataset.columns.filter((c) => c.type === "category");
  const numberColumns = dataset.columns.filter((c) => c.type === "number");
  const dateColumns = dataset.columns.filter((c) => c.type === "date");

  for (const col of categoryColumns) {
    const data = topCategoryCounts(dataset.rows, col.name);
    if (data.length < 2) continue;
    candidates.push({
      id: `cat-${col.name}`,
      kind: "categorical-count",
      column: col.name,
      title: `Распределение по «${col.name}»`,
      data,
      suggestedChartTypes: data.length <= 5 ? ["pie", "bar"] : ["bar"],
    });
  }

  for (const numCol of numberColumns) {
    for (const catCol of categoryColumns) {
      const data = sumByCategory(dataset.rows, catCol.name, numCol.name);
      if (data.length < 2) continue;
      candidates.push({
        id: `sum-${numCol.name}-by-${catCol.name}`,
        kind: "numeric-summary",
        column: numCol.name,
        secondaryColumn: catCol.name,
        title: `«${numCol.name}» по «${catCol.name}»`,
        data,
        suggestedChartTypes: ["bar"],
      });
    }
  }

  for (const dateCol of dateColumns) {
    const data = buildTimeSeries(dataset.rows, dateCol.name, numberColumns[0]?.name);
    if (data.length < 2) continue;
    candidates.push({
      id: `time-${dateCol.name}`,
      kind: "time-series",
      column: dateCol.name,
      secondaryColumn: numberColumns[0]?.name,
      title: numberColumns[0]
        ? `Динамика «${numberColumns[0].name}» по «${dateCol.name}»`
        : `Динамика количества по «${dateCol.name}»`,
      data,
      suggestedChartTypes: ["line"],
    });
  }

  return candidates.slice(0, MAX_CANDIDATES);
}
