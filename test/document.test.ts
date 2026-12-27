import { afterEach, describe, expect, it, vi } from "vitest";
import { FIELDS, setup } from "./fake-context";

afterEach(() => vi.unstubAllGlobals());

const URL_OK = "https://example.com/brochure.pdf";
const DOC = { docCategoryValue: "Brochure", docUrl: URL_OK, docOptionalFields: "subject, message" };
const TYPED = ["Visitor", "Hello subject", "Hello message", "Question", "Brochure"];

describe("auto-reply without the submitted text", () => {
  it("leaves out everything the submitter typed, and still notifies the owner in full", async () => {
    const s = setup({ autoreplyOmitInput: "1" });
    expect((await s.submit()).ok).toBe(true);
    const [notify, reply] = s.send.mock.calls.map((c) => c[0]);
    for (const word of TYPED.slice(0, 4)) {
      expect(notify!.html).toContain(word);
      expect(reply!.html).not.toContain(word);
      expect(reply!.text).not.toContain(word);
      expect(reply!.subject).not.toContain(word);
    }
    expect(reply!.html).not.toContain("details below");
  });

  it("gives a custom template nothing to print either", async () => {
    const s = setup({
      autoreplyOmitInput: "1",
      template: "custom",
      customHtml:
        "{{#isAutoreply}}[{{field.message}}{{message}}{{greeting}}{{category}}{{{rows}}}{{{messageBox}}}{{#pairs}}{{value}}{{/pairs}}]{{/isAutoreply}}",
    });
    await s.submit();
    expect(s.send.mock.calls[1]![0].html).toBe("[]");
  });
});

describe("document requests", () => {
  it("answers with the link and never with the submitted text", async () => {
    const s = setup(DOC);
    expect((await s.submit({ type: "Brochure" })).ok).toBe(true);
    const reply = s.send.mock.calls[1]![0];
    expect(reply.html).toContain(`href="${URL_OK}"`);
    expect(reply.text).toContain(URL_OK);
    expect(reply.subject).toBe("The document you requested");
    for (const word of TYPED) expect(reply.html + reply.text).not.toContain(word);
  });

  it("relaxes only the listed fields, only for the document option", async () => {
    const s = setup(DOC);
    const blank = { subject: "", message: "" };
    expect((await s.submit({ type: "Brochure", ...blank })).ok).toBe(true);
    expect(await s.submit({ type: "Question", ...blank })).toMatchObject({ error: "required_fields", field: "subject" });
    expect(await s.submit({ type: "Brochure", name: "" })).toMatchObject({ error: "required_fields", field: "name" });
  });

  it("always needs an address to send the document to", async () => {
    const s = setup({ ...DOC, docOptionalFields: "email" });
    expect(await s.submit({ type: "Brochure", email: "" })).toMatchObject({ error: "required_fields", field: "email" });
  });

  it("sends the usual reply for the other options", async () => {
    const s = setup(DOC);
    await s.submit();
    expect(s.send.mock.calls[1]![0].html).not.toContain(URL_OK);
    expect(s.send.mock.calls[1]![0].html).toContain("Hello message");
  });

  it.each(["", "http://example.com/a.pdf", "javascript:alert(1)", "https://user:pw@example.com/a.pdf", "/a.pdf"])(
    "refuses a request while the stored URL is %j",
    async (docUrl) => {
      const s = setup({ ...DOC, docUrl });
      expect(await s.submit({ type: "Brochure" })).toEqual({ ok: false, error: "not_configured" });
      expect(s.submissions.rows.size).toBe(0);
      expect(s.send).not.toHaveBeenCalled();
      expect((await s.submit()).ok).toBe(true);
    },
  );

  it("escapes the configured text and exposes it to custom templates", async () => {
    const s = setup({
      ...DOC,
      docBody: "a <b>\nc",
      docButtonLabel: "Open & read",
      template: "custom",
      customHtml: "{{#isDocument}}{{heading}}|{{{docBodyHtml}}}|{{docUrl}}|{{docButtonLabel}}{{/isDocument}}",
    });
    await s.submit({ type: "Brochure" });
    expect(s.send.mock.calls[1]![0].html).toBe(
      `The document you requested|a &lt;b&gt;<br>c|${URL_OK}|Open &amp; read`,
    );
    expect(s.send.mock.calls[0]![0].html).toBe("");
  });

  it("tells the site which option it is", async () => {
    expect(await setup(DOC).config()).toMatchObject({
      documentCategory: "Brochure",
      documentOptionalFields: ["subject", "message"],
    });
    expect(await setup().config()).toMatchObject({ documentCategory: "", documentOptionalFields: [] });
  });

  it.each([
    ["the auto-reply is off", { autoresponder: false }],
    ["the URL is not https", { docUrl: "http://example.com/a.pdf" }],
    ["the option does not exist", { docCategoryValue: "Brochures" }],
    ["the URL only works after repair", { docUrl: "https:example.com/a.pdf" }],
    ["the URL contains a space", { docUrl: "https://example.com/my file.pdf" }],
    ["the URL holds a user name", { docUrl: "https://user@example.com/a.pdf" }],
    ["an optional field does not exist", { docOptionalFields: "subjcet" }],
    ["the email field is made optional", { docOptionalFields: "subject,email" }],
    ["no field takes an address", { fields: JSON.stringify(FIELDS.filter((f) => f.type !== "email")) }],
    ["the custom HTML has no place for the link", { template: "custom", customHtml: "<p>{{heading}}</p>" }],
    ["the custom text has no place for the link", { template: "custom", customHtml: "{{docUrl}}", customText: "{{heading}}" }],
  ])("refuses to save when %s", async (_case, over) => {
    const s = setup();
    const before = new Map(s.kv);
    expect((await s.save({ ...DOC, ...over })).toast.type).toBe("error");
    expect(s.kv).toEqual(before);
  });

  it("saves a valid document setting", async () => {
    const s = setup();
    expect((await s.save(DOC)).toast.type).toBe("success");
    expect(s.kv.get("settings:docUrl")).toBe(URL_OK);
  });

  it("saves it with custom templates that show the link", async () => {
    const s = setup();
    const over = { template: "custom", customHtml: '<a href="{{docUrl}}">{{docButtonLabel}}</a>', customText: "{{docUrl}}" };
    expect((await s.save({ ...DOC, ...over })).toast.type).toBe("success");
  });

  it("ignores a custom text that is never sent because there is no custom HTML", async () => {
    const s = setup();
    expect((await s.save({ ...DOC, template: "custom", customText: "{{heading}}" })).toast.type).toBe("success");
  });
});
