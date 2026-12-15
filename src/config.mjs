// Everything an owner may need to change without touching templates.
// IndexNow key (public by design: it is served at /<key>.txt). tools/indexnow.mjs pings with it after a deploy.
export const INDEXNOW_KEY = 'a7f3c91e5b2d4e08b6c1f9a2d37e5b40';

export const SITE = {
  // Set to the real domain once bought. Every canonical URL, the sitemap and Open Graph tags use it.
  url: process.env.SITE_URL || 'https://aurorama-web.onrender.com',
  name: 'Aurorama',
  tagline: 'Northern lights tonight, city by city',
  // Search Console meta-tag token (content="..."), once the property exists.
  googleVerification: process.env.GSC_TOKEN || '',
};

export const APP = {
  name: 'Aurorama',
  iosLive: true, // App Store review submitted 2026-12-08; flip to false if a link must not show yet
  androidLive: true, // Google Play listing live 2026-12-14 (production)
  ios: (campaign) => `https://apps.apple.com/app/apple-store/id6843760418?ct=${encodeURIComponent(campaign)}&mt=8`,
  android: (campaign) => `https://play.google.com/store/apps/details?id=com.idealai.aurorama&referrer=${encodeURIComponent(`utm_source=aurorama-web&utm_medium=site&utm_campaign=${campaign}`)}`,
  price: 'Free. Alerts with Aurorama Plus',
};

// Affiliate IDs. Empty = links still go to the right page, they just earn nothing.
// Fill these in once the accounts are approved (owner's sign-ups).
export const AFF = {
  getyourguide: process.env.AFF_GYG || '', // partner_id
  viator: process.env.AFF_VIATOR || '', // pid/mcid string, e.g. "pid=P00xxxx&mcid=42383&medium=link"
  travelpayoutsMarker: process.env.AFF_TP || '',
  booking: process.env.AFF_BOOKING || '', // aid
};

// Display ads. Empty = no ad code at all on the site.
export const ADS = { adsenseClient: process.env.ADSENSE_CLIENT || '' };

export function gyg(url) {
  if (!AFF.getyourguide) return url;
  const u = new URL(url);
  u.searchParams.set('partner_id', AFF.getyourguide);
  u.searchParams.set('utm_medium', 'online_publisher');
  return u.toString();
}
export function viator(url) {
  if (!AFF.viator) return url;
  return `${url}${url.includes('?') ? '&' : '?'}${AFF.viator}`;
}
export function booking(url) {
  if (!AFF.booking) return url;
  const u = new URL(url);
  u.searchParams.set('aid', AFF.booking);
  return u.toString();
}
