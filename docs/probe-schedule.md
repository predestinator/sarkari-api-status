# Running the probe on a schedule

The probe needs a machine in India. On a Linux box there:

```
*/30 * * * * cd /srv/sarkari-api-status && node scripts/probe.mjs >> probe.log 2>&1 && ./publish.sh
```

`publish.sh` copies `data/status.json` and `data/history.json` to wherever the static site is hosted. On Cloudflare Pages that means a `wrangler pages deploy .` from the same box.

A GitHub Actions schedule works only with a self-hosted runner in India; GitHub's own runners are in the US and several of these sites refuse them.
