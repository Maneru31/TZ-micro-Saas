import Papa from "papaparse";
import * as XLSX from "xlsx";
import type { ColumnInfo, ColumnType, DataRow, Dataset } from "./types";

const DATE_REGEX =
  /^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2})?)?$|^\d{2}[./]\d{2}[./]\d{4}$|^\d{2}[./]\d{2}[./]\d{2}$/;

function isDateLikeString(value: string): boolean {
  return DATE_REGEX.test(value.trim());
}

function isNumericValue(value: unknown): boolean {
  if (typeof value === "number") return Number.isFinite(value);
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (trimmed === "") return false;
  return Number.isFinite(Number(trimmed.replace(",", ".")));
}

function inferColumnType(values: unknown[]): ColumnType {
  const nonEmpty = values.filter(
    (v) => v !== null && v !== undefined && String(v).trim() !== "",
  );
  if (nonEmpty.length === 0) return "text";

  const numericCount = nonEmpty.filter(isNumericValue).length;
  if (numericCount / nonEmpty.length > 0.9) return "number";

  const dateCount = nonEmpty.filter(
    (v) => typeof v === "string" && isDateLikeString(v),
  ).length;
  if (dateCount / nonEmpty.length > 0.9) return "date";

  const uniqueValues = new Set(nonEmpty.map((v) => String(v)));
  const uniqueRatio = uniqueValues.size / nonEmpty.length;
  if (uniqueValues.size <= 50 && uniqueRatio <= 0.5) return "category";

  return "text";
}

function buildColumns(rows: DataRow[]): ColumnInfo[] {
  if (rows.length === 0) return [];
  const columnNames = Object.keys(rows[0]);
  return columnNames.map((name) => {
    const values = rows.map((r) => r[name]);
    const nonEmpty = values.filter(
      (v) => v !== null && v !== undefined && String(v).trim() !== "",
    );
    return {
      name,
      type: inferColumnType(values),
      uniqueCount: new Set(nonEmpty.map((v) => String(v))).size,
      missingCount: values.length - nonEmpty.length,
    };
  });
}

function normalizeRow(row: Record<string, unknown>): DataRow {
  const normalized: DataRow = {};
  for (const [key, value] of Object.entries(row)) {
    if (value === undefined || value === "") {
      normalized[key] = null;
    } else if (typeof value === "number" || typeof value === "string") {
      normalized[key] = value;
    } else {
      normalized[key] = String(value);
    }
  }
  return normalized;
}

export function datasetFromRows(
  rawRows: Record<string, unknown>[],
  fileName?: string,
): Dataset {
  const rows = rawRows.map(normalizeRow).filter((row) =>
    Object.values(row).some((v) => v !== null && String(v).trim() !== ""),
  );
  return {
    sourceType: "table",
    fileName,
    columns: buildColumns(rows),
    rows,
    rowCount: rows.length,
  };
}

export function parseCSV(file: File): Promise<Dataset> {
  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, unknown>>(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (!results.data.length) {
          reject(new Error("Файл пустой или не удалось распознать колонки."));
          return;
        }
        resolve(datasetFromRows(results.data, file.name));
      },
      error: (err: Error) => reject(err),
    });
  });
}

export async function parseExcel(file: File): Promise<Dataset> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error("В файле не найдено ни одного листа.");
  }
  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: null,
  });
  if (!rows.length) {
    throw new Error("Не удалось найти данные на первом листе файла.");
  }
  return datasetFromRows(rows, file.name);
}

export function parseRawText(text: string): Dataset {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error("Вставьте текст перед отправкой.");
  }
  return {
    sourceType: "text",
    columns: [],
    rows: [],
    rowCount: 0,
    rawText: trimmed,
  };
}

export function parseUploadedFile(file: File): Promise<Dataset> {
  const isExcel = /\.xlsx?$/i.test(file.name);
  if (isExcel) return parseExcel(file);
  return parseCSV(file);
}
