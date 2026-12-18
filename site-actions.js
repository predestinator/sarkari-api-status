// The status page's reads, offered to the assistant as website_* tools.
// Each one calls the same StatusPage method the page itself renders from.
import { App, StatusPage, loadPage } from "./js/page.js";

async function page() {
  return App.page || loadPage();
}

class SiteActions {
  static registerActions(actions) {
    for (const a of SiteActions.definitions()) actions.register(a);
  }

  static definitions() {
    return [
      {
        name: "get_overview",
        description: "Read the latest check: when it ran, how many services answered as they should, which did not and why, and every service's id, tier and status. Call it first in each turn that asks about status.",
        effect: "read",
        inputSchema: { type: "object", properties: {}, additionalProperties: false },
        execute: async () => (await page()).getOverview(),
      },
      {
        name: "get_service",
        description: "Read one service in detail: its last status and HTTP detail, how often it answered in recent runs, the last ten results, its official URL, and how to get access at its tier. Use an id from website_get_overview.",
        effect: "read",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          required: ["id"],
          properties: { id: { type: "string", enum: StatusPage.ids(), description: "Service id from website_get_overview." } },
        },
        execute: async ({ id }) => (await page()).getService(id),
      },
      {
        name: "list_tier",
        description: "List every service in one access tier with its status, plus who the tier is for and how to get access.",
        effect: "read",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          required: ["tier"],
          properties: { tier: { type: "string", enum: StatusPage.tierCodes(), description: "Tier code, such as P-Open or B-Partner." } },
        },
        execute: async ({ tier }) => (await page()).listByTier(tier),
      },
      {
        name: "explain_tiers",
        description: "Read what each access tier means: who may use it and the steps to get credentials.",
        effect: "read",
        inputSchema: { type: "object", properties: {}, additionalProperties: false },
        execute: async () => (await page()).explainTiers(),
      },
    ];
  }
}

export const registerActions = SiteActions.registerActions;
export { SiteActions };
