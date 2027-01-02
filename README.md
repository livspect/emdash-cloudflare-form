# @livspect/emdash-cloudflare-form

EmDash CMS plugin (standard format): a **contact / inquiry form backend** with
**Cloudflare Turnstile** spam protection and **branded HTML email** notifications
delivered through the native [Cloudflare Email Sending](https://developers.cloudflare.com/email-service/)
Workers binding — **no API token, no SMTP, no external SaaS.**

Companion to [`@livspect/emdash-cloudflare-email`](https://github.com/livspect/emdash-cloudflare-email):
that plugin delivers EmDash's own system email; this one owns a public
form-submission endpoint and sends its own branded notifications.

## Features

- **Cloudflare Turnstile** verification (`siteverify`) on every submission.
- **Branded HTML email** to the site owner + an **auto-reply** to the submitter.
  - Configurable **org name, logo, brand colour, footer** — no code edits.
  - **Custom templates** — design your own email HTML from the admin UI with
    a mustache-style syntax (see [Custom templates](#custom-templates)).
- **Flexible fields** — define the form fields (name/label/type/required) from
  the admin UI as JSON. New fields automatically appear in the email.
- **Submission storage** — every submission is saved and viewable in the admin.
- **Bilingual (English / Japanese)** — a single **Language** setting switches
  both the admin UI and the customer-facing output (default field labels,
  email subjects, confirmation message, and the email template text). Defaults
  to English; strings live in `src/i18n.ts`.
- Delivery via the host Worker's `send_email` binding — no API keys.
- Optional, all off by default (1.2.0+): **submission limits**, **document
  requests**, auto-replies **without the submitted text**, and **automatic
  deletion** of old submissions (see [Optional features](#optional-features)).

## Requirements

- EmDash **1.8.0+** within 1.x (see [Compatibility](#compatibility)), hosted on **Cloudflare Workers**. Sites on older EmDash stay on `1.0.x`.
- A `send_email` binding in `wrangler.jsonc`:
  ```jsonc
  { "send_email": [{ "name": "EMAIL" }] }
  ```
- The From domain onboarded to Cloudflare Email Sending
  (`wrangler email sending enable yourdomain.com`).
- A [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/) widget
  (site key + secret key).

## Compatibility

From 1.0.0 the package follows semantic versioning: breaking changes only
land in a new major version, so `^1.0.0` picks up every 1.x fix and feature.

| Plugin | EmDash (`peerDependencies`) | Tested on |
|---|---|---|
| 1.1.x – 1.3.x | `>=1.8.0 <2.0.0` | 1.8.0 (typecheck / tests / build) |
| 1.0.x | `>=0.19.0 <2.0.0` | 0.27.0, 1.4.0 (published on npm as `@livspect/emdash-cloudflare-form`) |
| 0.7.x | `>=0.19.0 <2.0.0` | 0.27.0, 1.4.0 (GitHub install only) |
| 0.6.x | `>=0.19.0` | 0.27.0 |

The `<2.0.0` cap is deliberate: EmDash 2.x is untested, so a major bump on the
host surfaces as a peer warning instead of a silent break.

The Turnstile secret falls back to the Worker's `TURNSTILE_SECRET_KEY` binding
when the admin setting is blank (since 0.6.2).

### Upgrading the host to EmDash 1.x

The plugin's API surface is unchanged between EmDash 0.27 and 1.x, so no
plugin configuration changes are needed:

1. Update `emdash` (and this plugin, to 0.7.0+) in the site.
2. Keep the registration as-is — `plugins: [cloudflareForm()]`, not
   `sandboxed:`.
3. Run `emdash migrate` against the site's database before deploying, so the
   host schema matches the new EmDash version.
4. Deploy, then submit a test form and confirm the notification arrives.
   Settings and stored submissions carry over.

## Install

```sh
pnpm add @livspect/emdash-cloudflare-form
```

### Migrating from a GitHub install (0.7.x and earlier)

Up to 0.7.x the plugin was installed straight from GitHub under the unscoped
name `emdash-cloudflare-form`. From 1.0.0 it is published on npm as `@livspect/emdash-cloudflare-form`, and
the plugin locates its sandbox entry by that name, so update every reference:

1. `package.json`: replace the `"emdash-cloudflare-form": "github:livspect/emdash-cloudflare-form#v…"`
   dependency with `"@livspect/emdash-cloudflare-form": "^1.0.0"`. If the package is listed under
   `pnpm.onlyBuiltDependencies`, remove it — the npm tarball ships a built `dist/`.
2. `astro.config.mjs`: import from `@livspect/emdash-cloudflare-form`, and rename any Vite
   `optimizeDeps.include` / `ssr.noExternal` entries to `@livspect/emdash-cloudflare-form` and
   `@livspect/emdash-cloudflare-form/sandbox`.
3. Reinstall and build. Settings and stored data carry over: they are keyed by
   the plugin id (`cf-form`), which has not changed.

## Setup

### 1. Register the plugin in `astro.config.mjs`

```js
import emdash from "emdash/astro";
import cloudflareForm from "@livspect/emdash-cloudflare-form";

export default defineConfig({
  integrations: [
    emdash({
      // Must be `plugins:` (in-process), NOT `sandboxed:` — the plugin needs
      // the host Worker's `send_email` binding, which is not exposed inside an
      // isolate.
      plugins: [cloudflareForm()],
    }),
  ],
});
```

### 2. Configure in the admin UI

Deploy, then open **EmDash admin → Contact Form**:

- **Language** — `English` / `日本語`. Drives the admin UI and the
  customer-facing output (default fields, subjects, confirmation, email text).
- **Org name / Logo URL / Brand colour / Footer** — email branding.
- **Email font** — CSS `font-family` list used throughout the emails
  (e.g. `'Hiragino Mincho ProN','Yu Mincho',serif`). Email clients ignore
  web fonts, so this reorders system-font fallbacks; blank = the default
  Japanese-safe sans stack.
- **From Address** — `Your Co <noreply@yourdomain.com>` (onboarded domain).
- **Notify recipients** — where submissions are sent (comma/newline separated).
- **Turnstile site key + secret key** — a status line above the form shows
  whether the secret is currently configured (secret fields never display
  their stored value). If the secret is left blank here, the plugin falls
  back to the Worker's `TURNSTILE_SECRET_KEY` binding
  (`wrangler secret put TURNSTILE_SECRET_KEY`), so a fresh deploy can accept
  submissions before anyone has signed in to the admin.
- **Auto-reply** toggle + subject.
- **Fields** — JSON array of field definitions (defaults provided).
- **Template** — which HTML design to use:
  - `branded` (default) — solid colour header band + tinted label cells.
  - `custom` — your own design, authored in the two fields below
    (see [Custom templates](#custom-templates)).
- **Custom HTML template / Custom plain-text template** — used when
  Template = Custom. If the HTML field is blank, `branded` is used; if only
  the text field is blank, the default text rendering is used.

### 3. Point your form at the submit endpoint

The form posts JSON (including the Turnstile `token`) to:

```
POST /_emdash/api/plugins/cf-form/submit
```

Response: `{ "ok": true }` on success, or `{ "ok": false, "error": "..." }`
(`turnstile_failed`, `required_fields`, `invalid_email`, `not_configured`,
`send_failed`, and with [submission limits](#submission-limits) `rate_limited`
and `rate_limit_unavailable`).

The public form config (active `language`, Turnstile site key, field
definitions, confirmation message, `documentCategory`,
`documentOptionalFields`) is available at:

```
GET /_emdash/api/plugins/cf-form/config
```

## Optional features

Available from 1.2.0. A site that does not set them keeps working as before.

### Submission limits

Four limits, each off at `0`:

| Setting | Counts |
|---|---|
| Per IP address, short period | Submissions in one window (default 10 minutes) |
| Per IP address per day | IPv6 addresses are counted by /64 |
| Per email address per day | `+tags`, letter case and Gmail dots are ignored |
| Per email domain per day | Common free mail domains are not counted; the list can be replaced |

- They are checked after Turnstile and before anything is stored or sent.
- A submission over a limit gets `{ "ok": false, "error": "rate_limited" }`.
- If the submission cannot be counted, it is refused with
  `rate_limit_unavailable` instead of being let through.
- "Per day" is a calendar day in UTC. Set **Time zone for daily limits** to
  move the boundary (540 for Japan).
- The list of free mail domains replaces the built-in one, so include every
  service that should stay uncounted.
- Counters store hashes instead of the address, domain or IP. The hashes are
  not anonymous: an IP address can be found again by trying all of them.
  Expired counters are removed as new submissions arrive, and all of them when
  the limits are turned off.
- The IP comes from `cf-connecting-ip`. If another Worker forwards requests to
  this one, make sure that header still arrives; without it, every visitor
  shares one counter.

### Auto-reply without the submitted text

The auto-reply goes to an address nobody has verified. With **Leave the
submitted text out of the auto-reply**, it contains no name, field value or
message, so the form cannot be used to deliver someone's text to a third party.
Custom templates receive empty values too.

### Document requests

One option of the select field can answer with a link to a document instead of
the usual auto-reply:

- **Document request option** — the option, exactly as in the field definitions.
- **Document URL** — `https://` only.
- **Fields optional for document requests** — required fields that may be blank
  when this option is chosen.
- Subject, heading, text and button label have defaults per language.

The auto-reply must be on, and the field definitions must have an email field.
Custom templates must show `{{docUrl}}` themselves. The document email never
contains the submitted text.

### Automatic deletion

**Delete submissions after (days)** deletes older submissions once a day, up to
1,000 per run. EmDash runs the task only if the host Worker handles cron
triggers. Add both:

```jsonc
// wrangler.jsonc
{ "triggers": { "crons": ["* * * * *"] } }
```

```ts
// the Worker entry
import handler, { createScheduledHandler } from "@emdash-cms/cloudflare/worker";

export default { fetch: handler.fetch, scheduled: createScheduledHandler() };
```

The settings page shows the last run and warns when there was none for two days.
Turning it on or lowering the period also deletes submissions that are already
stored, at the next run (18:17 UTC); this cannot be undone.

## Custom templates

Selecting the `custom` template renders the admin-authored HTML through a
small mustache-style engine. One template covers both emails — branch on
`{{#isNotify}}` / `{{#isAutoreply}}` where they differ.

Syntax:

| Token | Meaning |
|---|---|
| `{{name}}` | Variable, HTML-escaped (not escaped in the text template) |
| `{{{name}}}` | Variable, raw — for the prebuilt HTML parts |
| `{{#key}}…{{/key}}` | Loop over an array, or render-if-truthy |
| `{{^key}}…{{/key}}` | Render-if-falsy |

Substituted values are inserted exactly once and never re-parsed, so
submitted form data containing `{{…}}` cannot inject template code. A section
cannot nest another section with the same key.

Variables:

| Variable | Content |
|---|---|
| `{{orgName}}` `{{logoUrl}}` `{{brandColor}}` `{{footer}}` `{{siteUrl}}` | Branding settings |
| `{{{footerHtml}}}` | Footer with newlines converted to `<br>` (lines pre-escaped — insert raw) |
| `{{fontFamily}}` | The **Email font** setting (or the default stack) |
| `{{heading}}` | Locale heading for the current email kind |
| `{{greeting}}` | Localized greeting line (empty without a submitter name) |
| `{{category}}` `{{submitterName}}` `{{message}}` | Submission-derived fields |
| `{{field.<name>}}` | Any submitted value by field name (e.g. `{{field.email}}`) |
| `{{#pairs}}{{label}} {{value}}{{/pairs}}` | Loop over non-empty fields (message excluded) |
| `{{isNotify}}` / `{{isAutoreply}}` | Email-kind flags for `{{#…}}` branches |
| `{{isDocument}}` `{{docUrl}}` `{{docButtonLabel}}` `{{{docBodyHtml}}}` | Document reply (also an auto-reply); empty in other emails |
| `{{preheader}}` `{{htmlLang}}` `{{autoFooterNote}}` `{{inquiryContentLabel}}` `{{{autoreplyBodyHtml}}}` | Locale strings |
| `{{{rows}}}` | Prebuilt field table rows (branded style) |
| `{{{messageBox}}}` | Prebuilt message box (empty when no message) |

Minimal example:

```html
<body style="font-family:{{fontFamily}};">
  <h1>{{heading}}</h1>
  {{#isAutoreply}}<p>{{greeting}}</p><p>{{{autoreplyBodyHtml}}}</p>{{/isAutoreply}}
  <table>{{#pairs}}<tr><td>{{label}}</td><td>{{value}}</td></tr>{{/pairs}}</table>
  {{#message}}<h2>{{inquiryContentLabel}}</h2><p>{{message}}</p>{{/message}}
  <p>{{footer}} — {{orgName}}</p>
</body>
```

## How it works

1. `submit` verifies the Turnstile token, validates fields, stores the
   submission, then sends the owner notification (required) and the submitter
   auto-reply (best-effort) via `env.EMAIL.send` (`src/sandbox-entry.ts`).
2. Email HTML/text is rendered by the selected template in `src/templates.ts`.
3. Settings live in the plugin KV; submissions and limit counters in plugin
   storage.

## Other email services

Since 1.3.0 the form is separate from the email service. A package that sends
through another one can build the same form with its own transport:

```ts
import { createFormPlugin } from "@livspect/emdash-cloudflare-form/core";

export default createFormPlugin({ open: async (ctx) => async (mail) => { /* send */ } });
```

`src/transport.ts` describes the options. Sites that use this plugin as it is
need no change. Exports of `/core` may change in a minor version.

## Releasing

1. Bump `version` in `package.json` and in the descriptor in `src/index.ts`.
2. Rebuild and commit `dist/` (`pnpm build`); it stays committed so GitHub
   installs keep working. Dependencies are managed with pnpm (the version in
   `packageManager`); commit `pnpm-lock.yaml`.
3. Merge to `main`, then push a `vX.Y.Z` tag. The `Publish to npm` workflow
   checks the tag against `package.json`, rebuilds, verifies `dist/` and
   publishes with npm trusted publishing.

## License

MIT © Yushi Matsui
