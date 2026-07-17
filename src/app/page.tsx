"use client";

import { AnimatePresence } from "framer-motion";
import { UploadForm } from "@/components/upload/UploadForm";
import { LoadingState } from "@/components/upload/LoadingState";
import { EmptyErrorState } from "@/components/shared/EmptyErrorState";
import { DashboardView } from "@/components/dashboard/DashboardView";
import { useDataStore } from "@/store/dataStore";

export default function Home() {
  const status = useDataStore((s) => s.status);
  const errorMessage = useDataStore((s) => s.errorMessage);
  const reset = useDataStore((s) => s.reset);

  return (
    <div
      className="relative flex flex-1 flex-col px-4"
      style={{
        backgroundImage:
          "radial-gradient(circle at top, color-mix(in oklch, var(--primary) 8%, transparent), transparent 60%)",
      }}
    >
      <main className="flex flex-1 flex-col justify-center">
        <AnimatePresence mode="wait">
          {status === "idle" && <UploadForm key="upload" />}
          {(status === "parsing" || status === "analyzing") && (
            <LoadingState key={status} status={status} />
          )}
          {status === "error" && (
            <EmptyErrorState
              key="error"
              message={errorMessage ?? "Неизвестная ошибка."}
              onRetry={reset}
            />
          )}
          {status === "ready" && <DashboardView key="dashboard" />}
        </AnimatePresence>
      </main>
    </div>
  );
}
