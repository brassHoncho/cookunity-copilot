/**
 * Manually load .env.local for keys that are missing or empty in process.env.
 *
 * Why this exists: on Windows, an empty `ANTHROPIC_API_KEY=` in the user
 * environment shadows the value in .env.local because Next.js gives system
 * env vars precedence over .env files. This loader fills in any blanks.
 *
 * Idempotent. Safe to import from any server module.
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

let loaded = false;

export function ensureEnv() {
  if (loaded) return;
  loaded = true;

  const candidates = [
    join(process.cwd(), ".env.local"),
    join(process.cwd(), ".env"),
    // Fall back to omni_base's .dev.vars (parent dir) so we can borrow OPENAI_API_KEY etc.
    join(process.cwd(), "..", ".dev.vars"),
  ];
  for (const path of candidates) {
    if (!existsSync(path)) continue;
    try {
      const text = readFileSync(path, "utf8");
      for (const rawLine of text.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith("#")) continue;
        const m = line.match(/^([A-Z_][A-Z0-9_]*)\s*=\s*(.*)$/);
        if (!m) continue;
        const key = m[1];
        let value = m[2].trim();
        // Strip surrounding quotes if present
        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
          value = value.slice(1, -1);
        }
        const current = process.env[key];
        if (!current || current.length === 0) {
          process.env[key] = value;
        }
      }
    } catch {
      // ignore — best-effort
    }
  }
}
