<p><picture><source media="(max-width: 600px)" srcset="https://abhigyan-valley.vercel.app/valley-phone.svg"><img src="https://abhigyan-valley.vercel.app/valley.svg" width="100%" alt="A film of one day in the mountains above Manali: a river between forests and two snow ranges, from sunrise to a sky full of stars. Under it, a clock that follows the film, and the time and temperature there now."></picture></p>

One day in the Solang valley, above Manali in the Himalayas. The peaks are the real ones, built in 3D from measured heights. The film opens close to the hour it is there now, and the snow changes with the season. [How it works](live)

I'm a second-year computer science student at BMSIT in Bengaluru, looking for a **software engineering internship in applied AI or systems**.

I build my bigger projects by directing AI coding agents: I decide what gets built, how it is tested and what gets merged. By hand, I work with HTML, CSS, JavaScript and Git.

**[Portfolio](https://abhigyan-portfolio-delta.vercel.app/)** &nbsp;&nbsp; **[Résumé](https://abhigyan-portfolio-delta.vercel.app/Abhigyan_Resume.pdf)** &nbsp;&nbsp; **[LinkedIn](https://www.linkedin.com/in/abhigyan-318077376/)** &nbsp;&nbsp; **[Email](mailto:abhigyan2447@gmail.com)**

## Four projects that make a decision

Each card runs a small version of its project's own rule on made-up data. Come back tomorrow and the trains, the notifications and the complaints will be different.

<p>
<a href="https://github.com/abhigyan24-ops/Orchestrator"><picture><img src="https://abhigyan-valley.vercel.app/orchestrator.svg" width="408" vspace="4" alt="Orchestrator: can code written by free AI be merged? A change goes from writing to tests, review and repair until the tests pass and a model from another family agrees."></picture></a>
<a href="https://github.com/abhigyan24-ops/hunch-attention-twin"><picture><img src="https://abhigyan-valley.vercel.app/hunch.svg" width="408" vspace="4" alt="Hunch: can this notification wait until later? Four notifications, what showing each would cost your focus, what waiting would cost, and the decision."></picture></a>
<a href="https://github.com/abhigyan24-ops/MetGo"><picture><img src="https://abhigyan-valley.vercel.app/metgo.svg" width="408" vspace="4" alt="MetGo: which trains can run tomorrow? 25 trains sorted into running, standby, cleaning and workshop. One stays in because its certificate has ended."></picture></a>
<a href="https://github.com/abhigyan24-ops/26sih264"><picture><img src="https://abhigyan-valley.vercel.app/casenexus.svg" width="408" vspace="4" alt="CaseNexus: are two offices on the same case? Two complaints in different words, with the matching parts marked."></picture></a>
</p>

- **Orchestrator** is a software team made of free AI models. It plans a feature with you, then writes, tests, reviews and repairs it. [Watch a recorded job](https://abhigyan24-ops.github.io/Orchestrator/) or read about [the experiment that failed](https://github.com/abhigyan24-ops/Orchestrator/blob/HEAD/docs/PICKER.md).
- **Hunch** weighs what a notification would cost your focus against the cost of missing it. It runs on your own devices, with no account, and is in public beta. [Visit the website](https://abhigyan24-ops.github.io/hunch-attention-twin/).
- **MetGo** is a prototype that plans a metro fleet overnight and explains every choice in plain English. [Open the demo](https://metgo.s-24-gyani.workers.dev).
- **CaseNexus** spots when two offices are handling the same complaint. Built for the Smart India Hackathon 2026, with made-up complaints. [Visit the site](https://casenexus-peach.vercel.app).

Smaller ones: [ScopeWise](https://github.com/abhigyan24-ops/ScopeWise), a team project that measures what one correct AI answer costs. [Legalese](https://github.com/abhigyan24-ops/Legalese), a game that teaches children in India their legal rights. [TripSaathi](https://github.com/abhigyan24-ops/tripSaathi), which turns a group chat into a trip plan.

## Your turn to decide

Make up your mind first, then open the answer.

<details>
<summary>You are deep in work and your phone gets a one-time code from the bank. Show it, or save it for later?</summary>
<br>

**Show it.** Hunch lets calls, alarms and one-time codes through before it calculates anything. If something in it breaks, it also shows the notification. ([The rules](https://github.com/abhigyan24-ops/hunch-attention-twin/blob/HEAD/docs/DECISION_POLICY.md))
</details>

<details>
<summary>Tomorrow will be busy, but one train's fitness certificate has expired. Does it run?</summary>
<br>

**No.** MetGo treats this as a rule, not a preference. One of its tests forces such a train into service, and the planner has to answer that no plan exists. ([The test](https://github.com/abhigyan24-ops/MetGo/blob/HEAD/LOCKWOOD/tests/test_solver_fitness_constraint.py))
</details>

<details>
<summary>A free AI model wrote some code and every test passes. Merge it?</summary>
<br>

**Not yet.** Orchestrator also needs a yes from a model of a different family, so no model signs off its own work. ([How it works](https://github.com/abhigyan24-ops/Orchestrator#readme))
</details>

<details>
<summary>Two complaints use different words. Could they be the same case?</summary>
<br>

**Yes.** CaseNexus compares what they mean, shows why it sees a match, and leaves the final call to an officer. ([The matching code](https://github.com/abhigyan24-ops/26sih264/blob/HEAD/backend/app/services/overlap.py))
</details>

## Merged into other people's projects

Nine of my pull requests are part of projects I didn't start.

| Project | What I changed |
| --- | --- |
| [RestroHub](https://github.com/rdodiya/RestroHub) | [Order status updates in the interface](https://github.com/rdodiya/RestroHub/pull/63), [order search and filter counts](https://github.com/rdodiya/RestroHub/pull/57), [login and CORS fix](https://github.com/rdodiya/RestroHub/pull/52), [Google sign-in setting and default roles](https://github.com/rdodiya/RestroHub/pull/180) |
| [Travel-Plans](https://github.com/hitesh-kumar123/Travel-Plans-) | [Packing checklist for each trip](https://github.com/hitesh-kumar123/Travel-Plans-/pull/168), [negative expenses rejected](https://github.com/hitesh-kumar123/Travel-Plans-/pull/169), [crash in the trips view](https://github.com/hitesh-kumar123/Travel-Plans-/pull/170) |
| [AccountSafe](https://github.com/pankaj-bind/AccountSafe) | [Locks itself after 15 idle minutes](https://github.com/pankaj-bind/AccountSafe/pull/86) |
| [PiperChat](https://github.com/chthonn/PiperChat01) | [Environment settings that work with Vite](https://github.com/chthonn/PiperChat01/pull/35) |

<sub>Weather by <a href="https://open-meteo.com/">Open-Meteo</a> (CC BY 4.0). Lettering set in <a href="https://github.com/github/mona-sans">Mona Sans</a>.</sub>
