# Switch-over: moving www.jewishbeaconhistory.com to the new site

This is the plan for pointing the live domain at the new Astro site (in `web/`,
hosted on Cloudflare Workers static assets) instead of the 2022 React app
(on `main`, hosted on Heroku). It is written to be followed step by step.
Nothing here has been run yet.

## Where things stand (checked 2026-12-05)

| | Now |
| --- | --- |
| Registrar and DNS | The domain's nameservers are the registrar's own (`ns35` / `ns36.domaincontrol.com`). DNSSEC is off (no DS record). |
| `www` | CNAME to the Heroku app's DNS target (`<…>.herokudns.com`, shown in Heroku under Settings > Domains), TTL 1 hour |
| bare domain | A records `3.33.251.168` and `15.197.225.128`, TTL 1 hour: the registrar's forwarding service. It sends `/` to `https://www.jewishbeaconhistory.com/`, but any other path (`/stop1`) shows the registrar's 404 page |
| Email and other records | None found (no MX, no TXT). Check the registrar's DNS page for anything a lookup can't see before moving. |
| Heroku | Automatic deploys from `main` are off. The app keeps running as the fallback. |
| Map tiles | Stadia Maps authorizes tiles by the page's address. `www.jewishbeaconhistory.com` gets tiles today. |

**Why the nameservers have to move.** A Worker can only be given a custom
domain when the domain's DNS is managed by Cloudflare. The registrar stays the
same; only the nameservers change. Cloudflare's free plan is enough. This also
fixes the bare-domain 404s above, because a Cloudflare redirect rule keeps the
path.

## Before the day

1. **Map tiles.** In the Stadia Maps account used for this site, add a property
   for `jewishbeaconhistory.com` with "allow all subdomains" on. If Stadia
   refuses because the domain is registered elsewhere, it has to be removed
   there first; until it is added again, the map shows "401" warning tiles
   (the site never keeps those in its offline copy).
2. **Tag the 2022 app.** On the current `main` commit:
   `git tag live-2022 <main-commit> && git push origin live-2022`.
   Takes effect at once. Undo: `git push origin :refs/tags/live-2022`.
3. **Write down the current DNS records** from the registrar's DNS page
   (screenshot or copy). These are the values to go back to.

## Step 1. Move DNS to Cloudflare (no visible change for visitors)

1. Cloudflare dashboard > **Add a domain** > `jewishbeaconhistory.com` > Free
   plan. Cloudflare scans the existing records.
2. Fix the scanned records so the site keeps working exactly as now:
   - `www` CNAME to the Heroku DNS target, **DNS only** (grey cloud). Heroku
     serves its own certificate, so it must not be proxied.
   - Delete the two bare-domain A records (they belong to the registrar's
     forwarding and stop working after the move).
   - Add the bare domain as an A record `192.0.2.1`, **Proxied** (orange
     cloud). This address is a placeholder; the redirect rule below answers
     before it is ever used.
   - Keep any other record the registrar's DNS page showed.
3. Rules > **Redirect Rules** > create: when the hostname equals
   `jewishbeaconhistory.com`, redirect dynamically to
   `concat("https://www.jewishbeaconhistory.com", http.request.uri.path)`,
   status 301, preserve query string.
4. SSL/TLS > Edge Certificates: turn on **Always Use HTTPS**.
5. Cloudflare shows two nameservers (`<name>.ns.cloudflare.com`). At the
   registrar: Domain > **DNS** > **Nameservers** > **Change nameservers** >
   "I'll use my own nameservers", replace both with Cloudflare's, save. Also
   turn off the registrar's domain forwarding (it no longer applies).
6. Wait until Cloudflare marks the domain **Active** (it emails). Usually
   within an hour; can take up to 24 hours (rarely 48). During this time some
   visitors resolve through the old nameservers and some through the new ones;
   both send them to the same Heroku app.

Check: `https://www.jewishbeaconhistory.com/` still shows the 2022 app, and
`http://jewishbeaconhistory.com/stop1` now lands on
`https://www.jewishbeaconhistory.com/stop1`.

## Step 2. The switch: attach the domain to the Worker

1. In Cloudflare DNS, note the `www` CNAME value (the Heroku target) for
   rollback, then delete that record. A custom domain can't be added while
   another record holds the name.
