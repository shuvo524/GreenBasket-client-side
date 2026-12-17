"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Loader2, Send, Sparkles, X } from "lucide-react";
import { apiPost } from "@/lib/api";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "Make me a weekly grocery list for a family of 4",
  "What do I need for chicken curry?",
  "Suggest healthy breakfast items",
  "Which products are on offer today?",
];

export default function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hello! I am your GreenBasket grocery assistant. Ask me for a shopping list, meal ideas, product suggestions or help with units and quantities.",
    },
  ]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || loading) return;
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const data = await apiPost<{ reply: string; fallback?: boolean }>(
        "/api/ai/chat",
        { messages: next },
      );
      setMessages([...next, { role: "assistant", content: data.reply }]);
    } catch {
      setMessages([
        ...next,
        {
          role: "assistant",
          content:
            "Sorry, I could not reach the assistant just now. Please check your connection and try again — meanwhile, the Shop page has search and category filters to help you find products.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Open AI grocery assistant"
        className="fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-full bg-leaf-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-leaf-600/30 transition hover:bg-leaf-700 sm:right-6 sm:bottom-6"
      >
        {open ? <X className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
        <span className="hidden sm:inline">AI Assistant</span>
      </button>

      {open && (
        <div className="fixed right-4 bottom-20 z-50 flex h-[min(560px,75vh)] w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-leaf-100 bg-white shadow-2xl sm:right-6">
          <div className="flex items-center gap-3 bg-leaf-700 px-5 py-4 text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
              <Bot className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display font-semibold">Grocery Assistant</p>
              <p className="text-xs text-leaf-100">Powered by Gemini · catalogue-aware</p>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-leaf-50/50 px-4 py-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === "user"
                      ? "rounded-br-md bg-leaf-600 text-white"
                      : "rounded-bl-md border border-leaf-100 bg-white text-stone-700"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-sm text-leaf-700">
                <Loader2 className="h-4 w-4 animate-spin" /> Thinking about your groceries…
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-2 px-4 pb-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border border-leaf-200 bg-white px-3 py-1.5 text-xs font-medium text-leaf-700 transition hover:bg-leaf-50"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2 border-t border-leaf-100 p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about groceries…"
              className="flex-1 rounded-full border border-stone-300 px-4 py-2.5 text-sm outline-none focus:border-leaf-500 focus:ring-2 focus:ring-leaf-200"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-leaf-600 text-white transition hover:bg-leaf-700 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
