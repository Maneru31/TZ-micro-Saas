"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import type { AppStatus } from "@/store/dataStore";

const STEPS: Record<Extract<AppStatus, "parsing" | "analyzing">, string[]> = {
  parsing: ["Читаем файл...", "Определяем колонки и типы данных..."],
  analyzing: [
    "ИИ изучает данные...",
    "Ищем главный инсайт...",
    "Подбираем графики...",
  ],
};

export function LoadingState({
  status,
}: {
  status: Extract<AppStatus, "parsing" | "analyzing">;
}) {
  const steps = STEPS[status];
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex((i) => (i + 1 < steps.length ? i + 1 : i));
    }, 1400);
    return () => clearInterval(interval);
  }, [steps.length]);

  const progressValue = status === "parsing" ? 30 : 75;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="mx-auto flex w-full max-w-xl flex-col gap-6 rounded-3xl border border-white/10 bg-white/60 p-8 shadow-xl backdrop-blur-md dark:bg-white/5"
    >
      <div className="space-y-2 text-center">
        <motion.p
          key={stepIndex}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm font-medium text-muted-foreground"
        >
          {steps[stepIndex]}
        </motion.p>
        <Progress value={progressValue} className="h-1.5" />
      </div>

      <div className="space-y-3">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </div>
      </div>
    </motion.div>
  );
}
