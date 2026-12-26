// Data and theme checks: node scripts/check.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sagas, REGIONS, whereToWatch, directLinks } from '../model.js';
import { SHAPE_NAMES, cover } from '../art.js';
import { SCENE_IDS, scene } from '../scenes.js';

const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
const luminance = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)
  .reduce((sum, c, i) => sum + c * [.2126, .7152, .0722][i], 0);
const contrast = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + .05) / (lo + .05); };

assert.equal(new Set(sagas.map(s => s.id)).size, sagas.length, 'saga ids are unique');
const articles = new Map();
for (const { id, wiki } of sagas.flatMap(s => s.titles)) {
  assert.equal(articles.get(id) ?? wiki, wiki, `${id}: one id, one title`);
  articles.set(id, wiki);
}
assert.equal(new Set(articles.values()).size, articles.size, 'no article is used by two ids');
for (const s of sagas) {
  assert.equal(new Set(s.titles.map(t => t.id)).size, s.titles.length, `${s.id}: title ids are unique`);
  assert.deepEqual(s.released.map(t => t.release), s.titles.map((_, i) => i), `${s.id}: release order has no gaps`);
  for (const t of s.titles) {
    assert.match(t.date ?? '', /^\d{4}-\d\d-\d\d$/, `${t.id}: date`);
    assert.match(t.tmdb ?? '', /^\d+$/, `${t.id}: TMDB id`);
    assert.ok(t.kind === 'tv' ? t.episodes : t.minutes, `${t.id}: length`);
    for (const shape of t.art.split(';')) assert.ok(SHAPE_NAMES.includes(shape.split(' ')[0]), `${t.id}: shape ${shape}`);
    assert.doesNotMatch(cover(t.art), /NaN|undefined/, `${t.id}: cover draws`);
    assert.ok(/^https:\/\/(upload\.wikimedia\.org|static\.tvmaze\.com)\//.test(t.poster?.src) && t.poster.w && t.poster.h, `${t.id}: poster`);
    for (const region of REGIONS) for (const url of [whereToWatch(t, region), ...directLinks(t, s.id, region).map(l => l[1])])
      assert.ok(URL.canParse(url) && !url.includes('undefined'), `${t.id}: ${url}`);
  }
  assert.ok(s.titles.some(t => t.id === s.front), `${s.id}: front title`);
  assert.ok(['zig', 'wall', 'quad', 'rows'].includes(s.layout), `${s.id}: layout`);
  assert.ok(SCENE_IDS.includes(s.id), `${s.id}: scene`);
  assert.doesNotMatch(scene(s), /NaN|undefined/, `${s.id}: scene draws`);
  const rule = css.match(new RegExp(`^\\.t-${s.id}\\s*\\{(.*)\\}`, 'm'));
  assert.ok(rule, `${s.id}: theme`);
  const v = Object.fromEntries([...rule[1].matchAll(/--(\w+): (#\w{6})/g)].map(m => [m[1], m[2]]));
  for (const [fg, bg] of [['ink', 'bg'], ['ink', 'card'], ['soft', 'bg'], ['soft', 'card'], ['accent', 'card'], ['accent', 'bg'], ['on', 'accent']])
    assert.ok(contrast(v[fg], v[bg]) >= 4.5, `${s.id}: ${fg} on ${bg} is ${contrast(v[fg], v[bg]).toFixed(2)}`);
}
// Known order, so a bad date or a swapped sort shows up.
assert.equal(sagas.find(s => s.id === 'star-wars').released[0].id, 'sw-4');
assert.equal(sagas.find(s => s.id === 'fast').released[2].id, 'ff-3');
console.log(`OK: ${sagas.length} sagas, ${sagas.reduce((n, s) => n + s.titles.length, 0)} entries. Crossings: ${sagas.map(s => `${s.name} ${s.crossings}`).join(', ')}`);
