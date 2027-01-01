/**
 * What the contact form needs from an email service. The form itself
 * (`src/form.ts`) never talks to a service directly, so the same form can be
 * published for several of them.
 */

import type { PluginContext } from "emdash/plugin";
import type { Lang } from "./i18n.js";

export type FromAddress = { email: string; name?: string };

export interface FormMail {
  to: string | string[];
  from: FromAddress;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
  /** The same for every attempt to send this email, different for any other. */
  key: string;
}

export interface FormTransport {
  /** Intro of the settings page. Default: the text of the language file. */
  intro?: (lang: Lang) => string;
  /** More blocks under the intro, such as the state of an API key. */
  status?: (ctx: PluginContext, lang: Lang) => Promise<unknown[]> | unknown[];
  /** Extra fields of the settings form, and how to save them. */
  settingsFields?: (ctx: PluginContext, lang: Lang) => Promise<unknown[]>;
  saveSettings?: (ctx: PluginContext, values: Record<string, unknown>) => Promise<void>;
  /** Used while the From setting is blank. */
  defaultFrom?: () => string;
  /** False refuses submissions as `not_configured` before storing them. */
  isConfigured?: () => boolean;
  /**
   * The Turnstile secret belongs on the Worker: no field in the admin, and the
   * Worker's value wins. One that is already stored keeps working, so a site
   * can change the email service without touching it.
   */
  turnstileSecretOnWorker?: boolean;
  /** Keep the result of both emails with the submission and list it. */
  recordResults?: boolean;
  /** Called before the first email of a submission. Throws when unusable. */
  open: (ctx: PluginContext) => Promise<(mail: FormMail) => Promise<void>>;
}
