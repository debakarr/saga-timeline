// Generates data/facts.js: release dates, runtimes and streaming IDs from
// Wikidata (CC0), poster addresses from Wikipedia and TVmaze.
// Usage: node scripts/fetch-facts.mjs [--new]
// With --new, titles already in data/facts.js keep what they have.
// Run it from India: Netflix only answers for the country you ask from, and the
// site shows Netflix links to Indian visitors on the strength of this check.
import { writeFileSync } from 'node:fs';
import { SAGAS, REGIONS } from '../data/sagas.js';
import { FACTS } from '../data/facts.js';

const headers = { 'User-Agent': 'saga-timeline-build/1.0' };
const wait = seconds => new Promise(done => setTimeout(done, seconds * 1000));
const get = async (host, params) => {
  for (let attempt = 0; attempt < 6; attempt++) {
    await wait(1);
    const res = await fetch(`https://${host}/w/api.php?${new URLSearchParams({ format: 'json', ...params })}`, { headers });
    if (res.ok) return res.json();
    if (res.status !== 429) throw new Error(`${host} answered ${res.status}`);
    const pause = Number(res.headers.get('retry-after')) || 60;
    console.warn(`${host} asked for a ${pause} second pause`);
    await wait(pause);
  }
  throw new Error(`${host} kept refusing, try again later`);
};
const chunks = (list, n) => list.length ? [list.slice(0, n), ...chunks(list.slice(n), n)] : [];

const ids = [...new Set(SAGAS.flatMap(s => s.titles).map(t => t.id))];
const kept = process.argv.includes('--new') ? FACTS : {};
const byWiki = new Map(SAGAS.flatMap(s => s.titles).filter(t => !kept[t.id]).map(t => [t.wiki, t.id]));
const qids = new Map();
for (const group of chunks([...byWiki.keys()], 50)) {
  const { query } = await get('en.wikipedia.org', { action: 'query', prop: 'pageprops', ppprop: 'wikibase_item', redirects: 1, titles: group.join('|') });
  const moved = Object.fromEntries([...(query.normalized ?? []), ...(query.redirects ?? [])].map(r => [r.from, r.to]));
  const pages = Object.fromEntries(Object.values(query.pages).map(p => [p.title, p.pageprops?.wikibase_item]));
  for (const wiki of group) {
    let title = wiki;
    while (moved[title]) title = moved[title];
    if (!pages[title]) throw new Error(`No Wikidata item for "${wiki}"`);
    qids.set(wiki, pages[title]);
  }
}

const entities = {};
for (const group of chunks([...qids.values()], 50))
  Object.assign(entities, (await get('www.wikidata.org', { action: 'wbgetentities', props: 'claims', ids: group.join('|') })).entities);

const SERVICES = {
  netflix: ['P1874'], disney: ['P13902'], hotstar: ['P11049'], prime: ['P14440'],
  appleMovie: ['P9586'], appleShow: ['P9751'], hbo: ['P8298'],
};
// Wikidata lists IDs for titles a service has since dropped, so keep only pages that still load.
// Netflix also answers 200 for titles it has dropped, with an empty page marked unavailable.
const LIVE_CHECKS = {
  netflix: v => [`https://www.netflix.com/title/${v}`, '/in/title/', '"isAvailable":true'],
  hbo: v => [`https://play.hbomax.com/${v}`, 'hbomax.com/'],
  prime: v => [`https://www.primevideo.com/detail/${v}`, '/detail/'],
};
const isLive = async (service, id) => {
  if (!LIVE_CHECKS[service]) return true;
  const [url, expected, marker = ''] = LIVE_CHECKS[service](id);
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(20000) });
    return res.ok && res.url.includes(expected) && (await res.text()).includes(marker);
  } catch { return false; }
};
// Apple TV carries a title in some countries and answers 404 in others.
const appleCountries = async (type, id) => (await Promise.all(REGIONS.map(async region => {
  const url = `https://tv.apple.com/${region.toLowerCase()}/${type}/${id}`;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(20000) });
      await res.body?.cancel();
      if (res.ok) return region;
      if (res.status === 404) return null;
    } catch { /* try again */ }
    await wait(1.5);
  }
  throw new Error(`Apple TV did not answer for ${url}`);
}))).filter(Boolean);

