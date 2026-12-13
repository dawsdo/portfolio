// `npm run smoke`: route smoke check against the production build. Run `npm run build`
// first. Starts `next start` on a free port, checks each route's status (redirects not
// followed, so a 3xx can't pass as a 200), then stops the server.

import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { PROJECT_SLUGS } from "../src/data/projects.ts";

if (!fs.existsSync(path.join(".next", "BUILD_ID"))) {
  console.error("No production build found: run `npm run build` first.");
  process.exit(1);
}

// The newest Journal day: entry filenames are their dates, so the last name sorted.
const days = fs.existsSync("content/journal")
  ? fs.readdirSync("content/journal").filter((n) => /^\d{4}-\d{2}-\d{2}\.mdx$/.test(n)).sort()
  : [];
const newestDay = days.at(-1)?.slice(0, -".mdx".length);

const ROUTES = [
  ["/", 200],
  ["/journal", 200],
  ...(newestDay ? [[`/journal/${newestDay}`, 200]] : []),
  ...PROJECT_SLUGS.map((slug) => [`/projects/${slug}`, 200]),
  ["/projects/no-such-project", 404],
];

const port = await new Promise((resolve, reject) => {
  const probe = net.createServer().once("error", reject);
  probe.listen(0, () => {
    const { port } = probe.address();
    probe.close(() => resolve(port));
  });
});
const base = `http://localhost:${port}`;

// Node runs next's CLI directly (no shell), so kill() stops the real server on Windows too.
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], {
  stdio: ["ignore", "ignore", "inherit"],
});
const serverExit = new Promise((resolve) => server.once("exit", resolve));

let failed = false;
try {
  const deadline = Date.now() + 30_000;
  for (;;) {
    if (server.exitCode !== null) throw new Error(`next start exited with code ${server.exitCode}`);
    if (await fetch(base, { redirect: "manual", signal: AbortSignal.timeout(10_000) }).then(() => true, () => false)) break;
    if (Date.now() > deadline) throw new Error("next start didn't answer within 30s");
    await new Promise((r) => setTimeout(r, 250));
  }
  if (!newestDay) console.error("No Journal entries: skipping the newest-day check.");
  for (const [route, want] of ROUTES) {
    const got = (await fetch(base + route, { redirect: "manual", signal: AbortSignal.timeout(10_000) })).status;
    const ok = got === want;
    failed ||= !ok;
    (ok ? console.info : console.error)(`${ok ? "ok  " : "FAIL"} ${got} ${route}${ok ? "" : ` (expected ${want})`}`);
  }
} catch (err) {
  failed = true;
  console.error(String(err));
} finally {
  server.kill();
  await serverExit;
}
process.exit(failed ? 1 : 0);
