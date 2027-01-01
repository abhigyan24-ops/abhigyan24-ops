# The pictures on my profile

The pictures on my profile page are put together by the code in this folder each time someone looks at them.

- **The land.** The mountains in the film are the real ones around the Solang valley, above Manali, built from public elevation data ([Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), one height every 32 metres). The river runs where water would gather on that land, found by following every drop downhill. Trees, rock, snow and mist are made up by rules: cedars stop where it gets too high or too steep, and snow slides off the cliffs.
- **The light.** `film/land.wgsl` follows a ray for every pixel through the land on a graphics card. The sun takes its true path over Manali, so the first light reaches the same peaks it reaches there. The moon is only placed to look good. Clouds are volumes of their own: they catch the light, hide parts of the peaks and throw shadows on the forest.
- **The film.** 288 frames for one day, seen by a camera that drifts in a slow loop, rendered once for each of four seasons by `film/`. `lib/film.js` changes the order in which the frames are played, without touching the pictures, so the film opens at the one of its 12 key frames nearest to the hour in Manali now.
- **The bar.** The big clock and the white dot show the hour of the picture above them. They are drawn into every frame, so they cannot run ahead of the light. The blue ring marks the time there now, next to the temperature, which comes from [Open-Meteo](https://open-meteo.com/). Under heavy cloud, rain or snow the film turns duller.
- **The project cards.** `lib/cards.js` runs a small version of each project's rule on made-up data. MetGo gets a new fleet of 25 trains every day, Hunch gets new notifications every hour and weighs them with its [real formula](https://github.com/abhigyan24-ops/hunch-attention-twin/blob/HEAD/docs/DECISION_POLICY.md), and CaseNexus and Orchestrator change daily. The pairs of complaints on the CaseNexus card are written by hand, without its matching model.
- **No scripts in the picture.** GitHub does not run any. The film is an animated AVIF inside an SVG, and the cards move with CSS. People who ask for reduced motion get a still picture of the same hour, and so does a browser that cannot play the film.

If the weather does not answer, the picture is drawn without it. `npm test` checks the sun against known dates, checks that the film keeps every frame wherever it starts, checks the cards' decisions, and draws every picture in every season. `npm run stills` writes the copies in `../art`, which work without a server.

The lettering is outlined from [Mona Sans](https://github.com/github/mona-sans), under the SIL Open Font License 1.1.

Built by directing an AI coding agent.
