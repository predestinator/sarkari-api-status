import { App, loadPage } from "./page.js";
import { TIERS } from "./registry.js";

function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  Object.assign(e, props);
  e.append(...kids.filter((k) => k !== null && k !== undefined));
  return e;
}

const page = await loadPage();
const o = page.getOverview();
document.querySelector("#summary").textContent =
  `${o.answering} of ${o.total} services answered as they should on the last check, ${new Date(o.checkedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST.`;

const board = document.querySelector("#board");
for (const code of Object.keys(TIERS)) {
  const t = page.listByTier(code);
  const table = el("table", {},
    el("thead", {}, el("tr", {}, ...["Service", "Owner", "Last check", "Answered in recent runs"].map((h) => el("th", { textContent: h })))),
    el("tbody", {}, ...t.services.map((s) => el("tr", {},
      el("td", {}, el("a", { href: s.url, textContent: s.name, rel: "noopener" })),
      el("td", { textContent: s.owner }),
      el("td", {}, el("span", { className: `chip ${s.healthy ? "ok" : "bad"}`, textContent: s.statusText }), el("span", { className: "detail", textContent: " " + s.detail })),
      el("td", { textContent: s.answeredInRuns })))));
  board.append(el("section", { className: "tier" },
    el("h2", { textContent: `${t.label} (${code})` }),
    el("p", { className: "how", textContent: `${t.who}. ${t.how}` }),
    table));
}
