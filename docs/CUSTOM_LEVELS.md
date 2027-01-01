# Build your own mission

1. Open **Play modes → Level editor**. Pick a size and starting direction.
2. Select BIKO, the star or a drawing tool, then tap a tile. To move BIKO or the star, select it again and choose the new tile. Erase removes a tile’s object.
3. Expand **Goals and commands**. Set the battery capacity and any extra goals. Pick the available commands and choose any the player must use.
4. Choose **Test level** and try solving it. Return to the editor to adjust the draft. Use **Save level** to keep a separate copy in **Saved levels**.
5. Choose **Export JSON** to download your puzzle. On another device, choose **Import JSON**, select the file, and save it in the current pilot’s library.

Each pilot has a separate draft and library in browser storage. Export important puzzles before clearing site data. Level files contain only the board and rules. Programs, progress and personal data stay out of the puzzle file.

If another tab changes the library, export your current level and reopen the editor to load the latest saved levels. If a local draft or level is damaged, the editor keeps the readable entries. Check them before choosing **Save recovered levels**. You can download the original library before recovery or use **Download previous levels** afterward. For sharing, use **Export JSON** for each individual puzzle.

## Plan an adventure

Save at least one board and expand **My adventure** below the library. Tap boards in the order you want to play them. Tap an entry in the second row to remove it. You can use a board more than once and include up to ten stages.

Give your route a title and choose **Save adventure** to keep it on this device. Each pilot can save up to 24 adventures. The numbered thumbnails let you reorder, remove or edit stages. Saving a changed route restarts that adventure’s progress after confirmation.

Choose **Start adventure** and pass the device between players. After each victory, **Next mission** takes you to the following board. To return later, select a saved title and choose **Resume adventure**. Progress records completed stages. An unsaved route lasts for this play session. Adventures do not award story parts.

Use **Export adventure** to share a file with the title and ordered boards. Programs, answers, checkpoints and pilot details stay on your device. On another device, choose **Import adventure**, inspect the title and stage count and choose **Use adventure**. Save under a new title to keep it. The game accepts version 1 JSON files up to 16 KiB, with a title of up to 48 characters and one to ten valid boards. Test every stage before sharing.

## Example puzzle

```json
{
  "grid": [".....", ".CSD.", ".##.."],
  "start": { "x": 0, "y": 1, "dir": 1 },
  "goal": { "x": 4, "y": 1 },
  "energy": 4,
  "collectAll": true,
  "activateAll": true,
  "allowed": ["move", "left", "right", "collect", "activate", "open", "repeat"],
  "required": ["repeat"],
  "maxBlocks": 7
}
```

Walk once, collect the crystal, walk again, activate the switch and open the door. Finish with a Repeat block containing one Forward set to run twice.

## File rules

Use a UTF-8 JSON object up to 65,536 bytes. Only the fields listed here are accepted. The three optional fields can be omitted.

| Field | Meaning |
| --- | --- |
| `grid` | 1–12 equal-width rows, each 1–12 tiles. A dot is floor, `#` rock, `C` crystal, `S` switch, `D` door and `E` charging station. |
| `start` | Integer column `x`, row `y` and direction `dir`. Coordinates start at zero at the top left. Directions are 0 up, 1 right, 2 down and 3 left. BIKO must start off rocks and closed doors. |
| `goal` | Integer `x` and `y` of the star. Keep it off rocks. |
| `energy` | Integer battery capacity from 1 to 999. |
| `collectAll` | Boolean. Require every crystal to be collected. |
| `activateAll` | Boolean. Require every switch to be lit. Doors always need all switches lit to open. |
| `allowed` | One or more unique command identifiers. |
| `required` (optional) | Unique allowed commands the program must execute. A definition counts when its function is called. |
| `counterGoal` (optional) | Final integer value of the counter, from −9999 to 9999. |
| `maxBlocks` (optional) | Integer program size limit from 1 to 128. Includes nested blocks and both branches. |

The command identifiers are `move`, `left`, `right`, `collect`, `activate`, `open`, `charge`, `repeat`, `if`, `while`, `until`, `set`, `add`, `sub`, `call` and `define`.

Import checks the file structure and ranges. A valid board can still be impossible, for example if a door blocks access to its switch. Play through your custom mission before sharing it.
