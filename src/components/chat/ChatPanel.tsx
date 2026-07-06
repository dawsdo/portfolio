"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import LionMascot from "@/components/mascot/LionMascot";
import ChatConversation from "./ChatConversation";
import LeaveMessageForm from "./LeaveMessageForm";
import type { PanelMode } from "./types";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function ChatPanel({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<PanelMode>("chat");
  const prefersReducedMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const prevFocusRef = useRef<Element | null>(null);

  // Save focus on mount, restore it on unmount — mirrors FeedbackWidget's pattern.
  useEffect(() => {
    prevFocusRef.current = document.activeElement;
    return () => {
      if (prevFocusRef.current instanceof HTMLElement) {
        prevFocusRef.current.focus();
      }
    };
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), textarea, input, [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    dialog.addEventListener("keydown", handleTab);
    return () => dialog.removeEventListener("keydown", handleTab);
  }, []);

  const initial = prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16, scale: 0.98 };
  const animate = { opacity: 1, y: 0, scale: 1 };
  const exit = prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 };
  const transition = prefersReducedMotion ? { duration: 0 } : { duration: 0.25, ease: EASE };

  return (
    <motion.div
      key="chat-panel"
      role="dialog"
      aria-label="Chat with Dawson's assistant"
      aria-modal="false"
      initial={initial}
      animate={animate}
      exit={exit}
      transition={transition}
      className="fixed bottom-24 left-4 right-4 z-[70] flex h-[min(600px,70vh)] flex-col overflow-hidden rounded-lg border border-hairline bg-surface-1 sm:bottom-24 sm:left-auto sm:right-6 sm:w-[380px]"
    >
      <div ref={dialogRef} className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-hairline px-4 py-3">
          <div className="flex items-center gap-2.5">
            <LionMascot className="h-8 w-9" />
            <div className="flex flex-col">
              <span className="text-sm font-medium leading-[1.25] text-ink">
                Ask about Dawson
              </span>
              <span className="font-mono text-[11px] leading-[1.3] text-ink-tertiary">
                {mode === "chat" ? "usually replies in seconds" : "leave a message"}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat"
            className="flex h-7 w-7 items-center justify-center rounded-md text-ink-tertiary transition hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-focus"
          >
            <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
              <path
                d="m5 5 10 10M15 5 5 15"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {mode === "chat" ? (
          <ChatConversation onWantsToLeaveMessage={() => setMode("message")} />
        ) : (
          <LeaveMessageForm onBack={() => setMode("chat")} />
        )}
      </div>
    </motion.div>
  );
}
