# Programming BIKO with Python

Choose **View Python** to see what the blocks mean. Each running step lights up its own line. **Edit** lets you try different instructions. **Apply** translates supported code back to blocks. Comments and extra spaces disappear when you do this.

The game reads a **small subset of Python**. A parser in `src/python.ts` creates the same blocks you build by tapping. The game interpreter in `src/engine.ts` runs them. It never sends text to a Python runtime, JavaScript runtime or server. An ordinary Python installation would also need an implementation of the robot API. In BotQuest, each run starts with a fresh `robot` and an integer `counter` equal to zero.

## Try it

```python
for i in range(3):
    robot.move_forward()
    if robot.on_crystal():
        robot.collect()
```

BIKO takes three steps, checking for a crystal after each one. Use a mission that allows these actions, or experiment in Free Play. Some missions give you fewer commands so you can practice a particular idea.

## Actions

| Write | BIKO will |
| --- | --- |
| `robot.move_forward()` | Move one tile ahead, spending one energy. |
| `robot.turn_left()` | Turn a quarter turn left without moving. |
| `robot.turn_right()` | Turn a quarter turn right without moving. |
| `robot.collect()` | Pick up the crystal on this tile. |
| `robot.activate()` | Light the switch on this tile. |
| `robot.open_door()` | Open the door one step ahead once every switch is lit. Walk through it with a separate move. |
| `robot.recharge()` | Refill energy at a charging station. |

Running out of energy prevents another move. BIKO can still turn and recharge at zero energy. Trying an impossible action stops the run and keeps your program for editing. Reach the goal and meet every mission objective when your program ends.

## Sensors

| Write | True when |
| --- | --- |
| `robot.path_clear()` | The next tile is on the board with no rock or closed door. |
| `robot.obstacle_ahead()` | The path ahead is blocked, including at the edge. |
| `robot.on_crystal()` | A crystal waits on this tile. |
| `robot.on_switch()` | A switch here still needs activating. |
| `robot.energy_low()` | Two energy or fewer remain. |
| `robot.at_goal()` | BIKO stands on the goal. |
| `robot.door_ahead()` | A closed door is directly ahead. |
| `robot.on_station()` | BIKO stands on a charging station. |

Use one test, or join two with `and` or `or`. Put `not` before a test to reverse it. A comparison such as `counter == 2`, `counter > 0` or `counter < 5` also works as a test.

```python
while not (robot.at_goal()):
    if robot.energy_low() and robot.on_station():
        robot.recharge()
    if robot.path_clear():
        robot.move_forward()
    else:
        robot.turn_right()
```

A `while` loop checks its test before each lap. The Until block uses `while not (test):` so the loop stops once its test becomes true.

## Reuse steps

```python
def walk(p):
    global counter
    for i in range(p):
        robot.move_forward()
        counter += 1
counter = 0
walk(2)
robot.turn_left()
walk(1)
```

This creates one command called `walk`. The number given in each call becomes `p`. Walk two steps, turn left, then walk one. The shared counter ends at three. Change it with `counter = 3`, `counter += 2` or `counter -= 1`. The generated `global counter` marks the shared counter inside functions. The game adds it automatically when needed.

## Boundaries of the language

- Write one command on each line, with four spaces per level of nesting. Use `pass` for an empty group and `#` for comments.
- Use whole numbers from 0 to 99. Repeats accept literals from 1 to 99. Counter comparisons accept values from −99 to 99. The counter itself stays within −9999 to 9999.
- Functions live at the top level, use a single parameter `p`, and run only when called. Start each name with an English letter, followed by letters, digits or underscores. Use at most 16 characters and avoid Python keywords, `counter`, `robot`, `range`, `i` and `p`. Use `p` in a repeat, a function call or a counter update. Calls cannot recurse. The loop index `i` is reserved.
- A program allows 128 blocks, eight nested levels, and 512 playback steps including loop checks. Repeating an identical state within the same while or until loop stops the run early. Missions may also set their own block limits.
- Imports, user-defined expressions, other variables, files, networking and all other syntax are outside this subset.
