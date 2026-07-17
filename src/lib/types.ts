export type ColumnType = "number" | "date" | "category" | "text";

export interface ColumnInfo {
  name: string;
  type: ColumnType;
  uniqueCount: number;
  missingCount: number;
}

export type DataRow = Record<string, string | number | null>;

export interface Dataset {
  sourceType: "table" | "text";
  fileName?: string;
  columns: ColumnInfo[];
  rows: DataRow[];
  rowCount: number;
  rawText?: string;
}

export type ChartType = "bar" | "pie" | "line";

export interface ChartDataPoint {
  label: string;
  value: number;
}

export type ChartCandidateKind =
  | "categorical-count"
  | "numeric-summary"
  | "time-series";

export interface ChartCandidate {
  id: string;
  kind: ChartCandidateKind;
  column: string;
  secondaryColumn?: string;
  title: string;
  data: ChartDataPoint[];
  suggestedChartTypes: ChartType[];
}

export interface ChartSpec {
  candidateId: string;
  chartType: ChartType;
  title: string;
  data: ChartDataPoint[];
}

export interface AnalysisResult {
  narrative: string;
  insights: string[];
  charts: ChartSpec[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}
