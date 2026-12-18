import assert from "node:assert/strict";
import { test } from "node:test";
import { classify, healthy } from "../js/classify.js";

const portal = { kind: "portal", url: "https://apisetu.gov.in/" };
const open = { kind: "api", url: "https://api.data.gov.in/resource/x" };
const gated = { kind: "api", gated: true, url: "https://apisetu.gov.in/certificate/v3/pan/pancr" };

test("a portal page that loads is up", () => {
  assert.equal(classify(portal, { status: 200, finalUrl: "https://apisetu.gov.in/", body: "<html>" }).status, "up");
});

test("an open API that returns HTML instead of data is broken", () => {
  assert.equal(classify(open, { status: 200, body: "<html>maintenance</html>" }).status, "broken");
  assert.equal(classify(open, { status: 200, body: '{"records":[]}' }).status, "up");
});

test("a locked door counts as working for a gated API", () => {
  const r = classify(gated, { status: 401, body: "" });
  assert.equal(r.status, "locked");
  assert.equal(healthy(gated, r.status), true);
  assert.equal(healthy(open, "locked"), false);
});

test("data.gov.in's 400 for a missing key reads as locked", () => {
  const spec = { ...gated, url: "https://api.data.gov.in/resource/x?format=json" };
  assert.equal(classify(spec, { status: 400, body: '{"error": "Authorization field missing"}' }).status, "locked");
});

test("rate limits are told apart from outages, even with a 200", () => {
  assert.equal(classify(open, { status: 429, body: "" }).status, "rate_limited");
  assert.equal(classify(open, { status: 200, body: '{"error": "Rate limit exceeded"}' }).status, "rate_limited");
  assert.equal(healthy(open, "rate_limited"), true);
});

test("404s, server errors and network failures", () => {
  assert.equal(classify(portal, { status: 404, body: "" }).status, "moved");
  assert.equal(classify(portal, { status: 503, body: "" }).status, "broken");
  assert.deepEqual(classify(portal, { error: "ECONNRESET" }), { status: "unreachable", detail: "ECONNRESET" });
});

test("a redirect off government domains is a move, one to another gov.in host is not", () => {
  assert.equal(classify(portal, { status: 200, finalUrl: "https://parked-domain.example/", body: "" }).status, "moved");
  assert.equal(classify(portal, { status: 200, finalUrl: "https://www.digitalindia.gov.in/", body: "" }).status, "up");
});
