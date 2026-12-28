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
| Playwright on Chromium | 19 passed, including Pip’s responses, motion and visibility settings, phone touch, drag, keyboard, Python, final launch, save restoration, builder exchange and offline reload under a nested path |
| Layout checks | English and Russian at 360×800, 390×844, 412×915, 768×1024, 1024×768, 1366×768, 1920×1080, 2560×1440 and 844×390 |
| Production screenshots | [Desktop](docs/screenshots/desktop.png), [phone](docs/screenshots/phone.png), [Crystal Valley](docs/screenshots/valley.png), [Loop Forest](docs/screenshots/loops.png) |

The deployment browser check also passed against a local production build, including first-mission completion and a saved mission after reload.

## Remaining verification

- Check physical Android, iPhone and iPad devices, Firefox, Safari and Edge. The automated browser pass used Chromium with desktop and emulated touch viewports.
- Conduct classroom playtesting for reading load and puzzle difficulty. Automated solvability checks do not measure age suitability.
- Custom puzzle imports check structure and bounds. A creator must use Test level to establish solvability. Browser storage can be cleared, so export saves before changing devices or origins.
- GitHub Pages publication and a live-domain check remain manual. Follow the README when ready to publish.
