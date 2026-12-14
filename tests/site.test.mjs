import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { App, StatusPage } from "../js/page.js";
import { APIS, TIERS } from "../js/registry.js";
import { SiteActions } from "../site-actions.js";
import { registerActions as registerBridge } from "../bridge/bridge-actions.js";

const at = "2026-12-14T12:00:00.000Z";
const status = {
  checkedAt: at,
  results: [
    { id: "apisetu-pan", status: "locked", detail: "HTTP 401", healthy: true },
    { id: "cowin-public", status: "broken", detail: "HTTP 503", healthy: false },
    { id: "gst-dev", status: "unreachable", detail: "ECONNRESET", healthy: false },
  ],
};
const history = {
  "apisetu-pan": [{ at, status: "locked" }, { at, status: "unreachable" }],
  "cowin-public": [{ at, status: "broken" }],
};
App.page = new StatusPage(status, history);

test("registry ids are unique and every service has a known tier and an https URL", () => {
  assert.equal(new Set(APIS.map((a) => a.id)).size, APIS.length);
  for (const a of APIS) {
    assert.ok(TIERS[a.tier], a.id);
    assert.ok(a.url.startsWith("https://"), a.id);
  }
});

test("overview lists what didn't answer, and services never checked count as not answering", () => {
  const o = App.page.getOverview();
  assert.equal(o.total, APIS.length);
  assert.equal(o.answering, 1);
  assert.ok(o.notAnswering.some((d) => d.id === "cowin-public" && d.detail === "HTTP 503"));
});

test("one service: access steps and how often it answered", () => {
  const s = App.page.getService("apisetu-pan");
  assert.equal(s.statusText, "Answering, needs credentials");
  assert.equal(s.answeredInRuns, "1 of 2");
  assert.match(s.access.how, /KYC/);
  assert.equal(App.page.getService("nope").ok, false);
});

test("listing a tier, and refusing an unknown one", () => {
  const t = App.page.listByTier("B-Partner");
  assert.ok(t.services.some((s) => s.id === "gst-dev"));
  assert.match(App.page.listByTier("X").reason, /Tiers: P-Open/);
});

test("actions match the manifest, all read-only, and call the page's own methods", async () => {
  const manifest = JSON.parse(readFileSync(new URL("../agent-manifest.json", import.meta.url)));
  const defs = [];
  SiteActions.registerActions({ register: (d) => defs.push(d) });
  assert.deepEqual(defs.map((d) => d.name).sort(), [...manifest.actions.agentTools].sort());
  for (const d of defs) {
    assert.equal(d.effect, "read");
    assert.ok(!JSON.stringify(d.inputSchema).includes("TODO") && !d.description.includes("TODO"));
  }
  const svc = defs.find((d) => d.name === "get_service");
  assert.deepEqual(svc.inputSchema.properties.id.enum, APIS.map((a) => a.id));
  assert.equal((await svc.execute({ id: "cowin-public" })).detail, "HTTP 503");
});

test("bridge shares the same four reads with every site", () => {
  const defs = [];
  registerBridge({ register: (d) => defs.push(d) });
  assert.deepEqual(defs.map((d) => d.name), ["get_overview", "get_service", "list_tier", "explain_tiers"]);
  for (const d of defs) {
    assert.equal(d.availability, "bridge");
    assert.deepEqual(d.callerOrigins, ["*"]);
  }
});

test("the published network builds and checks clean", () => {
  const skill = process.env.AGENTIFY_SKILL_DIR;
  if (!skill) return;  // set it to the agentify-website skill folder to run this check
  const out = execFileSync("node", [skill + "/scripts/build_network.mjs", "sarkari_api_status.hocon", "--manifest", "agent-manifest.json", "--check"],
    { cwd: new URL("..", import.meta.url), encoding: "utf8" });
  assert.doesNotMatch(out, /ERROR/);
});
