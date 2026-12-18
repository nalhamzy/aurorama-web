# Aurorama web

A static site that answers one question for 164 cities: **will I see the northern (or southern) lights tonight?**
It gives a GO / MAYBE / NO verdict per city using the same model as the Aurorama app, rebuilt every hour.
It also has trip guides that earn money through affiliate links, and it links to the app.

## Build

```
node src/build.mjs                         # writes dist/ (about 15 s, Node 20+, no dependencies)
SITE_URL=http://127.0.0.1:8139 node src/build.mjs   # local preview
python -m http.server 8139 --directory dist
```

What the build does:
- Fetches NOAA SWPC data (Kp, OVATION, solar wind) and MET Norway cloud forecasts.
- Runs `src/model.mjs`, a copy of the app's `server/model.mjs`. Copy it again whenever the app's model changes.
- Writes every page, and `sitemap.xml` with honest `<lastmod>` dates (`src/lastmod.mjs`): forecast pages carry the forecast day, guides their `updated` date, static pages the date in `EDITED`. **Change that date when you edit a static or trip page, and set `updated` when you edit a guide.**
- Links the strongest cities and guides from the home page (`HOME_CITIES`, `HOME_GUIDES` in `src/page-home.mjs`).
- Fails if any page contains `undefined`, `NaN`, `[object Object]` or `Infinity`.

## Pages

| Path | What it is |
|---|---|
| `/` | Live status, the top cities tonight, the Kp chart, the polar map |
| `/northern-lights/<city>/`, `/southern-lights/<city>/` | Tonight's verdict, an hour-by-hour ribbon, the next nights, better odds within a drive, Kp needed, darkness by month, FAQ |
| `/trips/<slug>/` | Six destination guides with tours and stays (affiliate links). Content is in `src/content-trips.mjs` |
| `/kp-index/` | The Kp needed for every city |
| `/camera-settings/` | Camera and phone settings calculator |
| `/check/` | Verdict for any spot, computed in the browser |
| `/app/` | The app page |

## Settings (environment variables, set on the Render service)

| Variable | Use |
|---|---|
| `SITE_URL` | The canonical URL, e.g. `https://example.com`. Default: `https://aurorama-web.onrender.com` |
| `MET_USER_AGENT` | Contact string MET Norway asks for |
| `GSC_TOKEN` | Google Search Console verification token |
| `AFF_GYG` | GetYourGuide partner ID |
| `AFF_VIATOR` | Viator partner ID (pid/mcid) |
| `AFF_BOOKING` | Booking.com affiliate ID (Travelpayouts) |
| `ADSENSE_CLIENT` | Turns on the ad slots. If you set it, update the privacy page first, because it currently says "We don't run ads". |

Until an affiliate ID is set, its links are plain links and earn nothing.

## Hosting

A free Render static site (`aurorama-web`, in the same workspace as `aurorama-server`).
Build command: `node --test && node src/build.mjs`. Publish folder: `dist`. `NODE_VERSION` is 22.
Every push to `main` deploys. The verdict pages only refresh when the site is rebuilt, so something must call the service's deploy hook about once an hour.
If a build cannot reach NOAA it fails on purpose, and Render keeps serving the last good build.

## Owner steps before it earns

1. Choose and buy a domain.
2. Add the domain to the Render service and set `SITE_URL` to it.
3. Sign up for Travelpayouts (GetYourGuide 8%, Viator 8%, Booking.com) or the direct GetYourGuide and Viator programs. Put the IDs in the settings above.
4. Add the site to Search Console and set `GSC_TOKEN`.
5. Before relying on PayPal payouts, test a small withdrawal to the Omani bank account.

## Keeping the trip guides honest

- Prices and ratings were read on 9 December 2026. Each guide shows that date.
- Every statistic links to its source in the guide's Sources list.
- When you refresh the guides, re-read the listing pages; don't adjust the numbers by hand.
- Research notes: `IdealIntelligenceMobileApps/research/market-scans/2026-12-09-affiliate-sites/research_notes/aurora-destinations.md`.
