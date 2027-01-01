# The pictures on my profile

The pictures on my profile page are drawn by the code in this folder each time someone looks at them.

- **Light.** `lib/light.js` works out where the sun and moon are over Manali (32.24° N, 77.19° E) and mixes every colour from that: night, first light, golden hour, day. The moon has its true phase.
- **Weather.** Clouds, rain, snowfall and snow on the ground come from [Open-Meteo](https://open-meteo.com/).
- **Mountains.** Twelve peaks for my last twelve months on GitHub, read from the public contribution calendar.
- **The strip.** `lib/today.js` paints today's sky over Manali from midnight to midnight, with the real sunrise and sunset, and marks where the day is now.
- **The project cards.** `lib/cards.js` runs a small version of each project's rule on made-up data. MetGo gets a new fleet of 25 trains every day, Hunch gets new notifications every hour and weighs them with its [real formula](https://github.com/abhigyan24-ops/hunch-attention-twin/blob/HEAD/docs/DECISION_POLICY.md), and CaseNexus and Orchestrator change daily. The pairs of complaints on the CaseNexus card are written by hand, without its matching model.
- **No scripts in the picture.** GitHub does not run any, so everything that moves is a CSS animation inside an SVG. It stands still for people who ask for reduced motion.

If the weather or the calendar does not answer, the picture is drawn without it. `npm test` checks the sun and moon against known dates, checks the cards' decisions, and draws every picture in every weather. `npm run stills` writes the copies in `../art`, which work without a server.

The lettering is outlined from [Mona Sans](https://github.com/github/mona-sans), under the SIL Open Font License 1.1.

Built by directing an AI coding agent.
