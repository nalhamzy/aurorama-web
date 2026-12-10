// Hand-written destination guides. Every price and statistic carries its source in `sources`.
// Facts from research/market-scans/2026-12-09-affiliate-sites/research_notes/aurora-destinations.md (read 2026-12-09).
// platform: 'gyg' | 'viator' | 'booking' get the affiliate code from config.mjs once the accounts exist.

import { geomagneticLatitude } from './model.mjs';
import { kpNeededFor } from './geo.mjs';
import { href } from './html.mjs';

const CHECKED = '9 December 2026';
// Kp needed for the towns the trip pages talk about, from the same model as the city pages (coordinates as in the city data).
const kpAt = (lat, lon) => kpNeededFor(Math.abs(geomagneticLatitude(lat, lon)));
const fmtKp = (k) => (k <= 0 ? '0' : String(Math.ceil(k * 2) / 2).replace(/^0.5$/, '½').replace('.5', '½'));
const KP = { kiruna: kpAt(67.9, 20.2), rovaniemi: kpAt(66.5, 25.7), levi: kpAt(67.8, 24.81) };
const kpSays = (v) => (v <= 0 ? 'Kp 0: the town sits under the auroral oval, so any clear, dark night in season can bring the lights' : `Kp ${fmtKp(v)}`);
const KP_HOW = `<a href="${href('/about/')}#kp-needed">how Kp needed is worked out</a>`;
const BK = 'Booking.com price for one night, two adults, 20–21 January 2027: the cheapest room, which may not be the glass one.';

