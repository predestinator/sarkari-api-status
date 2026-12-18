// Calls every service in js/registry.js once and records what came back.
//
//   node scripts/probe.mjs
//
// Writes data/status.json (latest) and data/history.json (last 60 runs per
// service). Run it from a machine in India: some of these sites refuse
// foreign addresses, and the page would show them as down.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { APIS } from "../js/registry.js";
import { classify, healthy } from "../js/classify.js";

const DATA = new URL("../data/", import.meta.url);
const KEEP = 60;

async function probe(spec) {
  const started = Date.now();
  try {
    const res = await fetch(spec.url, {
      redirect: "follow",
      signal: AbortSignal.timeout(20000),
      headers: { "User-Agent": "sarkari-api-status/0.1 (public status page; one request per service per run)" },
    });
    const body = (await res.text()).slice(0, 4000);
    return { status: res.status, finalUrl: res.url, body, ms: Date.now() - started };
  } catch (e) {
    const cause = e.cause?.code || e.cause?.message || e.name;
    return { error: String(cause), ms: Date.now() - started };
  }
}

const checkedAt = new Date().toISOString();
const results = await Promise.all(APIS.map(async (spec) => {
  const r = await probe(spec);
  const c = classify(spec, r);
  return { id: spec.id, status: c.status, detail: c.detail, healthy: healthy(spec, c.status), ms: r.ms };
}));

await mkdir(DATA, { recursive: true });
let history = {};
try {
  history = JSON.parse(await readFile(new URL("history.json", DATA), "utf8"));
} catch {}
for (const r of results) {
  history[r.id] = [...(history[r.id] || []), { at: checkedAt, status: r.status }].slice(-KEEP);
}
await writeFile(new URL("status.json", DATA), JSON.stringify({ checkedAt, results }, null, 1));
await writeFile(new URL("history.json", DATA), JSON.stringify(history));
for (const r of results) console.log(r.healthy ? "ok " : "-- ", r.id.padEnd(18), r.status.padEnd(13), r.detail, r.ms + "ms");
