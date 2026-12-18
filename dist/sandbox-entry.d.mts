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
}>;
declare function handleAdmin(routeCtx: SandboxedRouteContext, ctx: PluginContext): Promise<{
  blocks: ({
    type: string;
    text: string;
    submit?: undefined;
    fields?: undefined;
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
    } | {
      type: string;
      action_id: string;
      label: string;
      placeholder: string;
      multiline: boolean;
      initial_value: string;
      required?: undefined;
      options?: undefined;
    } | {
      type: string;
      action_id: string;
      label: string;
      placeholder: string;
      initial_value: string;
      required: boolean;
      multiline?: undefined;
      options?: undefined;
    } | {
      type: string;
      action_id: string;
      label: string;
      placeholder: string;
      multiline: boolean;
      initial_value: string;
      required: boolean;
      options?: undefined;
    } | {
      multiline?: undefined;
      required?: undefined;
      type: string;
      action_id: string;
      label: string;
      placeholder: string;
      initial_value?: undefined;
      options?: undefined;
    } | {
      multiline?: undefined;
      required?: undefined;
      placeholder?: undefined;
      type: string;
      action_id: string;
      label: string;
      initial_value: boolean;
      options?: undefined;
    } | {
      multiline?: undefined;
      required?: undefined;
      placeholder?: undefined;
      type: string;
      action_id: string;
      label: string;
      initial_value: string;
      options?: undefined;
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
    })[];
    text?: undefined;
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
declare const _default: {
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