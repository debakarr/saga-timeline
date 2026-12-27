import { SAGAS } from './data/sagas.js';
import { FACTS } from './data/facts.js';
export { REGIONS } from './data/sagas.js';

export const sagas = SAGAS.map(s => {
  const titles = s.titles.map((t, story) => ({ ...t, ...FACTS[t.id], story }));
  const released = titles.toSorted((a, b) => a.date.localeCompare(b.date));
  released.forEach((t, i) => { t.release = i; });
  // Two threads cross when story order and release order disagree about a pair.
  const crossings = titles.reduce((n, a, i) => n + titles.slice(i + 1).filter(b => a.release > b.release).length, 0);
  return { ...s, titles, released, crossings };
});

// Always-current list of services for one title in one country.
export const whereToWatch = (t, region) => `https://www.themoviedb.org/${t.kind}/${t.tmdb}/watch?locale=${region}`;

const NETFLIX_ORIGINALS = new Set(['t-zero', 'camp-cretaceous', 'chaos-theory', 'skull-island-series']);
const DISNEY_OWNED = new Set(['star-wars', 'alien', 'predator', 'apes', 'x-men', 'indiana-jones', 'pirates', 'marvel', 'toy-story']);
// Sony's Spider-Man films sit in the Marvel saga but are not on Disney+ everywhere.
const onDisney = (t, sagaId) => t.id === 'spider-friendly' || (DISNEY_OWNED.has(sagaId) && !t.id.startsWith('mcu-spider'));

// Direct title pages, limited to services that plausibly carry the title there.
export function directLinks(t, sagaId, region) {
  const on = t.on, india = region === 'IN';
  return [
    on.disney && !india && onDisney(t, sagaId) && ['Disney+', `https://www.disneyplus.com/browse/${on.disney}`],
    on.hotstar && india && ['JioHotstar', `https://www.hotstar.com/in/${on.hotstar}`],
    // Netflix pages were checked from India only, see scripts/fetch-facts.mjs.
    on.netflix && (india || NETFLIX_ORIGINALS.has(t.id)) && ['Netflix', `https://www.netflix.com/title/${on.netflix}`],
    on.hbo && !india && ['HBO Max', `https://play.hbomax.com/${on.hbo}`],
    on.prime && ['Prime Video', `https://www.primevideo.com/detail/${on.prime}`],
    on.appleMovie && t.appleIn.includes(region) && ['Apple TV', `https://tv.apple.com/${region.toLowerCase()}/movie/${on.appleMovie}`],
    on.appleShow && t.appleIn.includes(region) && ['Apple TV', `https://tv.apple.com/${region.toLowerCase()}/show/${on.appleShow}`],
  ].filter(Boolean);
}
