/**
 * Sandbox entrypoint for emdash-cloudflare-form.
 *
 * Routes:
 *   - `submit`  (public) — verify Turnstile, validate fields, store the
 *                          submission, send a branded HTML notification to
 *                          the site owner + an auto-reply to the submitter,
 *                          all via the Cloudflare Email Sending binding.
 *   - `config`  (public) — expose the public form config (Turnstile site key,
 *                          field definitions, confirmation message, language)
 *                          so the site can render the form dynamically.
 *   - `admin`            — Block Kit settings page + submissions list.
 *
 * Hooks:
 *   - `cron`             — daily deletion of old submissions, when enabled.
 *
 * Runtime config lives in the plugin KV (set on the settings page). The host
 * Worker must declare a `send_email` binding (default name `EMAIL`); the
 * plugin must run in-process (`plugins:`), not `sandboxed:`, so the binding
 * is in scope.
 *
 * All human-readable text comes from `src/i18n.ts`, selected by the runtime
 * "Language" setting (default English) which drives both the admin UI and the
 * customer-facing output.
 */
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
/** `addr` または `Name <addr>` を解釈する（テスト用に export） */
export declare function parseFrom(input: string): FromAddress | null;
/**
 * Cloudflare Email Sending の宛先型。workers-types の EmailAddress は
 * name が**必須**なので、表示名が無い場合はオブジェクトではなく
 * プレーンな文字列（メールアドレスのみ）を渡すこと。
 * {email} だけのオブジェクトを渡すと
 * "Incorrect type for the 'name' field on 'EmailAddress'" で送信が失敗する。
 */
type EmailAddress = {
  email: string;
  name: string;
};
/** parseFrom の結果を binding が受け付ける形（文字列 or name 必須オブジェクト）に変換する（テスト用に export） */
export declare function toSendAddress(parsed: FromAddress, fallbackName?: string): string | EmailAddress;
declare function handleSubmit(routeCtx: SandboxedRouteContext, ctx: PluginContext): Promise<{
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
declare function handleConfig(_routeCtx: SandboxedRouteContext, ctx: PluginContext): Promise<{
  language: Lang;
  turnstileSiteKey: string;
  confirmMessage: string;
  fields: FieldDef[];
  documentCategory: string;
  documentOptionalFields: string[];
}>;
declare function handleAdmin(routeCtx: SandboxedRouteContext, ctx: PluginContext): Promise<{
  blocks: ({
    type: string;
    variant: string;
    title: string;
    description: string;
  } | {
    type: string;
    text: string;
  } | {
    type: string;
    submit: {
      label: string;
      action_id: string;
    };
    fields: ({
      type: string;
      action_id: string;
      label: string;
      placeholder: string;
      initial_value: string;
      multiline?: undefined;
      required?: undefined;
      options?: undefined;
      min?: undefined;
      max?: undefined;
    } | {
      type: string;
      action_id: string;
      label: string;
      placeholder: string;
      multiline: boolean;
      initial_value: string;
      required?: undefined;
      options?: undefined;
      min?: undefined;
      max?: undefined;
    } | {
      type: string;
      action_id: string;
      label: string;
      placeholder: string;
      initial_value: string;
      required: boolean;
      multiline?: undefined;
      options?: undefined;
      min?: undefined;
      max?: undefined;
    } | {
      type: string;
      action_id: string;
      label: string;
      placeholder: string;
      multiline: boolean;
      initial_value: string;
      required: boolean;
      options?: undefined;
      min?: undefined;
      max?: undefined;
    } | {
      multiline?: undefined;
      required?: undefined;
      type: string;
      action_id: string;
      label: string;
      placeholder: string;
      options?: undefined;
      initial_value?: undefined;
      min?: undefined;
      max?: undefined;
    } | {
      multiline?: undefined;
      required?: undefined;
      placeholder?: undefined;
      type: string;
      action_id: string;
      label: string;
      initial_value: boolean;
      options?: undefined;
      min?: undefined;
      max?: undefined;
    } | {
      multiline?: undefined;
      required?: undefined;
      placeholder?: undefined;
      type: string;
      action_id: string;
      label: string;
      initial_value: string;
      options?: undefined;
      min?: undefined;
      max?: undefined;
    } | {
      multiline?: undefined;
      required?: undefined;
      placeholder?: undefined;
      type: string;
      action_id: string;
      label: string;
      initial_value: string;
      options: {
        value: string;
        label: string;
      }[];
      min?: undefined;
      max?: undefined;
    } | {
      multiline?: undefined;
      required?: undefined;
      placeholder?: undefined;
      options?: undefined;
      type: string;
      action_id: string;
      label: string;
      initial_value: number;
      min: 0;
      max: 100000;
    } | {
      multiline?: undefined;
      required?: undefined;
      placeholder?: undefined;
      options?: undefined;
      type: string;
      action_id: string;
      label: string;
      initial_value: number;
      min: 1;
      max: 1440;
    } | {
      multiline?: undefined;
      required?: undefined;
      placeholder?: undefined;
      options?: undefined;
      type: string;
      action_id: string;
      label: string;
      initial_value: number;
      min: -720;
      max: 840;
    } | {
      multiline?: undefined;
      required?: undefined;
      placeholder?: undefined;
      options?: undefined;
      type: string;
      action_id: string;
      label: string;
      initial_value: number;
      min: 0;
      max: 3650;
    })[];
  })[];
} | {
  blocks: ({
    type: string;
    text: string;
    blockId?: undefined;
    columns?: undefined;
    rows?: undefined;
  } | {
    text?: undefined;
    type: string;
    blockId: string;
    columns: {
      key: string;
      label: string;
      format: string;
    }[];
    rows: Record<string, unknown>[];
  })[];
}>;
declare function handleCron(event: {
  name: string;
}, ctx: PluginContext): Promise<void>;
declare const _default: {
  hooks: {
    cron: {
      handler: typeof handleCron;
      timeout: number;
    };
  };
  routes: {
    submit: {
      public: true;
      handler: typeof handleSubmit;
    };
    config: {
      public: true;
      handler: typeof handleConfig;
    };
    admin: {
      handler: typeof handleAdmin;
    };
  };
};
export { _default as default };