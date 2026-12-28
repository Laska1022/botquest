# BotQuest development status

## Implemented

- Static React and TypeScript game with illustrated worlds, animated SVG robot and objects, procedural sounds and reduced motion.
- [Pip](docs/screenshots/teach-pip.png) checks plans and remembers difficulty with steps, turns and loops per pilot. Six teaching puzzles, predictions and run review use the mission interpreter. Settings control speech, sound and visibility separately. The workshop includes colors, antenna styles and a practice memory reset.
- The [interactive spaceship](docs/screenshots/spaceship.png) links three rooms to 150 unique story victories. Existing saves get their repairs automatically. Players can ignite the engines, tend a plant, choose a destination, collect secret stars, repaint the ship, adopt a pet and launch it after all repairs.
- Ten world visitors offer optional Star trials, including local two-robot cooperation and a boss. A hidden garden adds an eleventh puzzle. The Python lab uses the bounded parser for six challenges and unlocks a printable certificate.
- Ten worlds with 15 authored missions each. Explorer, Adventurer and Engineer share completion and keep distinct drafts. Mission lessons include bilingual explanations, guided previews, progressive hints, challenge and review exercises.
- Tap, drag and keyboard block editor with nested loops, sensors, logic, counter and parameterized functions. The Python view and safe subset editor share the interpreter and execution trace.
- Story, Free play, Daily challenge, Practice, Debugging, Optimization and a custom board editor with JSON import, export and temporary adventures of up to ten saved boards.
- Four local pilots with stars, crystals, repair progress, customization, badges, reporting, printing and progress transfer.
- Relative static build, offline cache, icons, manifest, optional single-file build, CI and manually dispatched Pages deployment.

## Local verification

| Check | Result |
| --- | --- |
| Clean npm ci with Node 24, lint, type checking and Vite production build | Passed |
| Vitest | 587 passed, including save migration, practice, reference solutions and voice file checks |
| Campaign | 150 unique missions × 3 tracks solved by the game engine and Python round trip. All 45 debugging variants have broken starters. |
| Generator validation | 600 passed across all worlds and tracks |
| Playwright 1.57 on Windows | 29 scenarios passed in each of Chromium 143.0.7499.4, Firefox 144.0.2, WebKit 26.0 and installed Microsoft Edge 159.0.4402.78, including targeted reruns described below |
| Gameplay | All 11 Star trials, six Pip puzzles, six Python challenges, prediction and replay, touch, keyboard, speech and mute, pause on the last step, old pilot import and export, launch, custom adventures and story draft recovery |
| Offline web build | 63 files cached under `/learn/game/`. After server shutdown the service worker served the game, the ship opened, a Spaceport draft survived a second reload and both language recordings were retrievable. |
| Portable HTML | Mission one, draft recovery and the ship worked in four browsers with network access blocked. Voice playback was confirmed in Chromium, Edge and Firefox. See the WebKit limitation below. |
| Layout checks | English and Russian at 360×800, 390×844, 412×915, 768×1024, 1024×768, 1366×768, 1920×1080, 2560×1440 and 844×390 |
| Production screenshots | [Desktop](docs/screenshots/first-steps.png), [spaceship](docs/screenshots/spaceship.png), [Teach Pip](docs/screenshots/teach-pip.png) |

The first four-browser pass completed 114 of 116 cases. WebKit needed more than 30 seconds to play all 11 trials and its media requests were invisible to the request listener. The trial test now allows 90 seconds and the audio test checks actual playback events. Both updated cases passed in all four browsers. The certificate was also checked in Chromium print preview.

Run `npm run test:e2e` for the Chromium checks used by CI or `npm run test:browsers` for all four projects. Firefox uses touch input at phone viewport sizes without mobile browser emulation. With Playwright’s offline flag enabled, WebKit aborted navigation on Windows. The test stops the server for every browser and also sets the offline flag in Chromium, Firefox and Edge.

## Published game

The following observations apply to the earlier published revision. The spaceship and voice update is local.

On 2026-12-28, [BotQuest on GitHub Pages](https://laska1022.github.io/botquest/) returned HTTP 200. The published JavaScript and CSS matched the SHA-256 hashes of the local build from `757561b`. In separate Chromium sessions, Pip gave advice in English on desktop and in Russian with emulated touch. Both sessions reached mission two and restored it after a reload.

The live site also cached all 33 expected URLs in a fresh Chromium session. With that session offline, the service worker handled both reloads. Pip gave a hint, mission one was playable to completion and mission two reopened with the saved Forward block.

## Remaining verification

- Check Safari and physical Android, iPhone and iPad devices. The Windows WebKit run covers the engine only.
- The standalone HTML file stalled on embedded WAV playback in Playwright’s Windows WebKit. The HTTP build played the same recordings in that browser. Use the HTTP build there. Russian has 14 recorded lines and two text-only prompts for review and loops. English has 16 recordings.
- Conduct classroom playtesting for reading load and puzzle difficulty. Automated solvability checks do not measure age suitability.
- Custom puzzle imports check structure and bounds. A creator must use Test level to establish solvability. Browser storage can be cleared, so export saves before changing devices or origins.
