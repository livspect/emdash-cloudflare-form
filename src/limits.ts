/**
 * Submission limits. Off unless configured.
 *
 * Every counter is one row in the `limits` storage collection, keyed by kind,
 * hashed subject and window number. Counting is a guarded atomic update, so
 * parallel submissions cannot exceed a limit. A submission stopped by one
 * limit is not counted by the later ones.
 */

import type { PluginContext } from "emdash/plugin";
import { emailKey, hashKey, ipKey } from "./rate-key.js";

export interface LimitConfig {
  /** Submissions per IP in one window. 0 = off. */
  ipPerWindow: number;
  ipWindowMinutes: number;
  /** Per calendar day. 0 = off. */
  ipPerDay: number;
  emailPerDay: number;
  domainPerDay: number;
  /** Domains that many unrelated people share; not counted by domain. */
  freeMailDomains: ReadonlySet<string>;
  /** Where the calendar day starts, as minutes from UTC (Japan: 540). */
  utcOffsetMinutes: number;
}

export const DEFAULT_IP_WINDOW_MINUTES = 10;

export const DEFAULT_FREE_MAIL_DOMAINS: readonly string[] = [
  "gmail.com", "yahoo.co.jp", "ymail.ne.jp", "icloud.com", "me.com", "mac.com",
  "outlook.com", "outlook.jp", "hotmail.com", "hotmail.co.jp", "live.jp",
  "docomo.ne.jp", "ezweb.ne.jp", "au.com", "softbank.ne.jp", "i.softbank.jp",
];

type CounterRow = { count: number; expiresAt: string };
type Collection = NonNullable<PluginContext["storage"][string]>;

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const PRUNE_BATCH = 20;
const MAX_RETRIES = 2;

export type LimitResult = "allowed" | "limited" | "unavailable";

export function limitsEnabled(c: LimitConfig): boolean {
  return c.ipPerWindow > 0 || c.ipPerDay > 0 || c.emailPerDay > 0 || c.domainPerDay > 0;
}

/** Retry only the conflict the storage reports as retryable. */
async function withRetry<T>(run: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await run();
    } catch (err) {
      const code = (err as { code?: unknown } | null)?.code;
      if (code !== "STORAGE_SERIALIZATION_FAILURE" || attempt >= MAX_RETRIES) throw err;
    }
  }
}

/** Count one submission. False when the limit was already reached. */
async function take(limits: Collection, id: string, max: number, expiresAt: string): Promise<boolean> {
  const increment = async () =>
    (await withRetry(() => limits.updateIf(id, { where: { count: { lt: max } }, delta: { count: { inc: 1 } } })))
      .applied;
  if (await increment()) return true;
  // No row yet, or the limit is reached. Creating succeeds only in the first case.
  const row: CounterRow = { count: 1, expiresAt };
  if ((await withRetry(() => limits.compareAndSet(id, null, row))).applied) return true;
  // Another submission created the row in between, or the limit is reached.
  return increment();
}

/** Delete up to `max` expired counters. */
export async function pruneLimits(limits: Collection, now: number, max = PRUNE_BATCH): Promise<number> {
  const { items } = await limits.query({
    where: { expiresAt: { lt: new Date(now).toISOString() } },
    orderBy: { expiresAt: "asc" },
    limit: max,
  });
  return items.length > 0 ? limits.deleteMany(items.map((i) => i.id)) : 0;
}

/** Delete every counter, once the limits are turned off. */
export async function clearLimits(limits: Collection): Promise<void> {
  for (;;) {
    const { items } = await limits.query({ limit: 100 });
    if (items.length === 0 || (await limits.deleteMany(items.map((i) => i.id))) === 0) return;
  }
}

/**
 * Count this submission against every configured limit. `unavailable` means it
 * could not be counted; the caller must not store or send anything then.
 */
export async function takeSubmission(
  ctx: PluginContext,
  config: LimitConfig,
  input: { ip: string | undefined; email: string; now: number },
): Promise<LimitResult> {
  if (!limitsEnabled(config)) return "allowed";
  const { now } = input;
  try {
    const limits = ctx.storage.limits;
    if (!limits) throw new Error('storage collection "limits" is missing');
    const offset = config.utcOffsetMinutes * MINUTE;
    const day = Math.floor((now + offset) / DAY);
    const dayEnds = new Date((day + 1) * DAY - offset).toISOString();
    const windowMs = config.ipWindowMinutes * MINUTE;
    const windowNo = Math.floor(now / windowMs);
    const ip = ipKey(input.ip?.trim() || "unknown");
    const { key: email, domain } = emailKey(input.email);

    const rules: Array<{ kind: string; subject: string; window: number; max: number; expiresAt: string }> = [
      {
        kind: "ipw",
        subject: ip,
        window: windowNo,
        max: config.ipPerWindow,
        expiresAt: new Date((windowNo + 1) * windowMs).toISOString(),
      },
      { kind: "ipd", subject: ip, window: day, max: config.ipPerDay, expiresAt: dayEnds },
      { kind: "em", subject: email, window: day, max: config.emailPerDay, expiresAt: dayEnds },
      {
        kind: "dom",
        subject: config.freeMailDomains.has(domain) ? "" : domain,
        window: day,
        max: config.domainPerDay,
        expiresAt: dayEnds,
      },
    ];
    for (const r of rules) {
      if (r.max <= 0 || r.subject === "") continue;
      const id = `${r.kind}:${await hashKey(`${r.kind}:${r.subject}`)}:${r.window}`;
      if (!(await take(limits, id, r.max, r.expiresAt))) return "limited";
    }
    return "allowed";
  } catch (err) {
    ctx.log.error("Failed to count the submission against the limits", err as Error);
    return "unavailable";
  }
}
