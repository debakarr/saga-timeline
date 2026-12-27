import { sagas, REGIONS, whereToWatch, directLinks } from './model.js';
import { cover } from './art.js';
import { scene, startCode } from './scenes.js';

const $ = (selector, root = document) => root.querySelector(selector);
const app = $('#app'), regionSelect = $('#region');
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// Private windows can refuse storage; the site then works without remembering.
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(`saga-timeline:${key}`)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(`saga-timeline:${key}`, JSON.stringify(value)); } catch { /* not remembered */ } },
};
const seen = new Set(store.get('seen', []));
let order = store.get('order', 'story');
let region = store.get('region', guessRegion());

function guessRegion() {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
  if (/Kolkata|Calcutta/.test(zone)) return 'IN';
  const code = new Intl.Locale(navigator.language).region;
  return REGIONS.includes(code) ? code : 'US';
}
const countryNames = new Intl.DisplayNames(['en'], { type: 'region' });
const countryName = code => countryNames.of(code);
const inCountry = code => `in ${/^(US|GB|NL|PH|AE)$/.test(code) ? 'the ' : ''}${countryName(code)}`;

const seenIn = saga => saga.titles.filter(t => seen.has(t.id)).length;
const ordered = saga => order === 'story' ? saga.titles : saga.released;
const nextUp = saga => ordered(saga).find(t => !seen.has(t.id));

// The poster sits on top of the drawn cover, which shows through if the image is gone.
const poster = (t, { wide = false, alt = '' } = {}) => t.poster
  ? `<img class="poster${(t.poster.w > t.poster.h) === wide ? '' : ' whole'}" src="${esc(t.poster.src)}" width="${t.poster.w}" height="${t.poster.h}" alt="${esc(alt)}" loading="lazy" decoding="async" onerror="this.remove()">` : '';

/* The tangle: one thread per title, from its place in the story to its place in release order. */
function tangle(saga, { width, height, links }) {
  const y = i => ((i + .5) / saga.titles.length * height).toFixed(1);
  const threads = saga.titles.map(t => {
    const d = `M0 ${y(t.story)}C${width * .5} ${y(t.story)} ${width * .5} ${y(t.release)} ${width} ${y(t.release)}`;
    const thread = `<path class="thread${seen.has(t.id) ? ' lit' : ''}" data-thread="${t.id}" d="${d}"/>`;
    return links ? `<a href="#/${saga.id}/${t.id}" data-title="${t.id}" aria-label="${esc(t.title)}: ${t.story + 1} in the story, ${t.release + 1} in release order">${thread}<path class="hit" d="${d}"/></a>` : thread;
  }).join('');
  return `<svg class="tangle" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" ${links ? 'role="group" aria-label="Story order against release order"' : 'aria-hidden="true"'}>${threads}</svg>`;
}

function renderHome() {
  document.title = 'Saga Timeline: watch orders for famous film series';
  document.body.className = 'home';
  const started = sagas.filter(s => seenIn(s) && nextUp(s));
  const half = Math.ceil(sagas.length / 2);
  app.innerHTML = `
    <section class="intro">
      <h1 tabindex="-1">${sagas.length} sagas, put in&nbsp;order</h1>
      <p>Pick one off the shelf. See it in story order or release order, tick off what you have seen, and find where it streams in your country.</p>
    </section>
    <nav aria-label="Sagas">
      ${[sagas.slice(0, half), sagas.slice(half)].map(row => `<div class="shelf">${row.map((s, i) => `
        <a class="spine t-${s.id}" href="#/${s.id}" style="--titles:${Math.min(s.titles.length, 24)};--dip:${[0, 22, 8, 30, 14, 4, 26, 12, 34, 6, 20, 10][i % 12]}px" data-caption="${esc(s.tagline)}">
          ${poster(s.titles.find(t => t.id === s.front), { wide: s.layout === 'quad' })}
          ${tangle(s, { width: 100, height: 400 })}
          <span class="spine-name">${esc(s.name)}</span>
          <span class="spine-count">${seenIn(s) ? `${seenIn(s)}/${s.titles.length}` : s.titles.length}<span class="sr"> ${seenIn(s) ? 'seen' : 'titles'}</span></span>
        </a>`).join('')}</div>`).join('')}
    </nav>
    <p class="caption" id="caption">The threads on each spine run from story order to release order. More crossings, more argument.</p>
    ${started.length ? `
    <section class="resume">
      <h2>Next up</h2>
      <ul>${started.map(s => { const t = nextUp(s); return `
        <li><a class="t-${s.id}" href="#/${s.id}/${t.id}"><span class="cover">${cover(t.art)}${poster(t)}</span><span><b>${esc(t.title)}</b><span>${esc(s.name)}, ${seenIn(s)} of ${s.titles.length} seen</span></span></a></li>`; }).join('')}
      </ul>
    </section>` : ''}`;
  const caption = $('#caption'), hint = caption.textContent;
  for (const spine of app.querySelectorAll('.spine')) {
    const show = () => { caption.textContent = spine.dataset.caption; };
    const hide = () => { caption.textContent = hint; };
    spine.addEventListener('pointerenter', show); spine.addEventListener('focus', show);
    spine.addEventListener('pointerleave', hide); spine.addEventListener('blur', hide);
  }
}

