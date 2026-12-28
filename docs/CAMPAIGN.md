# Campaign authoring

The ten worlds in `src/campaign/recipes.ts` each hold 15 authored missions. Progress is keyed by one-based world and mission number, so keep published mission ordering stable. Each recipe has a title in both languages, a path for laying out the terrain, and a sample program. The optional fifth and sixth arguments give the battery capacity and counter goal. Short early routes use their individual actions as a reference program. Later routes pair manually designed terrain with an independent block program.

## Drawing a route

Start on an empty tile facing east. In `FSLFDFF`, move one step, put a switch on that tile, turn left, step once, put a door ahead, then walk through it and on to the goal. The terrain compiler fits the full path to a square grid and reserves the walkable tiles before adding rocks.

| Symbol | Placement |
| --- | --- |
| F | Walk forward by one tile |
| L or R | Turn left or right in place |
| C, S or E | Crystal, switch or charger at the current tile |
| D | Closed door directly ahead |
| # | Rock directly ahead for a path sensor |

The engine evaluates the final position, required actions, remaining switches and crystals, counter target and any program size limit. It accepts alternative programs meeting those rules. An efficiency target earns a bonus star and may be beaten. Only Optimization mode treats the target as a hard limit.

## Teaching tracks

- **Explorer** keeps the board at five tiles per side. Its examples use movement, interactions and fixed repeats. The `smallMaps` table supplies compact alternatives where needed.
- **Adventurer** builds through sensor decisions and loops. For the final four worlds, examples use the concrete route with repeats and conditional interactions.
- **Engineer** includes counters, comparisons, parameters, nested controls and function calls.

All tracks expose the same command palette for each world. Reference complexity and mandatory concepts vary by track. The editor saves story drafts separately for each track. Completion carries across tracks.

`src/campaign/lessons.ts` holds the topic, mission objective and four hint texts. The animated hint target and block suggestion depend on the actual program under construction. `src/campaign/guide.ts` provides bilingual predictions, introductions and practice. Missions 14 and 15 in each world are the challenge and review. Debugging missions derive an executable broken starter from the reference and reject variants that still meet the goal.

## Validation

Run `npm run validate:levels` after changing terrain, the interpreter or lesson data. It checks all 450 mission and track combinations, including 45 debugging starters. It also checks 600 generated examples. Each check validates board and program serialization and runs the real interpreter on both the blocks and the generated Python round trip. The runner fails on duplicate references within a track, invalid objectives, placeholder translations, zero-step wins, broken solutions or starters that already win.

`npm test` adds runtime examples for alternate paths, deterministic seeds, age constraints and block identity during playback.

Daily challenges use the local calendar date as the seed. Generated variants combine a new approach path, interactions, reflection, a rotated heading and varied terrain. The game rejects collisions and invalid solutions before showing the board. If the bounded search runs out of candidates, it uses a verified lesson from the requested world.
