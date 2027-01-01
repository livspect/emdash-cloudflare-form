import { PluginContext, SandboxedRouteContext } from "emdash/plugin";
/**
 * i18n for emdash-cloudflare-form.
 *
 * All user-facing strings live here, keyed by language. Application code must
 * NOT hard-code any human-readable text — it reads everything from the active
 * locale returned by `getLocale(lang)`. Add a new language by adding an entry
 * to `LOCALES` (and to `LANGS`).
 *
 * The active language is a runtime setting (admin settings page → "Language")
 * stored in the plugin KV. It drives BOTH the admin UI and the customer-facing
 * output (default field labels, email subjects, confirmation message, and the
 * email template text).
 */
type Lang = "en" | "ja";
type FieldType = "text" | "email" | "tel" | "textarea" | "select";
interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
}
type FromAddress = {
  email: string;
  name?: string;
};
interface FormMail {
  to: string | string[];
  from: FromAddress;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
  /** The same for every attempt to send this email, different for any other. */
  key: string;
}
interface FormTransport {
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
/** `addr` または `Name <addr>` を解釈する（テスト用に export） */
declare function parseFrom(input: string): FromAddress | null;
declare function handleCron(event: {
  name: string;
}, ctx: PluginContext): Promise<void>;
/** The plugin (hooks and routes) for one email service. */
declare function createFormPlugin(transport: FormTransport): {
  hooks: {
    cron: {
      handler: typeof handleCron;
      timeout: number;
    };
  };
  routes: {
    submit: {
      public: true;
      handler: (routeCtx: SandboxedRouteContext, ctx: PluginContext) => Promise<{
        ok: boolean;
        error: string;
        field?: undefined;
        message?: undefined;
      } | {
        ok: boolean;
        error: string;
        field: string;
        message?: undefined;
      } | {
        error?: undefined;
        field?: undefined;
        ok: boolean;
        message: string | undefined;
      }>;
    };
    config: {
      public: true;
      handler: (_routeCtx: SandboxedRouteContext, ctx: PluginContext) => Promise<{
        language: Lang;
        turnstileSiteKey: string;
        confirmMessage: string;
        fields: FieldDef[];
        documentCategory: string;
        documentOptionalFields: string[];
      }>;
    };
    admin: {
      handler: (routeCtx: SandboxedRouteContext, ctx: PluginContext) => Promise<{
        blocks: unknown[];
      }>;
    };
  };
};
export { FromAddress as a, FormTransport as i, parseFrom as n, FieldDef as o, FormMail as r, Lang as s, createFormPlugin as t };