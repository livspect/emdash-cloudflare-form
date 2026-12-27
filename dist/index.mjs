// src/index.ts
function cloudflareForm() {
	return {
		id: "cf-form",
		version: "1.1.0",
		format: "standard",
		entrypoint: "@livspect/emdash-cloudflare-form/sandbox",
		adminPages: [{
			path: "/settings",
			label: "Contact Form",
			icon: "mail"
		}, {
			path: "/submissions",
			label: "Form Submissions",
			icon: "inbox"
		}],
		storage: {
			submissions: { indexes: ["createdAt"] },
			limits: { indexes: ["expiresAt"] }
		}
	};
}
export { cloudflareForm, cloudflareForm as default };
