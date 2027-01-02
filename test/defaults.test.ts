import { afterEach, expect, it, vi } from "vitest";
import { setup } from "./fake-context";

afterEach(() => vi.unstubAllGlobals());

// A site that updates the package without touching its settings.
it("behaves as before when none of the options are set", async () => {
  const s = setup();
  for (let i = 0; i < 15; i++) expect(await s.submit()).toEqual({ ok: true, message: undefined });
  expect(s.submissions.rows.size).toBe(15);
  expect(s.limits.rows.size).toBe(0);
  expect(s.limits.query).not.toHaveBeenCalled();
  expect(s.send).toHaveBeenCalledTimes(30);
  const reply = s.send.mock.calls[1]![0];
  expect(reply.to).toBe("visitor@example.com");
  expect(reply.text).toContain("Hello message");
  await s.runCron();
  expect(s.submissions.rows.size).toBe(15);
});

it("saves without scheduling anything, and keeps the options off", async () => {
  const s = setup();
  expect((await s.save()).toast.type).toBe("success");
  expect(s.cron.schedule).not.toHaveBeenCalled();
  expect(s.cron.cancel).not.toHaveBeenCalled();
  expect([...s.kv.keys()].filter((k) => /limit|doc|retention|omit/i.test(k))).toEqual([]);
});

const shownValues = (page: any) =>
  Object.fromEntries(page.blocks.find((b: any) => b.type === "form").fields.map((f: any) => [f.action_id, f.initial_value]));

it("does not keep the default texts of the previous language", async () => {
  const s = setup({ fields: "", orgName: "" });
  const values = shownValues(await s.open());
  await s.save({ ...values, toEmails: "owner@example.com", language: "ja" });
  const after = shownValues(await s.open());
  expect(after.notifySubject).toContain("お問い合わせ");
  expect(after.autoresponderSubject).toContain("お問い合わせ");
  expect(after.orgName).toBe("お問い合わせ");
  expect(JSON.parse(after.fields)[1].label).toMatch(/[ぁ-ん]/);
});

it("keeps texts that were changed or saved before", async () => {
  const s = setup({ language: "ja", notifySubject: "[Inquiry] {type} / {name}" });
  const values = shownValues(await s.open());
  await s.save({ ...values, autoresponderSubject: "Thanks" });
  expect(s.kv.get("settings:notifySubject")).toBe("[Inquiry] {type} / {name}");
  expect(s.kv.get("settings:autoresponderSubject")).toBe("Thanks");
  expect(JSON.parse(s.kv.get("settings:fields") as string)).toHaveLength(JSON.parse(values.fields).length);
});

// A reply time is the site's promise to make, so the defaults must not contain one.
it.each(["ja", "en"])("does not promise a reply time in the default auto-reply (%s)", async (language) => {
  for (const omitInput of [false, true]) {
    const s = setup({ language, ...(omitInput ? { autoreplyOmitInput: "1" } : {}) });
    await s.submit();
    const reply = s.send.mock.calls[1]![0];
    expect(reply.to).toBe("visitor@example.com");
    const intro = language === "ja" ? "内容を確認のうえ、担当者よりご連絡いたします。" : "A member of our team will review it and get back to you.";
    for (const body of [reply.html, reply.text]) {
      expect(body).toContain(intro);
      expect(body).not.toMatch(/営業日|business day/);
    }
  }
});