// Posters are linked, never copied: only the address and size go into facts.js.
// Films use the poster on their Wikipedia article. Series articles mostly show a
// logo, so those come from TVmaze, whose API allows linking to its images.
const POSTER_FILES = { animatrix: 'File:The-animatrix-poster.jpeg' }; // the article leads with no usable image
const poster = info => info && { src: info.source.split('?')[0], w: info.width, h: info.height };
const posters = new Map();
for (const group of chunks([...byWiki.keys()], 50)) {
  const { query } = await get('en.wikipedia.org', { action: 'query', prop: 'pageimages|pageprops', piprop: 'original', pilicense: 'any', pilimit: 50, ppprop: 'wikibase_item', redirects: 1, titles: group.join('|') });
  for (const page of Object.values(query.pages)) posters.set(page.pageprops.wikibase_item, poster(page.original));
}
const posterFile = async file => {
  const { query } = await get('en.wikipedia.org', { action: 'query', prop: 'imageinfo', iiprop: 'url|size', titles: file });
  const { url, width, height } = Object.values(query.pages)[0].imageinfo[0];
  return poster({ source: url, width, height });
};
const seriesPoster = async imdb => {
  await wait(.6); // TVmaze allows 20 calls in 10 seconds
  const res = await fetch(`https://api.tvmaze.com/lookup/shows?imdb=${imdb}`, { headers });
  if (!res.ok) return undefined;
  const { id } = await res.json();
  const images = await (await fetch(`https://api.tvmaze.com/shows/${id}/images`, { headers })).json();
  const best = images.filter(i => i.type === 'poster').sort((a, b) => b.main - a.main)[0]?.resolutions.original;
  return best && { src: best.url, w: best.width, h: best.height };
};

// Wikidata is wrong or silent on these, Wikipedia is right.
const EPISODES = { 'spider-noir': 8 };
const MINUTES = { 'godzilla-vs-kong': 113, 'dark-knight': 152, 'spidey-2': 127, lightyear: 105, 'shrek-3': 93, 'shrek-halls': 21, 'scared-shrekless': 26, 'httyd-2': 102, 'httyd-homecoming': 22 };
const facts = {};
for (const [wiki, id] of byWiki) {
  const claims = entities[qids.get(wiki)].claims;
  const values = (...props) => props.flatMap(p => claims[p] ?? [])
    .filter(c => c.rank !== 'deprecated' && c.mainsnak.snaktype === 'value').map(c => c.mainsnak.datavalue.value);
  // Exact days beat year-only claims, which would otherwise sort as 1 January.
  const dates = (...props) => {
    const all = values(...props).filter(v => v.precision >= 9), exact = all.filter(v => v.precision === 11);
    return (exact.length ? exact : all).map(v => v.time.slice(1, 11).replaceAll('-00', '-01')).sort();
  };
  const movie = values('P4947')[0], tv = values('P4983')[0];
  const isShow = Boolean(tv && !movie);
  const f = { qid: qids.get(wiki), kind: isShow ? 'tv' : 'movie', tmdb: movie ?? tv, date: (isShow && dates('P580')[0]) || dates('P577')[0] };
  if (isShow) { f.end = dates('P582').at(-1); f.episodes = EPISODES[id] ?? (Number(values('P1113')[0]?.amount) || undefined); }
  else f.minutes = MINUTES[id] ?? (Number(values('P2047')[0]?.amount) || undefined);
  f.on = Object.fromEntries(Object.entries(SERVICES).map(([k, props]) => [k, values(...props)[0]]).filter(([, v]) => v));
  for (const [service, value] of Object.entries(f.on)) if (!(await isLive(service, value))) delete f.on[service];
  const apple = f.on.appleMovie ?? f.on.appleShow;
  if (apple) f.appleIn = await appleCountries(f.on.appleMovie ? 'movie' : 'show', apple);
  f.poster = POSTER_FILES[id] ? await posterFile(POSTER_FILES[id]) : isShow ? await seriesPoster(values('P345')[0]) : posters.get(f.qid);
  if (!f.poster) console.warn(`No poster for ${id}`);
  facts[id] = f;
}
writeFileSync(new URL('../data/facts.js', import.meta.url),
  `// Generated by scripts/fetch-facts.mjs from Wikidata (CC0), Wikipedia and TVmaze. Do not edit by hand.\nexport const FACTS = {\n${ids.map(id => [id, facts[id] ?? kept[id]]).map(([id, f]) => `  ${JSON.stringify(id)}: ${JSON.stringify(f)},`).join('\n')}\n};\n`);
console.log(`${ids.length} titles written, ${Object.keys(facts).length} looked up`);
