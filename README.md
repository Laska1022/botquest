# BotQuest

BIKO has crash-landed on a strange planet. Program the robot, find the ship parts and get home. BotQuest is an English and Russian programming adventure for ages 6–11. It runs locally in the browser with no accounts, network services, advertising or analytics.

[Play BotQuest on GitHub Pages](https://laska1022.github.io/botquest/)

![First Steps on a desktop](docs/screenshots/first-steps.png)

[Watch Pip help BIKO](docs/screenshots/pip.mp4) · [Phone controls](docs/screenshots/phone.png) · [Crystal Valley in Russian](docs/screenshots/valley.png) · [Running a loop](docs/screenshots/loops.png)

## Play

Start with three **Forward** blocks, then tap **Run**. The orange arrow points where BIKO will go. **Step** runs one instruction. **Restart** returns BIKO to the start and keeps the blocks. Tap the mission banner for a short lesson, a demonstration and the star goals.

- Tap a command to insert it, or drag to a dotted insertion slot. Use **+** inside a loop or branch to fill it. Tap the block itself to change the count, sensors, name or value, or to move, duplicate or delete it. On small screens use the page arrows or tap the palette page number.
- Keyboard users can Tab between controls. On a block, Shift + Up/Down moves it, Ctrl/Cmd + D duplicates it and Delete removes it. Ctrl/Cmd + Z undoes an edit.
- Tap **Pip**, the yellow flying robot beside the mission, to check your plan. Pip predicts where BIKO will stop, highlights a tile and asks a question. You can check again after editing. Your blocks and star rating stay intact. Each check counts as a hint in the report. Use **Settings** to hide Pip or reduce motion.
- **Hint** starts with a visual cue. If the plan already works, the coach invites you to run it. **Use these blocks** replaces your draft with a partial solution and limits that attempt to one star. Undo and Redo restore the blocks and their scoring limit together. Clearing the program lets you start fresh. Demonstrations preserve your edit history and give no rewards.
- After repeated attempts, **Mini practice** offers a short exercise related to the current problem or the next command. For example, if a gate blocks BIKO, try opening a door with a switch on a smaller board. **Continue story** returns to your original program. Practice has its own hints and leaves story scores and attempts alone.
- Completing a mission earns a star and unlocks the next mission in that world. Finish without inserting a hint for the second star and meet the block target for the third. The efficiency target is optional in Story. Open the star or crystal counter for robot colors, accessories, repairs and badges.
- **World map** allows starting any of the ten worlds. **Play modes** includes Story, Free play, Level editor, Daily challenge, Practice, Debugging and Optimization. The daily puzzle uses your local date.
- **Settings** includes language, sound effects, reduced motion, players and the printable parent and teacher report. Explorer (6–7) uses small concrete puzzles, Adventurer (8–9, default) introduces decisions and loops, and Engineer (10–11) adds advanced requirements. You can change tracks freely.
- **Python** shows a translation of the blocks. Its editor supports a bounded educational subset. The game interpreter executes the resulting commands. See the [language and robot API](docs/PYTHON.md).

## Play with Pip

Choose the heart marked **Play** under Pip or **My spaceship → Play with Pip**. Tap Pip for a surprise, try the six tricks or choose **Catch**. Tap the left or right side of the stage to throw the star. With the stage focused, press Space or Enter to alternate hands. Choose **Done** or another trick to stop.

![Pip waves in the observatory](docs/screenshots/observatory.png)

**Chat** offers twelve questions with two choices each. **Memories** recalls your answers and adventures. **Style** changes Pip’s personality, colors and friendship badge. Hearts come from discoveries, with no streaks or missed-day penalties. Choose **A mysterious knock** to follow a signal, hatch a friend and draw a constellation. The ship remembers the chapter for each pilot.

## My island

Open **Play → My island** or **My spaceship → My island** at any time. Tap a plot to build its house and go inside. **Design** swaps two plots or repaints the buildings. In **Explore**, use taps or the arrow keys to find three hidden stars. The **Field guide** tracks badges, souvenirs and friends.

![The six island plots in Russian](docs/screenshots/island-ru.png)

- **Expeditions** has ten planets. Recover Professor Glitch’s compass and choose a souvenir from each trip. Walk with the arrow keys or touch a neighboring tile. Press the period key or the dot button to wait. **Program** holds up to 24 steps. Run, pause or correct a failed step without losing the later ones.
- **Hatchery** brings together the friend from Pip’s mystery and five more from expeditions. Feed each friend, play a trick and stargaze to grow wings and earn a crown. Invite one along to the observatory.
- **Arcade** includes football, a train, a rescue, an asteroid course, a café, a sorting game and a bug hunt. In **Pip’s dance**, arrange three to six moves, then press **Perform**.
- **Art studio** runs blocks at start and on tap. Choose one, three or six drawing robots. Share a drawing as a small JSON file containing just the two sequences, repeats and robot count. Each sequence accepts up to 24 blocks and eight repeats.
- **Bot school** has five students with missing instructions and a workshop for BIKO’s accessories. **Festival** unlocks four sky decorations through pattern games. You can play any season at any time.

По-русски откройте **Играть → Мой остров** или **Мой корабль → Мой остров**. Нажмите на участок, чтобы построить домик. В **Экспедициях** можно идти стрелками или составить программу. Кнопка **●** или клавиша точки пропускает ход. В **Яслях** покормите малыша, поиграйте и посчитайте звёзды. Чтобы перебрасывать звезду с Пипом, выберите **Лови** и нажимайте слева или справа на сцене.

## Meet Pip on the ship

Open the gold rocket in the top bar or choose **Play modes → My spaceship**. Pick a room on the ship or use the three buttons below it. Try the engines, water the sprout in the star garden and visit the bridge to choose a world. Find all three gold stars in the sky to meet Berry and discover another puzzle.

![BIKO and Pip on the ship](docs/screenshots/spaceship.png)

Each story mission contributes one part, even if you replay it on another track or improve your score. Each world supplies five parts per room. The ship reads these from your existing victories. Collect all 150 to unlock **Fly home!** on the deck.

- In [Teach Pip](docs/screenshots/teach-pip.png), replace one block and see where the robot lands. Six puzzles cover steps, turns and loops. After repeated trouble with a topic, Pip suggests practice. **Workshop** lets you clear this memory, change Pip’s color and antenna, repaint the hull or choose a pet.
- Add commands in a mission, then choose **Predict the stop** aboard the ship. Tap the tile you expect BIKO to reach. After an unsuccessful mission, use **Review my run** to step backward, scrub through the program or watch a slow replay. Reduced motion keeps manual stepping available.
- **Star trials** offers a puzzle for each world. Try conveyors, portals, a moving ferry, patrols, batteries, weather and a programmable drone. In the two-robot puzzles, two players can take turns programming BIKO and Nova on one device before running their plans together.
- **Python lab** starts with a single command and builds to a crystal scanner. Solve the six basics to print a certificate. Under **Projects**, debug a route, use sensors, count cargo, recharge, define a function and finish a deep space survey. All twelve tasks use the same limited robot language as the editor.
- **Two players** has five flights for one shared device. Program BIKO and choose **Ready**. Hand the device to the second pilot, who taps **My turn** to program Nova. Choose **Fly together** or use **Step** to run both programs. You can edit either route and keep the other one.
- Progress on board belongs to the current pilot. These activities leave story awards and attempts unchanged. Unfinished trial and lab programs last until you leave that activity.

Pip has 40 spoken English cues and 38 Russian ones, recorded for the game using one custom Sound voice. The general review cue and loop reminder use text in Russian. To keep the visual clues and turn speech off, clear **Settings → Pip’s voice**. All recordings are local.

Pip’s WebGL 2 rig follows the pointer and uses the actual recording playhead to animate speech. Reduced motion shows a still pose for each action. The SVG fallback keeps the same controls when 3D is unavailable. The five new backgrounds and sprite sheets use [original ImageGen artwork](docs/ART_DIRECTION.md).

## World guardians

Open **My spaceship → World guardians** or choose a guardian on the world map. Each of the ten worlds has an optional final puzzle with its own character. Help Coral light a beacon, count samples with Tally or restore the sun with Sol. Select a portrait and tap **Help** to start.

![The ten guardians and Coral's lighthouse](docs/screenshots/guardians.png)

You can solve these puzzles in blocks or in the Python editor. The interpreter accepts any program that meets the mission goals. Hints are free. Winning earns the guardian’s badge once. Choose **Bring along** to have that guardian join you on the island. Your robot pet can also travel beside BIKO.

Story progress still covers 150 missions. Each track saves its guardian drafts separately, so you can go back to the story and return to a guardian later. The pilot report includes counts for guardians, team flights and Python exercises.

## Local data

Four anonymous pilots share a device. Progress, awards, settings, story programs and level libraries use local storage. Story drafts are separate for each track. Completion carries across tracks. The report counts attempts and hint requests. Active time estimates seconds in a visible tab within 30 seconds of a key or pointer press. Recommendations use repeated attempts and hint usage.

Use **Settings → Parent & teacher report → Export progress** to back up one pilot. Import checks the file and shows the selected pilot, incoming track, completed missions and stars before you confirm. After replacement, **Export previous pilot** downloads the last backup for this slot. Export custom puzzles separately from the [level editor](docs/CUSTOM_LEVELS.md).

If another tab saves the same pilot, saving pauses in the older tab. Export any edits you want to keep, then choose **Load saved pilot** to pick up the newer progress. If a local save is damaged, review the entries that could be recovered. **Download original** keeps a copy of the unreadable data. **Save recovered progress** backs up the original on the device before replacing it.

Each browser, site address or private session can have separate storage. Clearing site data removes local saves, backups and offline assets.

## Development

Use Node.js 24 and npm. Install dependencies with the committed lockfile.

```sh
npm ci
npm run dev
```

Run `npm run portable` to also create **BotQuest.html** beside this README. Open it directly in a browser to play without a server or internet connection. It includes the game, voices, artwork, fonts and license notices. The web build still goes to `dist`. Browser storage for a local file can vary by browser and file location. Export your pilot before moving it.

Use the local address Vite prints. For the production bundle and offline support, run `npm run build` followed by `npm run preview`. The service worker installs on HTTPS or localhost after the first successful production load. Allow all assets to download before going offline. Close older game tabs to activate an updated version.

| Command | Checks |
| --- | --- |
| `npm run lint` | ESLint |
| `npm run typecheck` | Strict TypeScript |
| `npm test` | Vitest engine, parser, editor, levels, builder and saves |
| `npm run validate:levels` | Every campaign reference on three tracks and 600 generated cases |
| `npm run build` | Type checks, then generates the static site and versioned service worker |
| `npm run test:e2e` | Chromium gameplay, responsive layout and offline saves under a nested path |
| `npm run test:browsers` | The same suite in Chromium, Firefox, WebKit and Microsoft Edge |

For the default browser tests, run `npx playwright install --with-deps chromium` if needed. Only the Chromium project uses `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` or the system browser at `/usr/bin/chromium`. Playwright starts Vite on port 5173. Each parallel worker uses a separate production preview port starting at 4182.

For the full suite, install the Playwright browsers with `npx playwright install --with-deps chromium firefox webkit` and have Microsoft Edge installed. To run just one project, use `npm run test:browsers -- --project=firefox`. The other project names are `chromium`, `webkit` and `edge`.

## Architecture

| Code | Responsibility |
| --- | --- |
| `src/types.ts`, `engine.ts`, `validation.ts` | Board and program types, deterministic bounded execution, input validation |
| `src/python.ts` | Safe parsing, Python generation and source line mapping |
| `src/campaign/`, `levels.ts`, `play.ts` | [Campaign and teaching tracks](docs/CAMPAIGN.md), generation, hints and rules |
| `src/App.tsx`, `Panels.tsx`, `progress.ts` | Navigation, playback, local profiles and reports |
| `src/Editor.tsx`, `PythonPane.tsx`, `Builder.tsx` | Block, text and puzzle editors |
| `src/Pip.tsx`, `pip.css`, `companionAdvice.ts`, `companionMessages.ts` | Companion animation and bilingual coaching from the learner’s execution trace |
| `src/pip/`, `pipVoice.ts`, `scripts/voice-motion.mjs` | 3D characters, animation, voice envelopes, observatory, friendship and mystery |
| `src/island/` | Island activities, per-pilot data, deterministic routes and drawing commands |
| `src/Scene.tsx`, `Biko.tsx`, `audio.ts`, `public/` | Layered SVG scene, character animation, local art and procedural sound effects |
| `src/strings.ts`, feature message files, campaign data | English and Russian strings. Extend the Lang union and translations together. |
| `vite.config.ts`, `service-worker.js` | Relative asset paths and cache manifest built from output contents |

## Publish on GitHub Pages

The current public site serves the root of the `gh-pages` branch. Push source changes to `main`, wait for **Check game**, then publish that commit’s `static-game` artifact at the root of `gh-pages`. Preserve `.nojekyll` and replace the previous build as a normal commit. The automatic Pages deployment triggers **Verify published game**. An open game tab may still use the previous offline cache. Close all game tabs and reopen the site, or restart the browser if needed. Keep site data to preserve saves.

For a separate installation using the GitHub Actions deployment source, follow these steps.

1. Ensure these files are on the default branch and GitHub Actions is available in the repository.
2. Open **Settings → Pages**. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Open **Actions → Deploy game to Pages → Run workflow**. Select the desired branch and click **Run workflow**.
4. The workflow calls the same checks as CI, then deploys the checked static artifact. If your repository requires environment approval, approve the deployment in GitHub. Find the published URL on the deployment job or **Settings → Pages**.
5. The verification job opens the published URL in Chrome, asks Pip for help, completes mission one and checks progress after a reload. Download the `live-screenshots` artifact from the run. To repeat the public check independently, run **Actions → Verify published game** or `node scripts/verify-live.mjs https://your-site.example/path/`. A local `dist/index.html`, when present, must match the published asset names.
6. For a custom domain, set **Custom domain** under **Settings → Pages**, configure the DNS records GitHub shows and enable **Enforce HTTPS** once the certificate is ready.

With the GitHub Actions source, a push to the default branch runs checks only. Use the manual deployment workflow to publish. For another static host, serve the contents of `dist/` at a directory URL ending in a slash. All assets, the manifest and the worker use relative URLs. No routing rewrite, server credentials or API keys are needed. Include `public/licenses/` in distributions as the build does automatically.

See [development status](DEVELOPMENT_STATUS.md) for verification and remaining device checks.
