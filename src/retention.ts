/**
 * Automatic deletion of stored submissions. Off unless `retentionDays` is set.
 *
 * EmDash runs the task only when the host Worker has a `scheduled()` handler
 * and a cron trigger, so the settings page warns when no run was recorded.
 */

import type { PluginContext } from "emdash/plugin";
import { pruneLimits } from "./limits.js";

export const PURGE_TASK = "purge";
/** Daily, UTC. */
export const PURGE_SCHEDULE = "17 18 * * *";
export const STATE_LAST_PURGE = "state:lastPurgeAt";
export const STATE_RETENTION_SINCE = "state:retentionSince";

const DAY = 24 * 60 * 60_000;
const BATCH = 100;
const MAX_BATCHES = 10;
const STALE_AFTER = 2 * DAY;

/** Delete submissions older than `days`, at most 1000 per run. */
export async function purgeSubmissions(ctx: PluginContext, days: number, now: number): Promise<number> {
  if (!Number.isInteger(days) || days <= 0) return 0;
  const submissions = ctx.storage.submissions!;
  const cutoff = new Date(now - days * DAY).toISOString();
  let deleted = 0;
  for (let i = 0; i < MAX_BATCHES; i++) {
    const { items } = await submissions.query({
      where: { createdAt: { lt: cutoff } },
      orderBy: { createdAt: "asc" },
      limit: BATCH,
    });
    if (items.length === 0) break;
    deleted += await submissions.deleteMany(items.map((s) => s.id));
    if (items.length < BATCH) break;
  }
  return deleted;
}

export async function runPurge(ctx: PluginContext, days: number, now: number): Promise<void> {
  if (days <= 0) return;
  const deleted = await purgeSubmissions(ctx, days, now);
  if (ctx.storage.limits) await pruneLimits(ctx.storage.limits, now, BATCH);
  await ctx.kv.set(STATE_LAST_PURGE, new Date(now).toISOString());
  ctx.log.info(`Deleted ${deleted} submissions older than ${days} days`);
}

/** Whether the task has not run for two days, or since it was turned on. */
export function isPurgeStale(lastRun: string, since: string, now: number): boolean {
  const latest = [lastRun, since].map((v) => Date.parse(v)).filter((v) => !Number.isNaN(v));
  return latest.length === 0 || now - Math.max(...latest) > STALE_AFTER;
}
