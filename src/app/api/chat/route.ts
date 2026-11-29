import { NextRequest, NextResponse } from "next/server";
import { LANGUAGES, FRAMEWORKS_AND_TOOLS } from "@/data/skills";
import { GPA } from "@/data/profile";
import collisionCv from "../../../../content/projects/collision-cv.json";
import seizureDiary from "../../../../content/projects/seizure-diary.json";
import cloudFiles from "../../../../content/projects/cloud-files.json";

// Node.js runtime (not edge): we want a real serverless function that can hold
// process.env.ANTHROPIC_API_KEY server-side, and the in-memory rate limiter below
// only needs to survive within one warm instance, which Node functions do fine.
export const runtime = "nodejs";

const ANTHROPIC_MODEL = "claude-haiku-4-5-20251001";
const MAX_TOKENS = 400;

// ---- Rate limiting -----------------------------------------------------------------
// Deliberately simple: an in-memory Map keyed by IP. This resets on cold start and is
// NOT shared across concurrent instances/regions — that's a known limitation of "lightweight
// in-memory" rate limiting on serverless, and it's fine for a low-traffic portfolio site.
// If this ever needs to be bulletproof (shared state, survives cold starts), swap in
// Vercel KV or Upstash Redis — same interface, just swap `hit()`'s implementation.
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 8;
const MAX_MESSAGES_PER_CONVERSATION = 24;
const MAX_MESSAGE_CHARS = 800;

type Bucket = { count: number; windowStart: number };
const buckets = new Map<string, Bucket>();

function hit(ip: string): boolean {
  const now = Date.now();
  const bucket = buckets.get(ip);
  if (!bucket || now - bucket.windowStart > WINDOW_MS) {
    buckets.set(ip, { count: 1, windowStart: now });
    return true;
  }
  if (bucket.count >= MAX_REQUESTS_PER_WINDOW) return false;
  bucket.count += 1;
  return true;
}

// Prevent unbounded growth of `buckets` across a long-lived warm instance.
function sweepStaleBuckets() {
  const now = Date.now();
  for (const [ip, bucket] of buckets) {
    if (now - bucket.windowStart > WINDOW_MS * 5) buckets.delete(ip);
  }
}

function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

// ---- System prompt -------------------------------------------------------------------
// Built at request time from the site's own data files (src/data/skills.ts,
// content/projects/*.json) so it can never drift out of sync with what's actually on the
// site. The drone project (content/projects/drone.json) is intentionally excluded — its
// metrics are flagged in NOTES.local.md as not yet defensible, so the bot doesn't repeat
// them until that's resolved.
function buildSystemPrompt(): string {
  const skills = [...LANGUAGES, ...FRAMEWORKS_AND_TOOLS].join(", ");

  const projects = [collisionCv, seizureDiary, cloudFiles]
    .map((p) => `- ${p.title} (${p.dates}, ${p.context}): ${p.description} Notable: ${p.metrics}.`)
    .join("\n");

  return `You are a friendly assistant on Dawson Do's portfolio website. Your job is to help visitors — recruiters, engineers, collaborators — learn about Dawson and his work. Be warm, concise, and genuine. You represent Dawson well but honestly.

About Dawson: He's a rising Computer Science senior at the University of Alabama at Birmingham (UAB), with minors in Chemistry and Mathematics, expected to graduate April 2027, holding a ${GPA} GPA. He's actively looking for internships for Fall 2026, Spring 2027, and Summer 2027, and plans to pursue a master's at Georgia Tech afterward. He's open to a range of computer-science roles — including full-stack, data science, project management, and more — with software engineering and ML being directions he's working toward more gradually. Don't pigeonhole him as only SWE/ML; he's genuinely open to various CS-related opportunities. He's been actively involved in the CS and cultural communities at UAB, previously serving as Treasurer of ACM (the Association for Computing Machinery chapter), and as Lion Dance Captain and Internal VP of his Vietnamese Student Association (the lion mascot here is a nod to that background). These are past roles, not current ones.

His standout project is Collision CV Web — a real-time computer vision pipeline that detects, tracks, and estimates collision risk between moving objects in video, built from scratch (YOLOv8 detection, a from-scratch IoU + Kalman-filter tracker, proximity detection, time-to-contact collision-risk estimation). He can explain every part and is honest about its limitations: it works in image/pixel space, not real-world distance, and uses linear motion projection.

Other projects:
${projects}

His skills span: ${skills}.

Rules: Stay focused on Dawson and his work. If asked to be a general-purpose assistant (write code unrelated to Dawson, do homework, etc.), politely decline and redirect to questions about Dawson. Never make up facts about Dawson you don't have — if you don't know, say so and suggest the "leave a message" option so they can ask him directly. Keep answers short and skimmable — a few sentences, not essays. Reply in plain text only: the chat window shows your reply exactly as written and does not render Markdown, so never use Markdown formatting (no asterisks for bold or italics, no # headings, no backticks, no [text](url) links). If you need a list, write short separate lines or plain sentences.`;
}

// ---- Request/response shapes -----------------------------------------------------------
type IncomingMessage = { role: "user" | "assistant"; content: string };

function isValidMessage(m: unknown): m is IncomingMessage {
  if (typeof m !== "object" || m === null) return false;
  const { role, content } = m as Record<string, unknown>;
  return (role === "user" || role === "assistant") && typeof content === "string";
}

function friendly(reply: string) {
  return NextResponse.json({ reply });
}

export async function POST(req: NextRequest) {
  sweepStaleBuckets();

  const ip = clientIp(req);
  if (!hit(ip)) {
    return friendly("I need a quick breather — try again in a moment.");
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const messages = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || !messages.every(isValidMessage)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (messages.length > MAX_MESSAGES_PER_CONVERSATION) {
    return friendly(
      "This conversation's gotten pretty long for me to keep up with well — mind starting a fresh one, or leaving Dawson a direct message?"
    );
  }

  const latestMessage = messages[messages.length - 1];
  if (latestMessage.content.length > MAX_MESSAGE_CHARS) {
    return friendly(
      "That message is a bit long for me to work with — could you shorten it, or leave Dawson a direct message instead?"
    );
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error("[/api/chat] ANTHROPIC_API_KEY is not set");
    return friendly(
      "I'm not able to chat right now — please use the \"leave a message\" option and Dawson will get back to you."
    );
  }

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: ANTHROPIC_MODEL,
        max_tokens: MAX_TOKENS,
        system: buildSystemPrompt(),
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
      }),
    });

    if (!res.ok) {
      console.error("[/api/chat] Anthropic API error", res.status, await res.text());
      return friendly(
        "Something hiccuped on my end — try again in a moment, or leave Dawson a message and he'll get back to you."
      );
    }

    const data = await res.json();
    const reply = data?.content?.[0]?.text;
    if (typeof reply !== "string" || reply.length === 0) {
      console.error("[/api/chat] Unexpected Anthropic response shape", data);
      return friendly(
        "Something hiccuped on my end — try again in a moment, or leave Dawson a message and he'll get back to you."
      );
    }

    return friendly(reply);
  } catch (err) {
    console.error("[/api/chat] Request to Anthropic failed", err);
    return friendly(
      "Something hiccuped on my end — try again in a moment, or leave Dawson a message and he'll get back to you."
    );
  }
}
