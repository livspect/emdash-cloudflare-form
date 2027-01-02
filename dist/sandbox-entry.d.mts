/**
 * Sandbox entrypoint for emdash-cloudflare-form: the contact form
 * (`src/form.ts`) sending through the host Worker's Cloudflare Email Sending
 * binding.
 *
 * The host Worker must declare a `send_email` binding (default name `EMAIL`);
 * the plugin must run in-process (`plugins:`), not `sandboxed:`, so the
 * binding is in scope.
 */
import { a as FromAddress, n as parseFrom, o as FieldDef, s as Lang } from "./form-096e6e2a.mjs";
import { PluginContext } from "emdash/plugin";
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
declare const _default: {
  hooks: {
    cron: {
      handler: (event: {
        name: string;
      }, ctx: PluginContext) => Promise<void>;
      timeout: number;
    };
  };
  routes: {
    submit: {
      public: true;
      handler: (routeCtx: import("emdash/plugin").SandboxedRouteContext, ctx: PluginContext) => Promise<{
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
      handler: (_routeCtx: import("emdash/plugin").SandboxedRouteContext, ctx: PluginContext) => Promise<{
        language: Lang;
        turnstileSiteKey: string;
        confirmMessage: string;
        fields: FieldDef[];
        documentCategory: string;
        documentOptionalFields: string[];
      }>;
    };
    admin: {
      handler: (routeCtx: import("emdash/plugin").SandboxedRouteContext, ctx: PluginContext) => Promise<{
        blocks: unknown[];
      }>;
    };
  };
};
export { _default as default, parseFrom };