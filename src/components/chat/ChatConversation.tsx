"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PROJECT_SLUGS } from "@/data/projects";
import { splitProjectLinks } from "./linkify";
import type { ChatMessage } from "./types";

const MAX_MESSAGES = 24; // mirrors the server-side cap in src/app/api/chat/route.ts

const inputClass =
  "w-full resize-none rounded-md border border-hairline bg-surface-1 px-3 py-2 text-sm text-ink placeholder:text-ink-tertiary focus:outline-none focus:ring-2 focus:ring-primary-focus disabled:opacity-50";

const btnPrimary =
  "flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary text-white transition hover:bg-primary-hover disabled:opacity-40 disabled:hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-focus";

function TypingDots() {
  return (
    <div className="flex items-center gap-1 rounded-lg border border-hairline bg-surface-2 px-3 py-2.5">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink-tertiary"
          style={{ animationDelay: `${i * 150}ms` }}
        />
      ))}
    </div>
  );
}

export default function ChatConversation({
  onWantsToLeaveMessage,
}: {
  onWantsToLeaveMessage: () => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    const t = setTimeout(() => textareaRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, []);

  const atCap = messages.length >= MAX_MESSAGES;

  const send = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading || atCap) return;

    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: "user", content: trimmed };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.map(({ role, content }) => ({ role, content })),
        }),
      });

      const data = await res.json().catch(() => null);
      const reply =
        typeof data?.reply === "string"
          ? data.reply
          : "Something hiccuped on my end — try again in a moment, or leave Dawson a message and he'll get back to you.";

      setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "assistant", content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "Couldn't reach the server — check your connection and try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div ref={listRef} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-4">
        {messages.length === 0 && (
          <div className="rounded-lg border border-hairline bg-surface-2 px-3 py-2.5 text-sm leading-[1.5] text-ink-subtle">
            Hey — ask me anything about Dawson’s background, projects, or what he’s looking
            for right now.
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={
              m.role === "user"
                ? "ml-8 rounded-lg border border-hairline-strong bg-surface-3 px-3 py-2.5 text-sm leading-[1.5] text-ink whitespace-pre-wrap"
                : "mr-8 rounded-lg border border-hairline bg-surface-2 px-3 py-2.5 text-sm leading-[1.5] text-ink whitespace-pre-wrap"
            }
          >
            {m.role === "assistant"
              ? splitProjectLinks(m.content, PROJECT_SLUGS).map((part, i) =>
                  part.kind === "link" ? (
                    <Link
                      key={i}
                      href={part.href}
                      className="rounded-sm text-primary-hover underline underline-offset-2 transition-colors duration-200 ease-linear-out hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-focus"
                    >
                      {part.text}
                    </Link>
                  ) : (
                    part.text
                  )
                )
              : m.content}
          </div>
        ))}

        {loading && <div className="mr-8">{<TypingDots />}</div>}

        {atCap && (
          <div className="rounded-lg border border-hairline bg-surface-2 px-3 py-2.5 text-xs leading-[1.5] text-ink-tertiary">
            This conversation’s gotten pretty long — leave Dawson a direct message and
            he’ll follow up.
          </div>
        )}
      </div>

      <div className="border-t border-hairline p-3">
        <div className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading || atCap}
            placeholder={atCap ? "Conversation limit reached" : "Ask something…"}
            className={inputClass}
            maxLength={800}
          />
          <button
            type="button"
            onClick={send}
            disabled={!input.trim() || loading || atCap}
            aria-label="Send message"
            className={btnPrimary}
          >
            <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
              <path
                d="M3 10h13m0 0-5-5m5 5-5 5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
        <button
          type="button"
          onClick={onWantsToLeaveMessage}
          className="mt-2 text-xs text-ink-tertiary underline decoration-hairline-strong underline-offset-2 transition hover:text-ink-muted"
        >
          Prefer to leave a direct message instead?
        </button>
      </div>
    </div>
  );
}