2. Workers & Pages > `jewishbeaconhistory` > Settings > **Domains & Routes** >
   Add > **Custom domain** > `www.jewishbeaconhistory.com`. Cloudflare creates
   the DNS record and the certificate itself. It is usually live within a few
   minutes.
3. The bare domain keeps its redirect rule to `www`, so nothing else changes.

The time between deleting the CNAME and the custom domain going live is the
only moment `www` may not answer; it is usually under five minutes.

Visitors who have the 2022 app on their phone get the new site on their next
visit without clearing anything: their browser fetches `/service-worker.js`,
which on the new site is a small script that clears the old app's caches,
removes itself and reloads the page (`web/public/service-worker.js`). Tested
in Chromium on 2026-12-05: the old app shows for about two seconds, then the
page reloads into the new site; the new service worker then installs, and the
site opens offline afterwards.

## Step 3. Right after the switch (about 10 minutes)

- [ ] `https://www.jewishbeaconhistory.com/` shows the new site, with a valid
      certificate.
- [ ] `http://jewishbeaconhistory.com/`, `https://jewishbeaconhistory.com/stop1`
      and `http://www.jewishbeaconhistory.com/` end on `https://www…`.
- [ ] Five old addresses redirect (301) to their new pages: `/stop1`,
      `/stop5_Ritter`, `/stop7_BeaconTheather`, `/beaconhebrewalliance`,
      `/stop9_Tailors/`.
- [ ] The map shows tiles, no "401" warning tiles.
- [ ] A stop's audio plays; "Save the tour" completes.
- [ ] A browser or phone that had the 2022 app open moves to the new site on
      its next visit.
- [ ] Google Analytics > Realtime shows the visit.
- [ ] Response headers on www have **no** `X-Robots-Tag` (previews on
      `workers.dev` do have `X-Robots-Tag: noindex`).
- [ ] View source: `<link rel="canonical">` points to
      `https://www.jewishbeaconhistory.com/...`.
- [ ] `https://www.jewishbeaconhistory.com/sitemap-index.xml` loads; submit it
      in Google Search Console.

## Rollback

| If | Do | Takes effect |
| --- | --- | --- |
| The new site is wrong after step 2 | Remove the custom domain from the Worker, then add back the `www` CNAME to the Heroku target (DNS only) | A few minutes (Cloudflare records have a 5 minute TTL) |
| Something is wrong after step 1 | Put the registrar's nameservers back (registrar > Nameservers > default) and its forwarding back on | Up to 24 hours |
| The code is wrong but the hosting is fine | Fix forward on `astro-rebuild`, or roll back to an earlier version in Workers > Deployments | Under a minute |

Phones that already have the new service worker load pages from the network
first, so after a rollback they get the 2022 app, which registers its own
worker in place of the new one.

The Heroku app stays running and untouched until the new site has been live
for about a week.

## After the switch: what happens to `main`

1. **About one week after a clean switch** (including one walk of the route on
   a phone), merge `astro-rebuild` into `main` with a merge commit, so `main`
   is the live site and `live-2022` keeps the old one. Heroku auto-deploy stays
   off, so this changes nothing live. Then shut down the Heroku app.
2. **Then, in a separate pull request**, move `web/` to the repo root and
   remove the 2022 app. Cloudflare's production branch becomes `main` and the
   root directory setting goes back to the repo root. The file list below is
   shown for review before anything is deleted:

   | Path | What it is | Files |
   | --- | --- | --- |
   | `src/` | the 2022 React app's code | 35 |
   | `public/` | the 2022 app's photos (2,500px originals), audio, icons, `index.html`, `manifest.json`, `robots.txt` | 210 (96 MB) |
   | `package.json`, `package-lock.json` | the 2022 app's dependencies (replaced by `web/`'s) | 2 |
   | `wrangler.jsonc` (root) | points Cloudflare at `web/dist`; no longer needed | 1 |
   | `.gitignore` (root) | merged with `web/`'s | 1 |

   `web/public/service-worker.js` (the script that retires the 2022 worker)
   stays for at least a year.

The deleted files stay in the repository history and under the `live-2022`
tag.
