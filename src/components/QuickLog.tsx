"use client";

import { useRef, useState } from "react";
import { FEATURED } from "@/data/projects";

// Seizure Diary quick-log demo: sample data only. Entries live in component state and
// are never persisted or sent anywhere; a reload resets them.
const { label, types, entries } = FEATURED.demo;
const MAX_ENTRIES = 6;

type Entry = { id: number; type: string; when: string };

export default function QuickLog() {
  const [log, setLog] = useState<Entry[]>(() => entries.map((e, id) => ({ id, ...e })));
  const nextId = useRef(entries.length);
  // One status region, rendered empty on load, carries the announcement.
  const [announcement, setAnnouncement] = useState("");

  const add = (type: string) => {
    const id = nextId.current++;
    const when = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    setLog((prev) => [{ id, type, when }, ...prev].slice(0, MAX_ENTRIES));
    // A trailing no-break space makes a repeat ("Focal" twice in one minute) a new
    // text change, so it is announced again.
    const text = `Logged ${type} at ${when}`;
    setAnnouncement((prev) => (prev === text ? `${text}\u00a0` : text));
  };

  return (
    <div role="group" aria-labelledby="quick-log-label" className="rounded-[6px] border border-rule bg-paper p-5">
      <p id="quick-log-label" className="font-mono text-[0.6875rem] text-muted">
        {label}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {types.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => add(type)}
            className="min-h-11 cursor-pointer rounded-full border border-rule bg-card px-4 font-mono text-xs text-ink hover:bg-card-2"
          >
            + {type}
          </button>
        ))}
      </div>
      <ul aria-label="Logged entries" className="mt-4 divide-y divide-rule border-t border-rule">
        {log.map((e) => (
          <li key={e.id} className="py-2 font-mono text-[0.8125rem] text-ink-2">
            {e.type} · {e.when}
          </li>
        ))}
      </ul>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
