import { pair as t } from '../strings'
import type { Local } from '../types'
import { route, type Exercise } from './exercises'

type Project = Exercise & { starter: string; lesson: Local; concept: string }
const program = { mode: 'program', before: '', after: '' } as const

// Keep this order stable. The six project awards occupy bits 6 through 11.
export const projects: Project[] = [
  {
    ...program,
    title: t('The wrong turn', 'Не тот поворот'),
    board: route('....', '###.', '###.'),
    task: t(
      'Run the broken route. Find two mistakes and guide BIKO to the star.',
      'Запусти маршрут с двумя ошибками. Исправь их и приведи БИКО к звезде.',
    ),
    concept: 'range(2)',
    lesson: t(
      'The loop runs twice. Slide back through the steps to see when the arrow first points the wrong way.',
      'Цикл сработает дважды. Вернись ползунком на шаг назад и посмотри, где стрелка впервые указывает не туда.',
    ),
    hints: [
      t(
        'How far is the corner? Count moves, starting with zero.',
        'Сколько шагов до угла? На старте сделано ноль шагов.',
      ),
      t(
        'Move three times before turning. Which turn points down?',
        'До поворота сделай три шага. Какой поворот направит БИКО вниз?',
      ),
    ],
    starter: `for i in range(2):
    robot.move_forward()
robot.turn_left()
for i in range(2):
    robot.move_forward()`,
    example: `for i in range(3):
    robot.move_forward()
robot.turn_right()
for i in range(2):
    robot.move_forward()`,
  },
  {
    ...program,
    title: t('Radar pilot', 'Полёт по радару'),
    board: { ...route('..##', '#.##', '#...'), required: ['while'] },
    task: t(
      'Reach the star with a while loop. Can you follow all three paths without counting steps?',
      'Дойди до звезды с циклом while. Получится пройти три отрезка пути без подсчёта шагов?',
    ),
    concept: 'while robot.path_clear():',
    lesson: t(
      'Before each step, the sensor checks the next square. A rock or the edge stops the loop.',
      'Перед каждым шагом датчик проверяет следующую клетку. Камень или край поля остановит цикл.',
    ),
    hints: [
      t(
        'The starter takes you as far as the first turn. Put the turn outside the loop.',
        'Начальный код ведёт до первого поворота. Напиши поворот за пределами цикла.',
      ),
      t(
        'Turn right after the first loop and left after the second. Use the same loop one last time.',
        'После первого цикла поверни направо, после второго налево. Повтори тот же цикл ещё раз.',
      ),
    ],
    starter: `while robot.path_clear():
    robot.move_forward()`,
    example: `while robot.path_clear():
    robot.move_forward()
robot.turn_right()
while robot.path_clear():
    robot.move_forward()
robot.turn_left()
while robot.path_clear():
    robot.move_forward()`,
  },
  {
    ...program,
    title: t('Cargo log', 'Журнал грузов'),
    board: { ...route('.CC.C..'), counterGoal: 3, required: ['add'] },
    task: t(
      'Collect all crystals and reach the star with counter at 3. Fix where the program adds one.',
      'Собери все кристаллы и дойди до звезды со счётчиком 3. Исправь место, где программа прибавляет единицу.',
    ),
    concept: 'counter += 1',
    lesson: t(
      'A variable remembers a number. Watch counter during playback. It should grow only when BIKO picks up cargo.',
      'Переменная хранит число. Проследи за counter по шагам. Число должно расти только при сборе груза.',
    ),
    hints: [
      t('Does the log count steps or crystals?', 'Что сейчас считает программа — шаги или кристаллы?'),
      t(
        'Indent the last line four more spaces to line it up with collect.',
        'Сдвинь последнюю строку ещё на четыре пробела вправо, вровень с collect.',
      ),
    ],
    starter: `counter = 0
for i in range(6):
    robot.move_forward()
    if robot.on_crystal():
        robot.collect()
    counter += 1`,
    example: `counter = 0
for i in range(6):
    robot.move_forward()
    if robot.on_crystal():
        robot.collect()
        counter += 1`,
  },
  {
    ...program,
    title: t('Solar highway', 'Солнечная трасса'),
    board: { ...route('..E..E.'), energy: 3, required: ['if'] },
    task: t(
      'Use if to recharge at the lightning bolts and reach the star. Each step costs one energy.',
      'Используй if для зарядки на клетках с молнией и дойди до звезды. Каждый шаг стоит единицу энергии.',
    ),
    concept: 'if robot.on_station():',
    lesson: t(
      'A station refills the battery to 3. Check for a station after moving, then call robot.recharge() there.',
      'Станция заряжает батарею до 3. После шага проверь, есть ли под БИКО станция. На ней вызови robot.recharge().',
    ),
    hints: [
      t(
        'Check each square inside the loop. What happens if you wait until after the loop?',
        'Проверяй каждую клетку внутри цикла. Что случится, если дождаться конца цикла?',
      ),
      t(
        'Put if under the move, with the same indent. Give recharge four more spaces.',
        'Напиши if под командой шага с тем же отступом. Для recharge добавь ещё четыре пробела.',
      ),
    ],
    starter: `while not robot.at_goal():
    robot.move_forward()`,
    example: `while not robot.at_goal():
    robot.move_forward()
    if robot.on_station():
        robot.recharge()`,
  },
  {
    ...program,
    title: t('My first function', 'Моя первая функция'),
    board: { ...route('..###', '#.###', '#....'), required: ['call'] },
    task: t(
      'Define and call a function to reach the star. Teach fly(p) to move p steps.',
      'Создай и вызови функцию, чтобы добраться до звезды. Научи fly(p) делать p шагов.',
    ),
    concept: 'def fly(p):',
    lesson: t(
      'A function gives a name to reusable code. In fly(2), p becomes 2. Replace pass with a loop using range(p).',
      'Функция даёт имя коду, который пригодится ещё раз. При вызове fly(2) значение p равно 2. Замени pass циклом с range(p).',
    ),
    hints: [
      t(
        'Indent the loop inside the function and the move inside the loop.',
        'Сделай отступ для цикла внутри функции и ещё один для шага внутри цикла.',
      ),
      t(
        'Call fly(1), turn right, call fly(2), turn left, then call fly(3).',
        'Вызови fly(1), поверни направо, вызови fly(2), поверни налево и вызови fly(3).',
      ),
    ],
    starter: `def fly(p):
    pass

fly(1)
robot.turn_right()`,
    example: `def fly(p):
    for i in range(p):
        robot.move_forward()

fly(1)
robot.turn_right()
fly(2)
robot.turn_left()
fly(3)`,
  },
  {
    ...program,
    title: t('Deep space survey', 'Дальняя экспедиция'),
    board: { ...route('.C.C##', '###C##', '###.C.'), counterGoal: 4, required: ['call', 'if', 'add'] },
    task: t(
      'Call a function that scans with if and adds one per crystal. Reach the star with four crystals and counter at 4.',
      'Вызови функцию, которая ищет кристаллы с помощью if и прибавляет по единице за каждый. Дойди до звезды с четырьмя кристаллами и счётчиком 4.',
    ),
    concept: 'global counter',
    lesson: t(
      'This lets a Python function update the same counter each time you call it. Set it to zero once before the first call.',
      'Эта строка позволяет функции Python менять общий счётчик при каждом вызове. Обнули его один раз перед первым вызовом.',
    ),
    hints: [
      t(
        'Combine the cargo log with your flight function. Scan after each move.',
        'Объедини журнал грузов и функцию полёта. Проверяй клетку после каждого шага.',
      ),
      t(
        'Indent collect and counter += 1 under if. Fly 3 steps, turn right, fly 2, turn left and fly 2 more.',
        'Помести collect и counter += 1 под if. Пройди 3 шага, поверни направо, пройди 2, поверни налево и пройди ещё 2.',
      ),
    ],
    starter: `def scan(p):
    global counter
    for i in range(p):
        robot.move_forward()

counter = 0
scan(3)`,
    example: `def scan(p):
    global counter
    for i in range(p):
        robot.move_forward()
        if robot.on_crystal():
            robot.collect()
            counter += 1

counter = 0
scan(3)
robot.turn_right()
scan(2)
robot.turn_left()
scan(2)`,
  },
]
