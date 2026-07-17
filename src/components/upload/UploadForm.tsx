"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { motion } from "framer-motion";
import { FileSpreadsheet, Sparkles, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { processFile, processText } from "@/lib/orchestrate";

const ACCEPTED_TYPES = {
  "text/csv": [".csv"],
  "application/vnd.ms-excel": [".xls"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
    ".xlsx",
  ],
};

export function UploadForm() {
  const [text, setText] = useState("");

  const onDrop = useCallback((accepted: File[]) => {
    const file = accepted[0];
    if (!file) return;
    void processFile(file);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: ACCEPTED_TYPES,
    onDropRejected: () => {
      toast.error("Формат не поддерживается — нужен CSV или Excel (.xlsx/.xls).");
    },
  });

  const handleTextSubmit = () => {
    if (!text.trim()) {
      toast.error("Сначала вставьте текст.");
      return;
    }
    void processText(text);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="mx-auto w-full max-w-xl rounded-3xl border border-white/20 bg-white/60 p-8 shadow-xl backdrop-blur-md dark:border-white/10 dark:bg-white/5"
    >
      <div className="mb-6 space-y-2 text-center">
        <div className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Sparkles className="size-5" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Превратите данные в историю
        </h1>
        <p className="text-sm text-muted-foreground">
          Загрузите таблицу или вставьте текст — ИИ найдёт главный инсайт,
          построит графики и ответит на вопросы по данным.
        </p>
      </div>

      <Tabs defaultValue="file">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="file">Файл</TabsTrigger>
          <TabsTrigger value="text">Текст</TabsTrigger>
        </TabsList>

        <TabsContent value="file" className="mt-4">
          <div
            {...getRootProps()}
            className={`flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
              isDragActive
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50 hover:bg-accent/40"
            }`}
          >
            <input {...getInputProps()} />
            {isDragActive ? (
              <UploadCloud className="size-8 text-primary" />
            ) : (
              <FileSpreadsheet className="size-8 text-muted-foreground" />
            )}
            <div className="space-y-1">
              <p className="font-medium">
                {isDragActive
                  ? "Отпустите файл здесь"
                  : "Перетащите CSV или Excel сюда"}
              </p>
              <p className="text-xs text-muted-foreground">
                или нажмите, чтобы выбрать файл — .csv, .xlsx, .xls
              </p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="text" className="mt-4 space-y-3">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Вставьте сырой отчёт, заметки встречи или любой неструктурированный текст..."
            className="min-h-40 resize-none"
          />
          <Button className="w-full" onClick={handleTextSubmit}>
            Проанализировать текст
          </Button>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
