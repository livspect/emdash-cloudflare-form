/**
 * The contact form without an email service, for packages that send through
 * another one. Not a plugin by itself. Exports may change in a minor version.
 */
export { createFormPlugin, parseFrom } from "./form.js";
export { formatDateTime, siteTimeZone } from "./datetime.js";
export type { FormMail, FormTransport, FromAddress } from "./transport.js";
export type { Lang } from "./i18n.js";
