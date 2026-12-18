// Turns one probe result into a status. Shared by the probe script and the tests.
//
// result: { status, finalUrl, body, error } where error is set when no HTTP
// answer came back (DNS, TLS, timeout).

export const STATUSES = {
  up: "Answering",
  locked: "Answering, needs credentials",
  rate_limited: "Answering, rate limited",
  moved: "Moved or gone",
  broken: "Server error",
  unreachable: "No answer",
};

const KEY_WORDS = /api[ -]?key|unauthori[sz]ed|forbidden|access token|authentication|not authorized|invalid key|x-api-key|authorization/i;

export function classify(spec, result) {
  if (result.error) return { status: "unreachable", detail: result.error };
  const code = result.status;
  const body = (result.body || "").slice(0, 2000);
  if (code === 429 || /rate limit/i.test(body)) return { status: "rate_limited", detail: `HTTP ${code}` };
  if (code === 401 || code === 403 || (spec.gated && code >= 400 && code < 500 && KEY_WORDS.test(body))) {
    return { status: "locked", detail: `HTTP ${code}` };
  }
  if (code === 404 || code === 410) return { status: "moved", detail: `HTTP ${code}` };
  if (code >= 500) return { status: "broken", detail: `HTTP ${code}` };
  if (code >= 200 && code < 300) {
    const startHost = new URL(spec.url).hostname;
    const endHost = result.finalUrl ? new URL(result.finalUrl).hostname : startHost;
    if (endHost !== startHost && !endHost.endsWith(".gov.in") && !endHost.endsWith(".nic.in")) {
      return { status: "moved", detail: `now redirects to ${endHost}` };
    }
    if (spec.gated && KEY_WORDS.test(body)) return { status: "locked", detail: `HTTP ${code}, asks for a key` };
    if (spec.kind === "api" && !looksLikeData(body)) return { status: "broken", detail: `HTTP ${code} but not data` };
    return { status: "up", detail: `HTTP ${code}` };
  }
  return { status: "broken", detail: `HTTP ${code}` };
}

function looksLikeData(body) {
  const t = body.trim();
  return t.startsWith("{") || t.startsWith("[") || t.startsWith("<?xml");
}

// Whether this result is what a working service of this kind should give.
// A gated API that refuses you is working.
export function healthy(spec, status) {
  if (spec.gated) return status === "locked" || status === "up";
  return status === "up" || status === "rate_limited";
}
