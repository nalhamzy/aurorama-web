// Target: "best country to see northern lights" (Keyword Planner all locations 1K–10K, low; KP pull 2026-12-12),
// with "northern lights finland or norway" (100–1K). Content-calendar queue item 6, chosen 2026-12-12 (10x batch);
// Search Console had no query data yet.
// SERP check 2026-12-12 (web search): National Geographic, Smithsonian, Space.com, Kayak, AAA, Yahoo/AOL syndicated
// listicles. They name the same countries with photos; none compares them on numbers (each tourism board's own odds,
// the Kp each base needs, dark hours per month) or says that the odds figures are not measured the same way.
// 2026-12-12 round 2: Norway-or-Iceland section expanded ("northern lights norway or iceland" KP United States 100–1K).
// The /trips/ hub ("best place to see northern lights") is a tile list with no comparison, so this page does not
// duplicate it; it links to the trip pages for tours and stays.
const BASES = [
  { country: 'Norway', slug: 'tromso-norway', guide: 'northern-lights-norway', trip: 'tromso', odds: 'No official per-night figure', season: 'Late August – early April', catch: 'Coastal cloud: chase tours drive inland, sometimes into Finland' },
  { country: 'Sweden', slug: 'abisko-sweden', guide: 'northern-lights-sweden', trip: 'abisko', odds: 'No official per-night figure; one of the driest climates in the Nordics (Swedish Lapland)', season: 'September – March', catch: 'Small place: few beds, book early' },
  { country: 'Finland', slug: 'levi-finland', guide: 'northern-lights-finland', trip: 'finnish-lapland', odds: '~1 in 2 dark, cloudless nights at Levi and Saariselkä; ~3 in 4 at Kilpisjärvi (FMI)', season: 'Late August – early April; best March (FMI)', catch: 'Rovaniemi, the main hub, is further south' },
  { country: 'Iceland', slug: 'reykjavik-iceland', guide: 'northern-lights-iceland', trip: 'iceland', odds: 'No official per-night figure', season: 'September – April (Visit Iceland)', catch: 'Weather fronts cross fast; cloud decides most nights' },
  { country: 'USA (Alaska)', slug: 'fairbanks-alaska', guide: 'northern-lights-alaska', trip: 'fairbanks', odds: '4 in 5 clear, dark nights; over 90% with 3+ nights out late (Explore Fairbanks)', season: '21 August – 21 April', catch: 'Deep cold in December and January' },
  { country: 'Canada', slug: 'yellowknife-canada', guide: 'northern-lights-canada', trip: 'yellowknife', odds: 'Up to 240 active nights a year (NWT Tourism); ~98% over 3 nights (Canadian Geographic)', season: 'Mid-Aug – Sept and mid-Nov – early April', catch: 'No tour season from October to mid-November' },
  { country: 'Greenland', slug: 'kangerlussuaq-greenland', guide: 'northern-lights-greenland', trip: null, odds: 'No official per-night figure', season: 'Late August – April (Visit Greenland)', catch: 'Few flights and few beds' },
  { country: 'UK (Scotland)', slug: 'inverness-scotland', guide: 'northern-lights-scotland', trip: null, odds: 'Needs a storm south of the far north', season: 'Late August – April', catch: 'Not under the oval: storm nights only' },
];
const ALL = new Set(BASES.map((b) => b.slug).concat(['alta-norway', 'kiruna-sweden', 'rovaniemi-finland', 'ivalo-finland', 'akureyri-iceland']));

