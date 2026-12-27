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
