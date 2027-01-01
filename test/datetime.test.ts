import { afterEach, expect, it, vi } from "vitest";
import { formatDateTime } from "../src/datetime";
import { renderEmail } from "../src/templates";
import { setup } from "./fake-context";

const site = vi.hoisted(() => ({ timezone: undefined as string | undefined, fail: false }));
vi.mock("emdash", () => ({
  getSiteSetting: async () => {
    if (site.fail) throw new Error("no database");
    return site.timezone;
  },
}));
afterEach(() => {
  Object.assign(site, { timezone: undefined, fail: false });
  vi.unstubAllGlobals();
});

const AT = "2027-01-01T19:57:50.910Z";

it("formats a date in the time zone of the site", () => {
  expect(formatDateTime(AT, "ja", "America/New_York")).toBe("2027年1月1日 14:57");
  expect(formatDateTime(AT, "en", "Asia/Tokyo")).toBe("Jan 2, 2027, 4:57 AM");
});

it("uses the default of the language when the site has no usable time zone", () => {
  for (const zone of [undefined, "", "Mars/Olympus"]) {
    expect(formatDateTime(AT, "ja", zone)).toBe("2027年1月2日 4:57");
    expect(formatDateTime(AT, "en", zone)).toBe("Jan 1, 2027, 7:57 PM UTC");
  }
});

it("says so when the site is set to UTC", () => {
  expect(formatDateTime(AT, "ja", "UTC")).toBe("2027年1月1日 19:57（UTC）");
});

it("keeps what is not a date", () => {
  expect(formatDateTime(undefined, "ja")).toBe("");
  expect(formatDateTime("", "ja")).toBe("");
  expect(formatDateTime("soon", "ja")).toBe("soon");
});

it("shows readable dates in the submissions and the automatic deletion", async () => {
  const s = setup({ language: "ja", retentionDays: "365" });
  s.submissions.rows.set("a", { createdAt: AT });
  s.kv.set("state:lastPurgeAt", new Date().toISOString());
  const received = async () => (await s.submissionsPage()).blocks.find((b: any) => b.type === "table").rows[0].createdAt;
  expect(await received()).toBe("2027年1月2日 4:57");
  site.timezone = "Europe/London";
  expect(await received()).toBe("2027年1月1日 19:57");
  site.fail = true;
  expect(await received()).toBe("2027年1月2日 4:57");
  const settings = JSON.stringify(await s.open());
  expect(settings).toMatch(/自動削除の最終実行: \d+年\d+月\d+日 \d+:\d\d"/);
});

it("leaves no blank line in the footer of an email", () => {
  const footer = (brand: { footer?: string; siteUrl?: string }) =>
    renderEmail("branded", {
      kind: "autoreply",
      lang: "ja",
      brand: { orgName: "Example Org", brandColor: "#1675b9", ...brand },
      pairs: [],
    }).html.match(/line-height:1\.8;">\n(.*)\n/)![1]!;
  const note = footer({});
  expect(note).not.toContain("<br>");
  const link = /^<a href="https:\/\/example\.com"[^>]*>example\.com<\/a><br>/;
  expect(footer({ siteUrl: "https://example.com" })).toMatch(link);
  expect(footer({ footer: "Address\nPhone" })).toBe(`Address<br>Phone<br>${note}`);
  const all = footer({ footer: "Address", siteUrl: "https://example.com" });
  expect(all.replace("Address<br>", "")).toMatch(link);
  expect(all.endsWith(`<br>${note}`)).toBe(true);
});