const runtime = t => t.kind === 'tv' ? plural(t.episodes, 'episode') : `${t.minutes} min`;
const years = t => {
  const from = t.date.slice(0, 4), to = t.end?.slice(0, 4);
  return to && to !== from ? `${from}–${to}` : from;
};

function card(t, saga, position) {
  const direct = directLinks(t, saga.id, region);
  const isSeen = seen.has(t.id);
  return `
    <li class="card${isSeen ? ' seen' : ''}" id="t-${t.id}" data-id="${t.id}" style="view-transition-name:t-${t.id}">
      <div class="cover">${cover(t.art)}${poster(t, { wide: saga.layout === 'quad', alt: `Poster for ${t.title}` })}<span class="number">${esc(saga.unit)} ${String(position).padStart(2, '0')}</span></div>
      <div class="body">
        <p class="when">${esc(order === 'story' ? t.when : years(t))}</p>
        <h3>${esc(t.title)}</h3>
        <p class="blurb">${esc(t.blurb)}</p>
        <p class="meta">${t.kind === 'tv' ? 'Series' : 'Film'}, ${order === 'story' ? `${years(t)}, ` : ''}${runtime(t)}${order === 'story' ? '' : `. Story date: ${esc(t.when)}`}${t.tag ? `<span class="tag">${esc(t.tag)}</span>` : ''}</p>
        <div class="actions">
          <a class="watch" href="${whereToWatch(t, region)}" target="_blank" rel="noopener" aria-label="Where to watch ${esc(t.title)} ${inCountry(region)} (new tab)">Where to watch</a>
          ${direct.map(([name, url]) => `<a class="direct" href="${esc(url)}" target="_blank" rel="noopener" aria-label="${esc(t.title)} on ${name} (new tab)">${name}</a>`).join('')}
        </div>
        <label class="tick"><input type="checkbox" ${isSeen ? 'checked' : ''} aria-label="Seen ${esc(t.title)}"><span>Seen</span></label>
      </div>
    </li>`;
}

const drawList = saga => { $('#list').innerHTML = ordered(saga).map((t, i) => card(t, saga, i + 1)).join(''); };

function drawProgress(saga) {
  const next = nextUp(saga);
  document.body.style.setProperty('--seen', seenIn(saga) / saga.titles.length);
  const minutes = saga.titles.filter(t => t.kind === 'movie' && !seen.has(t.id)).reduce((n, t) => n + t.minutes, 0);
  $('#progress').innerHTML = `<b>${seenIn(saga)} of ${saga.titles.length} seen.</b> ${next
    ? `Next: <a href="#/${saga.id}/${next.id}">${esc(next.title)}</a>${minutes ? `<span class="to-go">. ${plural(Math.ceil(minutes / 60), 'hour')} of film to go.</span>` : ''}`
    : 'That is the whole saga.'}`;
}

