import LZString from "lz-string";

/** Compact payload stored inside the invite URL (?i=CODE). */
export interface InvitePayload {
  v: 1;
  a: string; // asker / creator name
  p?: string; // partner name (optional prefill)
  q: { t: string; h?: string }[]; // questions (text + optional hint)
}

/** Encode a payload into a short, URL-safe code. */
export function encodeInvite(payload: InvitePayload): string {
  return LZString.compressToEncodedURIComponent(JSON.stringify(payload));
}

/** Decode a code back into a payload, or null if invalid. */
export function decodeInvite(code: string): InvitePayload | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(code.trim());
    if (!json) return null;
    const data = JSON.parse(json) as InvitePayload;
    if (
      !data ||
      data.v !== 1 ||
      typeof data.a !== "string" ||
      !Array.isArray(data.q) ||
      data.q.length === 0 ||
      !data.q.every((x) => x && typeof x.t === "string" && x.t.trim())
    ) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

/** Full shareable invite URL for the current deployment. */
export function makeInviteUrl(payload: InvitePayload): string {
  const { origin, pathname } = window.location;
  return `${origin}${pathname}?i=${encodeInvite(payload)}`;
}
