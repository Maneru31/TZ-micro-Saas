"use client";

import { motion } from "framer-motion";
import { RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDataStore } from "@/store/dataStore";

export function HeroNarrative() {
  const analysis = useDataStore((s) => s.analysis);
  const reset = useDataStore((s) => s.reset);

  if (!analysis) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="relative overflow-hidden rounded-3xl border border-white/20 bg-gradient-to-br from-primary/10 via-white/60 to-white/40 p-8 shadow-xl backdrop-blur-md dark:border-white/10 dark:from-primary/15 dark:via-white/5 dark:to-white/0 sm:p-10"
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm font-medium text-primary">
          <Sparkles className="size-4" />
          Главный инсайт
        </div>
        <Button variant="ghost" size="sm" onClick={reset} className="gap-1.5">
          <RotateCcw className="size-3.5" />
          Новые данные
        </Button>
      </div>

      <p className="text-balance text-2xl font-semibold leading-snug tracking-tight sm:text-3xl">
        {analysis.narrative}
      </p>

      {analysis.insights.length > 0 && (
        <ul className="mt-6 grid gap-2 sm:grid-cols-2">
          {analysis.insights.map((insight, i) => (
            <motion.li
              key={insight}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 + i * 0.06 }}
              className="flex items-start gap-2 rounded-xl bg-background/50 px-3 py-2 text-sm text-foreground/80"
            >
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
              {insight}
            </motion.li>
          ))}
        </ul>
      )}
    </motion.div>
  );
}
