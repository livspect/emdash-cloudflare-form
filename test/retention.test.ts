import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setup } from "./fake-context";

const DAY = 24 * 60 * 60_000;
const NOW = Date.parse("2026-06-01T00:00:00Z");
const ago = (days: number) => ({ createdAt: new Date(NOW - days * DAY).toISOString() });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("automatic deletion", () => {
  it("deletes only submissions older than the period", async () => {
    const s = setup({ retentionDays: "365" });
    s.submissions.rows.set("old", ago(366)).set("edge", ago(365)).set("new", ago(1));
    await s.runCron();
    expect([...s.submissions.rows.keys()]).toEqual(["edge", "new"]);
    expect(s.kv.get("state:lastPurgeAt")).toBe(new Date(NOW).toISOString());
  });

  it("deletes nothing when off, or for another task", async () => {
    for (const [days, task] of [["", "purge"], ["0", "purge"], ["1", "other"]] as const) {
      const s = setup({ retentionDays: days });
      s.submissions.rows.set("old", ago(5000));
      await s.runCron(task);
      expect(s.submissions.rows.size).toBe(1);
    }
  });

  it("stops instead of guessing when the stored period is broken", async () => {
    const s = setup({ retentionDays: "1 year" });
    s.submissions.rows.set("old", ago(5000));
    await expect(s.runCron()).rejects.toThrow("retentionDays");
    expect(s.submissions.rows.size).toBe(1);
  });

  it("deletes at most 1000 per run and continues on the next one", async () => {
    const s = setup({ retentionDays: "1" });
    for (let i = 0; i < 1050; i++) s.submissions.rows.set(`old${i}`, ago(3));
    await s.runCron();
    expect(s.submissions.rows.size).toBe(50);
    await s.runCron();
    expect(s.submissions.rows.size).toBe(0);
  });

  it("does not record a run that failed", async () => {
    const s = setup({ retentionDays: "1" });
    s.submissions.query.mockRejectedValue(new Error("database unavailable"));
    await expect(s.runCron()).rejects.toThrow();
    expect(s.kv.has("state:lastPurgeAt")).toBe(false);
  });
});

describe("retention setting", () => {
  it("schedules the task when turned on and cancels it when turned off", async () => {
    const s = setup();
    expect((await s.save({ retentionDays: 365 })).toast.type).toBe("success");
    expect(s.cron.schedule).toHaveBeenCalledWith("purge", { schedule: "17 18 * * *" });
    expect(s.kv.get("settings:retentionDays")).toBe("365");
    expect((await s.save({ retentionDays: 0 })).toast.type).toBe("success");
    expect(s.cron.cancel).toHaveBeenCalledWith("purge");
    expect(s.kv.has("settings:retentionDays")).toBe(false);
  });

  it("refuses the setting when the host has no scheduled tasks, or scheduling fails", async () => {
    const none = setup({}, { cron: false });
    expect((await none.save({ retentionDays: 365 })).toast.type).toBe("error");
    expect(none.kv.has("settings:retentionDays")).toBe(false);
    const failing = setup();
    failing.cron.schedule.mockRejectedValue(new Error("no"));
    expect((await failing.save({ retentionDays: 365 })).toast.type).toBe("error");
    expect(failing.kv.has("settings:retentionDays")).toBe(false);
  });

  it("does not start deleting when another setting could not be saved", async () => {
    const s = setup();
    s.kvSet.mockImplementation(async (key: string, value: unknown) => {
      if (key === "settings:orgName") throw new Error("no");
      s.kv.set(key, value);
    });
    expect((await s.save({ retentionDays: 365 })).toast.type).toBe("error");
    expect(s.kv.has("settings:retentionDays")).toBe(false);
    expect(s.cron.schedule).not.toHaveBeenCalled();
  });

  it("cancels the task on the next save when cancelling failed", async () => {
    const s = setup();
    await s.save({ retentionDays: 365 });
    s.cron.cancel.mockRejectedValueOnce(new Error("no"));
    expect((await s.save({ retentionDays: 0 })).toast.type).toBe("error");
    expect(s.kv.has("settings:retentionDays")).toBe(false);
    expect((await s.save({ retentionDays: 0 })).toast.type).toBe("success");
    expect(s.cron.cancel).toHaveBeenCalledTimes(2);
  });

  it("warns on the settings page when no run happened for two days", async () => {
    const s = setup();
    const warned = async () => (await s.open()).blocks.some((b: { type: string }) => b.type === "banner");
    expect(await warned()).toBe(false);
    await s.save({ retentionDays: 365 });
    expect(await warned()).toBe(false);
    vi.setSystemTime(NOW + 2 * DAY + 1);
    expect(await warned()).toBe(true);
    await s.runCron();
    expect(await warned()).toBe(false);
  });
});
