# BotQuest development status

## Implemented

- Static React and TypeScript game with illustrated worlds, animated SVG robot and objects, procedural sounds and reduced motion.
- [Pip](docs/screenshots/teach-pip.png) checks plans and remembers difficulty with steps, turns and loops per pilot. Six teaching puzzles, predictions and run review use the mission interpreter. Settings control speech, sound and visibility separately. The workshop includes colors, antenna styles and a practice memory reset.
- The [interactive spaceship](docs/screenshots/spaceship.png) links three rooms to 150 unique story victories. Existing saves get their repairs automatically. Players can ignite the engines, tend a plant, choose a destination, collect secret stars, repaint the ship, adopt a pet and launch it after all repairs.
- Ten world visitors offer optional Star trials. A hidden garden adds an eleventh puzzle. Five additional two-player flights let pilots take turns planning separate routes and then run or step through both at once.
- Each world has an optional [guardian](docs/screenshots/guardians.png). Earn a badge and invite the guardian to travel with BIKO. Guardian programs and rewards stay separate from story progress.
- Ten short practice boards respond to repeated story mistakes. Returning to the campaign restores the original program and attempt count. The Python lab awards a printable certificate for its six basics and offers six more projects using the same bounded parser.
- Ten worlds with 15 authored missions each. Explorer, Adventurer and Engineer share completion and keep distinct drafts. Mission lessons include bilingual explanations, guided previews, progressive hints, challenge and review exercises.
- Tap, drag and keyboard block editor with nested loops, sensors, logic, counter and parameterized functions. The Python view and safe subset editor share the interpreter and execution trace.
- Story, Free play, Daily challenge, Practice, Debugging, Optimization and a custom board editor. Each pilot can save 24 named adventures, reorder up to ten stages, resume after a completed stage and share a puzzle file without pilot data.
- Four local pilots with stars, crystals, repair progress, customization, badges, reporting, printing and progress transfer.
- Relative static build, offline cache, icons, manifest, optional single-file build and CI. The current GitHub Pages site serves the root of the `gh-pages` branch.

## Local verification

| Check | Result |
| --- | --- |
| Lint, type checking and Vite production build | Passed. Vite reports a 501 kB minified JavaScript bundle (171 kB gzip). |
| Vitest | 631 passed, including save migration, practice, reference solutions and voice file checks |
| Campaign | 150 unique missions × 3 tracks solved by the game engine and Python round trip. All 45 debugging variants have broken starters. |
| Generator validation | 600 passed across all worlds and tracks |
| Guardians | All ten reference programs passed with blocks and after a Python round trip. |
| Playwright on Windows | All 35 scenarios passed in Chromium. The six new scenarios also passed in Firefox, WebKit and Microsoft Edge. |
| New gameplay checks | Guardian badge and companion, draft recovery after mini practice, five shared flights, Python projects and the existing certificate, adventure import and resume, Russian touch controls |
| Portable HTML | Earned Coral's badge in Chromium offline and recovered it after a reload. |
| Screenshots | [World guardians](docs/screenshots/guardians.png), [desktop](docs/screenshots/first-steps.png), [spaceship](docs/screenshots/spaceship.png), [Teach Pip](docs/screenshots/teach-pip.png) |

Run `npm run test:e2e` for the Chromium checks used by CI or `npm run test:browsers` for all four projects. Firefox uses touch input at phone viewport sizes without mobile browser emulation. The offline test stops the server for every browser and also sets the offline flag in Chromium, Firefox and Edge.

## Previous release checks

The spaceship release (`bd901d4`) passed 29 scenarios each in Chromium, Firefox, WebKit and Microsoft Edge on Windows. The following additional results are from that release.

| Check | Result |
| --- | --- |
| Offline web build | 63 files cached under `/learn/game/`. After server shutdown the service worker served the game, the ship opened, a Spaceport draft survived a second reload and both language recordings were retrievable. |
| Portable HTML | Mission one, draft recovery and the ship worked in four browsers with network access blocked. Voice playback was confirmed in Chromium, Edge and Firefox. See the WebKit limitation below. |
| Layout checks | English and Russian at 360×800, 390×844, 412×915, 768×1024, 1024×768, 1366×768, 1920×1080, 2560×1440 and 844×390 |

## Published game

[Play BotQuest on GitHub Pages](https://laska1022.github.io/botquest/). The [published game check](https://github.com/Laska1022/botquest/actions/workflows/verify-pages.yml) runs after a successful Pages deployment. For an upgrade check, keep an existing browser profile with a completed mission, a saved program and some ship progress. Reopen the site after closing its other tabs and check that all three are still present.

## Remaining verification

- Check Safari and physical Android, iPhone and iPad devices. The Windows WebKit run covers the engine only.
- The standalone HTML file stalled on embedded WAV playback in Playwright’s Windows WebKit. The HTTP build played the same recordings in that browser. Use the HTTP build there. Russian has 14 recorded lines and two text-only prompts for review and loops. English has 16 recordings.
- Conduct classroom playtesting for reading load and puzzle difficulty. Automated solvability checks do not measure age suitability.
- Custom puzzle imports check structure and bounds. A creator must use Test level to establish solvability. Browser storage can be cleared, so export saves before changing devices or origins.
