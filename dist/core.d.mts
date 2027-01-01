/**
 * The contact form without an email service, for packages that send through
 * another one. Not a plugin by itself. Exports may change in a minor version.
 */
import { a as FromAddress, i as FormTransport, n as parseFrom, r as FormMail, s as Lang, t as createFormPlugin } from "./form-096e6e2a.mjs";
/** The time zone in the general settings of the site. */
export declare function siteTimeZone(): Promise<string | undefined>;
/** "2027年1月2日 4:57" or "Jan 2, 2027, 4:57 AM"; a time in UTC says so. */
export declare function formatDateTime(iso: unknown, lang: Lang, timeZone?: string): string;
export { type FormMail, type FormTransport, type FromAddress, type Lang, createFormPlugin, parseFrom };