// One set piece per saga, drawn behind the page heading. Original drawings that
// nod to a moment in the films. Canvas is 1440 by 560 with the action on the
// right, because the heading sits on the left. Colours come from the theme.
// Movement lives in sagas.css, where --seen (0 to 1) is the share ticked off.
const range = n => [...Array(n).keys()];
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
// Repeatable scatter, so a scene looks the same on every visit.
const scatter = seed => () => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
const svg = body => `<svg viewBox="0 0 1440 560" preserveAspectRatio="xMaxYMid slice">${body}</svg>`;
const rainLines = (n, seed, color) => { const r = scatter(seed); return range(n).map(() => { const x = r() * 1440, y = r() * 560; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)}l-7 ${(26 + r() * 46).toFixed(0)}" stroke="${color}" opacity="${(.15 + r() * .4).toFixed(2)}"/>`; }).join(''); };
const flame = (x, y, s) => `<g class="flame" style="--d:${(x * 7 % 13) / 10}s"><path d="M${x} ${y}q${-9 * s} ${-12 * s} 0 ${-30 * s}q${9 * s} ${18 * s} 0 ${30 * s}" fill="var(--glow)"/><circle cx="${x}" cy="${y - 12 * s}" r="${26 * s}" fill="var(--glow)" opacity=".16"/></g>`;

const SCENES = {
  // The opening crawl, made of this saga's own titles.
  'star-wars': saga => `<div class="crawl"><div>${saga.titles.map(t => `<p>${esc(t.title)}</p>`).join('')}</div></div>`,

  // The motion tracker.
  alien: () => svg(`<g fill="none" stroke="var(--line)" stroke-width="2">
    ${range(5).map(i => `<path d="M${1060 - 95 * (i + 1)} 520a${95 * (i + 1)} ${95 * (i + 1)} 0 0 1 ${190 * (i + 1)} 0" opacity=".45"/>`).join('')}
    ${range(9).map(i => { const a = Math.PI * (i + 1) / 10; return `<path d="M1060 520L${(1060 - Math.cos(a) * 475).toFixed(0)} ${(520 - Math.sin(a) * 475).toFixed(0)}" opacity=".2"/>`; }).join('')}
    <path class="ping" d="M965 520a95 95 0 0 1 190 0" stroke-width="5"/></g>
    <g class="blips" fill="var(--glow)"><circle cx="1150" cy="205" r="13"/><circle cx="1184" cy="232" r="9"/><circle cx="935" cy="290" r="8"/></g>`),

  // Heat vision, and the three dots you do not want on you.
  predator: () => svg(`<defs><filter id="heat"><feGaussianBlur stdDeviation="13"/></filter></defs>
    <g filter="url(#heat)">${[[760, 60], [900, 40], [1240, 56], [1370, 76]].map(([x, w]) => `<rect x="${x}" y="-40" width="${w}" height="640" fill="#1b2bbd"/>`).join('')}
    <path d="M700 560q180-110 360-40t380-30v110H700Z" fill="#0f7f8f"/>
    <g fill="#d3165e"><ellipse cx="1080" cy="165" rx="58" ry="70"/><path d="M970 560q-20-300 110-310t110 310Z"/><path d="M985 300l-70 150 40 20 80-120ZM1175 300l70 150-40 20-80-120Z"/></g>
    <g fill="#ff8a1f"><ellipse cx="1080" cy="165" rx="40" ry="52"/><path d="M1010 540q-10-240 70-250t70 250Z"/></g>
    <g fill="#fff04a"><ellipse cx="1080" cy="168" rx="22" ry="32"/><ellipse cx="1080" cy="370" rx="34" ry="74"/></g></g>
    <g class="laser" fill="#ff1a1a"><circle cx="1080" cy="300" r="7"/><circle cx="1068" cy="321" r="7"/><circle cx="1092" cy="321" r="7"/></g>`),

  // What the machine sees. The readout is real: these titles, these runtimes.
  terminator: saga => svg(`<rect x="0" width="1440" height="560" fill="url(#t-red)"/><defs><linearGradient id="t-red"><stop offset=".35" stop-color="#c40d0d" stop-opacity="0"/><stop offset=".75" stop-color="#c40d0d" stop-opacity=".75"/></linearGradient></defs>
    <g fill="none" stroke="#fff" stroke-width="3"><g transform="translate(-160)"><g class="lock"><path d="M960 190v-50h50M1190 140h50v50M1240 370v50h-50M1010 420h-50v-50"/><circle cx="1100" cy="280" r="62"/><path d="M1100 190v55M1100 315v55M1010 280h55M1135 280h55"/></g></g></g>
    <g class="readout" fill="#fff" font-family="Chakra Petch, monospace" font-size="17">${saga.released.map((t, i) => `<text x="1420" y="${74 + i * 26}" text-anchor="end" style="--i:${i}">${esc(t.title.toUpperCase().slice(0, 28))} ${t.date.slice(0, 4)}</text>`).join('')}
    <text x="1420" y="${100 + saga.titles.length * 26}" text-anchor="end">TARGETS ${saga.titles.length}</text></g>`),

  // Something half buried on a beach.
  apes: () => svg(`<circle cx="860" cy="330" r="120" fill="var(--glow)" opacity=".85"/><path d="M620 380h820v60H620Z" fill="var(--sky2)" opacity=".7"/>
    <path d="M1230 560l20-330 60-70 40 30 30-60 60 20v410Z" fill="var(--line)"/>
    <g fill="var(--land)"><g transform="rotate(17 1080 470)"><path d="M1010 480q-14-150 66-160t74 160Z"/><path d="M1004 345q74-44 150 0l-4 24q-70-36-142 0Z"/>${range(7).map(i => `<path transform="rotate(${-54 + i * 18} 1079 372)" d="M1072 338L1079 226L1086 338Z"/>`).join('')}</g>
    <path d="M1196 470l34-190 22 4-20 190ZM1224 284l-10-34h52l-14 36Z"/><path d="M1240 250q-22-30 2-56 26 28 4 56Z" fill="var(--accent)"/>
    <path d="M560 480q220-60 420-20t460-30v130H480Z"/></g>
    <g fill="var(--land)"><path d="M870 470l6-44 14-6 10 8 4 42ZM882 418a9 9 0 1 1 .1 0"/></g>`),

  // The gate. It was open, which should have been a warning.
  jurassic: () => { const r = scatter(5); return svg(`<circle cx="1080" cy="300" r="210" fill="var(--glow)" opacity=".22"/>
    <path d="M640 560${range(27).map(i => `L${655 + i * 30} ${(330 - r() * 130).toFixed(0)}L${670 + i * 30} 400`).join('')}V560Z" fill="#092a1b"/>
    <g fill="var(--land)"><path d="M890 560l16-430h64l14 430ZM1180 560l14-430h64l16 430Z"/><path d="M872 130h420l-16-46H888Z"/><path d="M984 240l74 26v294h-74ZM1180 240l-74 26v294h74Z" opacity=".9"/></g>
    <g stroke="var(--accent)" stroke-width="3" opacity=".6">${range(4).map(i => `<path d="M640 ${330 + i * 52}H894M1270 ${330 + i * 52}h170"/>`).join('')}</g>
    ${flame(938, 78, 2.1)}${flame(1226, 78, 2.1)}
    <path d="M640 560q60-90 130-20 40-110 100 20ZM1270 560q50-110 100-10 30-60 70-20v30Z" fill="#04130c"/>`); },

  // The ceiling of the Great Hall.
  'wizarding-world': () => { const r = scatter(11); return svg(`${range(60).map(() => `<circle cx="${(560 + r() * 880).toFixed(0)}" cy="${(r() * 380).toFixed(0)}" r="${(.6 + r() * 1.4).toFixed(1)}" fill="var(--line)"/>`).join('')}
    <path d="M760 560V440h26v-70l22-46 22 46v70h40V340l30-64 30 64v60h50V260l34-84 34 84v120h40V310l26-54 26 54v110h60v-60l20-40 20 40v90h70v110Z" fill="var(--land)"/>
    <g fill="var(--glow)">${[[806, 392], [898, 372], [1062, 290], [1062, 340], [1190, 344], [1280, 400], [960, 440], [1120, 430]].map(([x, y]) => `<rect x="${x}" y="${y}" width="7" height="15"/>`).join('')}</g>
    ${range(17).map(i => { const x = 640 + i * 48 + r() * 20, y = 90 + r() * 190; return `<g class="float" style="--d:${(-r() * 6).toFixed(1)}s"><rect x="${(x - 4).toFixed(0)}" y="${y.toFixed(0)}" width="8" height="42" fill="var(--line)"/>${flame(Math.round(x), Math.round(y), .8)}</g>`; }).join('')}`); },

  // A ring, inscribed with every title.
  'middle-earth': saga => svg(`<path d="M600 560l90-120 60 50 110-190 70 110 60-60 110 130 90-220 90 170 60-60 100 120v70Z" fill="var(--sky2)" opacity=".75"/>
    <path d="M560 560q200-90 420-40t460-50v90Z" fill="var(--land)"/>
    <defs><path id="ring-path" d="M1080 484a214 214 0 1 1 .1 0"/></defs>
    <circle cx="1080" cy="270" r="212" fill="none" stroke="#8a5206" stroke-width="62"/><circle cx="1080" cy="270" r="212" fill="none" stroke="#d9971f" stroke-width="54"/><circle cx="1080" cy="270" r="233" fill="none" stroke="#ffe3a0" stroke-width="5" opacity=".8"/>
    <text class="inscription" font-family="Uncial Antiqua" font-size="25" fill="#4a1500"><textPath href="#ring-path" textLength="1310">${esc(saga.titles.map(t => t.title).join(' · ').slice(0, 118))}</textPath></text>`),

  matrix: () => '<canvas class="code"></canvas>',

  // The road, and what is coming down it.
  'mad-max': () => svg(`<circle cx="1080" cy="230" r="150" fill="var(--glow)" opacity=".8"/>
    <path class="dust" d="M560 330q90-150 200-90 70-140 210-70 120-120 230 0 120-70 240 60v200H560Z" fill="var(--sky1)" opacity=".5"/>
    <path d="M480 420l960-30v170H480Z" fill="#5a1b04"/><path d="M1060 400h50l190 160H820Z" fill="var(--land)"/>
    <g stroke="var(--glow)" stroke-width="8" class="lane"><path d="M1085 408V560" stroke-dasharray="16 26"/></g>
    <g fill="var(--land)"><path d="M980 440v-80l20-50h50v-40h70v40h50l20 50v80Z"/>${[1010, 1040, 1130, 1160].map(x => `<path d="M${x} 300l-8-84h8l8 84Z"/>`).join('')}${range(9).map(i => `<path d="M${976 + i * 26} 440l13 34 13-34Z"/>`).join('')}<circle cx="1000" cy="452" r="32"/><circle cx="1170" cy="452" r="32"/></g>
    ${[1006, 1036, 1126, 1156].map(x => flame(x, 214, 1.5)).join('')}
    <g fill="var(--glow)"><circle cx="1012" cy="380" r="10"/><circle cx="1158" cy="380" r="10"/></g>`),

  // The needle climbs as titles are ticked.
  fast: () => svg(`<g class="streaks" stroke-width="5" stroke-linecap="round">${range(16).map(i => `<path d="M${560 + i * 71 % 520} ${30 + i * 34}h${120 + i * 53 % 260}" stroke="${i % 2 ? 'var(--glow)' : 'var(--sky1)'}" opacity=".45"/>`).join('')}</g>
    <circle cx="1090" cy="290" r="236" fill="var(--land)" stroke="var(--glow)" stroke-width="7"/>
    ${range(9).map(i => { const a = (-210 + i * 30) * Math.PI / 180, at = r => `${(1090 + Math.cos(a) * r).toFixed(1)} ${(290 + Math.sin(a) * r).toFixed(1)}`, [x, y] = at(166).split(' '); return `<path d="M${at(222)}L${at(196)}" stroke="${i > 6 ? 'var(--sky1)' : '#fff'}" stroke-width="7"/><text x="${x}" y="${Number(y) + 11}" text-anchor="middle" font-family="Racing Sans One" font-size="34" fill="${i > 6 ? 'var(--sky1)' : '#fff'}">${i}</text>`; }).join('')}
    <path d="M1261 389A198 198 0 0 0 1288 290" fill="none" stroke="var(--sky1)" stroke-width="10"/>
    <g class="needle"><path d="M1082 296L1090 108L1098 296Z" fill="var(--sky1)"/></g><circle cx="1090" cy="290" r="24" fill="#fff"/>`),

  // A door that was shut a moment ago.
  conjuring: () => svg(`<path class="lamp" d="M1010 110h150v360l210 90H860l150-90Z" fill="var(--glow)" opacity=".5"/><rect class="lamp" x="1010" y="100" width="150" height="372" fill="var(--glow)"/>
    <path d="M1010 100l-96-34v440l96-34Z" fill="#33180f"/><circle cx="934" cy="296" r="8" fill="var(--glow)"/><path d="M990 80h190v394h-18V100H990Z" fill="#150806"/>
    <g class="rock" fill="none" stroke="#080303" stroke-width="11" stroke-linecap="round"><path d="M1046 270l18 150h78l12-62h-96M1062 420l-14 58M1142 420l10 58M1052 300h30M1056 330h28M1016 470q84 34 164 0"/></g>`),

  // The sphere where every mutant is a light.
  'x-men': () => { const r = scatter(23); return svg(`<circle cx="1070" cy="280" r="330" fill="#0d2342"/><g fill="none" stroke="#8fb4dc" opacity=".55">${range(7).map(i => `<ellipse cx="1070" cy="280" rx="${330 * Math.cos(i * .22)}" ry="${330 * Math.sin(i * .22 + .06)}"/><ellipse cx="1070" cy="280" ry="330" rx="${330 * Math.sin(i * .22 + .06)}"/>`).join('')}</g>
    <g>${range(90).map(() => { const a = r() * 6.28, d = Math.sqrt(r()) * 312, red = r() < .28; return `<circle class="mind" style="--d:${(-r() * 5).toFixed(1)}s" cx="${(1070 + Math.cos(a) * d).toFixed(0)}" cy="${(280 + Math.sin(a) * d).toFixed(0)}" r="${red ? 5 : 2.6}" fill="${red ? '#ff4545' : '#fff'}"/>`; }).join('')}</g>
    <path d="M1040 560l20-170h20l20 170Z" fill="#cfe0f2"/><circle cx="1070" cy="372" r="9" fill="#07111f"/><path d="M1061 384h18l3 26h-24Z" fill="#07111f"/>`); },

  // Down the barrel. Red rises with every film ticked.
  bond: () => svg(`<g class="barrel">${range(16).map(i => `<path transform="rotate(${i * 22.5} 1080 280)" d="M1080 100q130-60 190-210l80 30q-70 170-222 196Z" fill="${i % 2 ? '#2d2d31' : '#55555c'}"/>`).join('')}</g>
    <circle cx="1080" cy="280" r="196" fill="#0a0a0b"/><clipPath id="muzzle"><circle cx="1080" cy="280" r="180"/></clipPath><circle cx="1080" cy="280" r="180" fill="#f7f4ee"/>
    <g clip-path="url(#muzzle)"><path class="blood" d="M880 60h400v400q-20 26-40 0t-40 0-40 0-40 0-40 0-40 0-40 0-40 0-40 0-40 0Z" fill="#a3122a"/></g>
    <g class="dots" fill="#f7f4ee"><circle cx="640" cy="280" r="26"/><circle cx="740" cy="280" r="26"/></g>`),

  // Rain, neon, and one gold coin.
  'john-wick': () => svg(`<path d="M600 560V230h110V120h120v90h90V60h130v170h80V100h120v80h90V40h100v520Z" fill="#090510"/>
    <g fill="none" stroke-width="7" class="neon"><rect x="742" y="160" width="40" height="190" rx="6" stroke="var(--glow)"/><path d="M752 190h20M752 220h20M752 250h20M752 280h20M752 310h20" stroke="var(--glow)" stroke-width="5"/><rect x="1352" y="90" width="46" height="230" rx="6" stroke="var(--accent)"/><path d="M1364 130h22M1364 170h22M1364 210h22M1364 250h22" stroke="var(--accent)" stroke-width="5"/></g>
    <g class="coin"><circle cx="1080" cy="290" r="136" fill="#9a6a14"/><circle cx="1080" cy="290" r="126" fill="#e9b949"/><circle cx="1080" cy="290" r="104" fill="none" stroke="#9a6a14" stroke-width="5" stroke-dasharray="3 9"/><path d="M1080 210l20 54 56 4-44 36 14 56-46-32-46 32 14-56-44-36 56-4Z" fill="#9a6a14"/></g>
    <path d="M600 470h840v90H600Z" fill="#0b0613"/><g class="neon" opacity=".5"><path d="M720 480h90v70h-90Z" fill="var(--glow)" opacity=".4"/><path d="M1330 480h90v70h-90Z" fill="var(--accent)" opacity=".4"/><path d="M970 480h220l-30 60H1000Z" fill="#e9b949" opacity=".35"/></g>
    <g stroke-width="2" class="rain">${rainLines(90, 31, '#d8e6ff')}</g>`),

  // The vault floor, and somebody on a wire just above it.
  mission: () => svg(`<path d="M640 0h800v560H640Z" fill="#0b0b0d"/><g stroke="#3a3a40" stroke-width="2">${range(13).map(i => `<path d="M${800 + i * 45} 400L${440 + i * 105} 560"/>`).join('')}${range(5).map(i => `<path d="M640 ${400 + i * i * 10}h800"/>`).join('')}</g>
    <g stroke="#ff2f2f" stroke-width="3" class="beams"><path d="M640 90L1440 330M640 380L1440 120M700 0L1180 560M1400 0L860 560"/></g>
    <g class="wire"><path d="M1080 -300V238" stroke="#e8e0d2" stroke-width="3"/><g fill="#e8e0d2"><circle cx="1174" cy="262" r="17"/><path d="M1040 240q60-16 118 8l-2 30q-60-6-116-2Z"/><path d="M1150 262l58 44-8 10-66-36ZM1136 276l22 60-12 4-32-62ZM1044 242l-112-30-4 14 108 44ZM1046 262l-104 34 4 14 112-30Z"/></g></g>`),

  // Red line on an old map.
  'indiana-jones': () => svg(`<g fill="#b98f4e" opacity=".55"><path d="M640 90q90-60 190-20t90 110-90 90-70 120-90-60-70-120Z"/><path d="M990 60q120-50 260 0t190 40v170q-120 30-190-20t-120 60-60 110-90-90 20-120-60-60Z"/><path d="M1250 390q80-50 150 0t-20 100-120-30Z"/></g>
    <g fill="none" stroke="#7a5626" opacity=".45">${range(9).map(i => `<path d="M${620 + i * 105} 0q30 280 0 560"/>`).join('')}${range(6).map(i => `<path d="M560 ${50 + i * 95}q440 40 880 0"/>`).join('')}</g>
    <path class="route" pathLength="1" d="M700 330Q760 150 900 210T1090 170T1210 260T1370 190" fill="none" stroke="#b3160f" stroke-width="8" stroke-linecap="round"/>
    <g fill="#b3160f">${[[700, 330], [900, 210], [1090, 170], [1210, 260], [1370, 190]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13"/>`).join('')}</g>
    <g class="plane" fill="#2a1a0c"><path d="M26 0L4-5-6-34h-9l5 29-18-1-6-10h-6l3 17-3 17h6l6-10 18-1-5 29h9L4 5Z"/></g>
    <g transform="translate(1310 440)" fill="none" stroke="#5c4223" stroke-width="3"><circle r="54"/><path d="M0-72L12 0 0 72-12 0ZM-72 0L0-12 72 0 0 12Z" fill="#5c4223"/></g>`),

  // Black sails, moonlight.
  pirates: () => svg(`<circle cx="1130" cy="190" r="190" fill="var(--line)" opacity=".12"/><circle cx="1130" cy="190" r="128" fill="var(--line)"/><circle cx="1090" cy="150" r="24" fill="var(--sky2)" opacity=".18"/><circle cx="1174" cy="226" r="32" fill="var(--sky2)" opacity=".14"/>
    <g class="ship" fill="var(--land)"><path d="M900 400l34 74h260l64-104-76 26H960Z"/><path d="M976 396V130h7v266ZM1066 396V80h8v316ZM1152 396V150h7v246ZM1190 380l120-66 2 6-116 70Z"/>
    <path d="M936 160q46 20 88 0l8 84-14-8-12 14-18-12-20 14-16-14-22 8ZM930 262q50 20 100 0l6 90-20-10-14 14-20-12-22 14-14-12-20 6ZM1020 108q52 22 102 0l8 98-18-10-14 16-24-14-20 16-16-14-24 8ZM1014 224q58 22 116 0l6 122-20-10-18 14-26-14-24 16-18-14-24 6ZM1118 176q42 18 78 0l8 82-18-8-12 12-20-10-18 12-22-6ZM1114 276q46 18 88 0l4 78-18-8-16 12-22-12-18 12-22-4Z"/><path d="M1074 80l44 10-44 16Z"/></g>
    ${range(3).map(i => `<path class="swell" style="--d:${-i * 1.7}s" d="M400 ${470 + i * 28}${range(12).map(() => 'q48 -24 96 0').join('')}V620H400Z" fill="color-mix(in oklab, var(--land) ${40 + i * 22}%, var(--sky1))"/>`).join('')}`),
  // Morning over the newspaper building. Look, up in the sky.
  dc: () => svg(`<defs><pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="4.5" fill="#fff"/></pattern></defs>
    <circle cx="1240" cy="150" r="250" fill="url(#dots)" opacity=".5"/><circle cx="1240" cy="150" r="92" fill="var(--glow)"/>
    <path d="M560 560V400h70v-60h80v90h60V300h90v110h50V350h70v210ZM1200 560V330h80v70h60V270h70v130h40v160Z" fill="var(--sky2)"/>
    <path d="M1010 560V270h20v-26h100v26h20v290ZM640 560v-90h100v-40h80v60h90v-30h100v100ZM1150 560v-120h90v40h100v-70h100v150Z" fill="var(--land)"/>
    <g fill="var(--glow)">${range(24).map(i => `<rect x="${1026 + i % 4 * 30}" y="${296 + Math.floor(i / 4) * 40}" width="14" height="20" opacity="${i * 7 % 5 ? .9 : .25}"/>`).join('')}</g>
    <g fill="none" stroke="#8a5a06" stroke-width="4"><circle cx="1080" cy="188" r="56" fill="#e8b23a"/><ellipse cx="1080" cy="188" rx="24" ry="56"/><path d="M1024 188h112M1034 158h92M1034 218h92"/></g>
    <ellipse cx="1080" cy="188" rx="94" ry="20" transform="rotate(-14 1080 188)" fill="none" stroke="var(--accent)" stroke-width="11"/>
    <g class="flyer"><path d="M-300 5L-34-3v8ZM-240 15L-34 5v7Z" fill="#fff" opacity=".85"/><path d="M-62-15q24-3 50 6l-4 14q-28 0-54 13 10-15 8-33Z" fill="#c8101f"/><path d="M-32 0L16-6l10 6-10 6Z" fill="#17459c"/><path d="M14-3l32-8 2 5-30 9Z" fill="#17459c"/><circle cx="24" cy="-3" r="7" fill="#3a2418"/><path d="M-32 0l-24-3v7Z" fill="#c8101f"/></g>`),

  // A lamp on a roof. It burns brighter with every title ticked.
  batman: () => { const bat = (x, y, s, d) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="bat" style="--d:${d}s" d="M0-4l3-6 3 6q16-16 40-12-12 8-12 20-10-5-18 0-6 2-11 14-6-12-13-14-8-5-18 0 0-12-12-20 24-4 35 12Z" fill="#040508"/></g>`; return svg(`<g fill="#4d566a" opacity=".55"><ellipse cx="1130" cy="140" rx="330" ry="62"/><ellipse cx="960" cy="190" rx="250" ry="46"/><ellipse cx="1290" cy="206" rx="260" ry="50"/></g>
    <g class="searchlight"><path d="M842 470L1006 92 1254 236 874 482Z" fill="var(--glow)" opacity=".3"/><ellipse cx="1130" cy="164" rx="146" ry="104" transform="rotate(30 1130 164)" fill="var(--glow)" opacity=".92"/></g>
    ${bat(1100, 150, 1.9, 0)}${bat(1180, 205, 1.2, -.3)}${bat(1060, 224, .9, -.5)}${bat(1262, 120, 1, -.2)}${bat(980, 90, .8, -.6)}
    <path d="M560 560V430h70v-50h50v-60l14-40 14 40v60h60v70h40v110ZM960 560V400h60v-70h40v-70l16-60 16 60v70h50v90h50v140ZM1390 560V300h50v260Z" fill="#0b0d14"/>
    <path d="M790 560v-70h150v70ZM828 490l10-32h44l10 32Z" fill="var(--land)"/>
    <path d="M1150 560V400h290v160Z" fill="var(--land)"/><path d="M1150 400h-58l-20-14 8-16 30 8 40-6h80v28Z" fill="var(--land)"/>
    <path d="M1196 374q-10-60 22-92l-2-38 12 18h16l12-18-2 38q46 34 62 118-16-10-24 0-14-12-26 0-12-12-26 0-14-14-44-26Z" fill="var(--land)"/>
    <g fill="var(--glow)">${range(18).map(i => `<rect x="${[604, 700, 980, 1040, 1100, 1404][i % 6]}" y="${430 + Math.floor(i / 6) * 38}" width="7" height="12" opacity="${i % 4 ? .75 : .2}"/>`).join('')}</g>
    <g stroke-width="2" class="rain">${rainLines(50, 41, '#aab4c8')}</g>`); },

  // A truck that stands up. Each title ticked unfolds it a little further.
  transformers: () => svg(`<circle cx="1080" cy="330" r="190" fill="var(--glow)" opacity=".9"/><circle cx="1080" cy="330" r="262" fill="var(--glow)" opacity=".25"/>
    <path d="M560 440l120-30 70 14 110-50 90 40 120-20 130 30 100-44 140 40v140H560Z" fill="#7c3a1c"/><path d="M480 520h960v40H480Z" fill="var(--land)"/>
    <g stroke="var(--glow)" stroke-width="3" class="sparks">${range(14).map(i => `<path d="M${840 + i * 37 % 480} ${500 - i * 53 % 200}l${i % 2 ? 12 : -12} -20"/>`).join('')}</g>
    <g class="bot">
      <g fill="#24394a" stroke="#0a161d" stroke-width="4"><path d="M1012 330h52v150h8v40h-76v-40h16ZM1096 330h52v150h16v40h-76v-40h8Z"/><path d="M1020 400h36v44h-36ZM1104 400h36v44h-36Z" fill="#3f6fb0"/></g>
      <g class="torso">
        <g class="helm"><path d="M1044 158V96l14-20h44l14 20v62l-20 14h-32Z" fill="#2c5aa0" stroke="#0a161d" stroke-width="4"/><path d="M1058 128h44v26l-12 12h-20l-12-12Z" fill="#c4d0d6"/><path class="optics" d="M1054 106h52l-6 14h-40Z" fill="#8df3ff"/><path d="M1036 84h10v50h-10ZM1114 84h10v50h-10Z" fill="#9fb0b8"/></g>
        <g class="arm" style="--fold:66"><path d="M898 176h66v84h-10v90h-46v-90h-10Z" fill="#b3261c" stroke="#0a161d" stroke-width="4"/><circle cx="931" cy="330" r="13" fill="#fff3c4"/></g>
        <g class="arm" style="--fold:-66"><path d="M1196 176h66v84h-10v90h-46v-90h-10Z" fill="#b3261c" stroke="#0a161d" stroke-width="4"/><circle cx="1229" cy="330" r="13" fill="#fff3c4"/></g>
        <path d="M950 70h14v110h-14ZM1196 70h14v110h-14Z" fill="#c4d0d6" stroke="#0a161d" stroke-width="3"/>
        <path d="M1016 270h128v92h-128Z" fill="#9fb0b8" stroke="#0a161d" stroke-width="4"/><path d="M1026 286h108M1026 302h108M1026 318h108M1026 334h108M1026 350h108" stroke="#33454f" stroke-width="5"/>
        <path d="M966 164h228l8 22v92H958v-92Z" fill="#d0311f" stroke="#0a161d" stroke-width="4"/><path d="M976 190h98v62h-98ZM1086 190h98v62h-98Z" fill="#12313c"/><path d="M984 196h40l-26 50h-14ZM1094 196h40l-26 50h-14Z" fill="#8fd3df" opacity=".6"/>
      </g>
      ${[988, 1172].map(x => `<g class="tyre"><circle cx="${x}" cy="450" r="34" fill="#0a1216"/><circle cx="${x}" cy="450" r="15" fill="#9fb0b8"/></g>`).join('')}
    </g>`),

  // The spines light one by one. Tick everything and it fires.
  monsterverse: () => { const fins = [[866, 236, 34, -34], [900, 206, 52, -24], [946, 178, 78, -15], [1000, 164, 104, -5], [1062, 170, 116, 6], [1124, 196, 100, 16], [1180, 232, 80, 25], [1230, 274, 60, 32], [1276, 316, 44, 38], [1318, 354, 30, 42]];
    const fin = ([x, y, h, a]) => `transform="translate(${x} ${y + 22}) rotate(${a})" d="M${-h * .42} 0L${-h * .8} 60H${h * .8}L${h * .42} 0H${-h * .42}L${-h * .5} ${-h * .42}L${-h * .24} ${-h * .4}L${-h * .2} ${-h * .8}L${-h * .02} ${-h * .68}L${h * .1} ${-h * 1.1}L${h * .2} ${-h * .62}L${h * .4} ${-h * .66}L${h * .3} ${-h * .3}L${h * .5} ${-h * .22}L${h * .42} 0Z"`;
    return svg(`<circle cx="1050" cy="330" r="270" fill="var(--sky1)" opacity=".45"/><circle cx="1050" cy="330" r="180" fill="#ffb18a" opacity=".5"/>
    <path d="M560 480V400h40v-50h44v70h30v-40h46v60h40v60ZM1330 480V340h34v-50h40v90h36v100Z" fill="#3a0833"/>
    <path class="breath" d="M790 268L560-60h110L812 254Z" fill="var(--glow)"/>
    <g class="titan">${fins.map(f => `<path ${fin(f)} fill="#2a0620"/>`).join('')}
      ${fins.toReversed().map((f, i) => `<path class="fin" style="--i:${i}" ${fin(f)} fill="var(--glow)"/>`).join('')}
      <path d="M778 268l22-26 40-12 30 6q60-62 150-58 110 6 190 90 70 74 150 100 50 12 80-8-20 60-90 56-60 60-560 60 0-90 34-120l-14-28-40-8-2-16 26-10-32-8Z" fill="var(--land)"/><path d="M826 246l16-4-4 10Z" fill="var(--glow)"/></g>
    ${range(3).map(i => `<path class="swell" style="--d:${-i * 1.7}s" d="M400 ${448 + i * 34}${range(12).map(() => 'q48 -20 96 0').join('')}V620H400Z" fill="color-mix(in oklab, var(--land) ${35 + i * 25}%, #a11f6c)"/>`).join('')}`); },

  // The arena seen from above: a clock whose hours light up as you tick.
  'hunger-games': () => { const at = (deg, r) => { const a = (deg - 90) * Math.PI / 180; return `${(1090 + Math.cos(a) * r).toFixed(1)} ${(280 + Math.sin(a) * r).toFixed(1)}`; };
    return svg(`<circle cx="1090" cy="280" r="262" fill="#1d1a16"/>${range(12).map(i => `<path d="M${at(i * 30 + 1, 74)}L${at(i * 30 + 1, 246)}A246 246 0 0 1 ${at(i * 30 + 29, 246)}L${at(i * 30 + 29, 74)}A74 74 0 0 0 ${at(i * 30 + 1, 74)}Z" fill="#33402a"/><path class="hour" style="--i:${i}" d="M${at(i * 30 + 1, 74)}L${at(i * 30 + 1, 246)}A246 246 0 0 1 ${at(i * 30 + 29, 246)}L${at(i * 30 + 29, 74)}A74 74 0 0 0 ${at(i * 30 + 1, 74)}Z" fill="#e2571b"/>`).join('')}
    <circle cx="1090" cy="280" r="68" fill="#274a57"/><path d="M1066 292l14-34 22 6 14 26-24 12Z" fill="#c9a45a"/>
    <g fill="none" stroke="var(--line)" stroke-width="2" opacity=".6"><circle cx="1090" cy="280" r="262"/><circle cx="1090" cy="280" r="272" stroke-dasharray="2 12" stroke-width="8"/></g>
    <g fill="var(--line)" font-family="Cinzel, serif" font-weight="700" font-size="22" text-anchor="middle">${range(12).map(i => { const [x, y] = at(i * 30 + 15, 220).split(' '); return `<text x="${x}" y="${Number(y) + 8}">${i + 1}</text>`; }).join('')}</g>
    <g class="arrow"><path d="M-250 0Q-120-34 6-7V7Q-120 26-250 0Z" fill="#ff7a1a" opacity=".55"/><path d="M-150 0Q-70-20 8-5V5Q-70 16-150 0Z" fill="var(--glow)"/><path d="M-190-2H10v4H-190Z" fill="#fff6dc"/><path d="M8-9L44 0 8 9Z" fill="#fff6dc"/></g>`); },

  // The steps. One flight, climbed at the speed you watch.
  rocky: () => svg(`<circle cx="860" cy="330" r="150" fill="var(--glow)" opacity=".8"/><path d="M560 440V380h50v-50h36v70h50v-90h34v70h46v-40h50v60h60v40Z" fill="#6c5b86" opacity=".8"/>
    <g fill="#d9b48c"><path d="M1130 96L1290 34l150 58v20h-310Z"/><path d="M1140 112h300v16h-300Z"/>${range(6).map(i => `<path d="M${1154 + i * 54} 128h26v112h-26Z"/>`).join('')}</g><path d="M1140 128h300v112h-300Z" fill="#7d5640" opacity=".45"/>
    <path d="M740 560${range(20).map(i => `V${(540 - i * 15)}H${760 + i * 20}`).join('')}V240H1440V560Z" fill="#b98d6d"/>
    <g stroke="#7d5640" stroke-width="3" opacity=".8">${range(20).map(i => `<path d="M${740 + i * 20} ${540 - i * 15}H1440"/>`).join('')}</g>
    <g class="climber"><g class="running" fill="none" stroke="#1a1530" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"><circle cx="764" cy="430" r="8" fill="#1a1530"/><path d="M758 452l-8 40" stroke-width="22"/><path d="M750 494l24 12-4 30M750 494l-14 24-24 6M758 454l20 18 16-14M756 454l-22 12-4 20"/></g>
      <g class="champion" fill="none" stroke="#1a1530" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"><circle cx="752" cy="428" r="8" fill="#1a1530"/><path d="M752 452v42" stroke-width="22"/><path d="M750 494l-14 44M754 494l14 44M746 450l-24-18 2-34M758 450l24-18-2-34"/></g></g>`),
  // Six stones for six phases. The last tick is the snap.
  marvel: () => { const r = scatter(61), gem = (i, x, y, a, b, c) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#3a2408" stroke="#7a4d0c" stroke-width="5"/><ellipse class="gem" style="--i:${i}" cx="${x}" cy="${y}" rx="${a - 3}" ry="${b - 3}" fill="${c}" color="${c}"/>`;
    return svg(`${range(80).map(() => `<circle cx="${(520 + r() * 920).toFixed(0)}" cy="${(r() * 560).toFixed(0)}" r="${(.6 + r() * 1.8).toFixed(1)}" fill="#fff" opacity="${(.3 + r() * .7).toFixed(2)}"/>`).join('')}
    <circle cx="1330" cy="110" r="150" fill="#8a4fd0" opacity=".35"/><circle cx="1330" cy="110" r="96" fill="#b98af0" opacity=".5"/>
    <circle class="snap" cx="1075" cy="250" r="330" fill="url(#snap)"/><defs><radialGradient id="snap"><stop stop-color="#fff"/><stop offset=".35" stop-color="#ffe9b0" stop-opacity=".8"/><stop offset="1" stop-color="#ffb53a" stop-opacity="0"/></radialGradient><linearGradient id="gold" x2="1"><stop stop-color="#8f5a0c"/><stop offset=".35" stop-color="#f7cd62"/><stop offset=".6" stop-color="#dda02a"/><stop offset="1" stop-color="#8a540a"/></linearGradient></defs>
    <g fill="url(#gold)" stroke="#5a3606" stroke-width="5" stroke-linejoin="round"><path d="M950 440h250l44 160H906Z"/><path d="M930 420h290v34H930Z"/>
      ${[[958, 96, 52], [1018, 62, 54], [1080, 74, 54], [1142, 112, 48]].map(([x, y, w]) => `<path d="M${x} 250V${y + 24}q0-24 ${w / 2}-24t${w / 2} 24V250Z"/><path d="M${x} ${y + 62}h${w}M${x} ${y + 68}h${w}" fill="none"/>`).join('')}
      <path d="M1196 330l44-74q18-22 38-8t8 38l-50 104q-14 26-46 34Z"/><path d="M944 230h258l12 100-30 96H966l-34-96Z"/></g>
    <g fill="none" stroke="#7a4d0c" stroke-width="4"><path d="M960 400q112 34 226 0M942 470h266M932 500h286"/><circle cx="1072" cy="338" r="54"/></g>
    ${gem(0, 984, 252, 21, 17, '#8f3ff0')}${gem(1, 1045, 246, 21, 17, '#2f7bff')}${gem(2, 1107, 248, 21, 17, '#ff2f3d')}${gem(3, 1166, 256, 20, 17, '#ff8a1f')}${gem(4, 1246, 296, 17, 21, '#22d05a')}${gem(5, 1072, 338, 38, 34, '#ffe23a')}`); },

  // Walk without rhythm. It comes further out of the sand with every tick.
  dune: () => svg(`<circle cx="860" cy="120" r="46" fill="var(--glow)" opacity=".9"/><circle cx="952" cy="76" r="22" fill="var(--glow)" opacity=".7"/>
    <path d="M480 400Q700 300 900 360T1440 310V560H480Z" fill="#d98a4e"/>
    <g class="worm"><path d="M1020 600Q990 330 1070 200 1130 110 1230 128 1330 150 1338 280 1350 430 1330 600Z" fill="#6b341a"/>
      <g fill="none" stroke="#3b1a0c" stroke-width="7" opacity=".6">${range(8).map(i => `<path d="M${1022 + (i < 4 ? (3 - i) * 13 : 0)} ${262 + i * 40}q${150 - i * 2} ${54 - i * 3} ${308 - (i < 4 ? (3 - i) * 10 : 0)} ${i * 2}"/>`).join('')}</g>
      <ellipse cx="1178" cy="196" rx="112" ry="84" transform="rotate(-18 1178 196)" fill="#8a4a26"/><ellipse cx="1172" cy="194" rx="88" ry="64" transform="rotate(-18 1172 194)" fill="#1c0a05"/>
      <g fill="#f4dcb8">${range(26).map(i => `<path transform="translate(1172 194) rotate(-18) rotate(${(i * 360 / 26).toFixed(1)}) scale(1 .8)" d="M-5-82L0-46 5-82Z"/>`).join('')}</g><ellipse cx="1170" cy="196" rx="26" ry="18" transform="rotate(-18 1170 196)" fill="#d8662a" opacity=".55"/></g>
    <path d="M900 470q90-70 160-52 60 16 110-14 70 30 130-4 80 24 140 40v120H880Z" fill="#c2733a"/><path d="M480 480Q700 420 880 470T1440 450V560H480Z" fill="#8a4420"/>
    <g class="spice" fill="var(--glow)">${range(26).map(i => `<circle cx="${620 + i * 131 % 800}" cy="${250 + i * 67 % 260}" r="${1.5 + i % 3}" opacity="${.35 + i % 4 * .15}"/>`).join('')}</g>
    <g fill="#1d0f07"><path d="M800 452l5-44q9-8 18 0l7 44Z"/><circle cx="814" cy="400" r="7.5"/><path d="M836 452l2-62h3l2 62Z"/></g>`),

  // A bedroom at night. One more soldier drops in for every tenth of the way.
  'toy-story': () => svg(`<path d="M480 0h960v430H480Z" fill="#6db9ea"/><g fill="#fff" opacity=".92">${[[640, 90, 1], [820, 210, .8], [1010, 80, .9], [1390, 250, 1], [660, 320, .9], [980, 330, .75], [1400, 60, .7]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-50 18q-24-2-20-22 4-18 24-14 8-26 36-22 22 4 24 22 26-6 32 14 4 22-20 22Z"/>`).join('')}</g>
    <path d="M480 430h960v130H480Z" fill="#b8773c"/><path d="M480 416h960v20H480Z" fill="#fff"/><g stroke="#8d5525" stroke-width="3"><path d="M480 470h960M480 512h960M700 436v34M900 470v42M1120 436v34M1290 512v48M780 512v48"/></g>
    <path d="M1100 60h190v210h-190Z" fill="#fff"/><path d="M1112 72h166v186h-166Z" fill="#14234f"/><circle cx="1230" cy="120" r="24" fill="#fff7cf"/><g fill="#fff"><circle cx="1140" cy="100" r="2.5"/><circle cx="1166" cy="150" r="2"/><circle cx="1250" cy="200" r="2.5"/><circle cx="1132" cy="214" r="2"/></g><path d="M1191 72v186M1112 165h166" stroke="#fff" stroke-width="8"/>
    <g class="toy-rocket"><path d="M-14 46q14 40 28 0Z" fill="#ff8a1f"/><path d="M-20 40q-8-60 20-96 28 36 20 96Z" fill="#fff"/><path d="M-13-28Q-6-44 0-56 6-44 13-28Z" fill="#d8232a"/><circle cy="-6" r="9" fill="#3aa0e8"/><path d="M-20 14l-18 34 20-8ZM20 14l18 34-20-8Z" fill="#d8232a"/></g>
    <g class="toybox"><path d="M1160 390h230v120h-230Z" fill="#d9a35c"/><path d="M1160 390h230v26h-230Z" fill="#f0c27e"/><path d="M1148 384l18-60h222l16 60Z" fill="#a8672c"/><text x="1275" y="476" text-anchor="middle" font-family="Luckiest Guy" font-size="44" fill="#1c5c9c">TOYS</text></g>
    ${[[960, 446, '#d8232a', 'A'], [1024, 446, '#2f7cc4', 'B'], [992, 384, '#2e9e4a', 'D'], [1088, 446, '#f0b81e', 'C']].map(([x, y, c, l]) => `<rect x="${x}" y="${y}" width="60" height="60" rx="5" fill="#f6dfb4" stroke="${c}" stroke-width="7"/><text x="${x + 30}" y="${y + 46}" text-anchor="middle" font-family="Luckiest Guy" font-size="42" fill="${c}">${l}</text>`).join('')}
    ${[[690, 200], [770, 130], [856, 240], [930, 160], [1040, 250], [720, 350], [810, 330], [900, 360], [1335, 110], [1385, 235]].map(([x, y], i) => `<g class="trooper" style="--i:${i}"><g transform="translate(${x} ${y})"><path d="M-34-34q34-46 68 0-8-8-17 0-8-8-17 0-9-8-17 0-9-8-17 0Z" fill="#e9f3d0"/><path d="M-34-34L-4 6M34-34L4 6M0-34V4" stroke="#fff" stroke-width="1.5"/><g fill="#2f7d32"><circle cy="4" r="6"/><path d="M-7 10H7l2 18-5 18H-4l-5-18ZM-7 12l-10-14 5-2 9 11ZM7 12l10-14-5-2-9 11Z"/></g></g></g>`).join('')}`),

  // A web that spins itself outward, and somebody using it.
  'spider-man': () => { const at = (i, r) => { const a = (i * 24 + 8) * Math.PI / 180; return [1130 + Math.cos(a) * r, 210 + Math.sin(a) * r].map(n => n.toFixed(0)).join(' '); };
    return svg(`<defs><pattern id="halftone" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="4" fill="#ff2f6e"/></pattern></defs><circle cx="1130" cy="230" r="230" fill="#ff4f81" opacity=".75"/><circle cx="1130" cy="230" r="300" fill="url(#halftone)" opacity=".6"/>
    <path d="M480 560V380h70v-50h70v90h50V270h84v120h56V320h70v240ZM1180 560V360h60V250h80v110h50v-60h70v260Z" fill="#170a5a"/>
    <path d="M560 560V460h90v-40h76v60h60v-70h90v150ZM1090 560V450h80v40h66V400h90v80h114v80Z" fill="var(--land)"/>
    <g fill="var(--glow)">${range(30).map(i => `<rect x="${[576, 612, 670, 804, 838, 1110, 1140, 1254, 1286, 1360][i % 10]}" y="${486 + Math.floor(i / 10) * 24}" width="10" height="13" opacity="${i * 7 % 4 ? .8 : .15}"/>`).join('')}</g>
    <g fill="none" stroke="#fff" stroke-width="2.5"><path d="${range(15).map(i => `M1130 210L${at(i, 640)}`).join('')}" opacity=".55"/>
    ${range(9).map(k => `<path class="strand" style="--i:${k}" d="M${at(0, 44 + k * 48)}${range(15).map(i => `Q${at(i + .5, (44 + k * 48) * .86)} ${at(i + 1, 44 + k * 48)}`).join('')}"/>`).join('')}</g>
    <g class="swinger"><path d="M900-260V214" stroke="#fff" stroke-width="3.5"/><g stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M900 214l10 44" stroke="#d8172a" stroke-width="13"/><path d="M912 262l-34 14 -10-30" stroke="#d8172a" stroke-width="12"/><path d="M912 260l-6 48" stroke="#d8172a" stroke-width="25"/><path d="M906 312l40 6 4 38M904 314l-26 26-26-10" stroke="#2549d8" stroke-width="15"/><path d="M950 356l8 16M852 330l-14 10" stroke="#d8172a" stroke-width="13"/></g><circle cx="928" cy="246" r="17" fill="#d8172a"/><path d="M924 240l10 4-6 7ZM938 240l4 5-6 6Z" fill="#fff"/></g>`); },

  // Somebody's swamp. The lights come on, and so do the warning signs.
  shrek: () => { const sign = (i, x, y, a, l) => `<g class="notice" style="--i:${i}"><g transform="translate(${x} ${y}) rotate(${a})"><path d="M-5 0h10v88h-10Z" fill="#5a3512"/><path d="M-62-36l120-4 8 38-126 6Z" fill="#c08a48" stroke="#5a3512" stroke-width="4"/><text y="-8" text-anchor="middle" font-family="Chelsea Market" font-size="21" fill="#2a1505">${l}</text></g></g>`;
    return svg(`<circle cx="1300" cy="110" r="70" fill="#fdf6c0"/><circle cx="1300" cy="110" r="110" fill="#fdf6c0" opacity=".25"/>
    <g fill="#3d6322" opacity=".85"><path d="M480 420q20-140 90-150 20-90 100-60 60-70 120 20 90-10 90 90 60 30 40 110ZM1240 440q0-120 70-140 30-70 130-60v210Z"/></g>
    <path d="M480 420q240-50 480-20t480-20v180H480Z" fill="#4d7426"/>
    <path d="M930 460q26-60 22-160-2-60 40-110 20-40 90-44 80-2 104 46 34 60 30 120 0 90 40 150Z" fill="#6b4520"/><path d="M930 206q60-90 150-92t156 88q-80-34-152-32t-154 36Z" fill="#7f9a35"/><path d="M1136 128V66q18-12 36 0v80Z" fill="#8a7a62"/>
    <g stroke="#4a2d10" stroke-width="5" fill="none" opacity=".7"><path d="M968 440q22-90 14-190M1210 440q-30-90-22-200M1000 210q-6 40 0 70"/></g>
    <path d="M1042 460V356q0-44 42-44t42 44v104Z" fill="#3a210a"/><path d="M1052 460V360q0-36 32-36t32 36v100Z" fill="#8f5c26"/><circle cx="1106" cy="404" r="5" fill="#ffd65a"/><path d="M1074 344q10-12 20 0 4 14-10 24-14-10-10-24Z" fill="#3a210a"/>
    <g class="cosy" fill="#ffd65a"><circle cx="1010" cy="330" r="22"/><circle cx="1164" cy="320" r="24"/></g><g stroke="#3a210a" stroke-width="5" fill="none"><circle cx="1010" cy="330" r="22"/><path d="M1010 308v44M988 330h44M1164 296v48M1140 320h48"/><circle cx="1164" cy="320" r="24"/></g>
    <g class="smoke" fill="#f7f3c4" opacity=".6"><circle cx="1158" cy="40" r="15"/><circle cx="1178" cy="10" r="22"/></g>
    <path d="M480 500q160-34 300-10t300-6 360 4v80H480Z" fill="#7a8f2a"/><g fill="none" stroke="#b9c95a" stroke-width="4" opacity=".8"><path d="M640 524h90M860 534h120M1200 520h110"/></g>
    ${sign(0, 850, 416, -5, 'KEEP OUT')}${sign(2, 700, 440, 6, 'GO AWAY')}${sign(4, 1322, 410, 4, 'NO ENTRY')}${sign(6, 940, 490, -3, 'STILL NO')}${sign(8, 1210, 484, 5, 'OH, FINE')}`); },

  // Higher with every tick, and fire at the top.
  dragons: () => svg(`<circle cx="1010" cy="330" r="120" fill="#fff3d6"/><circle cx="1010" cy="330" r="190" fill="#fff3d6" opacity=".3"/>
    <g fill="#b85a6c" opacity=".7"><path d="M720 560l20-240 34-60 30 40 26 260ZM1290 560l16-330 40-70 44 50 30 350Z"/></g><g fill="#6d3550"><path d="M620 560l14-160 30-44 36 60 20 144ZM1150 560l20-190 26-40 40 56 26 174Z"/><path d="M1168 372q26-52 70 14-30-12-70-14ZM632 402q30-54 68 14-30-14-68-14Z" fill="#5f8f4a"/></g>
    ${range(3).map(i => `<path class="swell" style="--d:${-i * 1.7}s" d="M400 ${486 + i * 26}${range(12).map(() => 'q48 -18 96 0').join('')}V620H400Z" fill="${['#8a4a68', '#5c3050', '#331c38'][i]}"/>`).join('')}
    <g class="drift" fill="#fff" opacity=".8"><path d="M690 170q-6-30 30-30 14-34 54-22 30-22 56 8 40-4 40 28 26 0 26 16Z"/><path d="M1220 330q0-24 28-24 14-28 46-16 28-14 46 10 32 0 32 30Z"/></g>
    <g class="soar"><g class="plasma"><path d="M770 246L560 330l150-30-110 74 180-110Z" fill="#7fd4ff"/><circle cx="700" cy="286" r="34" fill="#fff" opacity=".85"/></g>
      <path class="wing" d="M930 246Q990 90 1180 40 1130 90 1150 130 1090 120 1080 170 1030 160 1010 250Z" fill="#241a38"/>
      <path d="M764 246q4-24 34-32l6-22 16 18 12-22 10 28q40 8 80 14 70-10 130 14 80 30 160 20 40-4 60-30l34-16-6 24 26 14-34 8q-30 36-90 40-80 6-150-14-60 26-130 14-60-10-96-34-50 6-62-24Z" fill="#120c20"/><path d="M790 230q10-10 22-2-8 14-22 2Z" fill="#b6f04a"/><path d="M1214 262l34-16-6 24 26 14-34 8Z" fill="#c0262f"/>
      <path class="wing" d="M900 252Q900 60 1040-40 1010 30 1044 66 990 72 1000 126 950 130 980 262Z" fill="#120c20"/>
      <g fill="#4a2a18"><path d="M916 226l6-44q12-12 24 0l10 46Z"/><path d="M924 194l-26 26 6 6 26-18Z"/><circle cx="932" cy="168" r="12"/></g><path d="M920 164q2-16 16-14 12 2 10 16-12-8-26-2Z" fill="#8a4a22"/></g>`),
};
export const scene = saga => `<div class="scene" aria-hidden="true">${SCENES[saga.id](saga)}</div>`;
export const SCENE_IDS = Object.keys(SCENES);

