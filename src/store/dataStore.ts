import { create } from "zustand";
import type {
  AnalysisResult,
  ChartCandidate,
  ChatMessage,
  Dataset,
} from "@/lib/types";

export type AppStatus =
  | "idle"
  | "parsing"
  | "analyzing"
  | "ready"
  | "error";

interface DataState {
  status: AppStatus;
  errorMessage: string | null;
  dataset: Dataset | null;
  candidates: ChartCandidate[];
  context: string | null;
  analysis: AnalysisResult | null;
  chatMessages: ChatMessage[];
  chatBusy: boolean;
  setParsing: () => void;
  setAnalyzing: (
    dataset: Dataset,
    candidates: ChartCandidate[],
    context: string,
  ) => void;
  setReady: (analysis: AnalysisResult) => void;
  setError: (message: string) => void;
  addChatMessage: (message: ChatMessage) => void;
  updateAssistantMessage: (id: string, content: string) => void;
  setChatBusy: (busy: boolean) => void;
  reset: () => void;
}

export const useDataStore = create<DataState>((set) => ({
  status: "idle",
  errorMessage: null,
  dataset: null,
  candidates: [],
  context: null,
  analysis: null,
  chatMessages: [],
  chatBusy: false,
  setParsing: () => set({ status: "parsing", errorMessage: null }),
  setAnalyzing: (dataset, candidates, context) =>
    set({ status: "analyzing", dataset, candidates, context }),
  setReady: (analysis) => set({ status: "ready", analysis }),
  setError: (message) => set({ status: "error", errorMessage: message }),
  addChatMessage: (message) =>
    set((s) => ({ chatMessages: [...s.chatMessages, message] })),
  updateAssistantMessage: (id, content) =>
    set((s) => ({
      chatMessages: s.chatMessages.map((m) =>
        m.id === id ? { ...m, content } : m,
      ),
    })),
  setChatBusy: (busy) => set({ chatBusy: busy }),
  reset: () =>
    set({
      status: "idle",
      errorMessage: null,
      dataset: null,
      candidates: [],
      context: null,
      analysis: null,
      chatMessages: [],
      chatBusy: false,
    }),
}));
