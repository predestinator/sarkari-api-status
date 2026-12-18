# Is the sarkari API up?

Building anything on Indian government APIs means finding out by trial which ones answer, which need a key nobody hands out, and which changed URL last month. I kept an inventory of these APIs for my own work, sorted by who is allowed to use them. This turns it into a status page that checks each service and says what came back, and an agent network that other agent sites can ask: "is the API Setu PAN API usable today, and what do I need to get access?"

It's an entry for Cognizant's Open Agentic Web Challenge, so it follows their [open agentic web spec](https://github.com/cognizant-ai-labs/agentic-web): a published `.network.json`, the browser runtime, a chat on the page with the visitor's own model key, and a bridge so other agent sites can call it.

![The status page](demo/status_page.png)

## How it works

- `js/registry.js` lists 24 services: API Setu, data.gov.in, NAPIX and five of its biggest publishers, GST, e-invoice, e-way bill, Income Tax, DigiLocker, Meri Pehchaan, ABDM, myScheme, UMANG, PFMS and the old CoWIN public API. Each has an access tier from my inventory (open, registered organisation, citizen consent, licensed partner, government only).
- `scripts/probe.mjs` calls each one once and records what came back in `data/status.json`, keeping the last 60 runs per service in `data/history.json`.
- `js/classify.js` turns a response into a status: answering, answering but needs credentials, rate limited, moved, server error, or no answer. A 401 from an API that needs credentials counts as working. A 200 that redirects off government domains counts as moved.
- `js/page.js` reads those files. The page renders from it, and the assistant's four tools (`site-actions.js`) call the same methods, so they can't disagree.
- `sarkari_api_status.hocon` defines two agents: `status_desk` answers status questions and hands access questions to `access_guide`, which explains each tier's steps. `bridge/bridge-actions.js` shares the same four reads with any site, since they only return what the page already shows.

## Running it

```
npm run probe                                   # one check, about 10 seconds
npm test                                        # 14 tests
node <agentify-website skill>/scripts/serve_site.mjs . --port 8080
```

Set `AGENTIFY_SKILL_DIR` to the agentify-website skill folder from the challenge repo to include the network build check in `npm test`. To rebuild the network after editing the `.hocon`:

```
node <skill>/scripts/build_network.mjs sarkari_api_status.hocon --manifest agent-manifest.json
```

`check_partner.mjs` from the same skill reports the local network as callable from other sites.

## Where it has to run

Some of these sites refuse connections from outside India. The checks in `data/` now were run from my build machine, which isn't in India, and data.gov.in, the GST developer portal and PFMS failed from there. A real deployment should run the probe on a schedule from an Indian server (a small VPS in Mumbai, or a self-hosted runner) and publish the two JSON files with the site. An example schedule is in `docs/probe-schedule.md`.

## Limits

- One request per service per run. A service that's slow but up can show as no answer after 20 seconds.
- "Answering" means the front door responds. It doesn't mean a specific endpoint behind a login works.
- The registry is 24 services. NAPIX alone lists thousands of APIs behind government logins that can't be checked from outside.
