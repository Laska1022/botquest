# BotQuest development status

## Local review fixes · 1 January 2027

This revision addresses the 11 findings from the 31 December review. Pilots and custom levels now check for changes in other tabs before saving. Recovery keeps readable entries and retains the original until the player chooses to save. Backup imports validate mission IDs and show a summary before replacement. A timer update after reopening a pilot no longer blocks another tab’s edits.

Hints offer usable, unfinished programs and recognize winning routes. Undo and Redo preserve the one-star limit, including after a demonstration. Counter changes stay within ±9,999 and are announced during playback. Lessons only ask about charging when the board includes a charger. Pip’s buttons stay above the board and the advice actions have their own row on small screens.

| Check | Result |
| --- | --- |
| Local checks on Linux | Node 24.22.3. Lint, TypeScript, 716 unit tests in 18 files, level validation, production build and portable build passed. |
| Browser suites | All 60 scenarios passed in Chromium 156 (12.9 minutes) and Edge 159 (7.1 minutes), with no skips. Both runs used one worker and the suite’s normal motion settings. To allow for software rendering, the final launch test permits 60 seconds overall and 45 seconds for the dialog. The two longer Pip tests permit 120 seconds each. The companion tests check the visible canvas or SVG. |
| Additional puzzle checks | 450 story and track combinations, 600 generated puzzles, 1,095 daily puzzles for 2027, 10 Guardians and 10 warm-ups passed. A pilot with 515 records and 480 programs reloaded unchanged. |
| Additional production checks | In four trials with two tabs editing the same pilot simultaneously, the game preserved the first saved draft and warned the other tab. A separate case combined elapsed time with a new edit. All 1,200 simulated phone layouts for the opening missions and 56 layouts for the finale kept the board visible in English and Russian. |
| Offline | The nested-site test passed in both browsers. With network access disabled, Playwright served just the portable HTML containing 97 embedded assets. Both browsers preserved scoring after hint insertion, Undo and reload, completed the custom counter puzzle and restored the Russian draft. |

Cloud network rules blocked the Playwright Firefox and WebKit downloads. The managed browser blocked direct local-file navigation. Those paths and physical devices remain unverified for this revision. Vite reported a 648 kB script before gzip. The portable builder expects a single script. No deployment.

## Local QA follow-up · 30 December 2026

Playback and review use the same path-aware hint for stopping short, passing the goal and recharging on a station. Dialog names follow the visible headings. Board descriptions include tile positions. Local lint, level validation, build, 698 tests and 46 browser cases passed. Two extra browser runs verified the same guidance in both panels. No deployment.

## Local QA follow-up · 29 December 2026

Russian three-star targets and coaching use the same plural rules for block counts. A gallery language hint applies until the player saves a preference. Existing local settings retain priority.

Lint, type checking, level validation, 696 unit tests, production build and 46 browser tests passed. Browser tests used local Chromium and an alternate port. The production entry point was also checked with both language hints and a stored preference. No deployment or change to saved programs.

## Implemented

- [Play with Pip](docs/screenshots/observatory.png) opens a WebGL 2 character with independent gaze, hands, wings, antenna and voice-driven mouth poses. Players can throw a star to either hand, choose tricks, talk, select a personality, unlock friendship badges and follow a five-stage mystery. SVG and reduced-motion alternatives use the same controls.
- [My island](docs/screenshots/island-ru.png) adds six buildings, ten expeditions, eight arcade games, six growing friends, a two-event drawing editor, five pupils, four festivals and a field guide. The first tap on a plot builds it. Arrow keys move BIKO and the period key waits. See [controls and activities](README.md#my-island).
- Optional per-pilot friendship and island fields extend the existing local saves. Older profiles load with defaults for new activities. Drawing files carry only bounded numeric commands and repeat settings.
- The 78 local voice clips share one custom bilingual Sound voice. The observatory, island, buildings and planet atlases use [original ImageGen art](docs/ART_DIRECTION.md). The renderer generates the moving meshes, lighting, star and particles.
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

## Earlier local verification on Windows

| Check | Result |
| --- | --- |
| Lint, type checking and Vite production build | Passed. Vite flags the single 637 kB JavaScript bundle (226 kB gzip) above its default warning threshold. |
| Vitest | 695 passed, including save migration, rig bounds, star trajectories, audio envelopes, routes, references and drawing validation |
| Campaign | 150 unique missions × 3 tracks solved by the game engine and Python round trip. All 45 debugging variants have broken starters. |
| Generator validation | 600 passed across all worlds and tracks |
| Guardians | All ten reference programs passed with blocks and after a Python round trip. |
| Playwright on Windows | 184 passed. All 46 scenarios passed in each of Chromium, Edge, Firefox and WebKit. |
| Russian offline playthrough in Edge | All ten alternate souvenirs, eight arcade wins, five pupils, four festivals, three hidden stars and BIKO’s scarf survived a reload. |
| New gameplay checks | All ten expeditions, the six friends, eight arcade games, dance interruption, all festivals, robot school, drawing round trip, damaged imports, keyboard corrections, SVG fallback and Russian touch controls |
| Animation | Hardware WebGL 2 in Edge on Intel Arc B580. Checked EN/RU, repeated throws, switching tricks, silence and reduced motion. Reviewed layouts at 320×568, 390×844 and 640×360. |
| Static host | The service worker caches 116 files below a nested path. The test shuts the server down before reopening the game. |
| Portable HTML | With network access blocked, a draft, a trick and a building survived reloads in EN and RU on all four browsers. Catch audio played in Chromium, Edge and Firefox. |
| Screenshots | [World guardians](docs/screenshots/guardians.png), [desktop](docs/screenshots/first-steps.png), [spaceship](docs/screenshots/spaceship.png), [Teach Pip](docs/screenshots/teach-pip.png) |

Run `npm run test:e2e` for the Chromium checks used by CI or `npm run test:browsers` for all four projects. Firefox uses touch input at phone viewport sizes without mobile browser emulation. The offline test stops the server for every browser and also sets the offline flag in Chromium, Firefox and Edge. For drawing imports and standalone HTML in WebKit, block HTTP and HTTPS requests. Its offline flag also prevents reads from local files.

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
- The standalone HTML file stalls on embedded WAV playback in Playwright’s Windows WebKit. Prefer the hosted game there. Russian has 38 recorded lines and two text-only prompts for review and loops. English has 40 recordings. The smallest viewports may need vertical scrolling.
- Conduct classroom playtesting for reading load and puzzle difficulty. Automated solvability checks do not measure age suitability.
- Custom puzzle imports check structure and bounds. A creator must use Test level to establish solvability. Browser storage can be cleared, so export saves before changing devices or origins.
