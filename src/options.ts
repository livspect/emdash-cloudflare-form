/**
 * Optional features added in 1.2: submission limits, document requests,
 * auto-replies without the submitted text, and automatic deletion.
 *
 * Every setting is a string in the plugin KV. A blank or `0` value turns the
 * feature off, which is how a site that has never saved them behaves.
 */

import type { PluginContext } from "emdash/plugin";
import { DEFAULT_FREE_MAIL_DOMAINS, DEFAULT_IP_WINDOW_MINUTES, type LimitConfig } from "./limits.js";
import { domainKey } from "./rate-key.js";

/** Number settings: allowed range and the value used when unset. */
export const NUMBER_SETTINGS = {
  limitIpPerWindow: { min: 0, max: 100_000, def: 0 },
  limitIpWindowMinutes: { min: 1, max: 1440, def: DEFAULT_IP_WINDOW_MINUTES },
  limitIpPerDay: { min: 0, max: 100_000, def: 0 },
  limitEmailPerDay: { min: 0, max: 100_000, def: 0 },
  limitDomainPerDay: { min: 0, max: 100_000, def: 0 },
  limitUtcOffsetMinutes: { min: -720, max: 840, def: 0 },
  retentionDays: { min: 0, max: 3650, def: 0 },
} as const;
export type NumberSetting = keyof typeof NUMBER_SETTINGS;
export const NUMBER_SETTING_NAMES = Object.keys(NUMBER_SETTINGS) as NumberSetting[];

export const TEXT_SETTING_NAMES = [
  "limitFreeMailDomains",
  "docCategoryValue",
  "docUrl",
  "docSubject",
  "docHeading",
  "docBody",
  "docButtonLabel",
  "docOptionalFields",
] as const;
export type TextSetting = (typeof TEXT_SETTING_NAMES)[number];

export interface Options {
  numbers: Record<NumberSetting, number>;
  texts: Record<TextSetting, string>;
  autoreplyOmitInput: boolean;
}

/**
 * Read a number setting. Blank is the default; anything that is not a whole
 * number in range is null, so the settings page can refuse it.
 */
export function parseNumberSetting(name: NumberSetting, value: unknown): number | null {
  const { min, max, def } = NUMBER_SETTINGS[name];
  if (value === undefined || value === null) return def;
  const s = String(value).trim();
  if (s === "") return def;
  if (!/^-?\d{1,6}$/.test(s)) return null;
  const n = Number(s);
  return n >= min && n <= max ? n : null;
}

/** One name per line or comma. */
export function splitNames(s: string): string[] {
  return s
    .split(/[\n,]/)
    .map((x) => x.trim())
    .filter((x) => x !== "");
}

/** A bare domain such as `example.com`, as compared with the submitted address. */
export function isDomain(value: string): boolean {
  return /^(?!-)[^\s@/:.]+(\.[^\s@/:.]+)+$/.test(value);
}

/** The document link goes into an email: https only, no credentials. */
export function isDocumentUrl(value: string): boolean {
  // The value is mailed as typed, so refuse spellings that only new URL() repairs.
  if (value.length > 2000 || !/^https:\/\/[^\s\\/][^\s\\]*$/.test(value)) return false;
  try {
    const u = new URL(value);
    return u.protocol === "https:" && u.username === "" && u.password === "";
  } catch {
    return false;
  }
}

export async function loadOptions(ctx: PluginContext): Promise<Options> {
  const stored = new Map((await ctx.kv.list("settings:")).map((e) => [e.key, e.value]));
  const text = (name: string) => {
    const v = stored.get(`settings:${name}`);
    return typeof v === "string" ? v : "";
  };
  const numbers = {} as Options["numbers"];
  for (const name of NUMBER_SETTING_NAMES) {
    const n = parseNumberSetting(name, text(name));
    // The settings page never stores such a value. Guessing one could switch a
    // limit off or delete submissions early, so stop instead.
    if (n === null) throw new Error(`Invalid value stored for the "${name}" setting`);
    numbers[name] = n;
  }
  const texts = {} as Options["texts"];
  for (const name of TEXT_SETTING_NAMES) texts[name] = text(name);
  return { numbers, texts, autoreplyOmitInput: text("autoreplyOmitInput") === "1" };
}

export function limitConfigOf({ numbers, texts }: Options): LimitConfig {
  const domains = splitNames(texts.limitFreeMailDomains.toLowerCase()).map(domainKey);
  return {
    ipPerWindow: numbers.limitIpPerWindow,
    ipWindowMinutes: numbers.limitIpWindowMinutes,
    ipPerDay: numbers.limitIpPerDay,
    emailPerDay: numbers.limitEmailPerDay,
    domainPerDay: numbers.limitDomainPerDay,
    freeMailDomains: new Set(domains.length > 0 ? domains : DEFAULT_FREE_MAIL_DOMAINS),
    utcOffsetMinutes: numbers.limitUtcOffsetMinutes,
  };
}
