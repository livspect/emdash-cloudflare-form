import { env } from "cloudflare:workers";
// src/i18n.ts
/** Supported languages, in the order shown in the settings dropdown. */
const LANGS = ["en", "ja"];
function isLang(v) {
	return v === "en" || v === "ja";
}
function normalizeLang(v) {
	return isLang(v) ? v : "en";
}
const LOCALES = {
	en: {
		admin: {
			languageOptionLabel: "English",
			languageFieldLabel: "Language",
			settingsTitle: "Contact Form Settings",
			settingsIntro: "Blocks spam with Cloudflare Turnstile and sends branded HTML email via Cloudflare Email Sending (the send_email binding). The sending domain must already be onboarded to Email Sending.",
			saveButton: "Save",
			orgNameLabel: "Organization name",
			orgNamePlaceholder: "Shown in the email header and footer",
			logoUrlLabel: "Logo image URL",
			logoUrlPlaceholder: "https://example.com/icon.png — PNG, absolute URL",
			brandColorLabel: "Brand color",
			brandColorPlaceholder: "#1675b9",
			fontFamilyLabel: "Email font",
			fontFamilyPlaceholder: "CSS font-family list, e.g. 'Hiragino Mincho ProN','Yu Mincho',serif — email clients only use device fonts (web fonts are ignored). Blank = default sans stack",
			footerLabel: "Footer",
			footerPlaceholder: "Address, tel, etc. — line breaks allowed",
			siteUrlLabel: "Site URL",
			siteUrlPlaceholder: "Shown as a link in the footer",
			fromAddressLabel: "From address",
			fromAddressPlaceholder: "Acme Inc. <noreply@example.com>",
			toEmailsLabel: "Notification recipients",
			toEmailsPlaceholder: "Comma or newline separated; multiple allowed",
			bindingNameLabel: "send_email binding name",
			turnstileSiteKeyLabel: "Turnstile site key",
			turnstileSiteKeyPlaceholder: "Public key",
			turnstileSecretLabel: "Turnstile secret key",
			turnstileSecretPlaceholder: "Leave blank to keep the current value",
			notifySubjectLabel: "Notification subject",
			notifySubjectPlaceholder: "Supports {type} and {name} placeholders",
			autoresponderLabel: "Send an auto-reply to the submitter",
			autoresponderSubjectLabel: "Auto-reply subject",
			templateLabel: "Email template",
			templateBrandedOption: "Branded",
			templateCustomOption: "Custom (designed below)",
			customHtmlLabel: "Custom HTML template",
			customHtmlPlaceholder: "Used when Template = Custom. Tokens: {{orgName}} {{heading}} {{greeting}} {{message}} {{field.<name>}} / loop {{#pairs}}{{label}} {{value}}{{/pairs}} / branch {{#isNotify}}…{{/isNotify}} {{#isAutoreply}}…{{/isAutoreply}} / prebuilt parts {{{rows}}} {{{messageBox}}}. Full reference in the README.",
			customTextLabel: "Custom plain-text template",
			customTextPlaceholder: "Optional — same tokens, no HTML escaping. Blank = the default text version.",
			confirmMessageLabel: "Confirmation message",
			confirmMessagePlaceholder: "Optional — shown after a successful submission",
			fieldsLabel: "Field definitions",
			fieldsPlaceholder: "JSON array — leave blank for the defaults",
			toastSaved: "Settings saved.",
			toastSaveFailed: "Failed to save.",
			toastInvalidFrom: "From must be in the form name@domain or Name <name@domain>.",
			toastInvalidFields: "Field definitions are not valid JSON.",
			toastInvalidFont: "Email font must be a CSS font-family list (the characters <>\"{};\\ are not allowed).",
			toastInvalidNumber: (label, min, max) => `${label} must be a whole number from ${min} to ${max}.`,
			toastDocNeedsAutoreply: "Turn on the auto-reply to send documents.",
			toastInvalidDocUrl: "Document URL must be an https:// address without a user name, up to 2000 characters.",
			toastDocUnknownCategory: "Document request option must match an option of the select field.",
			toastDocUnknownField: "Fields optional for document requests must be names from the field definitions, except the email field.",
			toastDocNeedsEmail: "Document requests need an email field in the field definitions.",
			toastDocNeedsTemplateLink: "Add {{docUrl}} to the custom templates to send documents.",
			toastInvalidDomains: "Domains without a domain limit must be domain names such as example.com, one per line.",
			toastNoCron: "Automatic deletion is not available because this site cannot run scheduled tasks.",
			omitInputLabel: "Leave the submitted text out of the auto-reply",
			limitIpPerWindowLabel: "Limit per IP address (short period, 0 = off)",
			limitIpWindowMinutesLabel: "Length of the short period (minutes)",
			limitIpPerDayLabel: "Limit per IP address per day (0 = off)",
			limitEmailPerDayLabel: "Limit per email address per day (0 = off)",
			limitDomainPerDayLabel: "Limit per email domain per day (0 = off)",
			limitFreeMailDomainsLabel: "Domains without a domain limit",
			limitFreeMailDomainsPlaceholder: "One per line. Replaces the built-in list. Blank = common free mail services",
			limitUtcOffsetMinutesLabel: "Time zone for daily limits (minutes from UTC, Japan = 540)",
			docCategoryValueLabel: "Document request option",
			docCategoryValuePlaceholder: "The select option that requests a document. Blank = off",
			docUrlLabel: "Document URL",
			docUrlPlaceholder: "https://example.com/brochure.pdf",
			docSubjectLabel: "Document email subject",
			docHeadingLabel: "Document email heading",
			docBodyLabel: "Document email text",
			docButtonLabelLabel: "Document email button",
			docOptionalFieldsLabel: "Fields optional for document requests",
			docOptionalFieldsPlaceholder: "Field names, comma separated",
			retentionDaysLabel: "Delete submissions after (days, 0 = keep)",
			retentionLastRun: (at) => `Automatic deletion last ran at ${at}.`,
			retentionNotRun: "Automatic deletion has not run yet. It runs once a day.",
			retentionStaleTitle: "Automatic deletion is not running",
			retentionStaleBody: "No run in the last two days. Check the cron trigger, the scheduled() handler and the logs of the Worker.",
			turnstileStatusSet: "Turnstile secret key: configured.",
			turnstileStatusMissing: "Turnstile secret key: not configured — submissions are rejected until it is set.",
			turnstileStatusMissingEnv: "Turnstile secret key: not configured — set TURNSTILE_SECRET_KEY as a Worker secret. Submissions are rejected until then.",
			submissionsTitle: "Form Submissions",
			colReceivedAt: "Received at",
			colCategory: "Category",
			colName: "Name",
			colEmail: "Email",
			colNotification: "Notification",
			colAutoreply: "Auto-reply",
			resultSent: "Sent",
			resultFailed: "Failed",
			resultNone: "None"
		},
		email: {
			htmlLang: "en",
			autoFooterNote: "This email was sent automatically from the contact form.",
			notifyHeading: "New inquiry",
			autoreplyHeading: "Thank you for your inquiry",
			inquiryContentLabel: "Message",
			greeting: (name) => `Dear ${name},`,
			notifySubLabel: (category, name) => name ? `${category} / ${name}` : category,
			autoreplyBodyHtml: "Thank you for contacting us. We have received your inquiry with the details below. A member of our team will get back to you <strong>within 2 business days</strong>.",
			autoreplyBodyText: [
				"Thank you for contacting us.",
				"We have received your inquiry with the details below. A member of our team will get back to you within 2 business days.",
				""
			],
			autoreplyBodyHtmlNoInput: "Thank you for contacting us. We have received your inquiry. A member of our team will get back to you <strong>within 2 business days</strong>.",
			autoreplyBodyTextNoInput: ["Thank you for contacting us.", "We have received your inquiry. A member of our team will get back to you within 2 business days."],
			notifyIntroText: "A new inquiry has been received.",
			preheaderNew: "New inquiry",
			preheaderReceived: "We have received your inquiry"
		},
		defaults: {
			orgName: "Contact",
			notifySubject: "[Inquiry] {type} / {name}",
			autoresponderSubject: "We have received your inquiry",
			docSubject: "The document you requested",
			docHeading: "The document you requested",
			docBody: "Thank you for your request.\nYou can open the document below.",
			docButtonLabel: "Open the document",
			categoryFallback: "Inquiry",
			fields: [
				{
					name: "type",
					label: "Inquiry type",
					type: "select",
					options: [
						"Construction request / Quote",
						"Careers",
						"Partnership inquiry",
						"Press / Media",
						"Other"
					]
				},
				{
					name: "name",
					label: "Name",
					type: "text",
					required: true
				},
				{
					name: "kana",
					label: "Name (phonetic)",
					type: "text"
				},
				{
					name: "company",
					label: "Company / Organization",
					type: "text"
				},
				{
					name: "email",
					label: "Email",
					type: "email",
					required: true
				},
				{
					name: "tel",
					label: "Phone",
					type: "tel"
				},
				{
					name: "message",
					label: "Message",
					type: "textarea",
					required: true
				}
			]
		}
	},
	ja: {
		admin: {
			languageOptionLabel: "日本語",
			languageFieldLabel: "言語",
			settingsTitle: "お問い合わせフォーム設定",
			settingsIntro: "Cloudflare Turnstile でスパムを防ぎ、Cloudflare Email Sending（send_email バインディング）でブランドHTMLメールを通知します。送信ドメインは Email Sending に onboard 済みである必要があります。",
			saveButton: "保存",
			orgNameLabel: "組織名",
			orgNamePlaceholder: "メールのヘッダ・フッタに表示されます",
			logoUrlLabel: "ロゴ画像URL",
			logoUrlPlaceholder: "https://example.com/icon.png ・PNG推奨・絶対URL",
			brandColorLabel: "ブランドカラー",
			brandColorPlaceholder: "#1675b9",
			fontFamilyLabel: "メールフォント",
			fontFamilyPlaceholder: "CSSのfont-family形式。例: 'Hiragino Mincho ProN','Yu Mincho',serif ・メールでは端末フォントのみ有効（Webフォント不可）。空欄で既定のゴシック",
			footerLabel: "フッタ",
			footerPlaceholder: "住所・TEL など。改行できます",
			siteUrlLabel: "サイトURL",
			siteUrlPlaceholder: "フッタにリンクとして表示されます",
			fromAddressLabel: "差出人 From",
			fromAddressPlaceholder: "有限会社○○ <noreply@example.com>",
			toEmailsLabel: "通知先メール",
			toEmailsPlaceholder: "カンマまたは改行区切りで複数指定できます",
			bindingNameLabel: "send_email バインディング名",
			turnstileSiteKeyLabel: "Turnstile サイトキー",
			turnstileSiteKeyPlaceholder: "公開キー",
			turnstileSecretLabel: "Turnstile シークレットキー",
			turnstileSecretPlaceholder: "空欄のままにすると現在の値を維持します",
			notifySubjectLabel: "通知メール件名",
			notifySubjectPlaceholder: "{type} {name} を差し込めます",
			autoresponderLabel: "送信者へ自動返信を送る",
			autoresponderSubjectLabel: "自動返信の件名",
			templateLabel: "メールテンプレート",
			templateBrandedOption: "Branded",
			templateCustomOption: "カスタム（下で自由に設計）",
			customHtmlLabel: "カスタムHTMLテンプレート",
			customHtmlPlaceholder: "テンプレートで「カスタム」選択時に使用。トークン: {{orgName}} {{heading}} {{greeting}} {{message}} {{field.<name>}} ／ ループ {{#pairs}}{{label}} {{value}}{{/pairs}} ／ 分岐 {{#isNotify}}…{{/isNotify}} {{#isAutoreply}}…{{/isAutoreply}} ／ 既製パーツ {{{rows}}} {{{messageBox}}}。詳細はREADME参照。",
			customTextLabel: "カスタムテキストテンプレート",
			customTextPlaceholder: "任意。同じトークンが使えます（HTMLエスケープなし）。空欄なら既定のテキスト版を使用。",
			confirmMessageLabel: "送信完了メッセージ",
			confirmMessagePlaceholder: "任意。送信成功後に表示されます",
			fieldsLabel: "フィールド定義",
			fieldsPlaceholder: "JSON配列。空欄で既定値を使用します",
			toastSaved: "設定を保存しました",
			toastSaveFailed: "保存に失敗しました",
			toastInvalidFrom: "From は name@domain か Name <name@domain> 形式で入力してください",
			toastInvalidFields: "フィールド定義が不正なJSONです",
			toastInvalidFont: "メールフォントは CSS の font-family 形式で入力してください（<>\"{};\\ は使用できません）",
			toastInvalidNumber: (label, min, max) => `${label}は${min}から${max}までの整数で入力してください`,
			toastDocNeedsAutoreply: "資料を送るには、自動返信をオンにしてください",
			toastInvalidDocUrl: "資料のURLは、https:// で始まる2000字までのアドレスを入力してください。ユーザー名は入れられません",
			toastDocUnknownCategory: "資料請求の選択肢は、選択式の項目にある選択肢を入力してください",
			toastDocUnknownField: "資料請求で任意にする項目は、フィールド定義にある名前を入力してください。メールアドレスの項目は任意にできません",
			toastDocNeedsEmail: "資料を送るには、フィールド定義にメールアドレスの項目が必要です",
			toastDocNeedsTemplateLink: "資料を送るには、カスタムテンプレートに {{docUrl}} を入れてください",
			toastInvalidDomains: "ドメインの上限を使わないドメインは、example.com の形で1行に1つ入力してください",
			toastNoCron: "このサイトでは定期処理を使えないため、自動削除を設定できません",
			omitInputLabel: "自動返信に、入力された内容を載せない",
			limitIpPerWindowLabel: "同じIPアドレスの上限（短い時間、0でオフ）",
			limitIpWindowMinutesLabel: "短い時間の長さ（分）",
			limitIpPerDayLabel: "同じIPアドレスの1日の上限（0でオフ）",
			limitEmailPerDayLabel: "同じメールアドレスの1日の上限（0でオフ）",
			limitDomainPerDayLabel: "同じドメインの1日の上限（0でオフ）",
			limitFreeMailDomainsLabel: "ドメインの上限を使わないドメイン",
			limitFreeMailDomainsPlaceholder: "1行に1つ。入力すると既定の一覧と置き換え。空欄で主なフリーメール",
			limitUtcOffsetMinutesLabel: "1日の区切りの時差（UTCとの差、分。日本は540）",
			docCategoryValueLabel: "資料請求の選択肢",
			docCategoryValuePlaceholder: "資料請求とする選択肢。空欄でオフ",
			docUrlLabel: "資料のURL",
			docUrlPlaceholder: "https://example.com/brochure.pdf",
			docSubjectLabel: "資料メールの件名",
			docHeadingLabel: "資料メールの見出し",
			docBodyLabel: "資料メールの本文",
			docButtonLabelLabel: "資料メールのボタン",
			docOptionalFieldsLabel: "資料請求で任意にする項目",
			docOptionalFieldsPlaceholder: "項目の名前。カンマ区切り",
			retentionDaysLabel: "お問い合わせの保存日数（0で削除しない）",
			retentionLastRun: (at) => `自動削除の最終実行: ${at}`,
			retentionNotRun: "自動削除はまだ実行されていません。1日に1回実行します。",
			retentionStaleTitle: "自動削除が動いていません",
			retentionStaleBody: "2日以上、実行の記録がありません。Workerのcronの設定、scheduled()、ログを確認してください。",
			turnstileStatusSet: "Turnstile シークレットキー: 設定済み",
			turnstileStatusMissing: "Turnstile シークレットキー: 未設定 — 設定するまでフォーム送信は受け付けられません",
			turnstileStatusMissingEnv: "Turnstileのシークレットキーが未設定です。Workerのシークレット「TURNSTILE_SECRET_KEY」に設定するまで、お問い合わせフォームから送信できません。",
			submissionsTitle: "お問い合わせ送信履歴",
			colReceivedAt: "受信日時",
			colCategory: "種別",
			colName: "お名前",
			colEmail: "メール",
			colNotification: "通知",
			colAutoreply: "自動返信",
			resultSent: "送信済",
			resultFailed: "送信失敗",
			resultNone: "なし"
		},
		email: {
			htmlLang: "ja",
			autoFooterNote: "このメールはお問い合わせフォームから自動送信されています。",
			notifyHeading: "新しいお問い合わせ",
			autoreplyHeading: "お問い合わせありがとうございます",
			inquiryContentLabel: "お問い合わせ内容",
			greeting: (name) => `${name} 様`,
			notifySubLabel: (category, name) => name ? `${category} ／ ${name} 様` : category,
			autoreplyBodyHtml: "このたびはお問い合わせいただき、誠にありがとうございます。以下の内容で受け付けいたしました。担当者より<strong>2営業日以内</strong>にご返信いたします。",
			autoreplyBodyText: [
				"このたびはお問い合わせいただき、誠にありがとうございます。",
				"以下の内容で受け付けいたしました。担当者より2営業日以内にご返信いたします。",
				""
			],
			autoreplyBodyHtmlNoInput: "このたびはお問い合わせいただき、誠にありがとうございます。お問い合わせを受け付けいたしました。担当者より<strong>2営業日以内</strong>にご返信いたします。",
			autoreplyBodyTextNoInput: ["このたびはお問い合わせいただき、誠にありがとうございます。", "お問い合わせを受け付けいたしました。担当者より2営業日以内にご返信いたします。"],
			notifyIntroText: "新しいお問い合わせがありました。",
			preheaderNew: "新しいお問い合わせ",
			preheaderReceived: "お問い合わせを受け付けました"
		},
		defaults: {
			orgName: "お問い合わせ",
			notifySubject: "【お問い合わせ】{type} / {name} 様",
			autoresponderSubject: "お問い合わせを受け付けました",
			docSubject: "資料をお送りします",
			docHeading: "資料をお送りします",
			docBody: "資料をご請求いただき、ありがとうございます。\n下記より資料をご覧いただけます。",
			docButtonLabel: "資料を開く",
			categoryFallback: "お問い合わせ",
			fields: [
				{
					name: "type",
					label: "お問い合わせ種別",
					type: "select",
					options: [
						"施工のご依頼・お見積り",
						"採用について",
						"協力会社のご相談",
						"取材・メディア",
						"その他"
					]
				},
				{
					name: "name",
					label: "お名前",
					type: "text",
					required: true
				},
				{
					name: "kana",
					label: "フリガナ",
					type: "text"
				},
				{
					name: "company",
					label: "会社名・所属",
					type: "text"
				},
				{
					name: "email",
					label: "メールアドレス",
					type: "email",
					required: true
				},
				{
					name: "tel",
					label: "電話番号",
					type: "tel"
				},
				{
					name: "message",
					label: "お問い合わせ内容",
					type: "textarea",
					required: true
				}
			]
		}
	}
};
function getLocale(lang) {
	return LOCALES[lang];
}
/** Returns a fresh copy of the default field set for the given language. */
function defaultFields(lang) {
	return LOCALES[lang].defaults.fields.map((f) => ({
		...f,
		options: f.options ? [...f.options] : void 0
	}));
}
/**
* The font stack actually embedded into inline styles. The setting is
* validated on save, but strip style-breaking characters here too so a
* value written to KV by other means cannot escape the attribute.
*/
function fontOf(brand) {
	return brand.fontFamily?.replace(/[<>"{};\\]/g, "").trim() || "'Hiragino Sans','Hiragino Kaku Gothic ProN','Yu Gothic',Meiryo,'Segoe UI',sans-serif";
}
function escapeHtml(s) {
	return s.replace(/[&<>"']/g, (c) => ({
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		"\"": "&quot;",
		"'": "&#39;"
	})[c]);
}
function shell(lang, brand, preheader, inner) {
	const loc = getLocale(lang);
	const accent = brand.brandColor || "#1675b9";
	const font = fontOf(brand);
	const logo = brand.logoUrl ? `<img src="${escapeHtml(brand.logoUrl)}" width="34" height="34" alt="" style="display:inline-block;vertical-align:middle;border:0;border-radius:6px;background:#ffffff;" />` : "";
	const footer = [
		(brand.footer || "").split("\n").map((l) => escapeHtml(l)).join("<br>"),
		brand.siteUrl ? `<a href="${escapeHtml(brand.siteUrl)}" style="color:${accent};text-decoration:none;">${escapeHtml(brand.siteUrl.replace(/^https?:\/\//, ""))}</a>` : "",
		escapeHtml(loc.email.autoFooterNote)
	].filter(Boolean).join("<br>");
	return `<!doctype html><html lang="${escapeHtml(loc.email.htmlLang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f1f5f9;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#f1f5f9;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:24px 0;">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:600px;background:#ffffff;border:1px solid #e2e8f0;border-radius:4px;overflow:hidden;">
<tr><td style="background:${accent};padding:18px 28px;">
${logo}<span style="display:inline-block;vertical-align:middle;margin-left:${logo ? "12px" : "0"};color:#ffffff;font-family:${font};font-size:16px;font-weight:bold;letter-spacing:.04em;">${escapeHtml(brand.orgName)}</span>
</td></tr>
${inner}
<tr><td style="padding:18px 28px;background:#f8fafc;border-top:1px solid #e2e8f0;color:#64748b;font-family:${font};font-size:12px;line-height:1.8;">
${footer}
</td></tr>
</table>
</td></tr></table></body></html>`;
}
function rowsHtml(brand, pairs) {
	const accent = brand.brandColor || "#1675b9";
	const font = fontOf(brand);
	return pairs.filter((p) => p.value).map((p) => `<tr>
<td style="padding:10px 14px;background:#eef6fd;color:${accent};font-family:${font};font-size:12px;font-weight:bold;white-space:nowrap;vertical-align:top;border-bottom:1px solid #e2e8f0;">${escapeHtml(p.label)}</td>
<td style="padding:10px 14px;color:#1e293b;font-family:${font};font-size:14px;line-height:1.7;border-bottom:1px solid #e2e8f0;word-break:break-all;">${escapeHtml(p.value)}</td>
</tr>`).join("");
}
function messageBox(font, message) {
	return `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:4px;padding:16px;font-family:${font};font-size:14px;line-height:1.9;color:#1e293b;white-space:pre-wrap;">${escapeHtml(message)}</div>`;
}
/** Auto-reply paragraph as HTML: the document text, or the locale text. */
function autoreplyHtml(input) {
	const t = getLocale(input.lang).email;
	if (input.document) return input.document.body.split("\n").map((l) => escapeHtml(l)).join("<br>");
	return input.omitInput ? t.autoreplyBodyHtmlNoInput : t.autoreplyBodyHtml;
}
function headingOf(input) {
	const t = getLocale(input.lang).email;
	if (input.kind === "notify") return t.notifyHeading;
	return input.document?.heading ?? t.autoreplyHeading;
}
function documentButton(accent, font, doc) {
	return `<p style="margin:0 0 18px;"><a href="${escapeHtml(doc.url)}" style="display:inline-block;padding:12px 28px;background:${accent};border-radius:4px;color:#ffffff;font-family:${font};font-size:14px;font-weight:bold;text-decoration:none;">${escapeHtml(doc.buttonLabel)}</a></p>`;
}
/** The default branded design. */
const branded = (input) => {
	const loc = getLocale(input.lang);
	const accent = input.brand.brandColor || "#1675b9";
	const font = fontOf(input.brand);
	const sub = input.category ? escapeHtml(loc.email.notifySubLabel(input.category, input.submitterName ?? "")) : "";
	let inner;
	if (input.kind === "notify") inner = `<tr><td style="padding:28px;">
<h1 style="margin:0 0 4px;font-family:${font};font-size:18px;color:#0f172a;">${escapeHtml(loc.email.notifyHeading)}</h1>
${sub ? `<p style="margin:0 0 20px;font-family:${font};font-size:13px;color:#64748b;">${sub}</p>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-collapse:collapse;">${rowsHtml(input.brand, input.pairs)}</table>
${input.message ? `<p style="margin:22px 0 6px;font-family:${font};font-size:13px;font-weight:bold;color:${accent};">${escapeHtml(loc.email.inquiryContentLabel)}</p>${messageBox(font, input.message)}` : ""}
</td></tr>`;
	else inner = `<tr><td style="padding:28px;">
<h1 style="margin:0 0 16px;font-family:${font};font-size:18px;color:#0f172a;">${escapeHtml(headingOf(input))}</h1>
${input.submitterName ? `<p style="margin:0 0 14px;font-family:${font};font-size:14px;line-height:1.9;color:#1e293b;">${escapeHtml(loc.email.greeting(input.submitterName))}</p>` : ""}
<p style="margin:0 0 18px;font-family:${font};font-size:14px;line-height:1.9;color:#1e293b;">${autoreplyHtml(input)}</p>
${input.document ? documentButton(accent, font, input.document) : ""}${input.message ? `<p style="margin:0 0 6px;font-family:${font};font-size:13px;font-weight:bold;color:${accent};">${escapeHtml(loc.email.inquiryContentLabel)}</p>${messageBox(font, input.message)}` : ""}
</td></tr>`;
	const pre = preheaderOf(input);
	return {
		html: shell(input.lang, input.brand, pre, inner),
		text: plainText(input)
	};
};
function preheaderOf(input) {
	const loc = getLocale(input.lang);
	return input.kind === "notify" ? `${input.category ?? ""} ${input.submitterName ?? ""}`.trim() || loc.email.preheaderNew : input.document?.heading ?? loc.email.preheaderReceived;
}
/** Plain-text body shared by all templates (text/plain alternative part). */
function plainText(input) {
	const loc = getLocale(input.lang);
	const textLines = [];
	if (input.kind === "autoreply") {
		if (input.submitterName) textLines.push(loc.email.greeting(input.submitterName), "");
		if (input.document) textLines.push(...input.document.body.split("\n"), "", input.document.url);
		else textLines.push(...input.omitInput ? loc.email.autoreplyBodyTextNoInput : loc.email.autoreplyBodyText);
	} else textLines.push(loc.email.notifyIntroText, "");
	for (const p of input.pairs) if (p.value) textLines.push(`■ ${p.label}: ${p.value}`);
	if (input.message) textLines.push("", `■ ${loc.email.inquiryContentLabel}:`, input.message);
	textLines.push("", "--", input.brand.orgName);
	return textLines.join("\n");
}
function lookupVar(stack, path) {
	for (let i = stack.length - 1; i >= 0; i--) {
		let cur = stack[i];
		for (const part of path.split(".")) if (cur !== null && typeof cur === "object" && part in cur) cur = cur[part];
		else {
			cur = void 0;
			break;
		}
		if (cur !== void 0) return cur;
	}
}
function renderTemplateString(src, stack, escape) {
	let out = "";
	let i = 0;
	while (i < src.length) {
		const open = src.indexOf("{{", i);
		if (open === -1) {
			out += src.slice(i);
			break;
		}
		out += src.slice(i, open);
		if (src.startsWith("{{{", open)) {
			const close = src.indexOf("}}}", open + 3);
			if (close === -1) {
				out += src.slice(open);
				break;
			}
			const v = lookupVar(stack, src.slice(open + 3, close).trim());
			out += v == null ? "" : String(v);
			i = close + 3;
			continue;
		}
		const close = src.indexOf("}}", open + 2);
		if (close === -1) {
			out += src.slice(open);
			break;
		}
		const tag = src.slice(open + 2, close).trim();
		if (tag.startsWith("#") || tag.startsWith("^")) {
			const key = tag.slice(1).trim();
			const endTag = `{{/${key}}}`;
			const end = src.indexOf(endTag, close + 2);
			if (end === -1) {
				i = close + 2;
				continue;
			}
			const inner = src.slice(close + 2, end);
			const v = lookupVar(stack, key);
			const truthy = Array.isArray(v) ? v.length > 0 : Boolean(v);
			if (tag.startsWith("#")) {
				if (Array.isArray(v)) for (const item of v) {
					const scope = item !== null && typeof item === "object" ? item : { ".": item };
					out += renderTemplateString(inner, [...stack, scope], escape);
				}
				else if (truthy) {
					const scope = v !== null && typeof v === "object" ? [...stack, v] : stack;
					out += renderTemplateString(inner, scope, escape);
				}
			} else if (!truthy) out += renderTemplateString(inner, stack, escape);
			i = end + endTag.length;
			continue;
		}
		const v = lookupVar(stack, tag);
		const s = v == null ? "" : String(v);
		out += escape ? escapeHtml(s) : s;
		i = close + 2;
	}
	return out;
}
/** Variables exposed to custom templates — see the README reference table. */
function customVars(input) {
	const loc = getLocale(input.lang);
	const brand = input.brand;
	const font = fontOf(brand);
	return {
		orgName: brand.orgName,
		logoUrl: brand.logoUrl ?? "",
		brandColor: brand.brandColor || "#1675b9",
		fontFamily: font,
		footer: brand.footer ?? "",
		footerHtml: (brand.footer ?? "").split("\n").map((l) => escapeHtml(l)).join("<br>"),
		siteUrl: brand.siteUrl ?? "",
		htmlLang: loc.email.htmlLang,
		autoFooterNote: loc.email.autoFooterNote,
		preheader: preheaderOf(input),
		heading: headingOf(input),
		greeting: input.submitterName ? loc.email.greeting(input.submitterName) : "",
		autoreplyBodyHtml: autoreplyHtml(input),
		inquiryContentLabel: loc.email.inquiryContentLabel,
		category: input.category ?? "",
		submitterName: input.submitterName ?? "",
		message: input.message ?? "",
		isNotify: input.kind === "notify",
		isAutoreply: input.kind === "autoreply",
		isDocument: input.document !== void 0,
		docUrl: input.document?.url ?? "",
		docButtonLabel: input.document?.buttonLabel ?? "",
		docBodyHtml: input.document ? autoreplyHtml(input) : "",
		pairs: input.pairs.filter((p) => p.value),
		field: input.values ?? {},
		rows: rowsHtml(brand, input.pairs),
		messageBox: input.message ? messageBox(font, input.message) : ""
	};
}
const TEMPLATES = { branded };
function renderEmail(templateId, input, custom) {
	if (templateId === "custom" && custom?.html.trim()) {
		const vars = customVars(input);
		return {
			html: renderTemplateString(custom.html, [vars], true),
			text: custom.text?.trim() ? renderTemplateString(custom.text, [vars], false) : plainText(input)
		};
	}
	return (templateId && TEMPLATES[templateId] || branded)(input);
}
// src/datetime.ts
const DEFAULT_ZONE = {
	en: "UTC",
	ja: "Asia/Tokyo"
};
/** The time zone in the general settings of the site. */
async function siteTimeZone() {
	try {
		const { getSiteSetting } = await import("emdash");
		return await getSiteSetting("timezone");
	} catch {
		return;
	}
}
function formatter(lang, timeZone) {
	return new Intl.DateTimeFormat(lang, {
		year: "numeric",
		month: lang === "ja" ? "long" : "short",
		day: "numeric",
		hour: "numeric",
		minute: "2-digit",
		timeZone
	});
}
/** "2027年1月2日 4:57" or "Jan 2, 2027, 4:57 AM"; a time in UTC says so. */
function formatDateTime(iso, lang, timeZone) {
	if (typeof iso !== "string") return "";
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return iso;
	let format;
	try {
		format = formatter(lang, timeZone || DEFAULT_ZONE[lang]);
	} catch {
		format = formatter(lang, DEFAULT_ZONE[lang]);
	}
	const text = format.format(date).replace(/\u202f/g, " ");
	if (format.resolvedOptions().timeZone !== "UTC") return text;
	return lang === "ja" ? `${text}（UTC）` : `${text} UTC`;
}
// src/rate-key.ts
/**
* Keys for the submission limits. Values that identify a person (IP, email,
* domain) are normalised first, so trivial respellings share one counter, and
* hashed, so plugin storage never holds them in clear text for this purpose.
*/
/** Domains that ignore dots in the local part. */
const GMAIL_DOMAINS = /* @__PURE__ */ new Set(["gmail.com", "googlemail.com"]);
/** One spelling per domain: no trailing dot, international names in ASCII. */
function domainKey(domain) {
	const d = domain.replace(/\.+$/, "");
	if (/^[\x00-\x7f]*$/.test(d)) return d;
	try {
		return new URL(`http://${d}`).hostname;
	} catch {
		return d;
	}
}
/**
* The address to count by: lower-cased, without a `+tag`, and without dots for
* Gmail. A value that is not an address is only lower-cased (empty domain).
*/
function emailKey(email) {
	const v = email.trim().toLowerCase();
	const at = v.lastIndexOf("@");
	if (at <= 0 || at === v.length - 1) return {
		key: v,
		domain: ""
	};
	let local = v.slice(0, at);
	let domain = domainKey(v.slice(at + 1));
	const plus = local.indexOf("+");
	if (plus > 0) local = local.slice(0, plus);
	if (GMAIL_DOMAINS.has(domain)) {
		local = local.replace(/\./g, "");
		domain = "gmail.com";
	}
	return {
		key: `${local}@${domain}`,
		domain
	};
}
/**
* The IP to count by. One line usually holds a whole IPv6 /64, so IPv6 is
* rounded to it. IPv4, IPv4 embedded in IPv6 and unknown shapes are kept.
*/
function ipKey(ip) {
	const v = ip.trim().toLowerCase();
	if (!v.includes(":")) return v;
	const tail = v.slice(v.lastIndexOf(":") + 1);
	if (/^\d{1,3}(\.\d{1,3}){3}$/.test(tail)) return tail;
	const [head, rest] = v.split("%")[0].split("::", 2);
	const left = head ? head.split(":") : [];
	const right = rest ? rest.split(":") : [];
	const groups = rest === void 0 ? left : [
		...left,
		...Array(Math.max(0, 8 - left.length - right.length)).fill("0"),
		...right
	];
	if (groups.length !== 8 || !groups.every((g) => /^[0-9a-f]{1,4}$/.test(g))) return v;
	return `${groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":")}::/64`;
}
/** First 32 hex digits of the SHA-256. */
async function hashKey(value) {
	return [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))).slice(0, 16)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
