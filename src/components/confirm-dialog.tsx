"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, ShoppingBasket, X } from "lucide-react";
import { Button } from "./ui";

export type ConfirmOptions = {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
};

type Pending = ConfirmOptions & { resolve: (ok: boolean) => void };

let handler: ((opts: ConfirmOptions) => Promise<boolean>) | null = null;

/** Promise-based themed replacement for window.confirm. */
export function confirmDialog(opts: ConfirmOptions): Promise<boolean> {
  if (!handler) return Promise.resolve(false);
  return handler(opts);
}

export default function ConfirmDialogHost() {
  const [pending, setPending] = useState<Pending | null>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    handler = (opts) =>
      new Promise<boolean>((resolve) => {
        lastFocus.current = document.activeElement as HTMLElement | null;
        setPending({ ...opts, resolve });
      });
    return () => {
      handler = null;
    };
  }, []);

  const close = useCallback(
    (ok: boolean) => {
      pending?.resolve(ok);
      setPending(null);
      lastFocus.current?.focus?.();
    },
    [pending],
  );

  useEffect(() => {
    if (!pending) return;
    (pending.danger ? cancelRef : confirmRef).current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(false);
      if (e.key === "Tab") {
        const els = [cancelRef.current, confirmRef.current].filter(Boolean) as HTMLElement[];
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [pending, close]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {pending && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-[#04150e]/70 p-4 backdrop-blur-sm sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => close(false)}
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            aria-describedby="confirm-dialog-message"
            className="w-full max-w-md rounded-3xl border border-[#c9a227]/50 bg-gradient-to-br from-[#0d4a34] via-[#0a3d2c] to-[#073023] p-6 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] ring-1 ring-[#a3e635]/30"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4">
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 ${
                  pending.danger
                    ? "bg-[#7f1d1d]/60 text-[#fca5a5] ring-[#f6d365]/40"
                    : "bg-[#14503a] text-[#f2c230] ring-[#a3e635]/50"
                }`}
              >
                {pending.danger ? (
                  <AlertTriangle className="h-6 w-6" aria-hidden />
                ) : (
                  <ShoppingBasket className="h-6 w-6" aria-hidden />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <h2
                  id="confirm-dialog-title"
                  className="font-display text-xl font-semibold tracking-tight text-[#f2f5dc]"
                >
                  {pending.title ?? "Are you sure?"}
                </h2>
                <p
                  id="confirm-dialog-message"
                  className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-[#cfe3b8]"
                >
                  {pending.message}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => close(false)}
                className="rounded-full p-1.5 text-[#b9d99a] transition hover:bg-[#365314]/60 hover:text-[#f2c230] focus-visible:ring-4 focus-visible:ring-[#e3b341]/60 focus-visible:outline-none"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button ref={cancelRef} variant="outline" onClick={() => close(false)}>
                {pending.cancelText ?? "Cancel"}
              </Button>
              <Button
                ref={confirmRef}
                variant={pending.danger ? "danger" : "secondary"}
                onClick={() => close(true)}
              >
                {pending.confirmText ?? "Yes, continue"}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