export default {
  slug: 'best-country-to-see-northern-lights',
  kind: 'where',
  published: '2026-12-12',
  nav: 'Best country to see the northern lights',
  dek: 'Norway, Sweden, Finland, Iceland, Alaska, Canada, Greenland and Scotland compared on odds, darkness and tonight’s sky.',
  title: 'Best Country to See the Northern Lights: 8 Compared',
  description: 'The best country to see the northern lights: Norway, Finland, Sweden, Iceland, Canada, Alaska, Greenland, Scotland compared: odds, darkness, weather.',
  h1: 'The best country to see the northern lights, compared',
  lede: 'The best country to see the northern lights is any country with a town under the auroral oval and a dry winter sky: by the published numbers, Canada (Yellowknife) and the US (Fairbanks, Alaska) lead, with Finland, Sweden and Norway close behind in Europe and Iceland the easiest to reach. Below, eight countries side by side: each tourism board’s own odds, the Kp each base needs, its dark hours by month, and tonight’s live verdict.',
  cities: (c) => ALL.has(c.slug),
  live: (k) => {
    const list = BASES.map((b) => k.cities.find((c) => c.slug === b.slug)).filter(Boolean);
    const on = list.filter((c) => k.results.get(c.slug)?.tonight.verdict !== 'no');
    const lead = on.length
      ? `Tonight ${on.length} of these ${list.length} bases ${on.length > 1 ? 'are' : 'is'} on GO or MAYBE: ${on.map((c) => `<a href="${k.href(c.path)}">${k.esc(c.name)}</a>`).join(', ')}.`
      : `Tonight none of these ${list.length} bases is on GO or MAYBE: cloud or daylight wins everywhere for now.`;
    return `<p class="lead">${lead} One base per country, chosen for being the usual first trip there.</p>${k.cityBoard(list)}`;
  },
  sections: (k) => {
    const rows = BASES.map((b) => {
      const c = k.cities.find((x) => x.slug === b.slug);
      if (!c) return '';
      const kp = c.kpNeeded <= 0 ? 'any (under the oval)' : `Kp ${k.fmtKp(c.kpNeeded)}`;
      return `<tr><td><b>${k.esc(b.country)}</b><div class="small"><a href="${k.href(c.path)}">${k.esc(c.name)}</a></div></td><td>${k.esc(kp)}</td><td class="num">${c.darkByMonth[11]} / ${c.darkByMonth[2]}</td><td class="small">${k.esc(b.odds)}</td><td class="small">${k.esc(b.season)}</td><td class="small">${k.esc(b.catch)}</td></tr>`;
    }).join('');
    const c = (s) => k.cities.find((x) => x.slug === s);
    const tro = c('tromso-norway'), rov = c('rovaniemi-finland'), lev = c('levi-finland'), rey = c('reykjavik-iceland'), inv = c('inverness-scotland');
    return [
      { h: 'The eight countries side by side', html: `<div class="tablewrap"><table class="kptable"><thead><tr><th>Country, base</th><th>Kp needed</th><th class="num">Dark hours Dec / Mar</th><th>Published odds</th><th>Season</th><th>The catch</th></tr></thead><tbody>${rows}</tbody></table></div><p class="small muted">Kp needed and dark hours (sun more than 12° below the horizon, mid-month) are computed for each town with the same model as our city pages. The odds and seasons are each tourism board’s or weather service’s own words, with sources below.</p><p><b>Read the odds column with care.</b> The numbers are not measured the same way. The Finnish Meteorological Institute gives the share of <i>dark, cloudless</i> nights with aurora; Explore Fairbanks the same idea for <i>clear, dark</i> nights; Northwest Territories Tourism counts nights with <i>active</i> aurora in a year, cloud or not; and the 98% for Yellowknife is a three-night figure from Canadian Geographic. None of them is a chance per night of booking. What they agree on is the pattern: under the oval, the aurora is there most nights, and the weather decides.</p>` },
      { h: 'So which country is best?', html: `<ul><li><b>Best odds per trip: Canada and Alaska.</b> Yellowknife and Fairbanks are inland, under the oval, with dry continental winters. They are the only two bases here whose boosters publish a multi-night figure (about 98% over three nights in Yellowknife, over 90% over three nights in Fairbanks). The price is cold and, from Europe, a long trip.</li><li><b>Best in Europe for the sky: Finland and Sweden.</b> Inland Lapland is away from the sea cloud that Tromsø’s tours drive inland to escape. The FMI puts the odds at about one dark, cloudless night in two at Levi and Saariselkä and three in four at Kilpisjärvi, and Swedish Lapland calls Abisko one of the lowest-rainfall places in the Nordic area.</li><li><b>Best for everything else: Norway.</b> Tromsø sits deepest under the oval of the European bases in our model, with a real city, fjords, whale trips from November to January (Visit Tromsø) and tours that chase clear sky inland. Its weakness is cloud off the sea.</li><li><b>Easiest to reach: Iceland.</b> The whole island is under the oval and Reykjavík is a short flight from Europe and the US east coast. Weather fronts cross fast, so plan several nights and stay flexible.</li><li><b>Wildest: Greenland.</b> Kangerlussuaq is under the oval with the ice sheet a drive away, but flights and beds are few.</li><li><b>Not a sure thing: Scotland.</b> Inverness needs about Kp ${k.esc(k.fmtKp(inv?.kpNeeded ?? 4.5))}, which comes with storms, not every clear night. Great if you live there; a gamble as a trip.</li></ul>` },
      { h: 'Finland or Norway?', html: `<p>The most common head-to-head. In our model all three bases sit under the auroral oval on a quiet night, Tromsø deepest and Rovaniemi closest to its southern edge, so the oval rarely decides. The weather does. Tromsø is on the coast, where cloud comes in off the sea; Finnish Lapland is inland forest, colder and away from the sea, which is why Tromsø’s chase tours head inland and sometimes cross into Finland. Choose <b>Norway</b> for fjords, a city with restaurants, whales in early winter and boat trips; choose <b>Finland</b> for glass igloos, reindeer and husky farms, quiet forest and the FMI’s published odds. Both have polar night or close to it in December: Tromsø gets ${tro?.darkByMonth[11] ?? 16} dark hours a night then, Levi ${lev?.darkByMonth[11] ?? 16}. Details: <a href="${k.href('/trips/tromso/')}">Tromsø</a> and <a href="${k.href('/trips/finnish-lapland/')}">Finnish Lapland</a>.</p>` },
      { h: 'Norway or Iceland?', id: 'norway-or-iceland', html: `<p>Both are under the auroral oval, so on a dark, clear night either will usually show something; in our model Tromsø sits deeper inside the oval than Reykjavík, which matters only on the quietest nights. The real differences:</p><ul><li><b>Darkness.</b> Tromsø gets ${tro?.darkByMonth[11] ?? 16} dark hours a night in mid-December and ${tro?.darkByMonth[2] ?? 8} in mid-March; Reykjavík ${rey?.darkByMonth[11] ?? 15} and ${rey?.darkByMonth[2] ?? 9}. Tromsø has a true polar night (late November to mid-January, Visit Tromsø); Iceland does not, so it keeps a few hours of daylight for sightseeing all winter.</li><li><b>Weather.</b> Both are maritime and cloudy by aurora standards. Iceland’s Met Office publishes a cloud-cover forecast made for aurora hunters, so self-drivers can head for the gaps; Tromsø’s tours drive inland toward Finland to escape coastal cloud.</li><li><b>The trip.</b> Iceland is the shorter hop for most Americans, with direct flights from the east coast, and a self-drive road trip in its own right (Safetravel’s winter driving advice applies). Northern Norway has more organised aurora tourism: chase buses, boats, fjords and, from November to January, whale trips.</li></ul><p>Short trip from the US: Iceland. Deepest under the oval with the most to do around it: Tromsø. Either way, plan three or more nights. See the <a href="${k.href('/guides/northern-lights-iceland/')}">Iceland guide</a> and the <a href="${k.href('/guides/northern-lights-norway/')}">Norway guide</a>.</p>` },
      { h: 'When to go, whichever country', html: `<p>From mid-April to mid-August the far north never gets properly dark, so no country works then (the table’s March column shows how fast darkness shrinks). December gives the longest nights; February and March often give clearer, calmer weather; September and March get a small boost in storms around the equinoxes. Plan at least three nights wherever you go: every multi-night figure above assumes it. More in <a href="${k.href('/guides/best-time-to-see-the-northern-lights/')}">the best time to see the northern lights</a>, and the <a href="${k.href('/guides/kp-index-forecast/')}">Kp forecast</a> shows the next few days.</p>` },
    ];
  },
  faq: [
    ['What is the best country to see the northern lights?', 'For the highest published odds, Canada (Yellowknife) and the US (Fairbanks, Alaska): both are inland under the auroral oval with dry winters, and the published figures for both are over 90% across three nights. In Europe, Finland, Sweden and Norway are close behind, and Iceland is the easiest to reach.'],
    ['Is Norway or Finland better for the northern lights?', 'Both sit under the auroral oval, so the aurora is there on most dark nights. Inland Finnish Lapland is away from the coastal cloud that Tromsø’s tours drive inland to escape; Norway (Tromsø) has fjords, a city and boat trips. The Finnish Meteorological Institute puts the odds at about half of dark, cloudless nights at Levi and Saariselkä.'],
    ['Is Norway or Iceland better for the northern lights?', 'Both are under the auroral oval. Northern Norway (Tromsø) sits deeper inside it and has polar night and more organised aurora tours; Iceland is closer to the US, keeps some daylight all winter and suits a self-drive trip. In both, cloud decides more nights than the aurora does, so give yourself three or more nights.'],
    ['Which country has the most northern lights nights?', 'No one counts this the same way. Northwest Territories Tourism says Yellowknife has up to 240 nights a year with active aurora, and Explore Fairbanks says the aurora shows on four of five clear, dark nights in season. Any town under the oval sees it most clear nights from September to March.'],
    ['Can you see the northern lights in the UK or the lower 48 US states?', 'Yes, but only during geomagnetic storms. Northern Scotland needs about Kp 4 to 5, Minneapolis about Kp 5, London and New York about Kp 8. Those nights come a few times a year, not on demand.'],
  ],
  sources: [
    ['Finnish Meteorological Institute: auroras in Finland', 'https://en.ilmatieteenlaitos.fi/auroras-in-finland'],
    ['Explore Fairbanks: aurora season', 'https://www.explorefairbanks.com/explore-the-area/aurora-season/'],
    ['NWT Tourism: the northern lights by the numbers', 'https://spectacularnwt.com/story/northern-lights-numbers'],
    ['Canadian Geographic: chasing auroras in Yellowknife', 'https://canadiangeographic.ca/articles/chasing-auroras-in-yellowknife/'],
    ['Swedish Lapland: northern lights', 'https://swedishlapland.com/northern-lights'],
    ['Visit Iceland: the northern lights', 'https://www.visiticeland.com/the-northern-lights/'],
    ['Visit Greenland: northern lights', 'https://visitgreenland.com/activities/northern-lights/'],
    ['Visit Tromsø: whale watching (season November–January)', 'https://www.visittromso.no/whale-watching'],
    ['Safetravel Iceland: northern lights safety', 'https://safetravel.is/northern-lights-safety/'],
    ['Icelandic Met Office: aurora and cloud forecast', 'https://en.vedur.is/weather/forecasts/aurora/'],
  ],
  related: ['best-time-to-see-the-northern-lights', 'northern-lights-tours', 'kp-index-forecast'],
};
