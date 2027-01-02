import { env } from "cloudflare:workers";
import { vi } from "vitest";
import cloudflare from "../src/sandbox-entry";

type Row = Record<string, unknown>;

/** In-memory collection with the semantics of EmDash's StorageCollection. */
export function fakeCollection(indexes: string[]) {
  const rows = new Map<string, Row>();
  const matches = (row: Row, where: Record<string, unknown> = {}) =>
    Object.entries(where).every(([field, cond]) => {
      const v = row[field] as string | number;
      return typeof cond === "object" && cond !== null && "lt" in cond ? v < (cond as { lt: typeof v }).lt : v === cond;
    });
  return {
    rows,
    put: vi.fn(async (id: string, data: Row) => void rows.set(id, structuredClone(data))),
    compareAndSet: vi.fn(async (id: string, expected: string | null, data: Row) => {
      if (expected !== null) throw new Error("only creation is used here");
      if (rows.has(id)) return { applied: false };
      rows.set(id, structuredClone(data));
      return { applied: true, revision: "1" };
    }),
    updateIf: vi.fn(async (id: string, args: { where: Record<string, unknown>; delta: { count: { inc: number } } }) => {
      const row = rows.get(id);
      if (!row || !matches(row, args.where)) return { applied: false };
      row.count = (row.count as number) + args.delta.count.inc;
      return { applied: true, data: row };
    }),
    query: vi.fn(async (o: { where?: Record<string, unknown>; orderBy?: Record<string, string>; limit?: number } = {}) => {
      for (const f of [...Object.keys(o.where ?? {}), ...Object.keys(o.orderBy ?? {})]) {
        if (!indexes.includes(f)) throw new Error(`not indexed: ${f}`);
      }
      const all = [...rows].filter(([, r]) => matches(r, o.where)).map(([id, data]) => ({ id, data }));
      return { items: all.slice(0, Math.min(o.limit ?? 50, 100)), hasMore: false };
    }),
    deleteMany: vi.fn(async (ids: string[]) => ids.filter((id) => rows.delete(id)).length),
  };
}

export const FIELDS = [
  { name: "type", label: "Type", type: "select", options: ["Question", "Brochure"] },
  { name: "name", label: "Name", type: "text", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "subject", label: "Subject", type: "text", required: true },
  { name: "message", label: "Message", type: "textarea", required: true },
];

/** What the settings page sends for a site that uses none of the options. */
export const BASE_VALUES = {
  language: "en",
  orgName: "Example Org",
  fromAddress: "noreply@example.com",
  toEmails: "owner@example.com",
  autoresponder: true,
  fields: JSON.stringify(FIELDS),
};

export function setup(settings: Record<string, string> = {}, { cron = true, plugin = cloudflare as Pick<typeof cloudflare, "hooks" | "routes"> } = {}) {
  const kv = new Map<string, unknown>(
    Object.entries({
      language: "en",
      orgName: "Example Org",
      fromAddress: "noreply@example.com",
      toEmails: "owner@example.com",
      turnstileSecret: "test-secret",
      autoresponder: "1",
      fields: JSON.stringify(FIELDS),
      ...settings,
    }).map(([k, v]) => [`settings:${k}`, v]),
  );
  const submissions = fakeCollection(["createdAt"]);
  const limits = fakeCollection(["expiresAt"]);
  const send = vi.fn(async (_message: { to: unknown; subject: string; html: string; text: string }) => undefined);
  env.EMAIL = { send };
  const turnstile = vi.fn(async (..._args: unknown[]) => Response.json({ success: true }));
  vi.stubGlobal("fetch", turnstile);
  const cronAccess = { schedule: vi.fn(async () => undefined), cancel: vi.fn(async () => undefined) };
  const kvSet = vi.fn(async (k: string, v: unknown) => void kv.set(k, v));
  const ctx = {
    kv: {
      get: async (k: string) => kv.get(k) ?? null,
      set: (k: string, v: unknown) => kvSet(k, v),
      delete: async (k: string) => kv.delete(k),
      list: async (prefix = "") => [...kv].filter(([k]) => k.startsWith(prefix)).map(([key, value]) => ({ key, value })),
    },
    storage: { submissions, limits },
    log: { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() },
    cron: cron ? cronAccess : undefined,
  };

  const call = (route: "submit" | "config" | "admin", input: unknown, ip?: string) =>
    (plugin.routes[route].handler as (r: unknown, c: unknown) => Promise<any>)(
      { input, request: { headers: new Headers(ip ? { "cf-connecting-ip": ip } : {}) } },
      ctx,
    );
  return {
    kv,
    kvSet,
    submissions,
    limits,
    send,
    turnstile,
    cron: cronAccess,
    log: ctx.log,
    submit: (over: Record<string, string> = {}, ip: string | undefined = "192.0.2.1") =>
      call(
        "submit",
        {
          token: "t",
          type: "Question",
          name: "Visitor",
          email: "visitor@example.com",
          subject: "Hello subject",
          message: "Hello message",
          ...over,
        },
        ip,
      ),
    config: () => call("config", {}),
    open: () => call("admin", { type: "page_load", page: "/settings" }),
    submissionsPage: () => call("admin", { type: "page_load", page: "/submissions" }),
    save: (over: Record<string, unknown> = {}) =>
      call("admin", { type: "form_submit", action_id: "save_settings", values: { ...BASE_VALUES, ...over } }),
    runCron: (name = "purge") => (plugin.hooks.cron.handler as (e: unknown, c: unknown) => Promise<void>)({ name }, ctx),
  };
}
