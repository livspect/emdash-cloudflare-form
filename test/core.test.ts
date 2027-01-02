import { env } from "cloudflare:workers";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createFormPlugin, type FormMail, type FormTransport } from "../src/core";
import { BASE_VALUES, setup } from "./fake-context";

// A transport that is not Cloudflare, using every option.
const send = vi.fn(async (_mail: FormMail) => undefined);
let configured = true;
let from = "";
const transport: FormTransport = {
  intro: () => "Another service",
  status: () => [{ type: "section", text: "Key: set" }],
  defaultFrom: () => from,
  isConfigured: () => configured,
  turnstileSecretOnWorker: true,
  recordResults: true,
  open: async () => send,
};
const plugin = createFormPlugin(transport);

beforeEach(() => {
  send.mockReset();
  configured = true;
  from = "";
  env.TURNSTILE_SECRET_KEY = "env-secret";
});
afterEach(() => {
  vi.unstubAllGlobals();
  delete env.TURNSTILE_SECRET_KEY;
});

const form = (settings: Record<string, string> = {}) => setup(settings, { plugin });

it("sends both emails through the transport, each with its own key", async () => {
  const s = form();
  expect((await s.submit()).ok).toBe(true);
  const [notify, reply] = send.mock.calls.map(([m]) => m);
  expect(notify!.from).toEqual({ email: "noreply@example.com", name: "Example Org" });
  expect(notify!.to).toEqual(["owner@example.com"]);
  expect(notify!.key).toMatch(/\/notify$/);
  expect(reply!.key).toBe(notify!.key.replace("/notify", "/autoreply"));
  expect(s.send).not.toHaveBeenCalled();
});

it.each([
  ["both sent", [true, true], { notification: "sent", autoreply: "sent" }],
  ["auto-reply failed", [true, false], { notification: "sent", autoreply: "failed" }],
  ["notification failed", [false], { notification: "failed", autoreply: "none" }],
])("keeps the results with the submission: %s", async (_name, results, expected) => {
  const s = form();
  for (const ok of results) ok ? send.mockResolvedValueOnce(undefined) : send.mockRejectedValueOnce(new Error("no"));
  await s.submit();
  expect([...s.submissions.rows.values()]).toEqual([expect.objectContaining({ ...expected, submitterName: "Visitor" })]);
});

it("refuses submissions before storing them when the service is not configured", async () => {
  const s = form();
  configured = false;
  expect(await s.submit()).toEqual({ ok: false, error: "not_configured" });
  expect(s.submissions.rows.size).toBe(0);
});

it("prefers the Turnstile secret of the Worker, and never stores one", async () => {
  const s = form();
  await s.submit();
  expect((s.turnstile.mock.calls[0]![1] as { body: string }).body).toContain("env-secret");
  const page = JSON.stringify(await s.save({ turnstileSecret: "typed" }));
  expect(s.kv.get("settings:turnstileSecret")).toBe("test-secret");
  expect(page).not.toContain("secret_input");
  // stored by an earlier plugin: still used when the Worker has none
  delete env.TURNSTILE_SECRET_KEY;
  await s.submit();
  expect((s.turnstile.mock.calls[1]![1] as { body: string }).body).toContain("test-secret");
  s.kv.delete("settings:turnstileSecret");
  expect(await s.submit()).toEqual({ ok: false, error: "not_configured" });
});

it("uses the default From while the setting is blank", async () => {
  const s = form({ fromAddress: "" });
  expect((await s.save({ ...BASE_VALUES, fromAddress: "" })).toast.type).toBe("error");
  from = "Env Shop <env@example.com>";
  expect((await s.save({ ...BASE_VALUES, fromAddress: "" })).toast.type).toBe("success");
  await s.submit();
  expect(send.mock.calls[0]![0].from).toEqual({ email: "env@example.com", name: "Env Shop" });
});

it("shows the transport's own text and no binding field", async () => {
  const page = JSON.stringify(await form().open());
  expect(page).toContain("Another service");
  expect(page).toContain("Key: set");
  expect(page).not.toContain("bindingName");
});

it("shows no result for submissions stored without one", async () => {
  const s = form();
  await s.submissions.put("old", { submitterName: "Earlier", createdAt: "2026-01-01T00:00:00.000Z" });
  await s.submit();
  const page = await s.submissionsPage();
  const rows = page.blocks.find((b: any) => b.type === "table").rows;
  expect(rows.find((r: any) => r.name === "Earlier")).toMatchObject({ notification: "", autoreply: "" });
  expect(rows.find((r: any) => r.name === "Visitor")).toMatchObject({ notification: "Sent", autoreply: "Sent" });
});