function renderSaga(saga) {
  document.title = `${saga.name} watch order | Saga Timeline`;
  document.body.className = `saga t-${saga.id} l-${saga.layout}`;
  const i = sagas.indexOf(saga), previous = sagas.at(i - 1), following = sagas[(i + 1) % sagas.length];
  app.innerHTML = `
    <section class="hero">
      ${scene(saga)}
      <div class="hero-text">
        <h1 tabindex="-1">${esc(saga.name)}</h1>
        <p class="tagline">${esc(saga.tagline)}</p>
        <p class="first"><b>First time?</b> ${esc(saga.first)}</p>
      </div>
    </section>
    <div class="bar">
      <fieldset class="switch">
        <legend class="sr">Order</legend>
        ${[['story', 'Story order'], ['release', 'Release order']].map(([value, label]) => `<label><input type="radio" name="order" value="${value}" ${order === value ? 'checked' : ''}><span>${label}</span></label>`).join('')}
      </fieldset>
      <p id="progress" role="status"></p>
    </div>
    <h2 class="sr">Titles</h2>
    <ol class="list" id="list"></ol>
    <section class="tangled">
      <h2>How the two orders tangle</h2>
      <figure class="knot">
        <div class="knot-axis"><span>Story order</span><span>Release order</span></div>
        ${tangle(saga, { width: 400, height: 300, links: true })}
        <figcaption id="readout"></figcaption>
      </figure>
    </section>
    <nav class="pager" aria-label="Other sagas">
      <a class="t-${previous.id}" href="#/${previous.id}"><span>Previous</span><b>${esc(previous.name)}</b></a>
      <a class="t-${following.id}" href="#/${following.id}"><span>Next</span><b>${esc(following.name)}</b></a>
    </nav>`;
  drawList(saga);
  drawProgress(saga);
  const code = $('canvas.code');
  if (code) startCode(code);

  const readout = $('#readout');
  const rest = saga.crossings ? `${plural(saga.crossings, 'crossing')}. Threads light up as you tick titles off.` : 'No crossings. Threads light up as you tick titles off.';
  readout.textContent = rest;
  for (const link of app.querySelectorAll('.knot a')) {
    const t = saga.titles.find(t => t.id === link.dataset.title);
    const show = () => { readout.textContent = `${t.title}: ${t.when}. Released ${t.date.slice(0, 4)}.`; };
    const hide = () => { readout.textContent = rest; };
    link.addEventListener('pointerenter', show); link.addEventListener('focus', show);
    link.addEventListener('pointerleave', hide); link.addEventListener('blur', hide);
  }
  for (const radio of app.querySelectorAll('[name=order]')) radio.addEventListener('change', () => {
    order = radio.value;
    store.set('order', order);
    const redraw = () => { drawList(saga); drawProgress(saga); };
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(redraw);
    else redraw();
  });
  $('#list').addEventListener('change', event => {
    const item = event.target.closest('.card'), { id } = item.dataset, on = event.target.checked;
    on ? seen.add(id) : seen.delete(id);
    store.set('seen', [...seen]);
    item.classList.toggle('seen', on);
    $(`.knot [data-thread="${id}"]`).classList.toggle('lit', on);
    drawProgress(saga);
  });
}

let shown = null;
function route() {
  const [, sagaId, titleId] = location.hash.split('/');
  const saga = sagas.find(s => s.id === sagaId);
  const firstLoad = shown === null, key = saga?.id ?? 'home';
  if (shown !== key) {
    saga ? renderSaga(saga) : renderHome();
    shown = key;
    scrollTo(0, 0);
    if (!firstLoad) $('h1', app).focus({ preventScroll: true });
  }
  const target = titleId && document.getElementById(`t-${titleId}`);
  if (target) {
    target.scrollIntoView({ block: 'center', behavior: 'instant' });
    $('input', target).focus({ preventScroll: true });
    target.classList.remove('found');
    void target.offsetWidth;
    target.classList.add('found');
  }
}

regionSelect.innerHTML = REGIONS.map(code => [countryName(code), code]).sort().map(([name, code]) => `<option value="${code}" ${code === region ? 'selected' : ''}>${name}</option>`).join('');
regionSelect.addEventListener('change', () => {
  region = regionSelect.value;
  store.set('region', region);
  const saga = sagas.find(s => s.id === shown);
  if (saga) drawList(saga);
});
// Following the same link twice does not fire hashchange, so replay it.
app.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#/"]');
  if (link && link.getAttribute('href') === location.hash) route();
});
addEventListener('hashchange', route);
route();
