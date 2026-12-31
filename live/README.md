# The valley

The pictures on my profile page are drawn by the code in this folder each time someone looks at them.

- **Light.** `lib/light.js` works out where the sun and moon are over Manali (32.24° N, 77.19° E) and mixes every colour from that: night, first light, golden hour, day. The moon has its true phase.
- **Weather.** Clouds, rain, snowfall and snow on the ground come from [Open-Meteo](https://open-meteo.com/).
- **Mountains.** Twelve peaks for my last twelve months on GitHub, read from the public contribution calendar.
- **No scripts in the picture.** GitHub does not run any, so everything that moves is a CSS animation inside an SVG. It stands still for people who ask for reduced motion.

If the weather or the calendar does not answer, the picture is drawn without it. `npm test` checks the sun and moon against known dates and draws every picture in every weather. `npm run stills` writes the copies in `../art`, which work without a server.

The lettering is outlined from [Mona Sans](https://github.com/github/mona-sans), under the SIL Open Font License 1.1.

Built by directing an AI coding agent.
