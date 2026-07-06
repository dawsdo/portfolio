"use client";

import { useState } from "react";

// Same Formspree endpoint FeedbackWidget.tsx posts to — this form is independent of that
// component (no shared state, FeedbackWidget is untouched), tagged with source: "chatbot"
// so Dawson can tell the two apart in his inbox.
const FORMSPREE_URL = "https://formspree.io/f/mdavobdw";

const inputClass =
  "w-full rounded-md border border-hairline bg-surface-1 px-3 py-2 text-sm text-ink placeholder:text-ink-tertiary focus:outline-none focus:ring-2 focus:ring-primary-focus disabled:opacity-50";

const btnPrimary =
  "rounded-md bg-primary px-3.5 py-2 text-sm font-medium text-white transition hover:bg-primary-hover disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-focus";

const btnGhost =
  "rounded-md px-3.5 py-2 text-sm font-medium text-ink-muted transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-focus";

type Status = "idle" | "submitting" | "success" | "error";

export default function LeaveMessageForm({ onBack }: { onBack: () => void }) {
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  const submit = async () => {
    if (!message.trim() || status === "submitting") return;
    setStatus("submitting");

    try {
      const res = await fetch(FORMSPREE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          message,
          name,
          email,
          page: window.location.href,
          source: "chatbot",
        }),
      });

      setStatus(res.ok ? "success" : "error");
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-10 text-center">
        <p className="text-sm text-ink">Sent — Dawson will see this.</p>
        <button
          type="button"
          onClick={onBack}
          className="text-xs text-ink-tertiary underline decoration-hairline-strong underline-offset-2 transition hover:text-ink-muted"
        >
          Back to chat
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-4">
      <p className="text-sm leading-[1.5] text-ink-subtle">
        Leave Dawson a direct message — he'll see it even if the bot couldn't help.
      </p>

      <textarea
        rows={4}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="What's up?"
        disabled={status === "submitting"}
        className={`${inputClass} resize-none`}
      />
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Your name (optional)"
        disabled={status === "submitting"}
        className={inputClass}
      />
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email if you'd like a reply (optional)"
        disabled={status === "submitting"}
        className={inputClass}
      />

      {status === "error" && (
        <p className="text-xs text-ink-tertiary">Couldn't send — try again?</p>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={submit}
          disabled={status === "submitting" || !message.trim()}
          className={btnPrimary}
        >
          {status === "submitting" ? "Sending…" : "Send"}
        </button>
        <button type="button" onClick={onBack} className={btnGhost}>
          Back to chat
        </button>
      </div>
    </div>
  );
}
