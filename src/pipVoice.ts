import { useEffect } from 'react'
import type { Lang } from './types'
import { asset } from './asset'

export const phrases = {
  hello: { en: "Welcome aboard, Captain! I'm Pip.", ru: 'Привет, капитан! Я Пип.' },
  first: { en: 'Count the tiles to the star.', ru: 'Сколько клеток до звезды?' },
  ready: { en: "Your plan looks good. Let's go!", ru: 'План готов. Поехали!' },
  look: { en: "Let's check the next step together.", ru: 'Проверим следующий шаг вместе.' },
  win: { en: 'We found a part for our ship!', ru: 'Мы нашли деталь для корабля!' },
  teach: { en: 'I made a mistake. Can you fix it?', ru: 'Я ошиблась. Поможешь исправить?' },
  predict: { en: 'Where will the robot stop?', ru: 'Где остановится робот?' },
  again: { en: "Let's try that one more time.", ru: 'Давай попробуем ещё раз.' },
  thanks: { en: 'Now I get it! Thank you, Captain!', ru: 'Теперь понятно! Спасибо, капитан!' },
  engine: { en: 'Engines on! Look at them glow!', ru: 'Двигатели включены! Смотри!' },
  garden: { en: "A tiny sprout! Let's water it.", ru: 'Маленький росток! Давай его польём.' },
  bridge: { en: 'Pick a star to explore.', ru: 'Выбери звезду для полёта.' },
  home: { en: "We did it! We're going home!", ru: 'Ура! Мы летим домой!' },
  turn: { en: 'A turn changes which way you face.', ru: 'Поворот меняет направление.' },
  repeat: { en: 'A loop repeats the steps inside.', ru: 'Цикл повторяет команды внутри.' },
  move: { en: 'One step moves you one tile.', ru: 'Один шаг — одна клетка.' },
}
export type Line = keyof typeof phrases
let current: HTMLAudioElement | undefined
export function hush() {
  current?.pause()
  current = undefined
}
export function usePipVoice(lang: Lang, enabled: boolean) {
  useEffect(() => {
    const hide = () => {
      if (document.hidden) hush()
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      hush()
      document.removeEventListener('visibilitychange', hide)
    }
  }, [lang, enabled])
  return (line: Line) => {
    hush()
    if (!enabled || (lang === 'ru' && (line === 'look' || line === 'repeat'))) return
    const player = new Audio(asset('pip/' + lang + '-' + line + '.wav'))
    current = player
    player.volume = 0.82
    void player.play().catch(() => {
      /* The game always provides visual feedback as well. */
    })
  }
}
