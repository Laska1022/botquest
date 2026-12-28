# BotQuest development status

## Implemented

- Static React and TypeScript game with illustrated worlds, animated SVG robot and objects, procedural sounds and reduced motion.
- [Pip](docs/screenshots/pip.mp4), an optional animated robot companion, checks a learner’s plan against the engine and gives on-demand bilingual clues without changing the blocks.
- Ten worlds with 15 authored missions each. Explorer, Adventurer and Engineer share completion and keep distinct drafts. Mission lessons include bilingual explanations, guided previews, progressive hints, challenge and review exercises.
- Tap, drag and keyboard block editor with nested loops, sensors, logic, counter and parameterized functions. The Python view and safe subset editor share the interpreter and execution trace.
- Story, Free play, Daily challenge, Practice, Debugging, Optimization and a custom board editor with JSON import and export.
- Four local pilots with stars, crystals, repair progress, customization, badges, reporting, printing and progress transfer.
- Relative static build, offline cache, icons, manifest, CI and manually dispatched Pages deployment.

## Local verification

| Check | Result |
| --- | --- |
| Clean npm ci with Node 24, lint, type checking and Vite production build | Passed |
| Vitest | 562 passed, including advice on every campaign track |
| Campaign | 150 unique missions × 3 tracks solved by the game engine and Python round trip. All 45 debugging variants have broken starters. |
| Generator validation | 600 passed across all worlds and tracks |
| Playwright 1.57 on Windows | 19 scenarios passed in each of Chromium 143.0.7499.4, Firefox 144.0.2, WebKit 26.0 and installed Microsoft Edge 159.0.4402.78 |
| Gameplay | Pip’s responses, motion and visibility settings, touch, drag, keyboard, Python, final launch, save restoration and custom puzzle exchange |
| Offline play | All 33 expected files were cached under `/learn/game/`. With the preview server stopped, the service worker served a reload. A Spaceport draft survived a second reload. |
| Layout checks | English and Russian at 360×800, 390×844, 412×915, 768×1024, 1024×768, 1366×768, 1920×1080, 2560×1440 and 844×390 |
| Production screenshots | [Desktop](docs/screenshots/desktop.png), [phone](docs/screenshots/phone.png), [Crystal Valley](docs/screenshots/valley.png), [Loop Forest](docs/screenshots/loops.png) |

Run `npm run test:e2e` for the Chromium checks used by CI or `npm run test:browsers` for all four projects. Firefox uses touch input at phone viewport sizes without mobile browser emulation. With Playwright’s offline flag enabled, WebKit aborted navigation on Windows. The test stops the server for every browser and also sets the offline flag in Chromium, Firefox and Edge.

## Published game

On 2026-12-28, [BotQuest on GitHub Pages](https://laska1022.github.io/botquest/) returned HTTP 200. The published JavaScript and CSS matched the SHA-256 hashes of the local build from `757561b`. In separate Chromium sessions, Pip gave advice in English on desktop and in Russian with emulated touch. Both sessions reached mission two and restored it after a reload.

The live site also cached all 33 expected URLs in a fresh Chromium session. With that session offline, the service worker handled both reloads. Pip gave a hint, mission one was playable to completion and mission two reopened with the saved Forward block.

## Remaining verification

- Check Safari and physical Android, iPhone and iPad devices. The Windows WebKit run covers the engine only.
- Conduct classroom playtesting for reading load and puzzle difficulty. Automated solvability checks do not measure age suitability.
- Custom puzzle imports check structure and bounds. A creator must use Test level to establish solvability. Browser storage can be cleared, so export saves before changing devices or origins.
