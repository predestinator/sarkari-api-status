// The status page. Every number on the page and every answer the assistant
// gives comes from these methods.
import { APIS, TIERS } from "./registry.js";
import { STATUSES } from "./classify.js";

export class StatusPage {
  constructor(status, history) {
    this.checkedAt = status.checkedAt;
    this.byId = new Map(status.results.map((r) => [r.id, r]));
    this.history = history;
  }

  row(spec) {
    const r = this.byId.get(spec.id);
    const runs = this.history[spec.id] || [];
    const upRuns = runs.filter((h) => this.isHealthy(spec, h.status)).length;
    return {
      id: spec.id,
      name: spec.name,
      owner: spec.owner,
      tier: spec.tier,
      tierLabel: TIERS[spec.tier].label,
      kind: spec.kind,
      url: spec.url,
      status: r ? r.status : "unknown",
      statusText: r ? STATUSES[r.status] : "Not checked yet",
      detail: r ? r.detail : "",
      healthy: r ? r.healthy : false,
      answeredInRuns: `${upRuns} of ${runs.length}`,
    };
  }

  isHealthy(spec, status) {
    if (spec.gated) return status === "locked" || status === "up";
    return status === "up" || status === "rate_limited";
  }

  getOverview() {
    const rows = APIS.map((s) => this.row(s));
    const down = rows.filter((r) => !r.healthy);
    return {
      checkedAt: this.checkedAt,
      total: rows.length,
      answering: rows.length - down.length,
      notAnswering: down.map((r) => ({ id: r.id, name: r.name, status: r.statusText, detail: r.detail })),
      services: rows.map((r) => ({ id: r.id, name: r.name, tier: r.tier, status: r.statusText })),
    };
  }

  getService(id) {
    const spec = APIS.find((s) => s.id === id);
    if (!spec) return { ok: false, reason: `No service with id ${id}. Use an id from the overview.` };
    return { ok: true, ...this.row(spec), access: TIERS[spec.tier], recent: (this.history[id] || []).slice(-10) };
  }

  listByTier(tier) {
    if (!TIERS[tier]) return { ok: false, reason: `Unknown tier ${tier}. Tiers: ${Object.keys(TIERS).join(", ")}.` };
    return { ok: true, tier, ...TIERS[tier], services: APIS.filter((s) => s.tier === tier).map((s) => this.row(s)) };
  }

  explainTiers() {
    return { tiers: TIERS };
  }

  static ids() {
    return APIS.map((s) => s.id);
  }

  static tierCodes() {
    return Object.keys(TIERS);
  }
}

// The page and the assistant share this one instance.
export const App = { page: null };

export async function loadPage(base = new URL("../", import.meta.url)) {
  const [status, history] = await Promise.all([
    fetch(new URL("data/status.json", base)).then((r) => r.json()),
    fetch(new URL("data/history.json", base)).then((r) => r.json()),
  ]);
  App.page = new StatusPage(status, history);
  return App.page;
}
