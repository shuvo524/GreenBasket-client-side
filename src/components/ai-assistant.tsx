"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bot, Loader2, Send, Sparkles, Trash2, X } from "lucide-react";
import { apiPost } from "@/lib/api";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

const GREETING: Msg = {
  role: "assistant",
  content:
    "Hello! I am your **GreenBasket grocery assistant**. Ask me for a shopping list, meal ideas, product suggestions or help with units and quantities.",
};

/** Render **bold** markdown safely as React nodes (never raw HTML). */
function renderRichText(text: string): React.ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={i} className="font-bold">{part.slice(2, -2)}</strong>;
    }
    return part;
  });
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
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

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
      <button type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "AI Assistant — close grocery assistant" : "AI Assistant — open grocery assistant"}
        aria-expanded={open}
        aria-controls="ai-assistant-panel"
        className="fixed right-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 flex h-11 w-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0e4231] via-[#14503a] to-[#65a30d] bg-[length:180%_auto] text-sm font-bold text-[#fdfaf2] shadow-[0_14px_30px_-14px_rgba(20,80,58,0.6),inset_0_1px_0_rgba(255,255,255,0.25)] ring-1 ring-[#a3e635]/70 transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-105 hover:bg-right focus-visible:ring-4 focus-visible:ring-[#e3b341]/70 active:scale-95 sm:right-5 sm:bottom-[max(1.25rem,env(safe-area-inset-bottom))] sm:h-11 sm:w-auto sm:px-4"
      >
        <motion.span
          key={open ? "close" : "open"}
          initial={{ rotate: -70, scale: 0.6 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 420, damping: 24 }}
          className="flex"
        >
          {open ? <X className="h-5 w-5" /> : <Sparkles className="animate-float-sway h-5 w-5 text-[#f6d365]" />}
        </motion.span>
        <span className="hidden sm:inline">AI Assistant</span>
      </button>

      <AnimatePresence>
      {open && (
        <motion.div
          id="ai-assistant-panel"
          role="dialog"
          aria-label="AI grocery assistant"
          initial={{ y: 28, scale: 0.95, opacity: 0 }}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          exit={{ y: 20, scale: 0.96, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          style={{ transformOrigin: "bottom right" }}
          className="glass-light fixed right-3 bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+3.5rem)] z-50 flex h-[min(560px,calc(100dvh-7.5rem))] w-[min(400px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-[1.75rem] shadow-luxe sm:right-5 sm:bottom-[calc(max(1.25rem,env(safe-area-inset-bottom))+3.75rem)]"
        >
          <div className="mesh-emerald relative flex items-center gap-3 overflow-hidden px-5 py-5 text-[#faf6ee]">
            <div aria-hidden className="animate-blob pointer-events-none absolute -top-14 right-6 h-32 w-32 bg-[#a3e635]/30 blur-2xl" />
            <div aria-hidden className="grain-overlay pointer-events-none absolute inset-0 opacity-40" />
            <span className="animate-float-y glow-lime relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#f6d365] via-[#e3b341] to-[#a3e635] text-[#04170f] ring-1 ring-[#f6d365]">
              <Bot className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-gradient-gold relative font-display text-lg leading-tight font-semibold tracking-tight">Grocery Assistant</p>
              <p className="mt-0.5 text-[11px] font-semibold tracking-[0.18em] text-[#E8C87E] uppercase">Powered by Gemini · catalogue-aware</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setMessages([GREETING]);
                setInput("");
              }}
              disabled={loading || messages.length <= 1}
              aria-label="Clear chat"
              title="Clear chat"
              className="glass-dark relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#faf6ee] transition duration-300 hover:scale-110 hover:rotate-6 active:scale-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 className="h-4.5 w-4.5" />
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI assistant"
              className="glass-dark relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#faf6ee] transition duration-300 hover:scale-110 active:scale-90"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mesh-ivory relative flex-1 space-y-3 overflow-y-auto px-4 py-5">
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ y: 10, scale: 0.97 }}
                animate={{ y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 380, damping: 28 }}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-[1.35rem] px-4 py-3 text-sm leading-relaxed break-words whitespace-pre-wrap shadow-card transition duration-300 hover:scale-[1.02] ${
                    m.role === "user"
                      ? "glow-lime rounded-br-md bg-gradient-to-br from-[#14503a] via-[#1a6b4a] to-[#65a30d] text-[#fdfaf2] ring-1 ring-[#a3e635]/50"
                      : "glass-light rounded-bl-md text-[#cfe3b8]"
                  }`}
                >
                  {renderRichText(m.content)}
                </div>
              </motion.div>
            ))}
            {loading && (
              <div className="glass-light flex w-fit items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-[#f2f5dc]">
                <Loader2 className="h-4 w-4 animate-spin text-[#c9a227]" /> Thinking about your groceries
                <span aria-hidden className="flex gap-1">
                  <span className="animate-bounce-soft h-1.5 w-1.5 rounded-full bg-[#c9a227]" />
                  <span className="animate-bounce-soft h-1.5 w-1.5 rounded-full bg-[#a3e635] [animation-delay:-0.6s]" />
                  <span className="animate-bounce-soft h-1.5 w-1.5 rounded-full bg-[#0b3d2e] [animation-delay:-1.2s]" />
                </span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-2 px-4 pb-2">
              {SUGGESTIONS.map((s) => (
                <button type="button"
                  key={s}
                  onClick={() => send(s)}
                  className="btn-shine glass-light relative min-h-11 overflow-hidden rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#d9f99d] shadow-card transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-[1.03] hover:border-[#a3e635] hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#e3b341]/60 active:scale-95"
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
            className="glass-light flex items-center gap-2 border-t border-[#c9a227]/30 p-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about groceries…"
              aria-label="Ask the AI grocery assistant"
              className="min-h-11 min-w-0 flex-1 rounded-full border border-[#c9a227]/40 bg-[#0d4a34]/85 px-4 py-2.5 text-base outline-none transition duration-300 focus:border-[#a3e635] focus:ring-4 focus:ring-[#a3e635]/30 sm:text-sm"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="btn-shine relative glow-lime flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#f6d365] via-[#e3b341] to-[#a3e635] text-[#07271d] shadow-[0_14px_30px_-12px_rgba(201,162,39,0.65),inset_0_1px_0_rgba(255,255,255,0.5)] ring-1 ring-[#f6d365] transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-110 hover:rotate-6 focus-visible:ring-4 focus-visible:ring-[#e3b341]/70 active:scale-95 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </motion.div>
      )}
      </AnimatePresence>
    </>
  );
}
