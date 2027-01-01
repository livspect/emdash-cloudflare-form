import { env } from "cloudflare:workers";
import { n as parseFrom, r as getLocale, t as createFormPlugin } from "./form-c6a23ec2.mjs";
// src/sandbox-entry.ts
const DEFAULT_BINDING = "EMAIL";
const KV_BINDING = "settings:bindingName";
/** parseFrom の結果を binding が受け付ける形（文字列 or name 必須オブジェクト）に変換する（テスト用に export） */
function toSendAddress(parsed, fallbackName) {
	const name = parsed.name ?? fallbackName?.trim();
	return name ? {
		email: parsed.email,
		name
	} : parsed.email;
}
function getBinding(name) {
	const binding = env[name];
	if (!binding || typeof binding.send !== "function") throw new Error(`Cloudflare Email Sending binding "${name}" not found on env. Add { "send_email": [{ "name": "${name}" }] } to wrangler config and run the plugin in-process (plugins:, not sandboxed:).`);
	return binding;
}
async function bindingName(ctx) {
	const v = await ctx.kv.get(KV_BINDING);
	return typeof v === "string" && v ? v : DEFAULT_BINDING;
}
var sandbox_entry_default = createFormPlugin({
	settingsFields: async (ctx, lang) => {
		const name = await bindingName(ctx);
		return [{
			type: "text_input",
			action_id: "bindingName",
			label: getLocale(lang).admin.bindingNameLabel,
			placeholder: DEFAULT_BINDING,
			initial_value: name === DEFAULT_BINDING ? "" : name
		}];
	},
	saveSettings: async (ctx, values) => {
		const name = typeof values.bindingName === "string" ? values.bindingName.trim() : "";
		if (name) await ctx.kv.set(KV_BINDING, name);
		else await ctx.kv.delete(KV_BINDING);
	},
	open: async (ctx) => {
		const binding = getBinding(await bindingName(ctx));
		return async ({ to, from, replyTo, subject, html, text }) => {
			await binding.send({
				to,
				from: toSendAddress(from),
				replyTo,
				subject,
				html,
				text
			});
		};
	}
});
export { sandbox_entry_default as default, parseFrom, toSendAddress };
