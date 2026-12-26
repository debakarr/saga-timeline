# Saga Timeline

Watch orders for twelve famous film sagas: **https://debakarr.github.io/saga-timeline/**

![The home page: twelve sagas as box-set spines on a shelf](preview.png)

Star Wars, Alien, Predator, Terminator, Planet of the Apes, Jurassic Park, Wizarding World, Middle-earth, The Matrix, Mad Max, Fast & Furious and The Conjuring.

- Switch each saga between story order and release order.
- Tick off what you have seen. Ticks stay in your browser.
- "Where to watch" opens the title's availability page for your country (TMDB, powered by JustWatch). Direct links to Netflix, Disney+, JioHotstar, HBO Max, Prime Video and Apple TV appear where a title page is known.

Inspired by [marveltimeline.space](https://marveltimeline.space/). No code or images are taken from it: every cover is drawn by `art.js`.

## Run it

There is no build step. Serve the folder and open it:

```sh
python3 -m http.server 8000
```

## Change it

| File | What it holds |
| --- | --- |
| `data/sagas.js` | Titles in story order, in-universe dates, blurbs, cover descriptions. Edit this by hand. |
| `data/facts.js` | Release dates, runtimes and streaming IDs. Generated, do not edit. |
| `style.css` | One theme line per saga at the top, then layouts and skins. |
| `art.js` | The shapes a cover description can use. |

After adding a title, run both with Node 20 or later:

```sh
npm run facts   # regenerate data/facts.js from Wikidata
npm run check   # orders, links, covers and theme contrast
```

Run `npm run facts` from India. Netflix only answers for the country you ask from, and the site shows Netflix links to Indian visitors based on that check.

## Credits

Dates, runtimes and IDs come from [Wikidata](https://www.wikidata.org/) (CC0). Availability pages are by [TMDB](https://www.themoviedb.org/) and JustWatch. This is a fan project, not endorsed or certified by TMDB or any studio.