export const TRIP_CONTENT = {
  tromso: {
    mainCity: 'tromso-norway', base: 'Tromsø', toursChecked: CHECKED,
    h1: 'Northern lights in Tromsø: when to go, tours and where to stay',
    title: 'Tromsø Northern Lights: Best Time, Tours & Forecast',
    description: 'Tromsø northern lights guide: the season (late August to early April), polar night dates, what chase tours, cruises and reindeer nights cost, aurora cabins, and a live verdict for tonight.',
    lede: 'Tromsø sits right under the auroral oval, so on a clear, dark night the aurora is more likely than not. The catch is the coast: cloud rolls in off the sea, which is why the best tours are the ones that drive inland, sometimes all the way to Finland, to find a gap.',
    glance: [['Season', 'Late August – early April'], ['Polar night', 'About 27 Nov – 15 Jan'], ['Airport', 'Tromsø (TOS), 5 km from town'], ['Chase tours from', '$51 per adult'], ['Kp needed', 'Kp 0–1 is often enough']],
    sections: [
      { h: 'When to go', html: '<p>Visit Tromsø gives the aurora season as late August to early April. From about 27 November to 15 January the sun never rises (the polar night), so the sky is dark enough for aurora from mid-afternoon. You do not need the polar night, though: in February and March you get long dark evenings and more daylight for husky or whale trips by day.</p><p>What decides a night is cloud. Tromsø is on the coast, and the weather inland can be completely different. Check the hour-by-hour chart above the afternoon before, and if Tromsø is cloudy, book a chase that will drive.</p>' },
      { h: 'Getting there and around', html: '<p>Tromsø Airport is about 5 km from the centre, with direct flights from Oslo and several European cities. The coastal ships of Hurtigruten and Havila call twice a day. In town, street light is the problem, not darkness: walk or bus out to the island\'s edges, or join a tour.</p>' },
      { h: 'Which tour to pick', html: '<p><b>Minibus chase</b> (from about $95): small groups, a guide who reads the forecast, and the freedom to drive for hours toward clear sky. The best value if you only do one. <b>Big-bus tours</b> are cheaper but go to fixed spots. <b>Cruises</b> (from about $122) leave the city lights behind but cannot chase the clouds. <b>Reindeer and husky camps</b> ($173–$223) give you a warm lavvu and dinner, with aurora if the sky plays along. Many chase listings include free photos, and some cross into Finland, so carry your passport.</p>' },
    ],
    tours: [
      { name: 'Northern Lights Safari with Expert Guides and Photos', type: 'Bus chase', price: '$95', via: 'GetYourGuide · 4.6★ (9,622)', platform: 'gyg', url: 'https://www.getyourguide.com/tromso-l32375/tromso-northern-lights-safari-t890634/' },
      { name: 'Northern Lights Minibus Chase, Free Photos, Drop-off', type: 'Minibus chase', price: '$144', via: 'GetYourGuide · 4.8★ (7,426)', platform: 'gyg', url: 'https://www.getyourguide.com/tromso-l32375/tromso-northern-lights-pioneer-tour-with-photos-included-t323058/' },
      { name: 'Northern Lights Chase – We Drive Until We Find Them', type: 'Small-group chase', price: '$183', via: 'GetYourGuide · 4.9★ (2,167)', platform: 'gyg', url: 'https://www.getyourguide.com/tromso-l32375/tromso-small-group-northern-lights-tour-wit-minibus-t525013/' },
      { name: 'Small Group Northern Lights Chase, All-Inclusive', type: 'Small-group chase', price: '$176', via: 'Viator · 4.9★ (1,222)', platform: 'viator', url: 'https://www.viator.com/tours/Tromso/Small-group-Northern-Lights-tour-All-inclusive-Northern-Horizon/d4362-62615P1' },
      { name: 'Evening Aurora Cruise', type: 'Boat', price: '$122', via: 'GetYourGuide · 4.4★ (1,659)', platform: 'gyg', url: 'https://www.getyourguide.com/tromso-l32375/tromso-evening-cruise-with-northern-lights-opportunity-t437272/' },
      { name: 'Reindeer Sled, Dinner and Chance of Northern Lights', type: 'Reindeer camp', price: '$199', via: 'GetYourGuide · 4.6★ (2,911)', platform: 'gyg', url: 'https://www.getyourguide.com/tromso-l32375/tromso-reindeer-sled-dinner-and-northern-lights-day-trip-t180836/' },
      { name: 'Northern Lights Husky Visit with Traditional Dinner', type: 'Husky camp', price: '$203', via: 'GetYourGuide · 4.7★ (1,809)', platform: 'gyg', url: 'https://www.getyourguide.com/tromso-l32375/tromso-northern-lights-husky-visit-t77380/' },
      { name: 'Arctic All-in-One Night: Dog Sledding, Snowmobiling and Aurora', type: 'Full night', price: '$559', via: 'GetYourGuide · 4.8★ (174)', platform: 'gyg', url: 'https://www.getyourguide.com/tromso-l32375/tromso-evening-dog-sledding-at-camp-tamok-t394843/' },
    ],
    stays: [
      { name: 'Lyngstuva Lodge – Aurora in Lyngen', kind: 'Lodge in the Lyngen Alps', price: 'from US$322', note: BK, platform: 'booking', url: 'https://www.booking.com/hotel/no/lyngstuva-lodge-aurora-in-lyngen.html' },
      { name: 'Lyngen Aurora Resort', kind: 'Resort, Lyngen · 8.9 (44)', price: 'from US$620', note: BK, platform: 'booking', url: 'https://www.booking.com/hotel/no/lyngen-aurora-resort.html' },
      { name: 'Aera – Glass cabins', kind: 'Glass cabins, Tromsø area', price: 'from US$968', note: BK, platform: 'booking', url: 'https://www.booking.com/hotel/no/aera.html' },
      { name: 'Tromsø Lodge & Camping', kind: 'Cabins on the edge of town', price: 'from US$148', note: BK, platform: 'booking', url: 'https://www.booking.com/hotel/no/tromso-camping.html' },
    ],
    tips: [
      'Book chases with free cancellation and decide the afternoon before, when the cloud forecast is good.',
      'January is milder than you might think on the coast: around -3 °C on average in Tromsø. Inland, where the tours go, it is much colder.',
      'Whale-watching season (November–January) overlaps the aurora: a day on the water and a night chasing is a classic Tromsø pair.',
      'Chases that cross into Finland need your passport or ID.',
    ],
    faq: [
      ['When is the best time to see the northern lights in Tromsø?', 'Visit Tromsø gives late August to early April. Mid-winter (late November to mid January) is darkest; February and March add daylight for other activities while still giving long dark evenings.'],
      ['How much is a northern lights tour in Tromsø?', 'Listings on 9 December 2026 started at about $51–95 for bus chases, $122 for cruises, $144–233 for small-group minibus chases and about $200 for reindeer or husky camps, per adult.'],
      ['Do I need a tour to see the aurora in Tromsø?', 'No, but it helps. Tromsø is under the oval, yet coastal cloud and city lights often get in the way. A chase tour drives to clear, dark sky; on your own you can take a bus to the edge of the island on a clear night.'],
    ],
    sources: [['Visit Tromsø: winter season and polar night', 'https://www.visittromso.no/seasons/winter'], ['Visit Tromsø: northern lights', 'https://www.visittromso.no/northern-lights'], ['Visit Tromsø: travel to Tromsø', 'https://www.visittromso.no/travel-to-tromso'], ['GetYourGuide: Tromsø northern lights tours', 'https://www.getyourguide.com/tromso-l32375/northern-lights-tc310/'], ['Viator: Tromsø northern lights tours', 'https://www.viator.com/Tromso-tours/Northern-Lights/d4362-tag22109']],
  },

  abisko: {
    mainCity: 'abisko-sweden', base: 'Abisko and Kiruna', toursChecked: CHECKED,
    h1: 'Northern lights in Abisko and Kiruna: the blue hole, tours and stays',
    title: 'Abisko Northern Lights: Sky Station, Tours & Forecast',
    description: 'Abisko northern lights guide: the "blue hole", Aurora Sky Station prices, where to watch in Kiruna, tours from $61 and a live verdict for tonight.',
    lede: 'Abisko is famous for one thing: when the rest of northern Sweden is cloudy, the sky over the lake often stays open. The mountains around it make a rain shadow that locals call the blue hole. Add a national park with almost no light pollution and a chairlift up to an aurora station, and it is one of the calmest places to wait for the lights.',
    glance: [['Season', 'Late Aug – April (best mid-Nov to mid-Mar)'], ['Polar night', 'About 4 weeks in Kiruna, ending early January'], ['Getting there', 'Fly to Kiruna, then train or bus ~93 km'], ['Chase tours from', '$61 per adult'], ['Aurora Sky Station', 'Night visit from SEK 1,295']],
    sections: [
      { h: 'When to go', html: '<p>The Swedish Tourist Association gives late August to April for the lights, and mid-November to mid-March as the best of it. Kiruna\'s polar night lasts about 28 days and ends in early January, but even then there is a short blue hour around 2 pm. From late May to mid July there is midnight sun and no aurora at all.</p>' },
      { h: 'The blue hole: what it is and isn\'t', html: '<p>Swedish Lapland\'s tourism board describes it simply: in Abisko there is often a patch of clear sky even when the rest is covered, and the area gets less rain than the rest of Sweden. Nobody publishes a reliable success rate for it, so be wary of the "80–90%" figures you see online. It improves your odds; it does not guarantee a night.</p>' },
      { h: 'Aurora Sky Station', html: '<p>A chairlift (20–30 minutes) takes you about 900 m up Mount Nuolja to a station above the valley haze. The Night Visit costs from SEK 1,295 and the Northern Light Dinner from SEK 2,395 per adult for the 2026–27 season. In bad weather the visit moves to a wood-fired lavvu tent in the park. It sells out in high season, so book ahead.</p>' },
      { h: 'Abisko or Kiruna?', html: '<p>Kiruna is the town with the airport, hotels and the Icehotel at nearby Jukkasjärvi; Abisko, about 93 km by road to the west, is the village by the national park. Many visitors base themselves in Kiruna and take a tour out to Abisko when the forecast is good.</p>' },
      { h: 'Northern lights in Kiruna', html: `<p>You do not have to go to Abisko to see the aurora: Kiruna is far enough north on its own. Our model puts the Kp needed for Kiruna at ${kpSays(KP.kiruna)} (${KP_HOW}). Kiruna Lapland gives the season as late August to April and says September, October and March usually bring the strongest displays. What Kiruna lacks is Abisko’s rain shadow, so cloud is the thing to watch: compare the hourly verdicts for <a href="${href('/northern-lights/kiruna-sweden/')}">Kiruna</a> and <a href="${href('/northern-lights/abisko-sweden/')}">Abisko</a> the afternoon before.</p>
<p><b>Where to watch near Kiruna.</b> The lights are sometimes visible from the town centre, but the street light washes out the faint ones. Kiruna Lapland points to two easy spots: <b>Luossavaara</b>, the town’s own hill, where you should walk a little beyond the car park for the best view, and <b>Camp Ripan</b>, whose street lamps are shaded and angled down to keep the sky dark. Beyond that, the municipality is huge and the countryside starts at the edge of town, so a short drive gets you to dark sky.</p>
<p><b>Getting from Kiruna to Abisko.</b> Abisko is 93 km west of Kiruna along the E10. SJ runs trains between Kiruna and Narvik every day, with a stop at Abisko; tickets must be bought online in advance, because they are not sold at the station or on board. Kiruna Buss line 950 also serves Abisko, and a shared transfer timed to the flights runs daily.</p>
<p><b>A space town.</b> Kiruna has a long history with the aurora. Scientific instruments have measured the sky here since the late 1940s, and the Swedish Institute of Space Physics (IRF) was founded in Kiruna in 1957 as the Kiruna Geophysical Observatory. SSC’s Esrange Space Center nearby, operational since 1966, supports sounding-rocket missions.</p>` },
    ],
    tours: [
      { name: 'Kiruna: Aurora Tour with Professional Digital Photos', type: 'Van chase', price: '$61', via: 'GetYourGuide · 4.8★ (508)', platform: 'gyg', url: 'https://www.getyourguide.com/kiruna-l89537/kiruna-aurora-wayfinding-with-hidden-histories-t1143474/' },
      { name: 'Abisko: Guided Aurora Chase with Hotel Transfers', type: 'Chase', price: '$96', via: 'GetYourGuide · 4.5★ (362)', platform: 'gyg', url: 'https://www.getyourguide.com/abisko-l89540/abisko-aurora-chase-t435933/' },
      { name: 'Abisko: Aurora Chasing with Snowmobiles', type: 'Snowmobile', price: '$96', via: 'GetYourGuide · 4.7★ (140)', platform: 'gyg', url: 'https://www.getyourguide.com/abisko-l89540/abisko-aurora-chasing-with-snowmobiles-t748399/' },
      { name: 'Kiruna: Abisko National Park Northern Lights Tour', type: 'Chase to Abisko', price: '$165', via: 'GetYourGuide · 4.5★ (523)', platform: 'gyg', url: 'https://www.getyourguide.com/kiruna-l89537/from-kiruna-abisko-national-park-northern-lights-tour-t457388/' },
      { name: 'Kiruna Northern Lights Tour with Photographer', type: 'Photo chase', price: '$199', via: 'Viator · 5.0★ (822)', platform: 'viator', url: 'https://www.viator.com/tours/Kiruna/Kiruna-northern-lights-tour-with-photographer-guide/d50546-250256P10' },
      { name: 'Kiruna: Northern Lights Guided Husky Sledding Adventure', type: 'Husky', price: '$242', via: 'GetYourGuide · 4.8★ (124)', platform: 'gyg', url: 'https://www.getyourguide.com/kiruna-l89537/kiruna-self-drive-husky-northern-lights-tour-t437976/' },
      { name: 'Aurora Sky Station Night Visit', type: 'Mountain station', price: 'SEK 1,295', via: 'Swedish Tourist Association', platform: 'direct', url: 'https://www.swedishtouristassociation.com/activities/abisko-stf-aurora-sky-station-night-visit/' },
    ],
    stays: [
      { name: 'STF Abisko Turiststation', kind: 'Mountain station by the park · 8.8 (2,958)', price: 'from US$172', note: BK, platform: 'booking', url: 'https://www.booking.com/hotel/se/stf-abisko.html' },
      { name: 'Abisko Mountain Lodge', kind: 'Lodge', price: 'from US$222', note: BK, platform: 'booking', url: 'https://www.booking.com/hotel/se/abisko-mountain-lodge.html' },
      { name: 'Aurora River Camp – Glass igloos & cabins', kind: 'Glass igloos near Kiruna · 9.2 (721)', price: 'from US$189', note: BK, platform: 'booking', url: 'https://www.booking.com/hotel/se/aurora-river-camp.html' },
      { name: 'Icehotel, Jukkasjärvi', kind: 'Ice hotel and warm rooms · 8.9 (2,234)', price: 'from US$372', note: BK, platform: 'booking', url: 'https://www.booking.com/hotel/se/icehotel.html' },
    ],
    tips: [
      'Book the Aurora Sky Station early for December to March; it sells out.',
      'Turn off headlamps and phone screens while you wait: your eyes need 15 minutes in the dark.',
      'January in Abisko is typically around -10 °C by day and -16 °C at night (unofficial climate averages). Dress for standing still, not hiking.',
      'Base in Kiruna if you want restaurants and the Icehotel; base in Abisko if you want to step outside your door into the dark.',
    ],
    faq: [
      ['Is Abisko good for the northern lights?', 'Yes. It sits under the auroral oval, has very little light pollution, and its rain-shadow location often keeps a patch of clear sky when the region is cloudy. No official success rate is published, so treat it as good odds, not a promise.'],
      ['How much does the Aurora Sky Station cost?', 'For the 2026–27 season the Night Visit starts at SEK 1,295 and the Northern Light Dinner at SEK 2,395 per adult; a chairlift ticket alone is SEK 260.'],
      ['When is the best time to see the aurora in Abisko?', 'The Swedish Tourist Association says late August to April, with mid-November to mid-March the best period.'],
      ['Can you see the northern lights in Kiruna?', `Yes. Our model puts the Kp needed for Kiruna at ${kpSays(KP.kiruna)}. Kiruna Lapland gives the season as late August to April, with the strongest displays usually in September, October and March. Get away from the town centre lights: Luossavaara, the town hill, and Camp Ripan are the easy spots.`],
      ['How far is Abisko from Kiruna, and how do you get there?', 'Abisko is 93 km west of Kiruna on the E10. SJ trains run daily on the Kiruna–Narvik line (buy tickets online in advance; they are not sold at the station or on board), and Kiruna Buss line 950 and a daily shared transfer also serve Abisko.'],
    ],
    sources: [['Swedish Tourist Association: Aurora Sky Station guide', 'https://www.swedishtouristassociation.com/guides/aurora-sky-station/'], ['Swedish Lapland: Abisko Aurora Sky Station', 'https://www.swedishlapland.com/stories/abisko-aurora-sky-station-worlds-best-place-experience-northern-lights/'], ['Kiruna Lapland: polar night', 'https://kirunalapland.se/en/?p=2756'], ['Kiruna Lapland: northern lights in Kiruna', 'https://kirunalapland.se/en/northern-lights/'], ['Kiruna Lapland: getting to Abisko', 'https://kirunalapland.se/en/plan-your-trip/abisko-bjorkliden-riksgransen-narvik/'], ['Swedish Institute of Space Physics: history', 'https://www.irf.se/en/om-irf/historik/'], ['SSC: Esrange Space Center', 'https://sscspace.com/esrange/']],
  },

  'finnish-lapland': {
    mainCity: 'rovaniemi-finland', base: 'Rovaniemi, Levi and Saariselkä', toursChecked: CHECKED,
    h1: 'Northern lights in Finnish Lapland: Rovaniemi, Levi, Saariselkä and the glass igloos',
    title: 'Finnish Lapland Northern Lights: Igloos, Tours & Forecast',
    description: 'Northern lights in Finnish Lapland: FMI odds, where to watch in Rovaniemi and Levi, glass igloo prices, tours from $86 and a live verdict for tonight.',
    lede: 'Finnish Lapland is where the glass igloo was born: a heated bed under a glass dome, so you can watch for the aurora without standing in -25 °C. The odds improve the further north you go, and Finland\'s weather service publishes exactly how much.',
    glance: [['Season', 'Late August – early April'], ['Clear-night odds', '~50% at Levi and Saariselkä, 75% at Kilpisjärvi'], ['Airports', 'Rovaniemi, Kittilä (Levi), Ivalo (Saariselkä, Inari)'], ['Tours from', '$86 per adult'], ['Glass igloos', 'from about €278 a night (autumn)']],
    sections: [
      { h: 'How often will I see it?', html: '<p>The Finnish Meteorological Institute gives the chance of seeing aurora on a dark, cloudless night: about <b>75% at Kilpisjärvi</b> in the far northwest, <b>roughly 50% at the Lapland resorts</b> such as Levi and Saariselkä, about 25% at Oulu and about once a month on the south coast. Visit Rovaniemi puts it at around 150 nights a year across Finnish Lapland. The best months for northern Finland, says FMI, are March and early April.</p>' },
      { h: 'Rovaniemi, Levi or Saariselkä?', html: '<p><b>Rovaniemi</b> (on the Arctic Circle, airport 10 km from town) has the most tours, Santa Claus Village and the biggest choice of igloo hotels, but it is the furthest south of the three. <b>Levi</b> (Kittilä airport, 15 km) is a ski resort with igloos on the fells. <b>Saariselkä and Inari</b> (Ivalo airport) are the furthest north and the quietest, home of Kakslauttanen, the original glass igloo resort.</p>' },
      { h: 'About the "100% guaranteed" tours', html: '<p>Many Rovaniemi chases are sold with a guarantee: if you see nothing, you get a refund or a free second night. The terms differ, so read each listing. They are a sensible choice if you only have two or three nights.</p>' },
      { h: 'Northern lights in Rovaniemi', html: `<p>Rovaniemi has the most flights, hotels and tours, but it is also the furthest south of the big bases. Our model puts the Kp needed for <a href="${href('/northern-lights/rovaniemi-finland/')}">Rovaniemi</a> at ${kpSays(KP.rovaniemi)} (${KP_HOW}). The Finnish Meteorological Institute does not give a figure for Rovaniemi itself: its odds per dark, cloudless night are roughly 50% at the Lapland resorts further north and roughly 25% around Oulu and Kuusamo, and Rovaniemi lies between the two. Visit Rovaniemi gives the season as late August to the end of March or early April.</p>
<p><b>Where to watch on your own.</b> Visit Rovaniemi recommends four public spots, from brightest to darkest: the <b>Arctic Garden</b> by Arktikum, a riverside park you can walk to from the centre; <b>Ounasvaara</b>, the hill by the town, also walkable, with raised viewpoints and fairly dark surroundings; the <b>Olkkajärvi lean-to shelter</b>, about 15 minutes’ drive out; and the <b>Arctic Circle Hiking Area</b>, about 20 minutes’ drive, where the sky is darkest. Two rules from the same guide: never stop or park at the roadside to watch, and stay off frozen lakes and rivers unless the ice is confirmed safe.</p>
<p><b>Getting there.</b> Rovaniemi airport is about 10 km from the centre, so you can land in the afternoon and be watching the same night. Without a car, the two walkable spots or a tour are the practical choices.</p>` },
      { h: 'Northern lights in Levi', html: `<p>Levi lies 1.3° of latitude (about 145 km) further north than Rovaniemi, and the odds rise with it. Our model puts the Kp needed for <a href="${href('/northern-lights/levi-finland/')}">Levi</a> at ${kpSays(KP.levi)}, and the Finnish Meteorological Institute names Levi among the Lapland ski resorts where a dark, cloudless night shows aurora roughly half the time. Levi’s own site gives a season of about seven months, from mid-August to mid-April, with September to March the best, and says the best chances are usually between 9 pm and 1 am.</p>
<p><b>Where to watch near Levi.</b> Get away from the resort’s lights to a spot with an open view to the north. Levi’s tourist board suggests the frozen lakes <b>Immeljärvi</b> and <b>Levijärvi</b>, and on nights when low cloud sits at the treeline, heading up <b>Levi fell</b> or neighbouring <b>Kätkä fell</b>, where you may find yourself above the cloud.</p>
<p><b>Getting there.</b> Kittilä airport is about 15 km from Levi. The tour table below includes a guaranteed-sighting tour from Levi.</p>` },
    ],
    tours: [
      { name: 'Rovaniemi: Northern Lights Tour – 100% Guarantee & Photos', type: 'Guaranteed chase', price: '$128', via: 'GetYourGuide · 4.9★ (3,143)', platform: 'gyg', url: 'https://www.getyourguide.com/rovaniemi-l2653/rovaniemi-northern-lights-guaranteed-tour-w100-refund-t1026632/' },
      { name: 'Rovaniemi: Northern Lights Tour – Guarantee, small group', type: 'Guaranteed chase', price: '$107', via: 'GetYourGuide · 4.6★ (4,703)', platform: 'gyg', url: 'https://www.getyourguide.com/rovaniemi-l2653/northern-lights-tour-guaranteed-viewing-unlimited-mileage-t492901/' },
      { name: 'Rovaniemi: Northern Lights Sleigh or Snowmobile Hunt with BBQ', type: 'Snowmobile', price: '$86', via: 'GetYourGuide · 4.0★ (846)', platform: 'gyg', url: 'https://www.getyourguide.com/rovaniemi-l2653/rovaniemi-northern-lights-snowmobile-hunt-t301578/' },
      { name: 'Rovaniemi: Northern Lights Hunt + Photos, 100% Guarantee', type: 'Guaranteed chase', price: '$121', via: 'Viator · 4.9★ (1,119)', platform: 'viator', url: 'https://www.viator.com/tours/Rovaniemi/Aurora-Hunting-Guarantee-Tour/d22130-436343P4' },
      { name: 'Levi: Northern Lights Tour with Guaranteed Sightings', type: 'Guaranteed chase', price: '$184', via: 'GetYourGuide · 4.7★ (685)', platform: 'gyg', url: 'https://www.getyourguide.com/kittila-l165074/levi-northern-lights-tour-with-guaranteed-sightings-t693623/' },
      { name: 'Saariselkä: Aurora Hunting Photography Tour', type: 'Photo chase', price: '$151', via: 'GetYourGuide · 4.8★ (479)', platform: 'gyg', url: 'https://www.getyourguide.com/saariselka-l181615/saariselka-aurora-hunting-tour-with-northern-lights-experts-t826892/' },
      { name: 'Saariselkä: Northern Lights & Reindeer Sledding Tour', type: 'Reindeer', price: '$205', via: 'GetYourGuide · 4.6★ (163)', platform: 'gyg', url: 'https://www.getyourguide.com/saariselka-l181615/saariselka-northern-lights-reindeer-sledding-tour-t805244/' },
      { name: 'Inari/Ivalo: Aurora Hunting Tour by Car with Warm Drinks', type: 'Car chase', price: '$156', via: 'GetYourGuide · 4.7★ (79)', platform: 'gyg', url: 'https://www.getyourguide.com/ivalo-l187030/inariivalo-aurora-hunting-tour-by-car-with-warm-drinks-t863793/' },
    ],
    stays: [
      { name: 'Kakslauttanen Arctic Resort – Igloos and Chalets', kind: 'Saariselkä · the original glass igloos', price: 'from €501 half board in winter; €278 in autumn', note: 'Rates from the resort\'s own site; Booking.com showed from US$671 for 20–21 Jan 2027.', platform: 'booking', url: 'https://www.booking.com/hotel/fi/hotelli-kakslauttanen.html' },
      { name: 'Arctic SnowHotel & Glass Igloos', kind: 'Rovaniemi · snow hotel opens 15 Dec', price: 'from US$505', note: BK, platform: 'booking', url: 'https://www.booking.com/hotel/fi/arctic-glass-igloos.html' },
      { name: 'Levi Aurora Igloo', kind: 'Levi', price: 'from US$564', note: BK, platform: 'booking', url: 'https://www.booking.com/hotel/fi/levi-aurora-igloo.html' },
      { name: 'Wilderness Hotel Inari & Igloos', kind: 'Inari, by the lake · 9.3 (1,765)', price: 'from US$710', note: BK, platform: 'booking', url: 'https://www.booking.com/hotel/fi/wilderness-inari.html' },
      { name: 'Star Arctic Hotel', kind: 'Saariselkä, on the fell top', price: 'from US$488', note: BK, platform: 'booking', url: 'https://www.booking.com/hotel/fi/star-arctic.html' },
    ],
    tips: [
      'Pack for real cold: Visit Rovaniemi gives -30 to -15 °C for January, and Inari can drop below -40 °C.',
      'For the best odds per clear night, go north of Rovaniemi: Saariselkä, Inari or Kilpisjärvi.',
      'In a glass igloo, ask whether the glass is heated (no frost) and whether there is an aurora alarm.',
      'Autumn (September–October) is cheaper, the lakes are unfrozen and reflect the aurora, and the nights are already dark.',
    ],
    faq: [
      ['What are the chances of seeing the northern lights in Finnish Lapland?', 'The Finnish Meteorological Institute says that on a dark, cloudless night the chance is about 75% at Kilpisjärvi and roughly 50% at resorts like Levi and Saariselkä.'],
      ['How much does a glass igloo cost in Finland?', 'Kakslauttanen lists winter half board from €501 a night and autumn rates from €278. Booking.com showed most Lapland igloo resorts between about US$500 and US$1,250 a night for a January stay.'],
      ['Is Rovaniemi good for the northern lights?', 'It is good, with the most tours and hotels, but it is further south than Levi or Saariselkä, so a clear night is a little less likely to bring aurora.'],
      ['Where can I see the northern lights in Rovaniemi without a tour?', 'Visit Rovaniemi recommends four public spots: the Arctic Garden by Arktikum and Ounasvaara hill, both walkable from the centre, the Olkkajärvi lean-to shelter about 15 minutes’ drive away, and the Arctic Circle Hiking Area about 20 minutes’ drive away, which has the darkest sky. Never stop at the roadside to watch, and stay off the ice.'],
      ['Can you see the northern lights in Levi?', `Yes, often. Our model puts the Kp needed for Levi at ${kpSays(KP.levi)}, and the Finnish Meteorological Institute says aurora shows on roughly half of dark, cloudless nights at Lapland resorts such as Levi. Watch from the lakes Immeljärvi or Levijärvi, or from the top of Levi or Kätkä fell when low cloud sits at the treeline.`],
    ],
    sources: [['Finnish Meteorological Institute: auroras in Finland', 'https://en.ilmatieteenlaitos.fi/auroras-in-finland'], ['Visit Rovaniemi: northern lights season', 'https://www.visitrovaniemi.fi/seasons/northern-lights-season/'], ['Kakslauttanen: glass igloos', 'https://www.kakslauttanen.fi/accommodation/glass-igloos/'], ['Finavia: Lapland airports', 'https://www.finavia.fi/en/lapland-airports'], ['Inari: arctic weather', 'https://www.inari.fi/en/services/make-inari-your-home/living-in-inari/arctic-weather-and-conditions.html'], ['Visit Rovaniemi: where to watch the northern lights responsibly', 'https://visitrovaniemi.fi/a-guide-for-responsible-northern-lights-experience-in-rovaniemi'], ['Levi: best time to see the northern lights', 'https://www.levi.fi/en/news-and-stories/best-time-to-see-the-northern-lights/']],
  },

  iceland: {
    mainCity: 'reykjavik-iceland', base: 'Reykjavík and Akureyri', toursChecked: CHECKED,
    h1: 'Northern lights in Iceland: Reykjavík tours, the north and when to go',
    title: 'Northern Lights in Iceland: Best Time, Tours & Forecast',
    description: 'Iceland northern lights guide: the season (September to April), dark spots inside Reykjavík, bus, minibus, 4x4 and boat tour prices from $82, aurora hotels like Hotel Rangá, and a live verdict.',
    lede: 'Iceland sits under the auroral oval and is a short flight from Europe and the US east coast. The aurora is rarely the problem here; the weather is. Fronts cross the island fast, so the trick is flexibility: a tour with a free retry, or a car and the cloud forecast.',
    glance: [['Season', 'September – April (late Aug at the edges)'], ['Polar night', 'None: Iceland is south of the Arctic Circle'], ['Airport', 'Keflavík (KEF), ~50 km from Reykjavík'], ['Tours from', '$82 per adult'], ['Kp needed', 'Kp 1–2 is often enough']],
    sections: [
      { h: 'When to go', html: '<p>Visit Iceland gives September to April, and notes that the weeks around the September and March equinoxes are often the most active. Visit Reykjavík puts the peak at November to March. Iceland has no polar night, but from October to March the nights are long enough.</p>' },
      { h: 'Seeing it from Reykjavík', html: '<p>On a strong night you can see the aurora from the city itself. Visit Reykjavík suggests Grótta lighthouse, Öskjuhlíð around Perlan, Elliðaárdalur valley and Lake Elliðavatn about 15 minutes\' drive out. For fainter nights, the tours drive an hour or more into the dark countryside.</p>' },
      { h: 'Which tour to pick', html: '<p><b>Big-bus tours</b> ($70–92) are cheapest and usually offer a free retry if you see nothing. <b>Minibus and small-group tours</b> ($96–165) go further and stay longer. <b>Super-jeep 4x4 tours</b> ($137–162) reach places buses cannot in snow. <b>Boat tours</b> from the Old Harbour ($80–101) are short and calm. In the north, Akureyri minibus tours start around $107.</p>' },
      { h: 'Driving yourself', html: '<p>Safetravel, Iceland\'s official safety site, is blunt: never stop on the road or an unsafe shoulder to look at the sky; park only where it is allowed. Check road.is for conditions and en.vedur.is for the aurora and cloud forecast before you set off.</p>' },
    ],
    tours: [
      { name: 'Reykjavík: Northern Lights Bus Tour with Hot Cocoa', type: 'Bus', price: '$82', via: 'GetYourGuide · 4.2★ (15,874)', platform: 'gyg', url: 'https://www.getyourguide.com/reykjavik-l30/iceland-northern-lights-bus-tour-from-reykjavik-w-hot-cocoa-t67019/' },
      { name: 'Small-Group Premium Northern Lights Tour from Reykjavík', type: 'Minibus', price: '$115', via: 'GetYourGuide · 4.4★ (3,379)', platform: 'gyg', url: 'https://www.getyourguide.com/reykjavik-l30/from-reykjavik-premium-northern-lights-tour-by-minibus-t93690/' },
      { name: 'Northern Lights Midnight Adventure, Small Group', type: 'Minibus', price: '$128', via: 'Viator · 4.8★ (1,015)', platform: 'viator', url: 'https://www.viator.com/tours/Reykjavik/Midnight-Adventure/d905-107666P1' },
      { name: 'Northern Lights Tour with Pro Photos, Small Group (free retry)', type: 'Photo minibus', price: '$165', via: 'GetYourGuide · 4.8★ (488)', platform: 'gyg', url: 'https://www.getyourguide.com/reykjavik-l30/reykjavik-aurora-minibus-w-pro-photos-free-retry-t437480/' },
      { name: 'Northern Lights Small-Group 4x4 Tour with Photos', type: 'Super jeep', price: '$137', via: 'GetYourGuide · 4.4★ (571)', platform: 'gyg', url: 'https://www.getyourguide.com/reykjavik-l30/northern-lights-4x4-off-road-adventure-with-treats-photos-t778477/' },
      { name: 'Reykjavík: Northern Lights Yacht Tour', type: 'Boat', price: '$101', via: 'GetYourGuide · 4.4★ (1,417)', platform: 'gyg', url: 'https://www.getyourguide.com/reykjavik-l30/reykjavik-northern-lights-yacht-tour-t174270/' },
      { name: 'Akureyri: Northern Lights Tour from Akureyri', type: 'Minibus (north)', price: '$107', via: 'GetYourGuide · 4.4★ (147)', platform: 'gyg', url: 'https://www.getyourguide.com/akureyri-l2028/northern-lights-tour-from-akureyri-t817947/' },
    ],
    stays: [
      { name: 'Hotel Rangá', kind: 'Hella, south coast · own observatory', price: 'Age of Aurora: from €1,328 for 4 nights, 2 people', note: 'Official offer, 1 Oct 2026 – 15 Apr 2027 except 23 Dec – 4 Jan. Booking.com showed US$437 a night for 10–11 Feb 2027.', platform: 'booking', url: 'https://www.booking.com/hotel/is/ranga-hella.html' },
      { name: 'ION Adventure Hotel', kind: 'Nesjavellir, by Thingvellir', price: 'from US$328', note: 'Booking.com, one night 10–11 Feb 2027, two adults.', platform: 'booking', url: 'https://www.booking.com/hotel/is/fosshotel-hengill.html' },
      { name: 'Aurora Igloo South', kind: 'Hella · 8.8 (1,370)', price: 'from US$192', note: BK, platform: 'booking', url: 'https://www.booking.com/hotel/is/aurora-igloo-hella.html' },
      { name: 'Hotel Akureyri', kind: 'Akureyri, the north', price: 'from US$162', note: BK, platform: 'booking', url: 'https://www.booking.com/hotel/is/akureyri.html' },
    ],
    tips: [
      'Book a tour that offers a free retry, and do it early in your trip so you have nights left to use it.',
      'Ask your hotel for an aurora wake-up call, and bring a red headlamp so you keep your night vision.',
      'Weather fronts often hit the south and north differently: if Reykjavík is clouded in, check the forecast for Akureyri and Mývatn.',
      'Domestic flights to Akureyri leave from Reykjavík city airport, not Keflavík.',
    ],
    faq: [
      ['When is the best time to see the northern lights in Iceland?', 'September to April, according to Visit Iceland, with the weeks around the equinoxes often the most active. November to March gives the longest nights.'],
      ['Can you see the northern lights from Reykjavík?', 'Yes, on strong nights. Visit Reykjavík suggests Grótta lighthouse, Öskjuhlíð and Lake Elliðavatn. Tours drive further out for fainter displays.'],
      ['How much is a northern lights tour in Iceland?', 'On 9 December 2026, big-bus tours from Reykjavík started at about $82, small groups at $96–165, super-jeeps at about $137, and boat tours at about $80–101 per adult.'],
    ],
    sources: [['Visit Iceland: northern lights', 'https://www.visiticeland.com/article/northern-lights-in-iceland/'], ['Visit Reykjavík: northern lights in Reykjavík', 'https://visitreykjavik.is/northern-lights-in-reykjavik'], ['Safetravel: northern lights safety', 'https://safetravel.is/northern-lights-safety/'], ['Visit Akureyri: northern lights', 'https://www.visitakureyri.is/en/see-and-do/winter/northern-lights'], ['Hotel Rangá: Age of Aurora', 'https://hotelranga.is/offers/ageofaurora/'], ['GetYourGuide: Reykjavík northern lights tours', 'https://www.getyourguide.com/reykjavik-l30/northern-lights-tc310/']],
  },

  fairbanks: {
    mainCity: 'fairbanks-alaska', base: 'Fairbanks', toursChecked: CHECKED,
    h1: 'Northern lights in Fairbanks, Alaska: odds, tours and where to stay',
    title: 'Fairbanks Northern Lights: Season, Tours & Forecast',
    description: 'Fairbanks aurora guide: visible on about four of five clear, dark nights (Explore Fairbanks), the August 21 – April 21 season, viewing spots, tour prices from $130, Chena Hot Springs and a live verdict.',
    lede: 'Fairbanks is the American answer to Tromsø: right under the auroral oval, but inland, so the winter air is dry, cold and often clear. Explore Fairbanks says the aurora shows on average four nights out of five when the sky is clear and dark, and that three nights or more out late in the evening give better than a 90% chance.',
    glance: [['Season', 'August 21 – April 21'], ['Odds', '4 of 5 clear, dark nights; >90% with 3+ nights'], ['Flights', 'Direct from Seattle year-round'], ['Tours from', '$130 per adult'], ['December average', '-4.3 °F (-20 °C)']],
    sections: [
      { h: 'When to go', html: '<p>Explore Fairbanks gives the aurora season as August 21 to April 21. There is no polar night (Fairbanks is just south of the Arctic Circle), but from October to March the nights are long. Late winter (February–March) combines long nights with less brutal cold than December and January.</p>' },
      { h: 'Where to watch', html: '<p>Explore Fairbanks lists viewing spots by distance from town: Creamer\'s Field (about 2 miles), Chena Lake Recreation Area (17 miles), Cleary Summit (20 miles, 2,233 ft), Murphy Dome (25 miles, 2,877 ft), and Chena Hot Springs at the end of a 58-mile road. The hills get you above the ice fog that can sit over town on very cold nights.</p>' },
      { h: 'Tours or your own car?', html: '<p>Lodge and cabin viewing ($95–200) gives you a warm room to wait in. Photo chases ($199–376) move with the clouds and send you the pictures. You can drive yourself, but in snow use 4WD or AWD for the hill roads, expect spotty phone signal and moose, and note that most rental companies forbid the Dalton Highway.</p>' },
    ],
    tours: [
      { name: 'Northern Lights Tour with Free Photos – Arctic Night Tours', type: 'Photo chase', price: '$225', via: 'GetYourGuide · 4.8★ (303)', platform: 'gyg', url: 'https://www.getyourguide.com/fairbanks-l977/northern-lights-tour-with-free-photos-arctic-night-tours-t547741/' },
      { name: 'Northern Lights Chasing with Photography in Fairbanks', type: 'Photo chase', price: '$199', via: 'Viator · 4.8★ (556)', platform: 'viator', url: 'https://www.viator.com/tours/Fairbanks/Aurora-Chasing-Tours/d5269-285562P1' },
      { name: 'Aurora Glass House Experience at Cleary Summit', type: 'Lodge viewing', price: '$179', via: 'GetYourGuide · 4.6★ (57)', platform: 'gyg', url: 'https://www.getyourguide.com/fairbanks-l977/fairbanks-aurora-glass-house-experience-at-cleary-summit-t1199274/' },
      { name: 'Northern Lights & Murphy Dome Tour', type: 'Hilltop viewing', price: '$130', via: 'GetYourGuide · 4.2★ (50)', platform: 'gyg', url: 'https://www.getyourguide.com/fairbanks-l977/northern-lights-murphy-dome-tour-t14767/' },
      { name: 'Northern Lights & Chena Hot Springs Tour', type: 'Hot springs', price: '$275', via: 'GetYourGuide · 4.5★ (179)', platform: 'gyg', url: 'https://www.getyourguide.com/fairbanks-l977/fairbanks-northern-lights-chena-hot-springs-tour-t68318/' },
      { name: 'Moonlight Dog Sled, Dinner & Northern Lights', type: 'Dog sled', price: '$320', via: 'GetYourGuide · 4.5★ (140)', platform: 'gyg', url: 'https://www.getyourguide.com/fairbanks-l977/6-hours-moonlight-dog-sled-tour-dinner-and-northern-lights-t14087/' },
      { name: 'Arctic Circle Northern Lights Full-Day Trip', type: 'Arctic Circle', price: '$330', via: 'GetYourGuide · 4.5★ (175)', platform: 'gyg', url: 'https://www.getyourguide.com/fairbanks-l977/full-day-adventure-northern-lights-yukon-arctic-circle-t12802/' },
    ],
    stays: [
      { name: 'Chena Hot Springs Resort', kind: '58 miles out · hot springs under the aurora', price: 'from US$220 + taxes', note: 'Booking.com, one night 10–11 Feb 2027, two adults.', platform: 'booking', url: 'https://www.booking.com/hotel/us/chena-hot-springs-resort.html' },
      { name: 'Borealis Basecamp', kind: 'Igloos and cubes, 25 miles out', price: '2-night packages $1,990–2,115', note: 'Official per-party packages with shuttle and aurora wake-up calls.', platform: 'direct', url: 'https://borealisbasecamp.net/' },
      { name: 'Pike\'s Waterfront Lodge', kind: 'In town, on the river', price: 'from US$197', note: BK, platform: 'booking', url: 'https://www.booking.com/hotel/us/fairbanks-1850-hoselton-drive.html' },
      { name: 'Best Western Plus Pioneer Park Inn', kind: 'In town', price: 'from US$114', note: BK, platform: 'booking', url: 'https://www.booking.com/hotel/us/pioneer-park-inn.html' },
    ],
    tips: [
      'Stay three nights or more: Explore Fairbanks puts the odds above 90% for visitors out late on three or more nights.',
      'December averages -4.3 °F, and on about three December days a year it reaches -40 °F. Plan for it.',
      'Ask your hotel for an aurora wake-up call, and pick up a free Aurora Certificate at the Morris Thompson visitor center.',
      'Alaska Railroad runs only on weekends in winter, so most visitors fly in via Seattle.',
    ],
    faq: [
      ['What are the chances of seeing the northern lights in Fairbanks?', 'Explore Fairbanks says the aurora is visible on average four nights out of five when the sky is clear and dark, and that visitors staying three or more nights and out late have better than a 90% chance.'],
      ['When is aurora season in Fairbanks?', 'August 21 to April 21, according to Explore Fairbanks.'],
      ['Where is the best place to see the northern lights near Fairbanks?', 'Away from town lights and above the ice fog: Cleary Summit, Murphy Dome, Chena Lake or out at Chena Hot Springs. Creamer\'s Field works on strong nights close to town.'],
    ],
    sources: [['Explore Fairbanks: aurora season', 'https://www.explorefairbanks.com/explore-the-area/aurora-season'], ['Explore Fairbanks: viewing locations', 'https://www.explorefairbanks.com/explore-the-area/aurora-season/aurora-viewing-locations/'], ['Explore Fairbanks: transportation', 'https://www.explorefairbanks.com/explore-the-area/travel-tips/transportation/'], ['Alaska Climate Research Center: December in Fairbanks', 'https://akclimate.org/december-in-fairbanks/'], ['GetYourGuide: Fairbanks northern lights tours', 'https://www.getyourguide.com/fairbanks-l977/northern-lights-tc310/']],
  },

  yellowknife: {
    mainCity: 'yellowknife-canada', base: 'Yellowknife', toursChecked: CHECKED,
    h1: 'Northern lights in Yellowknife: Canada\'s aurora capital',
    title: 'Yellowknife Northern Lights: Tours, Packages & Forecast',
    description: 'Yellowknife aurora guide: up to 240 active nights a year and about a 98% chance over three nights (NWT Tourism), fall and winter seasons, tours from $52, Aurora Village packages and a live verdict.',
    lede: 'Yellowknife sits on flat taiga right under the auroral oval, with a dry continental climate that keeps the sky clear for long stretches. Northwest Territories Tourism counts up to 240 nights of active northern lights a year and says three nights give you about a 98% chance of seeing them.',
    glance: [['Seasons', 'Mid-Aug – Sept, and mid-Nov – early April'], ['Odds', '~98% over three nights (NWT Tourism)'], ['Flights', '1.5–2.5 h from Edmonton, Calgary, Vancouver'], ['Tours from', '$52 per adult'], ['Aurora Village', '3 nights from CAD 970 per person']],
    sections: [
      { h: 'Two seasons', html: '<p>NWT Tourism splits the year in two: a fall season from mid-August to the end of September, when the lakes are open and reflect the aurora, and a winter season from mid-November to early April, with snow, frozen lakes and long nights.</p>' },
      { h: 'Getting there', html: '<p>Yellowknife (YZF) has direct flights from Edmonton (about 1.5 h), Calgary (about 2 h) and Vancouver (about 2.5 h), and seasonal flights from Whitehorse, Toronto and Ottawa. Most aurora camps are 20–30 minutes out of town.</p>' },
      { h: 'Packages or tours', html: '<p>Aurora Village, the best-known camp, sells hotel-and-aurora packages for winter 2026–27 from CAD 715 per person for two nights and CAD 970 for three, with airport transfers and a five-piece winter clothing rental included (meals and 5% GST extra). If you have your own hotel, bus tours start at about $52 and cabin-based nights at about $96–100.</p>' },
    ],
    tours: [
      { name: 'Yellowknife: Northern Lights Bus Tour with Photos', type: 'Bus', price: '$52', via: 'GetYourGuide · 4.7★ (329)', platform: 'gyg', url: 'https://www.getyourguide.com/yellowknife-l32648/from-yellowknife-northern-lights-bus-tour-with-photographer-t435281/' },
      { name: 'Northern Lights Tour Yellowknife', type: 'Bus', price: '$68', via: 'Viator · 4.8★ (443)', platform: 'viator', url: 'https://www.viator.com/tours/Yellowknife/Aurora-Tour/d23637-107890P1' },
      { name: 'Yellowknife: Northern Lights Chasing Tour by Bus', type: 'Bus chase', price: '$70', via: 'GetYourGuide · 4.8★ (74)', platform: 'gyg', url: 'https://www.getyourguide.com/yellowknife-l32648/yellowknife-northern-lights-chasing-tour-by-bus-t1178864/' },
      { name: 'Madeline Lake: Aurora Lodge and Aurora Chasing Tour', type: 'Lodge', price: '$96', via: 'GetYourGuide · 4.6★ (56)', platform: 'gyg', url: 'https://www.getyourguide.com/yellowknife-l32648/madeline-lake-aurora-lodge-and-aurora-chasing-tour-t992008/' },
      { name: 'Yellowknife: Aurora Borealis Tour with Cozy Cabin Base', type: 'Cabin', price: '$99', via: 'GetYourGuide · 4.7★ (85)', platform: 'gyg', url: 'https://www.getyourguide.com/yellowknife-l32648/from-yellowknife-aurora-borealis-tour-with-cozy-cabin-base-t435474/' },
      { name: 'Yellowknife: 2-Night Aurora Hunting and Viewing in a Cabin', type: '2 nights', price: '$226', via: 'GetYourGuide · 4.5★ (12)', platform: 'gyg', url: 'https://www.getyourguide.com/yellowknife-l32648/yellowknife-2-night-aurora-hunting-and-viewing-in-a-cabin-t975413/' },
    ],
    stays: [
      { name: 'Aurora Village packages', kind: 'Hotel + 2–3 aurora nights + transfers + winter clothing', price: '3 nights from CAD 970 per person', note: 'Winter/Spring 2026–27, double occupancy, plus 5% GST.', platform: 'direct', url: 'https://auroravillage.com/' },
      { name: 'The Explorer Hotel', kind: 'Downtown', price: 'from US$217', note: BK, platform: 'booking', url: 'https://www.booking.com/hotel/ca/the-explorer.html' },
      { name: 'Chateau Nova Yellowknife', kind: 'Downtown', price: 'from US$234', note: BK, platform: 'booking', url: 'https://www.booking.com/hotel/ca/chateau-nova-yellowknife.html' },
    ],
    tips: [
      'Plan three nights at least: that is what the 98% figure assumes.',
      'January averages around -25 °C (unofficial climate data). Packages that include parka, boots and mitts are worth it if you live somewhere warm.',
      'Aurora Village transfers meet Air Canada and WestJet flights only, between noon and 9 pm.',
      'Fall trips (late August–September) are warmer and the open lakes double the show.',
    ],
    faq: [
      ['Is Yellowknife good for the northern lights?', 'It is one of the best places on Earth for them: under the auroral oval, with a dry, clear climate. NWT Tourism counts up to 240 nights of active aurora a year.'],
      ['How many nights do I need in Yellowknife to see the aurora?', 'NWT Tourism and Canadian Geographic both cite about a 98% chance of seeing the aurora at least once over three nights in peak season.'],
      ['When is the best time to see the northern lights in Yellowknife?', 'Mid-November to early April for winter, or mid-August to the end of September for the fall season with open lakes.'],
    ],
    sources: [['NWT Tourism: aurora', 'https://spectacularnwt.com/what-to-do/aurora'], ['NWT Tourism: northern lights numbers', 'https://spectacularnwt.com/story/northern-lights-numbers'], ['Canadian Geographic: chasing auroras in Yellowknife', 'https://canadiangeographic.ca/articles/chasing-auroras-in-yellowknife/'], ['NWT Tourism: getting here by air', 'https://spectacularnwt.com/travel-info/getting-here-air'], ['Aurora Village packages', 'https://auroravillage.com/?p=157'], ['GetYourGuide: Yellowknife northern lights tours', 'https://www.getyourguide.com/yellowknife-l32648/northern-lights-tc310/']],
  },
};
