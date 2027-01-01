/**
 * Dates on the admin pages. EmDash shows a stored ISO string as it is, so the
 * plugin formats it: in the time zone of the site, in the language of the page.
 */
import type { Lang } from "./i18n.js";

const DEFAULT_ZONE: Record<Lang, string> = { en: "UTC", ja: "Asia/Tokyo" };

/** The time zone in the general settings of the site. */
export async function siteTimeZone(): Promise<string | undefined> {
  try {
    // Loaded on use: a sandboxed plugin has no access to it, and a date in the
    // default time zone is better than no page.
    const { getSiteSetting } = await import("emdash");
    return await getSiteSetting("timezone");
  } catch {
    return undefined;
  }
}

function formatter(lang: Lang, timeZone: string) {
  return new Intl.DateTimeFormat(lang, {
    year: "numeric",
    month: lang === "ja" ? "long" : "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  });
}

/** "2027年1月2日 4:57" or "Jan 2, 2027, 4:57 AM"; a time in UTC says so. */
export function formatDateTime(iso: unknown, lang: Lang, timeZone?: string): string {
  if (typeof iso !== "string") return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  let format: Intl.DateTimeFormat;
  try {
    format = formatter(lang, timeZone || DEFAULT_ZONE[lang]);
  } catch {
    format = formatter(lang, DEFAULT_ZONE[lang]); // not a time zone
  }
  // Some versions of ICU put a narrow no-break space before AM and PM.
  const text = format.format(date).replace(/\u202f/g, " ");
  if (format.resolvedOptions().timeZone !== "UTC") return text;
  return lang === "ja" ? `${text}（UTC）` : `${text} UTC`;
}
