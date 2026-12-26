// Draws a cover from a short description such as "stars;sun 70 110 26;dunes 205".
// Everything is original line-and-shape work on a 200 by 300 canvas, coloured by
// the saga's theme variables: --sky1, --sky2, --land, --glow and --line.
const glow = 'var(--glow)', line = 'var(--line)', sky = 'var(--sky2)';

function seeded(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
}
const range = n => [...Array(n).keys()];
const circle = (x, y, r, attrs) => `<circle cx="${x}" cy="${y}" r="${r}" ${attrs}/>`;
const path = (d, attrs) => `<path d="${d}" ${attrs}/>`;
const stroke = (color, width) => `fill="none" stroke="${color}" stroke-width="${width}"`;

// Each shape gets (args, rnd, land), where land is the fill for this layer:
// ground drawn later is nearer, so it is darker.
const SHAPES = {
  stars: (a, rnd) => range(46).map(() => circle((rnd() * 200).toFixed(1), (rnd() * 210).toFixed(1), (0.4 + rnd() * 1.1).toFixed(1), `fill="${line}"`)).join(''),
  rain: (a, rnd) => range(34).map(() => { const x = rnd() * 200, y = rnd() * 220; return path(`M${x.toFixed(1)} ${y.toFixed(1)}v${(12 + rnd() * 46).toFixed(1)}`, `stroke="${line}" stroke-width="1.4" stroke-dasharray="5 3" opacity="${(0.25 + rnd() * 0.6).toFixed(2)}"`); }).join(''),
  sun: ([x, y, r]) => circle(x, y, r * 1.5, `fill="${glow}" opacity=".18"`) + circle(x, y, r, `fill="${glow}"`),
  moon: ([x, y, r]) => circle(x, y, r, `fill="${line}"`) + circle(x - r * .3, y - r * .25, r * .2, `fill="${sky}" opacity=".35"`) + circle(x + r * .3, y + r * .3, r * .28, `fill="${sky}" opacity=".25"`),
  planet: ([x, y, r]) => circle(x, y, r, `fill="${line}"`) + path(`M${x - r} ${y}a${r} ${r} 0 0 0 ${2 * r} 0a${r} ${r * .45} 0 0 1 ${-2 * r} 0`, `fill="${sky}" opacity=".45"`),
  ringed: ([x, y, r], rnd) => SHAPES.planet([x, y, r], rnd) + `<ellipse cx="${x}" cy="${y}" rx="${r * 1.8}" ry="${r * .42}" transform="rotate(-18 ${x} ${y})" ${stroke(glow, 2.5)}/>`,
  ring: ([x, y, r]) => circle(x, y, r, stroke(glow, 4)),
  eye: ([x, y, r]) => circle(x, y, r * 1.45, `fill="${glow}" opacity=".2"`) + circle(x, y, r, `fill="${glow}"`) + `<ellipse cx="${x}" cy="${y}" rx="${r * .22}" ry="${r * .8}" fill="${sky}"/>`,
  egg: ([x, y, r]) => path(`M${x} ${y - r * 1.35}C${x + r * .8} ${y - r * 1.2} ${x + r} ${y + r} ${x} ${y + r}S${x - r * .8} ${y - r * 1.2} ${x} ${y - r * 1.35}`, 'fill="var(--land)"') + path(`M${x} ${y - r * 1.2}L${x - r * .14} ${y - r * .5}L${x + r * .12} ${y - r * .1}L${x} ${y + r * .45}`, stroke(glow, Math.max(2, r * .1))),
  dunes: ([y], rnd, land) => path(`M0 ${y}C40 ${y - 22} 70 ${y - 10} 105 ${y + 4}S170 ${y - 18} 200 ${y - 6}V300H0Z`, `fill="${land}"`),
  peaks: ([y], rnd, land) => path(`M0 ${y + 24}${range(9).map(i => `L${(i + .5) * 23} ${(y + (i % 2 ? 26 : -18) + rnd() * 20 - 10).toFixed(0)}`).join('')}L200 ${y + 20}V300H0Z`, `fill="${land}"`),
  trees: ([y], rnd, land) => path(`M0 ${y + 12}${range(20).map(i => `L${i * 10 + 5} ${(y - 8 - rnd() * 26).toFixed(0)}L${i * 10 + 10} ${y + 12}`).join('')}V300H0Z`, `fill="${land}"`),
  city: ([y], rnd, land) => path(`M0 ${y}${range(14).map(i => `V${(y - 34 + rnd() * 48).toFixed(0)}H${((i + 1) * 14.3).toFixed(0)}`).join('')}V300H0Z`, `fill="${land}"`)
    + range(16).map(() => `<rect x="${(rnd() * 192).toFixed(0)}" y="${(y + 18 + rnd() * 60).toFixed(0)}" width="3" height="5" fill="${glow}"/>`).join(''),
  waves: ([y], rnd, land) => path(`M0 ${y}${range(8).map(() => 'q12.5 -9 25 0').join('')}V300H0Z`, `fill="${land}"`) + range(3).map(i => path(`M${20 + i * 25} ${y + 18 + i * 15}h${70 - i * 14}`, stroke(line, 1.5) + ' opacity=".45"')).join(''),
  grid: ([y], rnd, land) => `<rect y="${y}" width="200" height="${300 - y}" fill="${land}"/>` + range(11).map(i => path(`M${60 + i * 8} ${y}L${-300 + i * 80} 300`, stroke(line, 1) + ' opacity=".55"')).join('') + range(5).map(i => path(`M0 ${y + (300 - y) * (i / 5) ** 1.6}H200`, stroke(line, 1) + ' opacity=".55"')).join(''),
  road: ([y], rnd, land) => path(`M94 ${y}H106L190 300H10Z`, `fill="${land}"`) + path(`M100 ${y + 8}V300`, stroke(glow, 3) + ' stroke-dasharray="10 12"'),
  beam: ([x]) => path(`M${x - 3} 0H${x + 3}L${x + 26} 300H${x - 26}Z`, `fill="${glow}" opacity=".32"`),
  blade: ([x, y, tilt]) => `<g transform="rotate(${tilt} ${x} ${y})">${path(`M${x} ${y}V${y - 95}`, stroke(glow, 9) + ' stroke-linecap="round" opacity=".3"')}${path(`M${x} ${y}V${y - 95}`, stroke(glow, 4) + ' stroke-linecap="round"')}${path(`M${x} ${y}v22`, stroke(line, 6))}</g>`,
  bolt: ([x, y]) => path(`M${x + 8} ${y}l-22 42h16l-12 38l34 -50h-17l15 -30Z`, `fill="${glow}"`),
  slash: () => range(3).map(i => path(`M${62 + i * 32} 74q12 60 -18 122`, stroke(glow, 6) + ' stroke-linecap="round"')).join(''),
  tri: ([x, y, r], rnd, land) => path(`M${x} ${y - r * 1.4}L${x + r} ${y + r * .4}H${x - r}Z`, `fill="${land}" stroke="${line}" stroke-width="2.5"`),
  tower: ([x], rnd, land) => path(`M${x - 9} 300L${x - 5} 128H${x - 9}V116H${x + 9}V128H${x + 5}L${x + 9} 300Z`, `fill="${land}"`) + circle(x, 122, 2.6, `fill="${glow}"`),
  castle: ([x, y], rnd, land) => path(`M${x - 62} 300V${y}l8 -20l8 20v14h16V${y - 34}l10 -30l10 30v42h12V${y - 14}l8 -24l8 24v28h14V${y + 4}l8 -20l8 20V300Z`, `fill="${land}"`) + [[-54, 16], [-20, -14], [10, 6], [40, 22]].map(([dx, dy]) => `<rect x="${x + dx - 1.5}" y="${y + dy}" width="3" height="7" fill="${glow}"/>`).join(''),
  house: ([x, y], rnd, land) => path(`M${x - 34} ${y}L${x} ${y - 38}L${x + 34} ${y}H${x + 28}V300H${x - 28}V${y}Z`, `fill="${land}"`) + `<rect x="${x - 6}" y="${y - 12}" width="12" height="16" fill="${glow}"/>`,
  door: ([x, y, r]) => `<rect x="${x - r}" y="${y - r * 2.6}" width="${r * 2}" height="${r * 2.6}" fill="${glow}"/>` + `<rect x="${x - r * .72}" y="${y - r * 2.3}" width="${r * 1.44}" height="${r * 2.3}" fill="${sky}"/>` + circle(x + r * .5, y - r * 1.1, r * .08 + 1, `fill="${glow}"`),
  arch: ([x, y, r]) => path(`M${x - r} 300V${y - r}a${r} ${r} 0 0 1 ${r * 2} 0V300`, stroke(line, 7)),
  tree: ([x, y, r], rnd, land) => path(`M${x} 300V${y - r}M${x} ${y - r * .3}l${-r * .7} ${-r * .8}M${x} ${y - r * .6}l${r * .7} ${-r * .8}M${x} ${y - r}l${-r * .3} ${-r * .7}M${x} ${y - r}l${r * .25} ${-r * .75}`, stroke(land, 5) + ' stroke-linecap="round"'),
  cross: ([x, y, r]) => path(`M${x} ${y - r}V${y + r * 1.4}M${x - r * .7} ${y - r * .25}H${x + r * .7}`, stroke(glow, Math.max(3, r * .2))),
  wheel: ([x, y, r]) => circle(x, y, r, `fill="var(--land)" stroke="${line}" stroke-width="${r * .2}"`) + range(8).map(i => path(`M${x} ${y}L${(x + Math.cos(i * Math.PI / 4) * r * .85).toFixed(1)} ${(y + Math.sin(i * Math.PI / 4) * r * .85).toFixed(1)}`, stroke(line, 2.5))).join('') + circle(x, y, r * .22, `fill="${glow}"`),
  foot: ([x, y, r]) => [-32, 0, 32].map(t => `<path transform="rotate(${t} ${x} ${y})" d="M${x - r * .24} ${y}L${x} ${y - r * 1.7}L${x + r * .24} ${y}Z" fill="${glow}"/>`).join('') + circle(x, y, r * .38, `fill="${glow}"`),
};
const GROUND = new Set(['dunes', 'peaks', 'trees', 'city', 'waves', 'grid', 'road', 'castle', 'house', 'tower', 'tree', 'tri']);
export const SHAPE_NAMES = Object.keys(SHAPES);

export function cover(art) {
  const rnd = seeded(art);
  let layer = 0;
  const shapes = art.split(';').map(part => {
    const [name, ...args] = part.trim().split(' ');
    const near = GROUND.has(name) ? Math.min(100, 48 + 26 * layer++) : 100;
    return SHAPES[name](args.map(Number), rnd, `color-mix(in oklab, var(--land) ${near}%, var(--sky2))`);
  }).join('');
  return `<svg class="art" viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${shapes}</svg>`;
}
