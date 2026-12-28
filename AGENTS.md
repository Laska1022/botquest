# Working on BotQuest

Use Node.js 24 and npm ci. Run npm run dev for local development. The production output is dist, generated with npm run build. Keep generated output, browser caches, personal saves and dependency directories out of Git.

## Invariants

- Keep game rules in the deterministic TypeScript interpreter. Rendering and playback consume its frames. Never execute user-entered JavaScript or Python. Preserve size, recursion and execution limits.
- Ship assets locally and keep relative paths working on nested static hosts. The production service worker precaches build output. Do not introduce analytics, accounts, external fonts or network requirements.
- Maintain English and Russian together, including accessible names and hint text. Preserve the user's program on a language change and after a failed run.
- Keep the one-based world and mission IDs stable. Add a verified reference and learning materials for each new mission. Use the rules to determine a win and accept alternate solutions.
- Keep touch interactions possible without dragging. Check keyboard controls and reduced motion. Test the smallest portrait and landscape views when changing the game layout.
- Keep imports bounded, validated and free of executable expressions. Maintain compatibility for existing local profiles and puzzle files.

## Checks

Run npm run lint, npm run typecheck, npm test, npm run validate:levels, npm run build and npm run test:e2e. Install Chromium for Playwright as described in README.md. Update DEVELOPMENT_STATUS.md with verified results and outstanding work. Avoid deploying or changing repository settings without explicit permission.
