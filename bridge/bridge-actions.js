// Reads shared with other agent sites. Status data is what the public page
// shows, so every site may read it.
import { StatusPage } from "../js/page.js";
import { SiteActions } from "../site-actions.js";

const EVERY_SITE = ["*"];
let shared = null;

async function page() {
  if (!shared) {
    const base = new URL("../", import.meta.url);
    const [status, history] = await Promise.all([
      fetch(new URL("data/status.json", base)).then((r) => r.json()),
      fetch(new URL("data/history.json", base)).then((r) => r.json()),
    ]);
    shared = new StatusPage(status, history);
  }
  return shared;
}

export function registerActions(actions) {
  for (const a of SiteActions.definitions()) {
    const method = { get_overview: "getOverview", get_service: "getService", list_tier: "listByTier", explain_tiers: "explainTiers" }[a.name];
    actions.register({
      ...a,
      availability: "bridge",
      callerOrigins: EVERY_SITE,
      execute: async (args) => {
        const p = await page();
        return a.name === "get_service" ? p.getService(args.id) : a.name === "list_tier" ? p.listByTier(args.tier) : p[method]();
      },
    });
  }
}
