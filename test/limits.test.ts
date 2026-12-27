import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { emailKey, ipKey } from "../src/rate-key";
import { setup } from "./fake-context";

const LIMITS = {
  limitIpPerWindow: "3",
  limitIpPerDay: "10",
  limitEmailPerDay: "2",
  limitDomainPerDay: "10",
  limitUtcOffsetMinutes: "540",
};
const refused = { ok: false, error: "rate_limited" };
const MINUTE = 60_000;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-01-10T03:00:00Z"));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("submission limits", () => {
  it("refuses the submission over the IP limit, storing and sending nothing for it", async () => {
    const s = setup({ limitIpPerWindow: "3" });
    for (let i = 0; i < 3; i++) expect((await s.submit()).ok).toBe(true);
    expect(await s.submit()).toEqual(refused);
    expect(s.submissions.rows.size).toBe(3);
    expect(s.send).toHaveBeenCalledTimes(6);
    expect((await s.submit({}, "192.0.2.2")).ok).toBe(true);
  });

  it("accepts again in the next window", async () => {
    const s = setup({ limitIpPerWindow: "1", limitIpWindowMinutes: "10" });
    expect((await s.submit()).ok).toBe(true);
    vi.setSystemTime(Date.now() + 9 * MINUTE);
    expect(await s.submit()).toEqual(refused);
    vi.setSystemTime(Date.now() + 1 * MINUTE);
    expect((await s.submit()).ok).toBe(true);
  });

  it("never lets parallel submissions exceed the limit", async () => {
    const s = setup({ limitIpPerWindow: "3" });
    const results = await Promise.all(Array.from({ length: 12 }, () => s.submit()));
    expect(results.filter((r) => r.ok)).toHaveLength(3);
    expect(s.submissions.rows.size).toBe(3);
  });

  it("counts respellings of one address together, on any IP", async () => {
    const s = setup({ limitEmailPerDay: "2" });
    expect((await s.submit({ email: "ab@gmail.com" }, "192.0.2.1")).ok).toBe(true);
    expect((await s.submit({ email: "A.B+x@googlemail.com" }, "192.0.2.2")).ok).toBe(true);
    expect(await s.submit({ email: "a.b@gmail.com" }, "192.0.2.3")).toEqual(refused);
  });

  it("limits a domain, except the shared mail services", async () => {
    const s = setup({ limitDomainPerDay: "1" });
    expect((await s.submit({ email: "a@corp.example" })).ok).toBe(true);
    expect(await s.submit({ email: "b@corp.example" })).toEqual(refused);
    expect((await s.submit({ email: "a@gmail.com" })).ok).toBe(true);
    expect((await s.submit({ email: "b@gmail.com" })).ok).toBe(true);
  });

  it("uses the configured list of shared domains instead of the built-in one", async () => {
    const s = setup({ limitDomainPerDay: "1", limitFreeMailDomains: "Corp.example\nother.example" });
    expect((await s.submit({ email: "a@corp.example" })).ok).toBe(true);
    expect((await s.submit({ email: "b@corp.example" })).ok).toBe(true);
    expect((await s.submit({ email: "a@gmail.com" })).ok).toBe(true);
    expect(await s.submit({ email: "b@gmail.com" })).toEqual(refused);
  });

  it("matches a shared domain with an international name", async () => {
    const s = setup({ limitDomainPerDay: "1", limitFreeMailDomains: "日本語.example" });
    expect((await s.submit({ email: "a@日本語.example" })).ok).toBe(true);
    expect((await s.submit({ email: "b@日本語.example" })).ok).toBe(true);
  });

  it("starts the day at the configured offset", async () => {
    vi.setSystemTime(new Date("2026-01-10T14:59:00Z")); // 23:59 in Japan
    const s = setup({ limitEmailPerDay: "1", limitUtcOffsetMinutes: "540" });
    expect((await s.submit()).ok).toBe(true);
    expect(await s.submit()).toEqual(refused);
    vi.setSystemTime(new Date("2026-01-10T15:00:00Z"));
    expect((await s.submit()).ok).toBe(true);
  });

  it("does not spend another person's allowance once the IP is refused", async () => {
    const s = setup(LIMITS);
    for (let i = 0; i < 3; i++) await s.submit({ email: `a${i}@one.example` });
    for (let i = 0; i < 5; i++) expect(await s.submit({ email: "victim@two.example" })).toEqual(refused);
    expect((await s.submit({ email: "victim@two.example" }, "198.51.100.7")).ok).toBe(true);
  });

  it("counts submissions without an IP together", async () => {
    const s = setup({ limitIpPerWindow: "1" });
    expect((await s.submit({}, "")).ok).toBe(true);
    expect(await s.submit({ email: "b@example.com" }, "")).toEqual(refused);
  });

  it("does not count a submission that fails Turnstile", async () => {
    const s = setup(LIMITS);
    s.turnstile.mockResolvedValue(Response.json({ success: false }));
    expect((await s.submit()).error).toBe("turnstile_failed");
    expect(s.limits.rows.size).toBe(0);
  });

  it("stores and sends nothing when it cannot count", async () => {
    const s = setup(LIMITS);
    s.limits.updateIf.mockRejectedValue(new Error("database unavailable"));
    expect(await s.submit()).toEqual({ ok: false, error: "rate_limit_unavailable" });
    expect(s.limits.updateIf).toHaveBeenCalledTimes(1);
    expect(s.submissions.rows.size).toBe(0);
    expect(s.send).not.toHaveBeenCalled();
  });

  it("retries a write conflict twice, then gives up", async () => {
    const conflict = Object.assign(new Error("conflict"), { code: "STORAGE_SERIALIZATION_FAILURE" });
    const s = setup({ limitIpPerWindow: "1" });
    s.limits.updateIf.mockRejectedValueOnce(conflict).mockRejectedValueOnce(conflict);
    expect((await s.submit()).ok).toBe(true);
    s.limits.updateIf.mockReset().mockRejectedValue(conflict);
    expect((await s.submit()).error).toBe("rate_limit_unavailable");
    expect(s.limits.updateIf).toHaveBeenCalledTimes(3);
  });

  it("keeps no address, domain or IP in the counters, and removes expired ones", async () => {
    const s = setup(LIMITS);
    await s.submit({ email: "visitor@corp.example" });
    const stored = JSON.stringify([...s.limits.rows]);
    expect(s.limits.rows.size).toBe(4);
    for (const secret of ["visitor", "corp.example", "192.0.2.1"]) expect(stored).not.toContain(secret);
    vi.setSystemTime(new Date("2026-01-12T03:00:00Z"));
    await s.submit({ email: "visitor@corp.example" });
    expect(s.limits.rows.size).toBe(4);
  });

  it("still accepts the submission when removing expired counters fails", async () => {
    const s = setup(LIMITS);
    s.limits.query.mockRejectedValue(new Error("database unavailable"));
    expect((await s.submit()).ok).toBe(true);
  });
});

