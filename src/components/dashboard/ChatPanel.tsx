"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useDataStore } from "@/store/dataStore";
import { sendChatMessage } from "@/lib/orchestrate";

export function ChatPanel() {
  const chatMessages = useDataStore((s) => s.chatMessages);
  const chatBusy = useDataStore((s) => s.chatBusy);
  const [question, setQuestion] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [chatMessages]);

  const handleSend = () => {
    const trimmed = question.trim();
    if (!trimmed || chatBusy) return;
    setQuestion("");
    void sendChatMessage(trimmed);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15, ease: "easeOut" }}
      className="flex flex-col overflow-hidden rounded-3xl border border-white/20 bg-white/60 shadow-xl backdrop-blur-md dark:border-white/10 dark:bg-white/5"
    >
      <div className="flex items-center gap-2 border-b border-border/50 px-6 py-4">
        <MessageCircle className="size-4 text-primary" />
        <h2 className="text-sm font-medium">Спроси что-нибудь про эти данные</h2>
      </div>

      {chatMessages.length > 0 && (
        <ScrollArea className="max-h-72">
          <div ref={scrollRef} className="flex flex-col gap-3 px-6 py-4">
            <AnimatePresence initial={false}>
              {chatMessages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${
                    m.role === "user"
                      ? "ml-auto bg-primary text-primary-foreground"
                      : "mr-auto bg-muted text-foreground"
                  }`}
                >
                  {m.content || (
                    <span className="inline-flex gap-1">
                      <span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.3s]" />
                      <span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.15s]" />
                      <span className="size-1.5 animate-bounce rounded-full bg-current" />
                    </span>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </ScrollArea>
      )}

      <div className="flex items-end gap-2 border-t border-border/50 p-4">
        <Textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Например: какой этап чаще всего вызывает задержки?"
          className="min-h-11 resize-none"
          rows={1}
        />
        <Button
          size="icon"
          onClick={handleSend}
          disabled={chatBusy || !question.trim()}
          className="shrink-0"
        >
          <Send className="size-4" />
        </Button>
      </div>
    </motion.div>
  );
}
