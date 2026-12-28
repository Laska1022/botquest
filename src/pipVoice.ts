import { useEffect } from 'react'
import type { Lang } from './types'
import { asset } from './asset'

export const phrases = {
  catch: { en: 'Catch! Tap either side to throw it back.', ru: 'Лови! Брось звезду мне.' },
  toss: { en: 'Got it! Your turn!', ru: 'Поймала! Теперь ты!' },
  town: { en: 'Let’s build our own island!', ru: 'Давай построим свой остров!' },
  friend: { en: 'Look! Tiny wings!', ru: 'Смотри, крылышки!' },
  crown: { en: 'A star crown! How cute!', ru: 'Звёздная корона! Как мило!' },
  ask: { en: 'Can I ask you something?', ru: 'Можно тебя кое о чём спросить?' },
  guess: { en: 'I’ll remember that!', ru: 'Я запомню!' },
  done: { en: 'Our compass is shining again!', ru: 'Наш компас снова сияет!' },
  meet: { en: 'Ready for some fun, Captain?', ru: 'Капитан, давай поиграем!' },
  spin: { en: 'One spin, coming right up!', ru: 'Внимание, крутой вираж!' },
  laugh: { en: 'That tickles!', ru: 'Ой, щекотно!' },
  sneeze: { en: 'Ah… achoo! Space dust!', ru: 'Ап… апчхи! Космическая пыль!' },
  five: { en: 'High five, Captain!', ru: 'Дай пять, капитан!' },
  peek: { en: 'Where did I go? Peekaboo!', ru: 'Где же я? Ку-ку!' },
  dance: { en: 'Show me your best moves!', ru: 'Потанцуем вместе?' },
  knock: { en: 'Hear that? Under the engine!', ru: 'Слышишь? Там, под двигателем!' },
  egg: { en: 'An egg! It’s glowing!', ru: 'Это яйцо! Оно светится!' },
  hatch: { en: 'Oh, hello, little one!', ru: 'Ой, привет, малыш!' },
  name: { en: 'What should we call our new friend?', ru: 'Как назовём нашего друга?' },
  starry: { en: 'Let’s draw a picture with stars!', ru: 'Рисуем звёздами!' },
  secret: { en: 'I found a secret, Captain!', ru: 'Я нашла секрет, капитан!' },
  together: { en: 'You and me. What a team!', ru: 'Мы с тобой отличная команда!' },
  bravo: { en: 'Look at that! You fixed it!', ru: 'Получилось! Теперь всё работает!' },
  remember: { en: 'Remember our first flight?', ru: 'Помнишь наш первый полёт?' },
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
declare const __PIP_ENVELOPES__: Record<string, string>
let envelope = ''
export function lipSync() {
  if (!current || current.paused || current.ended || !envelope) return 0
  const at = current.currentTime * 24
  const i = Math.floor(at),
    blend = at - i
  const level = (j: number) => ((envelope.charCodeAt(j) || 65) - 65) / 25
  return level(i) * (1 - blend) + level(i + 1) * blend
}
export function hush() {
  current?.pause()
  current = undefined
}
export function speaking() {
  return !!current && !current.ended && !current.paused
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
    envelope = __PIP_ENVELOPES__[lang + '-' + line] || ''
    player.volume = 0.82
    void player.play().catch(() => {
      /* The game always provides visual feedback as well. */
    })
  }
}