// src/limits.ts
const DEFAULT_FREE_MAIL_DOMAINS = [
	"gmail.com",
	"yahoo.co.jp",
	"ymail.ne.jp",
	"icloud.com",
	"me.com",
	"mac.com",
	"outlook.com",
	"outlook.jp",
	"hotmail.com",
	"hotmail.co.jp",
	"live.jp",
	"docomo.ne.jp",
	"ezweb.ne.jp",
	"au.com",
	"softbank.ne.jp",
	"i.softbank.jp"
];
const MINUTE = 6e4;
const DAY$1 = 1440 * MINUTE;
const PRUNE_BATCH = 20;
const MAX_RETRIES = 2;
function limitsEnabled(c) {
	return c.ipPerWindow > 0 || c.ipPerDay > 0 || c.emailPerDay > 0 || c.domainPerDay > 0;
}
/** Retry only the conflict the storage reports as retryable. */
async function withRetry(run) {
	for (let attempt = 0;; attempt++) try {
		return await run();
	} catch (err) {
		if (err?.code !== "STORAGE_SERIALIZATION_FAILURE" || attempt >= MAX_RETRIES) throw err;
	}
}
/** Count one submission. False when the limit was already reached. */
async function take(limits, id, max, expiresAt) {
	const increment = async () => (await withRetry(() => limits.updateIf(id, {
		where: { count: { lt: max } },
		delta: { count: { inc: 1 } }
	}))).applied;
	if (await increment()) return true;
	const row = {
		count: 1,
		expiresAt
	};
	if ((await withRetry(() => limits.compareAndSet(id, null, row))).applied) return true;
	return increment();
}
/** Delete up to `max` expired counters. */
async function pruneLimits(limits, now, max = PRUNE_BATCH) {
	const { items } = await limits.query({
		where: { expiresAt: { lt: new Date(now).toISOString() } },
		orderBy: { expiresAt: "asc" },
		limit: max
	});
	return items.length > 0 ? limits.deleteMany(items.map((i) => i.id)) : 0;
}
/** Delete every counter, once the limits are turned off. */
async function clearLimits(limits) {
	for (;;) {
		const { items } = await limits.query({ limit: 100 });
		if (items.length === 0 || await limits.deleteMany(items.map((i) => i.id)) === 0) return;
	}
}
/**
* Count this submission against every configured limit. `unavailable` means it
* could not be counted; the caller must not store or send anything then.
*/
async function takeSubmission(ctx, config, input) {
	if (!limitsEnabled(config)) return "allowed";
	const { now } = input;
	try {
		const limits = ctx.storage.limits;
		if (!limits) throw new Error("storage collection \"limits\" is missing");
		const offset = config.utcOffsetMinutes * MINUTE;
		const day = Math.floor((now + offset) / DAY$1);
		const dayEnds = (/* @__PURE__ */ new Date((day + 1) * DAY$1 - offset)).toISOString();
		const windowMs = config.ipWindowMinutes * MINUTE;
		const windowNo = Math.floor(now / windowMs);
		const ip = ipKey(input.ip?.trim() || "unknown");
		const { key: email, domain } = emailKey(input.email);
		const rules = [
			{
				kind: "ipw",
				subject: ip,
				window: windowNo,
				max: config.ipPerWindow,
				expiresAt: new Date((windowNo + 1) * windowMs).toISOString()
			},
			{
				kind: "ipd",
				subject: ip,
				window: day,
				max: config.ipPerDay,
				expiresAt: dayEnds
			},
			{
				kind: "em",
				subject: email,
				window: day,
				max: config.emailPerDay,
				expiresAt: dayEnds
			},
			{
				kind: "dom",
				subject: config.freeMailDomains.has(domain) ? "" : domain,
				window: day,
				max: config.domainPerDay,
				expiresAt: dayEnds
			}
		];
		for (const r of rules) {
			if (r.max <= 0 || r.subject === "") continue;
			if (!await take(limits, `${r.kind}:${await hashKey(`${r.kind}:${r.subject}`)}:${r.window}`, r.max, r.expiresAt)) return "limited";
		}
		return "allowed";
	} catch (err) {
		ctx.log.error("Failed to count the submission against the limits", err);
		return "unavailable";
	}
}
// src/options.ts
/** Number settings: allowed range and the value used when unset. */
const NUMBER_SETTINGS = {
	limitIpPerWindow: {
		min: 0,
		max: 1e5,
		def: 0
	},
	limitIpWindowMinutes: {
		min: 1,
		max: 1440,
		def: 10
	},
	limitIpPerDay: {
		min: 0,
		max: 1e5,
		def: 0
	},
	limitEmailPerDay: {
		min: 0,
		max: 1e5,
		def: 0
	},
	limitDomainPerDay: {
		min: 0,
		max: 1e5,
		def: 0
	},
	limitUtcOffsetMinutes: {
		min: -720,
		max: 840,
		def: 0
	},
	retentionDays: {
		min: 0,
		max: 3650,
		def: 0
	}
};
const NUMBER_SETTING_NAMES = Object.keys(NUMBER_SETTINGS);
const TEXT_SETTING_NAMES = [
	"limitFreeMailDomains",
	"docCategoryValue",
	"docUrl",
	"docSubject",
	"docHeading",
	"docBody",
	"docButtonLabel",
	"docOptionalFields"
];
/**
* Read a number setting. Blank is the default; anything that is not a whole
* number in range is null, so the settings page can refuse it.
*/
function parseNumberSetting(name, value) {
	const { min, max, def } = NUMBER_SETTINGS[name];
	if (value === void 0 || value === null) return def;
	const s = String(value).trim();
	if (s === "") return def;
	if (!/^-?\d{1,6}$/.test(s)) return null;
	const n = Number(s);
	return n >= min && n <= max ? n : null;
}
/** One name per line or comma. */
function splitNames(s) {
	return s.split(/[\n,]/).map((x) => x.trim()).filter((x) => x !== "");
}
/** A bare domain such as `example.com`, as compared with the submitted address. */
function isDomain(value) {
	return /^(?!-)[^\s@/:.]+(\.[^\s@/:.]+)+$/.test(value);
}
/** The document link goes into an email: https only, no credentials. */
function isDocumentUrl(value) {
	if (value.length > 2e3 || !/^https:\/\/[^\s\\/][^\s\\]*$/.test(value)) return false;
	try {
		const u = new URL(value);
		return u.protocol === "https:" && u.username === "" && u.password === "";
	} catch {
		return false;
	}
}
async function loadOptions(ctx) {
	const stored = new Map((await ctx.kv.list("settings:")).map((e) => [e.key, e.value]));
	const text = (name) => {
		const v = stored.get(`settings:${name}`);
		return typeof v === "string" ? v : "";
	};
	const numbers = {};
	for (const name of NUMBER_SETTING_NAMES) {
		const n = parseNumberSetting(name, text(name));
		if (n === null) throw new Error(`Invalid value stored for the "${name}" setting`);
		numbers[name] = n;
	}
	const texts = {};
	for (const name of TEXT_SETTING_NAMES) texts[name] = text(name);
	return {
		numbers,
		texts,
		autoreplyOmitInput: text("autoreplyOmitInput") === "1"
	};
}
function limitConfigOf({ numbers, texts }) {
	const domains = splitNames(texts.limitFreeMailDomains.toLowerCase()).map(domainKey);
	return {
		ipPerWindow: numbers.limitIpPerWindow,
		ipWindowMinutes: numbers.limitIpWindowMinutes,
		ipPerDay: numbers.limitIpPerDay,
		emailPerDay: numbers.limitEmailPerDay,
		domainPerDay: numbers.limitDomainPerDay,
		freeMailDomains: new Set(domains.length > 0 ? domains : DEFAULT_FREE_MAIL_DOMAINS),
		utcOffsetMinutes: numbers.limitUtcOffsetMinutes
	};
}
// src/retention.ts
const PURGE_TASK = "purge";
/** Daily, UTC. */
const PURGE_SCHEDULE = "17 18 * * *";
const STATE_LAST_PURGE = "state:lastPurgeAt";
const STATE_RETENTION_SINCE = "state:retentionSince";
const DAY = 864e5;
const BATCH = 100;
const MAX_BATCHES = 10;
const STALE_AFTER = 2 * DAY;
/** Delete submissions older than `days`, at most 1000 per run. */
async function purgeSubmissions(ctx, days, now) {
	if (!Number.isInteger(days) || days <= 0) return 0;
	const submissions = ctx.storage.submissions;
	const cutoff = (/* @__PURE__ */ new Date(now - days * DAY)).toISOString();
	let deleted = 0;
	for (let i = 0; i < MAX_BATCHES; i++) {
		const { items } = await submissions.query({
			where: { createdAt: { lt: cutoff } },
			orderBy: { createdAt: "asc" },
			limit: BATCH
		});
		if (items.length === 0) break;
		deleted += await submissions.deleteMany(items.map((s) => s.id));
		if (items.length < BATCH) break;
	}
	return deleted;
}
async function runPurge(ctx, days, now) {
	if (days <= 0) return;
	const deleted = await purgeSubmissions(ctx, days, now);
	if (ctx.storage.limits) await pruneLimits(ctx.storage.limits, now, BATCH);
	await ctx.kv.set(STATE_LAST_PURGE, new Date(now).toISOString());
	ctx.log.info(`Deleted ${deleted} submissions older than ${days} days`);
}
/** Whether the task has not run for two days, or since it was turned on. */
function isPurgeStale(lastRun, since, now) {
	const latest = [lastRun, since].map((v) => Date.parse(v)).filter((v) => !Number.isNaN(v));
	return latest.length === 0 || now - Math.max(...latest) > STALE_AFTER;
}
// src/form.ts
const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TURNSTILE_ENV = "TURNSTILE_SECRET_KEY";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const K = {
	language: "settings:language",
	orgName: "settings:orgName",
	logoUrl: "settings:logoUrl",
	brandColor: "settings:brandColor",
	fontFamily: "settings:fontFamily",
	footer: "settings:footer",
	siteUrl: "settings:siteUrl",
	fromAddress: "settings:fromAddress",
	toEmails: "settings:toEmails",
	turnstileSecret: "settings:turnstileSecret",
	turnstileSiteKey: "settings:turnstileSiteKey",
	autoresponder: "settings:autoresponder",
	notifySubject: "settings:notifySubject",
	autoresponderSubject: "settings:autoresponderSubject",
	template: "settings:template",
	customHtml: "settings:customHtml",
	customText: "settings:customText",
	confirmMessage: "settings:confirmMessage",
	fields: "settings:fields"
};
function parseFields(raw, lang) {
	if (!raw.trim()) return defaultFields(lang);
	try {
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed) || parsed.length === 0) return defaultFields(lang);
		return parsed.every((f) => f && typeof f.name === "string" && typeof f.label === "string" && typeof f.type === "string") ? parsed : defaultFields(lang);
	} catch {
		return defaultFields(lang);
	}
}
function clip(v, max) {
	return (v ?? "").toString().trim().slice(0, max);
}
function splitList(s) {
	return s.split(/[\n,]/).map((x) => x.trim()).filter((x) => EMAIL_RE.test(x));
}
/** `addr` または `Name <addr>` を解釈する（テスト用に export） */
function parseFrom(input) {
	const m = input.match(/^\s*(?:(.+?)\s*<\s*([^>]+?)\s*>|([^\s<>]+))\s*$/);
	if (!m) return null;
	const email = (m[2] ?? m[3] ?? "").trim();
	if (!EMAIL_RE.test(email)) return null;
	const name = m[1]?.trim().replace(/^"|"$/g, "");
	return name ? {
		email,
		name
	} : { email };
}
async function getStr(ctx, key, def = "") {
	const v = await ctx.kv.get(key);
	return typeof v === "string" && v.length > 0 ? v : def;
}
/**
* 管理画面の設定を優先し、無ければ Worker の env（wrangler secret）から読む。
*
* Turnstile のシークレットのような値は、管理画面から入れるより
* `wrangler secret put` で置きたい場面がある。とくに初回デプロイ時点では
* まだ管理者アカウントが無く、管理画面に入れないため設定できない。
* env をフォールバックにしておくと、デプロイだけでフォームが動く。
*/
async function getSecret(ctx, key, envKey) {
	const fromSettings = await getStr(ctx, key);
	if (fromSettings) return fromSettings;
	return envSecret(envKey);
}
function envSecret(envKey) {
	const v = env[envKey];
	return typeof v === "string" ? v : "";
}
async function loadConfig(ctx, transport) {
	const lang = normalizeLang(await getStr(ctx, K.language, "en"));
	const loc = getLocale(lang);
	return {
		lang,
		brand: {
			orgName: await getStr(ctx, K.orgName, loc.defaults.orgName),
			logoUrl: await getStr(ctx, K.logoUrl),
			brandColor: await getStr(ctx, K.brandColor, "#1675b9"),
			fontFamily: await getStr(ctx, K.fontFamily),
			footer: await getStr(ctx, K.footer),
			siteUrl: await getStr(ctx, K.siteUrl)
		},
		from: await getStr(ctx, K.fromAddress),
		toEmails: splitList(await getStr(ctx, K.toEmails)),
		turnstileSecret: transport.turnstileSecretOnWorker ? envSecret(TURNSTILE_ENV) || await getStr(ctx, K.turnstileSecret) : await getSecret(ctx, K.turnstileSecret, TURNSTILE_ENV),
		turnstileSiteKey: await getStr(ctx, K.turnstileSiteKey),
		autoresponder: await getStr(ctx, K.autoresponder) === "1",
		notifySubject: await getStr(ctx, K.notifySubject, loc.defaults.notifySubject),
		autoresponderSubject: await getStr(ctx, K.autoresponderSubject, loc.defaults.autoresponderSubject),
		template: await getStr(ctx, K.template, "branded"),
		customHtml: await getStr(ctx, K.customHtml),
		customText: await getStr(ctx, K.customText),
		confirmMessage: await getStr(ctx, K.confirmMessage),
		fields: parseFields(await getStr(ctx, K.fields), lang)
	};
}
async function verifyTurnstile(secret, token, ip) {
	const body = new URLSearchParams();
	body.set("secret", secret);
	body.set("response", token);
	if (ip) body.set("remoteip", ip);
	try {
		const res = await fetch(TURNSTILE_VERIFY_URL, {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body: body.toString()
		});
		if (!res.ok) return false;
		return (await res.json()).success === true;
	} catch {
		return false;
	}
}
function getHeader(req, name) {
	const h = req.headers;
	if (typeof h.get === "function") return h.get(name) ?? void 0;
	return h[name] ?? h[name.toLowerCase()] ?? void 0;
}
async function handleSubmit(transport, routeCtx, ctx) {
	const cfg = await loadConfig(ctx, transport);
	const options = await loadOptions(ctx);
	const loc = getLocale(cfg.lang);
	const parsedFrom = parseFrom(cfg.from || transport.defaultFrom?.() || "");
	if (!cfg.turnstileSecret || !parsedFrom || cfg.toEmails.length === 0 || transport.isConfigured && !transport.isConfigured()) return {
		ok: false,
		error: "not_configured"
	};
	const from = {
		email: parsedFrom.email,
		name: parsedFrom.name ?? cfg.brand.orgName.trim()
	};
	const body = routeCtx.input ?? {};
	const token = clip(body.token ?? body["cf-turnstile-response"], 4e3);
	if (!token) return {
		ok: false,
		error: "turnstile_missing"
	};
	const emailField = cfg.fields.find((f) => f.type === "email");
	const textareaField = cfg.fields.find((f) => f.type === "textarea");
	const selectField = cfg.fields.find((f) => f.type === "select") ?? cfg.fields.find((f) => f.name === "type");
	const nameField = cfg.fields.find((f) => f.name === "name") ?? cfg.fields.find((f) => f.type === "text");
	const { docCategoryValue, docUrl } = options.texts;
	const isDocument = docCategoryValue !== "" && selectField !== void 0 && clip(body[selectField.name], 500) === docCategoryValue;
	if (isDocument && (!cfg.autoresponder || !emailField || !isDocumentUrl(docUrl))) return {
		ok: false,
		error: "not_configured"
	};
	const optionalNames = new Set(isDocument ? splitNames(options.texts.docOptionalFields) : []);
	const values = {};
	for (const f of cfg.fields) {
		const v = clip(body[f.name], f.type === "textarea" ? 5e3 : 500);
		values[f.name] = v;
		if ((isDocument && f === emailField ? true : f.required && !optionalNames.has(f.name)) && !v) return {
			ok: false,
			error: "required_fields",
			field: f.name
		};
		if (f.type === "email" && v && !EMAIL_RE.test(v)) return {
			ok: false,
			error: "invalid_email",
			field: f.name
		};
	}
	const ip = getHeader(routeCtx.request, "cf-connecting-ip");
	if (!await verifyTurnstile(cfg.turnstileSecret, token, ip)) return {
		ok: false,
		error: "turnstile_failed"
	};
	const submitterEmail = emailField ? values[emailField.name] : "";
	const submitterName = nameField ? values[nameField.name] : "";
	const category = selectField ? values[selectField.name] : "";
	const message = textareaField ? values[textareaField.name] : "";
	const pairs = cfg.fields.filter((f) => f.type !== "textarea").map((f) => ({
		label: f.label,
		value: values[f.name] ?? ""
	}));
	const now = Date.now();
	const limitConfig = limitConfigOf(options);
	const taken = await takeSubmission(ctx, limitConfig, {
		ip,
		email: submitterEmail ?? "",
		now
	});
	if (taken !== "allowed") return {
		ok: false,
		error: taken === "limited" ? "rate_limited" : "rate_limit_unavailable"
	};
	if (limitsEnabled(limitConfig)) try {
		await pruneLimits(ctx.storage.limits, now);
	} catch (err) {
		ctx.log.error("Failed to delete expired limit counters", err);
	}
	const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
	const record = {
		values,
		category,
		submitterEmail,
		submitterName,
		createdAt: (/* @__PURE__ */ new Date()).toISOString()
	};
	let stored = false;
	try {
		await ctx.storage.submissions.put(id, record);
		stored = true;
	} catch (err) {
		ctx.log.error("Failed to store submission", err);
	}
	const saveResults = async (results) => {
		if (!transport.recordResults || !stored) return;
		try {
			await ctx.storage.submissions.put(id, {
				...record,
				...results
			});
		} catch (err) {
			ctx.log.error("Failed to store the email results", err);
		}
	};
	const subjectTokens = (s) => s.replace(/\{type\}/g, category || loc.defaults.categoryFallback).replace(/\{name\}/g, submitterName || "");
	const send = await transport.open(ctx);
	try {
		const mail = renderEmail(cfg.template, {
			kind: "notify",
			lang: cfg.lang,
			brand: cfg.brand,
			pairs,
			values,
			message,
			submitterName,
			category
		}, {
			html: cfg.customHtml,
			text: cfg.customText
		});
		await send({
			key: `${id}/notify`,
			to: cfg.toEmails,
			from,
			replyTo: submitterEmail || void 0,
			subject: subjectTokens(cfg.notifySubject),
			html: mail.html,
			text: mail.text
		});
	} catch (err) {
		ctx.log.error("Failed to send notification email", err);
		await saveResults({
			notification: "failed",
			autoreply: "none"
		});
		return {
			ok: false,
			error: "send_failed"
		};
	}
	let autoreply = "none";
	if (cfg.autoresponder && submitterEmail) try {
		const document = isDocument ? {
			url: docUrl,
			heading: options.texts.docHeading || loc.defaults.docHeading,
			body: options.texts.docBody || loc.defaults.docBody,
			buttonLabel: options.texts.docButtonLabel || loc.defaults.docButtonLabel
		} : void 0;
		const content = document || options.autoreplyOmitInput ? {
			pairs: [],
			values: {},
			message: "",
			submitterName: "",
			category: "",
			omitInput: true
		} : {
			pairs,
			values,
			message,
			submitterName,
			category
		};
		const mail = renderEmail(cfg.template, {
			kind: "autoreply",
			lang: cfg.lang,
			brand: cfg.brand,
			...content,
			document
		}, {
			html: cfg.customHtml,
			text: cfg.customText
		});
		await send({
			key: `${id}/autoreply`,
			to: submitterEmail,
			from,
			replyTo: cfg.toEmails[0],
			subject: isDocument ? options.texts.docSubject || loc.defaults.docSubject : cfg.autoresponderSubject,
			html: mail.html,
			text: mail.text
		});
		autoreply = "sent";
	} catch (err) {
		autoreply = "failed";
		ctx.log.error("Failed to send auto-reply", err);
	}
	await saveResults({
		notification: "sent",
		autoreply
	});
	return {
		ok: true,
		message: cfg.confirmMessage || void 0
	};
}
async function handleConfig(transport, ctx) {
	const cfg = await loadConfig(ctx, transport);
	const { texts } = await loadOptions(ctx);
	return {
		language: cfg.lang,
		turnstileSiteKey: cfg.turnstileSiteKey,
		confirmMessage: cfg.confirmMessage,
		fields: cfg.fields,
		documentCategory: texts.docCategoryValue,
		documentOptionalFields: texts.docCategoryValue ? splitNames(texts.docOptionalFields) : []
	};
}
async function retentionStatus(ctx, days, lang) {
	if (days <= 0) return [];
	const t = getLocale(lang).admin;
	const lastRun = await getStr(ctx, STATE_LAST_PURGE);
	if (isPurgeStale(lastRun, await getStr(ctx, "state:retentionSince"), Date.now())) return [{
		type: "banner",
		variant: "alert",
		title: t.retentionStaleTitle,
		description: t.retentionStaleBody
	}];
	if (!lastRun) return [{
		type: "section",
		text: t.retentionNotRun
	}];
	return [{
		type: "section",
		text: t.retentionLastRun(formatDateTime(lastRun, lang, await siteTimeZone()))
	}];
}
async function buildSettingsPage(transport, ctx) {
	const cfg = await loadConfig(ctx, transport);
	const options = await loadOptions(ctx);
	const { admin: t, defaults: d } = getLocale(cfg.lang);
	return { blocks: [
		{
			type: "header",
			text: t.settingsTitle
		},
		{
			type: "section",
			text: transport.intro?.(cfg.lang) ?? t.settingsIntro
		},
		{
			type: "section",
			text: cfg.turnstileSecret ? t.turnstileStatusSet : transport.turnstileSecretOnWorker ? t.turnstileStatusMissingEnv : t.turnstileStatusMissing
		},
		...await transport.status?.(ctx, cfg.lang) ?? [],
		...await retentionStatus(ctx, options.numbers.retentionDays, cfg.lang),
		{
			type: "form",
			submit: {
				label: t.saveButton,
				action_id: "save_settings"
			},
			fields: [
				{
					type: "select",
					action_id: "language",
					label: t.languageFieldLabel,
					initial_value: cfg.lang,
					options: LANGS.map((l) => ({
						value: l,
						label: getLocale(l).admin.languageOptionLabel
					}))
				},
				{
					type: "text_input",
					action_id: "orgName",
					label: t.orgNameLabel,
					placeholder: t.orgNamePlaceholder,
					initial_value: cfg.brand.orgName
				},
				{
					type: "text_input",
					action_id: "logoUrl",
					label: t.logoUrlLabel,
					placeholder: t.logoUrlPlaceholder,
					initial_value: cfg.brand.logoUrl ?? ""
				},
				{
					type: "text_input",
					action_id: "brandColor",
					label: t.brandColorLabel,
					placeholder: t.brandColorPlaceholder,
					initial_value: cfg.brand.brandColor
				},
				{
					type: "text_input",
					action_id: "fontFamily",
					label: t.fontFamilyLabel,
					placeholder: t.fontFamilyPlaceholder,
					initial_value: cfg.brand.fontFamily ?? ""
				},
				{
					type: "text_input",
					action_id: "footer",
					label: t.footerLabel,
					placeholder: t.footerPlaceholder,
					multiline: true,
					initial_value: cfg.brand.footer ?? ""
				},
				{
					type: "text_input",
					action_id: "siteUrl",
					label: t.siteUrlLabel,
					placeholder: t.siteUrlPlaceholder,
					initial_value: cfg.brand.siteUrl ?? ""
				},
				{
					type: "text_input",
					action_id: "fromAddress",
					label: t.fromAddressLabel,
					placeholder: t.fromAddressPlaceholder,
					initial_value: cfg.from,
					required: !transport.defaultFrom?.()
				},
				{
					type: "text_input",
					action_id: "toEmails",
					label: t.toEmailsLabel,
					placeholder: t.toEmailsPlaceholder,
					multiline: true,
					initial_value: cfg.toEmails.join("\n"),
					required: true
				},
				...await transport.settingsFields?.(ctx, cfg.lang) ?? [],
				{
					type: "text_input",
					action_id: "turnstileSiteKey",
					label: t.turnstileSiteKeyLabel,
					placeholder: t.turnstileSiteKeyPlaceholder,
					initial_value: cfg.turnstileSiteKey
				},
				...transport.turnstileSecretOnWorker ? [] : [{
					type: "secret_input",
					action_id: "turnstileSecret",
					label: t.turnstileSecretLabel,
					placeholder: t.turnstileSecretPlaceholder
				}],
				{
					type: "text_input",
					action_id: "notifySubject",
					label: t.notifySubjectLabel,
					placeholder: t.notifySubjectPlaceholder,
					initial_value: cfg.notifySubject
				},
				{
					type: "toggle",
					action_id: "autoresponder",
					label: t.autoresponderLabel,
					initial_value: cfg.autoresponder
				},
				{
					type: "text_input",
					action_id: "autoresponderSubject",
					label: t.autoresponderSubjectLabel,
					initial_value: cfg.autoresponderSubject
				},
				{
					type: "select",
					action_id: "template",
					label: t.templateLabel,
					initial_value: cfg.template === "custom" ? "custom" : "branded",
					options: [{
						value: "branded",
						label: t.templateBrandedOption
					}, {
						value: "custom",
						label: t.templateCustomOption
					}]
				},
				{
					type: "text_input",
					action_id: "customHtml",
					label: t.customHtmlLabel,
					placeholder: t.customHtmlPlaceholder,
					multiline: true,
					initial_value: cfg.customHtml
				},
				{
					type: "text_input",
					action_id: "customText",
					label: t.customTextLabel,
					placeholder: t.customTextPlaceholder,
					multiline: true,
					initial_value: cfg.customText
				},
				{
					type: "text_input",
					action_id: "confirmMessage",
					label: t.confirmMessageLabel,
					placeholder: t.confirmMessagePlaceholder,
					multiline: true,
					initial_value: cfg.confirmMessage
				},
				{
					type: "text_input",
					action_id: "fields",
					label: t.fieldsLabel,
					placeholder: t.fieldsPlaceholder,
					multiline: true,
					initial_value: JSON.stringify(cfg.fields, null, 2)
				},
				{
					type: "toggle",
					action_id: "autoreplyOmitInput",
					label: t.omitInputLabel,
					initial_value: options.autoreplyOmitInput
				},
				{
					type: "number_input",
					action_id: "limitIpPerWindow",
					label: t.limitIpPerWindowLabel,
					initial_value: options.numbers.limitIpPerWindow,
					min: NUMBER_SETTINGS.limitIpPerWindow.min,
					max: NUMBER_SETTINGS.limitIpPerWindow.max
				},
				{
					type: "number_input",
					action_id: "limitIpWindowMinutes",
					label: t.limitIpWindowMinutesLabel,
					initial_value: options.numbers.limitIpWindowMinutes,
					min: NUMBER_SETTINGS.limitIpWindowMinutes.min,
					max: NUMBER_SETTINGS.limitIpWindowMinutes.max
				},
				{
					type: "number_input",
					action_id: "limitIpPerDay",
					label: t.limitIpPerDayLabel,
					initial_value: options.numbers.limitIpPerDay,
					min: NUMBER_SETTINGS.limitIpPerDay.min,
					max: NUMBER_SETTINGS.limitIpPerDay.max
				},
				{
					type: "number_input",
					action_id: "limitEmailPerDay",
					label: t.limitEmailPerDayLabel,
					initial_value: options.numbers.limitEmailPerDay,
					min: NUMBER_SETTINGS.limitEmailPerDay.min,
					max: NUMBER_SETTINGS.limitEmailPerDay.max
				},
				{
					type: "number_input",
					action_id: "limitDomainPerDay",
					label: t.limitDomainPerDayLabel,
					initial_value: options.numbers.limitDomainPerDay,
					min: NUMBER_SETTINGS.limitDomainPerDay.min,
					max: NUMBER_SETTINGS.limitDomainPerDay.max
				},
				{
					type: "text_input",
					action_id: "limitFreeMailDomains",
					label: t.limitFreeMailDomainsLabel,
					placeholder: t.limitFreeMailDomainsPlaceholder,
					multiline: true,
					initial_value: options.texts.limitFreeMailDomains
				},
				{
					type: "number_input",
					action_id: "limitUtcOffsetMinutes",
					label: t.limitUtcOffsetMinutesLabel,
					initial_value: options.numbers.limitUtcOffsetMinutes,
					min: NUMBER_SETTINGS.limitUtcOffsetMinutes.min,
					max: NUMBER_SETTINGS.limitUtcOffsetMinutes.max
				},
				{
					type: "text_input",
					action_id: "docCategoryValue",
					label: t.docCategoryValueLabel,
					placeholder: t.docCategoryValuePlaceholder,
					initial_value: options.texts.docCategoryValue
				},
				{
					type: "text_input",
					action_id: "docUrl",
					label: t.docUrlLabel,
					placeholder: t.docUrlPlaceholder,
					initial_value: options.texts.docUrl
				},
				{
					type: "text_input",
					action_id: "docSubject",
					label: t.docSubjectLabel,
					placeholder: d.docSubject,
					initial_value: options.texts.docSubject
				},
				{
					type: "text_input",
					action_id: "docHeading",
					label: t.docHeadingLabel,
					placeholder: d.docHeading,
					initial_value: options.texts.docHeading
				},
				{
					type: "text_input",
					action_id: "docBody",
					label: t.docBodyLabel,
					placeholder: d.docBody,
					multiline: true,
					initial_value: options.texts.docBody
				},
				{
					type: "text_input",
					action_id: "docButtonLabel",
					label: t.docButtonLabelLabel,
					placeholder: d.docButtonLabel,
					initial_value: options.texts.docButtonLabel
				},
				{
					type: "text_input",
					action_id: "docOptionalFields",
					label: t.docOptionalFieldsLabel,
					placeholder: t.docOptionalFieldsPlaceholder,
					initial_value: options.texts.docOptionalFields
				},
				{
					type: "number_input",
					action_id: "retentionDays",
					label: t.retentionDaysLabel,
					initial_value: options.numbers.retentionDays,
					min: NUMBER_SETTINGS.retentionDays.min,
					max: NUMBER_SETTINGS.retentionDays.max
				}
			]
		}
	] };
}
async function saveSettings(transport, ctx, values) {
	const shownLang = normalizeLang(await getStr(ctx, K.language, "en"));
	if (typeof values.language === "string") await ctx.kv.set(K.language, normalizeLang(values.language));
	const t = getLocale(normalizeLang(await getStr(ctx, K.language, "en"))).admin;
	try {
		const setStr = async (key, v) => {
			const s = typeof v === "string" ? v.trim() : "";
			if (s) await ctx.kv.set(key, s);
			else await ctx.kv.delete(key);
		};
		const blankFromAllowed = Boolean(transport.defaultFrom?.());
		if (typeof values.fromAddress === "string" && !(blankFromAllowed && values.fromAddress.trim() === "") && !parseFrom(values.fromAddress)) return {
			...await buildSettingsPage(transport, ctx),
			toast: {
				message: t.toastInvalidFrom,
				type: "error"
			}
		};
		if (typeof values.fontFamily === "string" && /[<>"{};\\]/.test(values.fontFamily)) return {
			...await buildSettingsPage(transport, ctx),
			toast: {
				message: t.toastInvalidFont,
				type: "error"
			}
		};
		if (typeof values.fields === "string" && values.fields.trim()) try {
			const p = JSON.parse(values.fields);
			if (!Array.isArray(p)) throw new Error("not array");
		} catch {
			return {
				...await buildSettingsPage(transport, ctx),
				toast: {
					message: t.toastInvalidFields,
					type: "error"
				}
			};
		}
		const shown = getLocale(shownLang).defaults;
		const unlessDefault = (v, def) => typeof v === "string" && v.trim() === def ? "" : v;
		const refuse = async (message) => ({
			...await buildSettingsPage(transport, ctx),
			toast: {
				message,
				type: "error"
			}
		});
		const numbers = {};
		for (const name of NUMBER_SETTING_NAMES) {
			const n = parseNumberSetting(name, values[name]);
			const { min, max } = NUMBER_SETTINGS[name];
			if (n === null) return refuse(t.toastInvalidNumber(t[`${name}Label`], min, max));
			numbers[name] = n;
		}
		const textOf = (v) => typeof v === "string" ? v.trim() : "";
		const docCategory = textOf(values.docCategoryValue);
		if (docCategory) {
			const lang = normalizeLang(await getStr(ctx, K.language, "en"));
			const fields = parseFields(textOf(values.fields), lang);
			const select = fields.find((f) => f.type === "select") ?? fields.find((f) => f.name === "type");
			if (values.autoresponder !== true) return refuse(t.toastDocNeedsAutoreply);
			if (!isDocumentUrl(textOf(values.docUrl))) return refuse(t.toastInvalidDocUrl);
			if (!select?.options?.includes(docCategory)) return refuse(t.toastDocUnknownCategory);
			const emailField = fields.find((f) => f.type === "email");
			if (!emailField) return refuse(t.toastDocNeedsEmail);
			if (!splitNames(textOf(values.docOptionalFields)).every((n) => fields.some((f) => f.name === n) && n !== emailField.name)) return refuse(t.toastDocUnknownField);
			const customHtml = textOf(values.customHtml);
			if (values.template === "custom" && customHtml) {
				if (![customHtml, textOf(values.customText)].filter((s) => s !== "").every((s) => s.includes("docUrl"))) return refuse(t.toastDocNeedsTemplateLink);
			}
		}
		if (!splitNames(textOf(values.limitFreeMailDomains)).every(isDomain)) return refuse(t.toastInvalidDomains);
		if (numbers.retentionDays > 0 && !ctx.cron) return refuse(t.toastNoCron);
		const saveNumber = async (name) => {
			const isDefault = numbers[name] === NUMBER_SETTINGS[name].def;
			await setStr(`settings:${name}`, isDefault ? "" : String(numbers[name]));
		};
		for (const name of NUMBER_SETTING_NAMES) if (name !== "retentionDays") await saveNumber(name);
		for (const name of TEXT_SETTING_NAMES) await setStr(`settings:${name}`, values[name]);
		await setStr("settings:autoreplyOmitInput", values.autoreplyOmitInput === true ? "1" : "");
		await setStr(K.orgName, unlessDefault(values.orgName, shown.orgName));
		await setStr(K.logoUrl, values.logoUrl);
		await setStr(K.brandColor, values.brandColor);
		await setStr(K.fontFamily, values.fontFamily);
		await setStr(K.footer, values.footer);
		await setStr(K.siteUrl, values.siteUrl);
		await setStr(K.fromAddress, values.fromAddress);
		await setStr(K.toEmails, values.toEmails);
		await transport.saveSettings?.(ctx, values);
		await setStr(K.turnstileSiteKey, values.turnstileSiteKey);
		await setStr(K.notifySubject, unlessDefault(values.notifySubject, shown.notifySubject));
		await setStr(K.autoresponderSubject, unlessDefault(values.autoresponderSubject, shown.autoresponderSubject));
		await setStr(K.template, values.template);
		await setStr(K.customHtml, values.customHtml);
		await setStr(K.customText, values.customText);
		await setStr(K.confirmMessage, values.confirmMessage);
		await setStr(K.fields, unlessDefault(values.fields, JSON.stringify(defaultFields(shownLang), null, 2)));
		if (values.autoresponder === true) await ctx.kv.set(K.autoresponder, "1");
		else await ctx.kv.delete(K.autoresponder);
		if (!transport.turnstileSecretOnWorker && typeof values.turnstileSecret === "string" && values.turnstileSecret.trim()) await ctx.kv.set(K.turnstileSecret, values.turnstileSecret.trim());
		if (ctx.storage.limits && !limitsEnabled(limitConfigOf(await loadOptions(ctx)))) try {
			await clearLimits(ctx.storage.limits);
		} catch (err) {
			ctx.log.error("Failed to delete the limit counters", err);
		}
		const wasOn = Boolean(await getStr(ctx, STATE_RETENTION_SINCE));
		if (numbers.retentionDays > 0) {
			await ctx.cron.schedule(PURGE_TASK, { schedule: PURGE_SCHEDULE });
			if (!wasOn) await ctx.kv.set(STATE_RETENTION_SINCE, (/* @__PURE__ */ new Date()).toISOString());
		}
		await saveNumber("retentionDays");
		if (numbers.retentionDays === 0 && wasOn) {
			await ctx.cron?.cancel(PURGE_TASK);
			await ctx.kv.delete(STATE_LAST_PURGE);
			await ctx.kv.delete(STATE_RETENTION_SINCE);
		}
		return {
			...await buildSettingsPage(transport, ctx),
			toast: {
				message: t.toastSaved,
				type: "success"
			}
		};
	} catch (err) {
		ctx.log.error("Failed to save contact form settings", err);
		return {
			...await buildSettingsPage(transport, ctx),
			toast: {
				message: t.toastSaveFailed,
				type: "error"
			}
		};
	}
}
async function buildSubmissionsPage(transport, ctx) {
	const cfg = await loadConfig(ctx, transport);
	const t = getLocale(cfg.lang).admin;
	const resultLabel = (v) => v === "sent" ? t.resultSent : v === "failed" ? t.resultFailed : v === "none" ? t.resultNone : "";
	const timeZone = await siteTimeZone();
	let rows = [];
	try {
		rows = ((await ctx.storage.submissions.query({
			orderBy: { createdAt: "desc" },
			limit: 100
		})).items ?? []).map((item) => {
			const d = item.data ?? {};
			return {
				createdAt: formatDateTime(d.createdAt, cfg.lang, timeZone),
				category: d.category ?? "",
				name: d.submitterName ?? "",
				email: d.submitterEmail ?? "",
				...transport.recordResults && {
					notification: resultLabel(d.notification),
					autoreply: resultLabel(d.autoreply)
				}
			};
		});
	} catch (err) {
		ctx.log.error("Failed to load submissions", err);
	}
	return { blocks: [{
		type: "header",
		text: t.submissionsTitle
	}, {
		type: "table",
		blockId: "submissions-table",
		columns: [
			{
				key: "createdAt",
				label: t.colReceivedAt,
				format: "text"
			},
			{
				key: "category",
				label: t.colCategory,
				format: "text"
			},
			{
				key: "name",
				label: t.colName,
				format: "text"
			},
			{
				key: "email",
				label: t.colEmail,
				format: "text"
			},
			...transport.recordResults ? [{
				key: "notification",
				label: t.colNotification,
				format: "text"
			}, {
				key: "autoreply",
				label: t.colAutoreply,
				format: "text"
			}] : []
		],
		rows
	}] };
}
async function handleAdmin(transport, routeCtx, ctx) {
	const it = routeCtx.input;
	if (it.type === "page_load" && it.page === "/submissions") return buildSubmissionsPage(transport, ctx);
	if (it.type === "page_load") return buildSettingsPage(transport, ctx);
	if (it.type === "form_submit" && it.action_id === "save_settings") return saveSettings(transport, ctx, it.values ?? {});
	return { blocks: [] };
}
async function handleCron(event, ctx) {
	if (event.name !== "purge") return;
	await runPurge(ctx, (await loadOptions(ctx)).numbers.retentionDays, Date.now());
}
/** The plugin (hooks and routes) for one email service. */
function createFormPlugin(transport) {
	return {
		hooks: { cron: {
			handler: handleCron,
			timeout: 3e4
		} },
		routes: {
			submit: {
				public: true,
				handler: (routeCtx, ctx) => handleSubmit(transport, routeCtx, ctx)
			},
			config: {
				public: true,
				handler: (_routeCtx, ctx) => handleConfig(transport, ctx)
			},
			admin: { handler: (routeCtx, ctx) => handleAdmin(transport, routeCtx, ctx) }
		}
	};
}
export { getLocale as a, siteTimeZone as i, parseFrom as n, formatDateTime as r, createFormPlugin as t };
