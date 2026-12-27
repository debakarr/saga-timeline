# Saga Timeline

Watch orders for thirty famous film sagas: **https://debakarr.github.io/saga-timeline/**

![The home page: thirty sagas as box-set spines on two shelves](preview.png)

Star Wars, Alien, Predator, Terminator, Planet of the Apes, Jurassic Park, Harry Potter, Middle-earth, The Matrix, Mad Max, Fast & Furious, The Conjuring, X-Men, James Bond, John Wick, Mission: Impossible, Indiana Jones, Pirates of the Caribbean, DC Universe, Batman, Transformers, Godzilla & Kong, The Hunger Games, Rocky & Creed, Marvel, Dune, Toy Story, Spider-Man, Shrek and How to Train Your Dragon.

- Switch each saga between story order and release order.
- Each saga has its own look, taken from its films: a motion tracker for Alien, a gun barrel for Bond, a truck that unfolds into a robot for Transformers. Several of them move as you tick titles off.
- Tick off what you have seen. Ticks stay in your browser.
- "Where to watch" opens the title's availability page for your country (TMDB, powered by JustWatch). Direct links to Netflix, Disney+, JioHotstar, HBO Max, Prime Video and Apple TV appear where a title page is known.

Inspired by [marveltimeline.space](https://marveltimeline.space/). No code or images are taken from it.

## Run it

There is no build step. Serve the folder and open it:

```sh
python3 -m http.server 8000
```

## Change it

| File | What it holds |
| --- | --- |
| `data/sagas.js` | Titles in story order, in-universe dates, blurbs, cover descriptions. Edit this by hand. |
| `data/facts.js` | Release dates, runtimes, streaming IDs and poster addresses. Generated, do not edit. |
| `style.css` | One theme line per saga at the top, then the base and the four layouts. |
| `scenes.js` | The scene behind each saga's heading. |
| `sagas.css` | How each saga's scene moves and how its cards look. |
| `art.js` | The drawn covers, shown only when a poster cannot load. |

After adding a title, run both with Node 20 or later:

```sh
npm run facts -- --new   # look up only the added titles
npm run facts   # or refresh all of data/facts.js, takes 15 minutes or more
npm run check   # orders, links, covers and theme contrast
```

Run `npm run facts` from India. Netflix only answers for the country you ask from, and the site shows Netflix links to Indian visitors based on that check.

## Posters

Posters are copyrighted by their studios. This repository holds none: pages link to the copies on [Wikipedia](https://en.wikipedia.org/) (films) and [TVmaze](https://www.tvmaze.com/) (series) to identify each title. If you own one and want it gone, open an issue.

## Credits

Dates, runtimes and IDs come from [Wikidata](https://www.wikidata.org/) (CC0). Availability pages are by [TMDB](https://www.themoviedb.org/) and JustWatch. This is a fan project, not endorsed or certified by TMDB or any studio.
