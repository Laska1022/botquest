import type { Local } from './types'

const pair = (en: string, ru: string): Local => ({ en, ru })

export const companionMessages = {
  ship: pair(
    'The ship is ready for BIKO. Trace a path to the launch pad.',
    'Корабль ждёт БИКО! Покажи путь к стартовой площадке.',
  ),
  ready: pair('I think BIKO can do it! Let’s run the plan.', 'Думаю, у БИКО всё получится! Запустим план?'),
  shorter: pair(
    'BIKO can finish! Could a repeat save any blocks?',
    'БИКО доберётся до цели! Поможет ли повтор сократить программу?',
  ),
  free: pair(
    'Let’s experiment! Which way will BIKO face after a turn?',
    'Давай поиграем! Куда будет смотреть БИКО после поворота?',
  ),
  freeRun: pair(
    'BIKO will stop here. Try changing one block and predict what happens.',
    'БИКО остановится здесь. Измени один блок и угадай, что произойдёт.',
  ),
  first: pair(
    'BIKO follows the arrow. Count the tiles to the star.',
    'БИКО идёт по стрелке. Сколько клеток до звезды?',
  ),
  facing: pair(
    'The star is straight ahead of BIKO. How many tiles are left?',
    'Звезда прямо перед БИКО. Сколько клеток осталось?',
  ),
  behind: pair(
    'The star will be behind BIKO. Can you turn the robot around?',
    'Звезда окажется за спиной БИКО. Как развернуть робота?',
  ),
  side: pair(
    'The star will be off to one side. Which way should BIKO face?',
    'Звезда окажется сбоку. Куда повернуться БИКО?',
  ),
  corner: pair(
    'Trace a path from BIKO to the star with your finger.',
    'Покажи пальцем путь от БИКО до звезды.',
  ),
  detour: pair(
    'This rock is between BIKO and the star. Which path goes around it?',
    'Между БИКО и звездой камень. Как его обойти?',
  ),
  overshoot: pair(
    'BIKO will reach the star and keep going. Which move goes too far?',
    'БИКО дойдёт до звезды и пойдёт дальше. Какой шаг уводит от неё?',
  ),
  rock: pair(
    'BIKO will bump into this rock. Where could the robot turn sooner?',
    'БИКО наткнётся на этот камень. Где можно повернуть раньше?',
  ),
  edge: pair(
    'That step goes off the island. Can BIKO turn before the edge?',
    'Этот шаг ведёт за край острова. Где БИКО может повернуть?',
  ),
  loopWall: pair(
    'BIKO repeats a move and hits a wall. Check how often it runs.',
    'БИКО повторит шаг и упрётся в стену. Проверь число повторов.',
  ),
  door: pair(
    'BIKO will stop at a closed door. What should happen before stepping through?',
    'БИКО остановится у двери. Что надо сделать перед шагом?',
  ),
  lock: pair(
    'The door needs power. This switch is still off.',
    'Двери нужна энергия. Эта кнопка ещё не горит.',
  ),
  noDoor: pair(
    'To open a door, BIKO needs to face it from one tile away.',
    'Чтобы открыть дверь, БИКО нужно встать прямо перед ней.',
  ),
  noObject: pair(
    'There’s nothing left for that block to use. Does BIKO still need it?',
    'Для этой команды ничего не осталось. Она ещё нужна БИКО?',
  ),
  crystalHere: pair(
    'BIKO will be standing on a crystal! How can the robot pick it up?',
    'Под БИКО будет кристалл! Как его поднять?',
  ),
  switchHere: pair('There’s a switch under BIKO. Can we light it up?', 'Под БИКО кнопка. Зажжём её?'),
  missedCrystal: pair(
    'BIKO will walk over this crystal. When could the robot pick it up?',
    'БИКО пройдёт мимо кристалла. Когда его можно забрать?',
  ),
  missedSwitch: pair(
    'BIKO will pass this switch without lighting it. Where should BIKO stop?',
    'БИКО пройдёт по кнопке, а она не загорится. Где остановиться?',
  ),
  crystal: pair(
    'Can BIKO visit this crystal on the way?',
    'Как провести БИКО через этот кристалл по пути к цели?',
  ),
  switch: pair(
    'Can you find a route through this unlit switch?',
    'Как пройти через эту кнопку, которая пока не горит?',
  ),
  noCrystal: pair(
    'BIKO can only collect on a crystal tile. Where should that block go?',
    'Собирать можно на клетке с кристаллом. Куда поставить этот блок?',
  ),
  noSwitch: pair(
    'BIKO needs to stand on an unlit switch first. Check the block order.',
    'Сначала БИКО нужно встать на кнопку. Проверь порядок блоков.',
  ),
  noStation: pair(
    'BIKO can only recharge on a station. Where should the robot pause?',
    'Зарядиться можно только на станции. Где остановиться БИКО?',
  ),
  battery: pair(
    'BIKO will run out of power. Could the robot visit this station sooner?',
    'У БИКО закончится заряд. Как попасть на эту станцию пораньше?',
  ),
  batteryHere: pair(
    'BIKO’s battery is empty, and the robot is on a station. What could help?',
    'Заряд закончился, а БИКО на станции. Что поможет?',
  ),
  batteryDry: pair(
    'BIKO’s battery will run out. Is there a shorter route?',
    'У БИКО закончится заряд. Есть ли путь покороче?',
  ),
  low: pair(
    'BIKO will need more power to reach the goal. Where can the robot recharge?',
    'До цели БИКО не хватит энергии. Где можно подзарядиться?',
  ),
  emptyLoop: pair(
    'This loop has no steps inside. What should BIKO repeat?',
    'Внутри цикла нет шагов. Что повторить БИКО?',
  ),
  emptyIf: pair(
    'BIKO can check that. What should the robot do if it’s true?',
    'БИКО может это проверить. Что делать, если условие верно?',
  ),
  skip: pair(
    'That test skips the steps inside. What can BIKO sense here?',
    'Из-за условия БИКО пропустит шаги. Что покажет датчик здесь?',
  ),
  function: pair(
    'BIKO knows a new command! Where should it run?',
    'БИКО знает новую команду! Где её вызвать?',
  ),
  tools: pair(
    'That action is missing from the toolbox. Check the level’s commands.',
    'Такой команды нет в наборе. Проверь команды уровня.',
  ),
}

export const numberClue = (value: number, goal: number) =>
  pair(
    `BIKO’s counter ends at ${value}. How can it reach ${goal}?`,
    `В конце на счётчике БИКО ${value}. Как получить ${goal}?`,
  )
export const requiredClue = (name: Local) =>
  pair(
    `Where could BIKO use “${name.en}” in this plan?`,
    `Как БИКО выполнить команду «${name.ru}» в этом плане?`,
  )
export const lengthClue = (max: number) =>
  pair(
    `The block limit is ${max}. Which part can we shorten?`,
    `Лимит блоков — ${max}. Как сократить программу?`,
  )
