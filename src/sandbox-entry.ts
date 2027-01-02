/**
 * Sandbox entrypoint for emdash-cloudflare-form: the contact form
 * (`src/form.ts`) sending through the host Worker's Cloudflare Email Sending
 * binding.
 *
 * The host Worker must declare a `send_email` binding (default name `EMAIL`);
 * the plugin must run in-process (`plugins:`), not `sandboxed:`, so the
 * binding is in scope.
 */

import type { PluginContext, SandboxedPlugin } from "emdash/plugin";
import { env as cfEnv } from "cloudflare:workers";
import { createFormPlugin, parseFrom } from "./form.js";
import { getLocale } from "./i18n.js";
import type { FormTransport, FromAddress } from "./transport.js";

export { parseFrom };

const DEFAULT_BINDING = "EMAIL";
const KV_BINDING = "settings:bindingName";

/**
 * Cloudflare Email Sending の宛先型。workers-types の EmailAddress は
 * name が**必須**なので、表示名が無い場合はオブジェクトではなく
 * プレーンな文字列（メールアドレスのみ）を渡すこと。
 * {email} だけのオブジェクトを渡すと
 * "Incorrect type for the 'name' field on 'EmailAddress'" で送信が失敗する。
 */
type EmailAddress = { email: string; name: string };
type SendEmailBinding = {
  send(message: {
    to: string | EmailAddress | (string | EmailAddress)[];
    from: string | EmailAddress;
    replyTo?: string | EmailAddress;
    subject: string;
    html?: string;
    text?: string;
  }): Promise<unknown>;
};

/** parseFrom の結果を binding が受け付ける形（文字列 or name 必須オブジェクト）に変換する（テスト用に export） */
export function toSendAddress(parsed: FromAddress, fallbackName?: string): string | EmailAddress {
  const name = parsed.name ?? fallbackName?.trim();
  return name ? { email: parsed.email, name } : parsed.email;
}

function getBinding(name: string): SendEmailBinding {
  const env = cfEnv as unknown as Record<string, unknown>;
  const binding = env[name] as SendEmailBinding | undefined;
  if (!binding || typeof binding.send !== "function") {
    throw new Error(
      `Cloudflare Email Sending binding "${name}" not found on env. Add { "send_email": [{ "name": "${name}" }] } to wrangler config and run the plugin in-process (plugins:, not sandboxed:).`,
    );
  }
  return binding;
}

async function bindingName(ctx: PluginContext): Promise<string> {
  const v = await ctx.kv.get<string>(KV_BINDING);
  return typeof v === "string" && v ? v : DEFAULT_BINDING;
}

const transport: FormTransport = {
  settingsFields: async (ctx, lang) => {
    const name = await bindingName(ctx);
    return [
      { type: "text_input", action_id: "bindingName", label: getLocale(lang).admin.bindingNameLabel, placeholder: DEFAULT_BINDING, initial_value: name === DEFAULT_BINDING ? "" : name },
    ];
  },
  saveSettings: async (ctx, values) => {
    const name = typeof values.bindingName === "string" ? values.bindingName.trim() : "";
    if (name) await ctx.kv.set(KV_BINDING, name);
    else await ctx.kv.delete(KV_BINDING);
  },
  open: async (ctx) => {
    const binding = getBinding(await bindingName(ctx));
    return async ({ to, from, replyTo, subject, html, text }) => {
      // 宛先は文字列（配列）が許容される。オブジェクトで渡す場合は name が必須になるため
      // 表示名を持たない宛先はプレーンな文字列のまま渡す
      await binding.send({ to, from: toSendAddress(from), replyTo, subject, html, text });
    };
  },
};

export default createFormPlugin(transport) satisfies SandboxedPlugin;
