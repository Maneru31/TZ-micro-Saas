"use client";

import { motion } from "framer-motion";
import { useDataStore } from "@/store/dataStore";
import { HeroNarrative } from "./HeroNarrative";
import { ChartCard } from "./ChartCard";
import { ChatPanel } from "./ChatPanel";

export function DashboardView() {
  const analysis = useDataStore((s) => s.analysis);
  if (!analysis) return null;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 py-10">
      <HeroNarrative />

      {analysis.charts.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2">
          {analysis.charts.map((chart) => (
            <ChartCard key={chart.candidateId} chart={chart} />
          ))}
        </div>
      ) : (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-2xl border border-dashed border-border px-6 py-8 text-center text-sm text-muted-foreground"
        >
          Для этого текста не нашлось структурированных данных для графиков —
          загрузите CSV/Excel, чтобы увидеть визуализации.
        </motion.p>
      )}

      <ChatPanel />
    </div>
  );
}
