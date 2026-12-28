// Kept separate from the parser so new locales don't affect its grammar.
const en = {
  line: 'Line',
  indent: 'Indent each group with four spaces. Align steps in the same group.',
  body: 'Add an indented step here. Use pass for an empty group.',
  syntax: 'Try robot.move_forward() or copy a line from the guide.',
  condition: 'Check the sensor name, comparison and colon.',
  number: 'Check the number in this command.',
  structure: 'This group is too deep. Split it into smaller steps.',
  size: 'This program is long. Try a loop or a function.',
  unavailable: 'This command is not part of this mission yet.',
  function: 'Put the function at the top, then call it below.',
}
const ru: typeof en = {
  line: 'Строка',
  indent: 'Делай отступ в четыре пробела. Выровняй шаги одной группы.',
  body: 'Добавь шаг с отступом. Для пустой группы напиши pass.',
  syntax: 'Попробуй robot.move_forward() или скопируй строку из справки.',
  condition: 'Проверь название датчика, сравнение и двоеточие.',
  number: 'Проверь число в этой команде.',
  structure: 'Слишком много уровней. Раздели программу на части.',
  size: 'Длинная программа! Попробуй цикл или функцию.',
  unavailable: 'В этом задании такой команды пока нет.',
  function: 'Сначала опиши функцию, затем вызови её ниже.',
}

export const pythonMessages = { en, ru }