// Falling code for the Matrix page. Stops by itself when the page changes.
export function startCode(canvas) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pen = canvas.getContext('2d'), size = 18, glyphs = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉ0123456789Z:=*+';
  const pick = () => glyphs[Math.floor(Math.random() * glyphs.length)];
  let drops = [], last = 0;
  const step = () => {
    pen.fillStyle = 'rgb(2 10 5 / .13)'; pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.font = `${size}px monospace`;
    drops.forEach((y, i) => {
      pen.fillStyle = '#d8ffe2'; pen.fillText(pick(), i * size, y * size);
      pen.fillStyle = '#22c556'; pen.fillText(pick(), i * size, (y - 1) * size);
      drops[i] = y * size > canvas.height && Math.random() > .96 ? 0 : y + 1;
    });
  };
  const fit = () => {
    canvas.width = canvas.clientWidth; canvas.height = canvas.clientHeight;
    drops = Array.from({ length: Math.ceil(canvas.width / size) }, () => Math.floor(Math.random() * 30));
    for (let i = 0; i < 40; i++) step();
  };
  const frame = now => {
    if (!canvas.isConnected) return removeEventListener('resize', fit);
    if (now - last > 60) { step(); last = now; }
    requestAnimationFrame(frame);
  };
  fit();
  addEventListener('resize', fit);
  if (!still) requestAnimationFrame(frame);
}
