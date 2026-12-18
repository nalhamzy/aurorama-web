// <lastmod> for sitemap.xml. Google only trusts the date if it is true, so a page's date moves when the
// page's own content moves, never just because the site was rebuilt (it is rebuilt every hour).
//   - forecast pages (home, city lists, cities, /kp-index/, live guides): the day of the forecast;
//   - articles and trip guides: the day the text was last edited;
//   - static pages: EDITED below. CHANGE THE DATE THERE WHEN YOU EDIT THE PAGE'S TEXT.
// All dates are YYYY-MM-DD, so 24 rebuilds in one day write the same sitemap.
import { guideKind } from './page-guides.mjs';

export const EDITED = {
  '/camera-settings/': '2026-12-10',
  '/check/': '2026-12-09',
  '/app/': '2026-12-15',
  '/about/': '2026-12-10',
  '/privacy/': '2026-12-12',
  '/trips/': '2026-12-12',
  '/trips/*/': '2026-12-10',
};

/** A guide whose point is tonight's or today's numbers; the others are articles with a small live block. */
export const isLiveGuide = (g) => guideKind(g) === 'live' || /-(tonight|today)(-|$)/.test(g.slug);
export const guideLastmod = (g, day) => (isLiveGuide(g) ? day : g.updated);
export const newest = (guides) => guides.reduce((m, g) => (g.updated > m ? g.updated : m), '');

/** Throws if a date is missing, badly written or in the future, or if every page claims the same date. */
export function checkLastmods(urls, day) {
  for (const u of urls) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(u.lastmod ?? '')) throw new Error(`${u.loc}: lastmod "${u.lastmod}" is not YYYY-MM-DD`);
    if (u.lastmod > day) throw new Error(`${u.loc}: lastmod ${u.lastmod} is in the future`);
  }
  if (urls.length > 1 && new Set(urls.map((u) => u.lastmod)).size === 1) throw new Error('every page has the same lastmod: it must follow the content, not the build');
}