describe("limit settings", () => {
  it.each([
    ["limitIpPerWindow", "-1"],
    ["limitIpPerWindow", "1.5"],
    ["limitEmailPerDay", "two"],
    ["limitIpWindowMinutes", 0],
    ["limitUtcOffsetMinutes", 900],
    ["retentionDays", 5000],
  ])("refuses %s = %s and saves nothing", async (name, value) => {
    const s = setup();
    const before = new Map(s.kv);
    expect((await s.save({ orgName: "Changed", [name]: value })).toast.type).toBe("error");
    expect(s.kv).toEqual(before);
  });

  it.each(["@corp.example", "https://corp.example", "corp", "corp.example mail.example"])(
    "refuses %s as a domain without a limit",
    async (limitFreeMailDomains) => {
      const s = setup();
      const before = new Map(s.kv);
      expect((await s.save({ limitDomainPerDay: 1, limitFreeMailDomains })).toast.type).toBe("error");
      expect(s.kv).toEqual(before);
    },
  );

  it("deletes the counters when the limits are turned off", async () => {
    const s = setup({ limitIpPerDay: "5" });
    await s.submit();
    expect((await s.save({ limitIpPerDay: 5 })).toast.type).toBe("success");
    expect(s.limits.rows.size).toBe(1);
    expect((await s.save()).toast.type).toBe("success");
    expect(s.limits.rows.size).toBe(0);
  });

  it("saves numbers and shows them again", async () => {
    const s = setup();
    expect((await s.save({ limitIpPerWindow: 3, limitUtcOffsetMinutes: "540" })).toast.type).toBe("success");
    const page = await s.open();
    const fields = page.blocks.find((b: { type: string }) => b.type === "form").fields;
    const valueOf = (id: string) => fields.find((f: { action_id: string }) => f.action_id === id).initial_value;
    expect([valueOf("limitIpPerWindow"), valueOf("limitIpWindowMinutes"), valueOf("limitUtcOffsetMinutes")]).toEqual([
      3, 10, 540,
    ]);
  });
});

describe("keys", () => {
  it("rounds IPv6 to its /64 and keeps IPv4", () => {
    expect(ipKey("2001:DB8:0:1:aaaa::1")).toBe("2001:db8:0:1::/64");
    expect(ipKey("2001:db8:0:1:bbbb:0:0:2")).toBe("2001:db8:0:1::/64");
    expect(ipKey("::ffff:192.0.2.1")).toBe("192.0.2.1");
    expect(ipKey("192.0.2.1")).toBe("192.0.2.1");
  });

  it("keeps dots outside Gmail", () => {
    expect(emailKey("A.B+tag@Example.com")).toEqual({ key: "a.b@example.com", domain: "example.com" });
    expect(emailKey("a@example.com.").domain).toBe("example.com");
    expect(emailKey("a@例え.jp").domain).toBe("xn--r8jz45g.jp");
    expect(emailKey("nope")).toEqual({ key: "nope", domain: "" });
  });
});
