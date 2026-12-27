/**
 * Keys for the submission limits. Values that identify a person (IP, email,
 * domain) are normalised first, so trivial respellings share one counter, and
 * hashed, so plugin storage never holds them in clear text for this purpose.
 */

/** Domains that ignore dots in the local part. */
const GMAIL_DOMAINS: ReadonlySet<string> = new Set(["gmail.com", "googlemail.com"]);

/** One spelling per domain: no trailing dot, international names in ASCII. */
export function domainKey(domain: string): string {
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
export function emailKey(email: string): { key: string; domain: string } {
  const v = email.trim().toLowerCase();
  const at = v.lastIndexOf("@");
  if (at <= 0 || at === v.length - 1) return { key: v, domain: "" };
  let local = v.slice(0, at);
  let domain = domainKey(v.slice(at + 1));
  const plus = local.indexOf("+");
  if (plus > 0) local = local.slice(0, plus);
  if (GMAIL_DOMAINS.has(domain)) {
    local = local.replace(/\./g, "");
    domain = "gmail.com";
  }
  return { key: `${local}@${domain}`, domain };
}

/**
 * The IP to count by. One line usually holds a whole IPv6 /64, so IPv6 is
 * rounded to it. IPv4, IPv4 embedded in IPv6 and unknown shapes are kept.
 */
export function ipKey(ip: string): string {
  const v = ip.trim().toLowerCase();
  if (!v.includes(":")) return v;
  const tail = v.slice(v.lastIndexOf(":") + 1);
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(tail)) return tail;
  const [head, rest] = v.split("%")[0]!.split("::", 2) as [string, string | undefined];
  const left = head ? head.split(":") : [];
  const right = rest ? rest.split(":") : [];
  const groups =
    rest === undefined
      ? left
      : [...left, ...Array<string>(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right];
  if (groups.length !== 8 || !groups.every((g) => /^[0-9a-f]{1,4}$/.test(g))) return v;
  return `${groups
    .slice(0, 4)
    .map((g) => g.replace(/^0+(?=.)/, ""))
    .join(":")}::/64`;
}

/** First 32 hex digits of the SHA-256. */
export async function hashKey(value: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
  return [...digest.slice(0, 16)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
