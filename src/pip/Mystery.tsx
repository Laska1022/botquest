import { useState } from 'react'
import { Icon } from '../Icon'
import type { Lang } from '../types'
import type { Line } from '../pipVoice'
import type { Friendship } from './friend'
import { names } from './conversations'
import { Patch } from './Patches'
import type { Act } from './motion'

const drawings = [
  [
    [18, 46],
    [24, 17],
    [48, 7],
    [76, 17],
    [82, 46],
    [51, 57],
    [18, 46],
  ],
  [
    [20, 37],
    [12, 11],
    [39, 23],
    [61, 23],
    [88, 11],
    [80, 37],
    [50, 56],
    [20, 37],
  ],
]
export function SkyMap({ shape, progress = 9 }: { shape: number; progress?: number }) {
  const path = drawings[shape]
  return (
    <svg className="pipSky" viewBox="0 0 100 64" aria-hidden>
      <polyline fill="none" stroke="#7bd4ff" strokeDasharray="2 2" strokeWidth="1" points={path.join(' ')} />
      <polyline
        fill="none"
        stroke="#ffed8a"
        strokeWidth="1.6"
        strokeLinejoin="round"
        points={path.slice(0, progress + 1).join(' ')}
      />
      {path.slice(0, -1).map(([x, y], i) => (
        <path
          key={i}
          transform={'translate(' + x + ' ' + y + ')'}
          fill={i <= progress ? '#ffea77' : '#98ccff'}
          d="M0-5 1-1 5 0 1 1 0 5-1 1-5 0-1-1Z"
        />
      ))}
    </svg>
  )
}

type Props = {
  island: () => void
  f: Friendship
  lang: Lang
  commit: (next: Friendship, act: Act, line?: Line, text?: string) => void
  exit: () => void
}
export const mysteryLine: Line[] = ['knock', 'knock', 'egg', 'name', 'starry', 'together']
export function Mystery({ f, lang, commit, exit, island }: Props) {
  const t = (en: string, ru: string) => (lang === 'ru' ? ru : en)
  const [count, setCount] = useState(0)
  const [lights, setLights] = useState(0)
  const c = f.chapter,
    baby = names[f.petName][lang]
  function move(chapter: number, changes: Partial<Friendship>, act: Act, line?: Line, text?: string) {
    setCount(0)
    setLights(0)
    commit({ ...f, ...changes, chapter }, act, line, text)
  }
  function found() {
    move(2, {}, 'surprise', 'egg')
  }
  const echo = [0, 1, 0, 2]
  function tap(i: number) {
    if (echo[count] !== i) {
      setCount(0)
      commit(f, 'encourage', undefined, t('Let’s start with the moon.', 'Начнём с луны.'))
    } else if (count === echo.length - 1) found()
    else {
      setCount(count + 1)
      commit(f, 'nod', undefined, t('It tapped back!', 'Оно стучит в ответ!'))
    }
  }
  function glow(i: number) {
    const next = lights | (1 << i)
    if (next === 7) found()
    else {
      setLights(next)
      commit(f, 'scan', undefined, t('I can see a little more…', 'Уже что-то видно…'))
    }
  }
  const symbols = ['☾', '★', '☀']
  const labels = [t('Moon', 'Луна'), t('Star', 'Звезда'), t('Sun', 'Солнце')]
  return (
    <div className="pipMystery">
      <div className="pipSteps" aria-label={t('Clues found', 'Разгадано') + ' ' + c + '/5'}>
        {[1, 2, 3, 4, 5].map((i) => (
          <i key={i} className={i <= c ? 'lit' : ''} />
        ))}
      </div>
      {c === 0 && (
        <>
          <Patch kind="egg" />
          <h3>{t('A mysterious knock', 'Таинственный стук')}</h3>
          <p>
            {t(
              'Something is hiding in the engine room. How should we find it?',
              'Кто-то прячется в машинном отсеке. Как будем искать?',
            )}
          </p>
          <button
            className="loftChoice"
            onClick={() =>
              move(
                1,
                { path: 0 },
                'listen',
                undefined,
                t('Can you copy its secret code?', 'Повторим тайный код?'),
              )
            }
          >
            <Icon name="hand" />
            {t('Tap back', 'Постучать в ответ')}
          </button>
          <button
            className="loftChoice"
            onClick={() =>
              move(1, { path: 1 }, 'scan', undefined, t('Turn on the three lights.', 'Зажги три огонька.'))
            }
          >
            <Icon name="hint" />
            {t('Shine a light', 'Посветить')}
          </button>
        </>
      )}
      {c === 1 && (
        <>
          <h3>
            {f.path ? t('Light the engine room', 'Освети отсек') : t('Echo the signal', 'Повтори сигнал')}
          </h3>
          <p>
            {f.path
              ? t('Tap each light to turn it on.', 'Зажги каждый огонёк касанием.')
              : t('Follow the symbols in order. Take your time.', 'Нажимай значки по порядку. Не спеши.')}
          </p>
          {!f.path && (
            <div className="pipSequence" aria-label={echo.map((n) => labels[n]).join(', ')}>
              {echo.map((n, i) => (
                <span key={i} className={count > i ? 'lit' : count === i ? 'focus' : ''}>
                  {symbols[n]}
                </span>
              ))}
            </div>
          )}
          <div className="pipEcho">
            {labels.map((label, i) => (
              <button
                key={i}
                className={f.path && lights & (1 << i) ? 'on' : ''}
                disabled={!!(f.path && lights & (1 << i))}
                onClick={() => (f.path ? glow(i) : tap(i))}
                aria-label={label}
              >
                {symbols[i]}
              </button>
            ))}
          </div>
          <button
            className="loftText"
            onClick={() =>
              move(
                1,
                { path: 1 - f.path },
                f.path ? 'listen' : 'scan',
                undefined,
                f.path
                  ? t('Try tapping!', 'Попробуй постучать!')
                  : t('Try the lights!', 'Попробуй включить свет!'),
              )
            }
          >
            {f.path ? t('Try tapping', 'Постучать') : t('Try the lights', 'Включить свет')}
          </button>
        </>
      )}
      {c === 2 && (
        <>
          <h3>{t('The glowing egg', 'Светящееся яйцо')}</h3>
          <p>
            {t(
              'Something inside is wiggling. Give it a little warmth!',
              'Внутри кто-то шевелится. Согреем малыша!',
            )}
          </p>
          <button className="loftChoice sunny" onClick={() => move(3, {}, 'love', 'hatch')}>
            <Icon name="hand" />
            {t('Warm the egg', 'Согреть яйцо')}
          </button>
        </>
      )}
      {c === 3 && (
        <>
          <h3>{t('Pick a name', 'Выбери имя')}</h3>
          {names.map((name, i) => (
            <button
              className="loftChoice"
              key={i}
              onClick={() =>
                move(
                  4,
                  { petName: i },
                  'five',
                  undefined,
                  t('Welcome aboard, ', 'Добро пожаловать на борт, ') + name[lang] + '!',
                )
              }
            >
              {name[lang]}
            </button>
          ))}
        </>
      )}
      {c === 4 && (
        <>
          <h3>{t('Our constellation', 'Наше созвездие')}</h3>
          <p>{t('Whose picture will we draw in the stars?', 'Чей портрет мы нарисуем звёздами?')}</p>
          <div className="pipPics">
            {[t('Pip', 'Пип'), baby].map((n, i) => (
              <button
                key={i}
                aria-pressed={f.drawing === i}
                onClick={() => commit({ ...f, drawing: i }, 'spark', 'starry')}
              >
                <SkyMap shape={i} />
                {n}
              </button>
            ))}
          </div>
          <button className="loftChoice sunny" onClick={() => move(5, {}, 'dance', 'together')}>
            <Icon name="star" />
            {t('Light up the sky', 'Зажечь звёзды')}
          </button>
        </>
      )}
      {c === 5 && (
        <>
          <Patch kind="buddy" />
          <h3>{baby}</h3>
          <button className="loftChoice sunny" onClick={island}>
            <Icon name="map" />
            {t('Explore my island', 'На мой остров')}
          </button>
          <p>
            {t('Look up! Our constellation will always be here.', 'Смотри! Наше созвездие останется с нами.')}
          </p>
          <button className="loftChoice" onClick={() => commit(f, 'dance', 'dance')}>
            {t('Dance together', 'Танцуем вместе')}
          </button>
          <button
            className="loftChoice"
            onClick={() => commit({ ...f, petName: (f.petName + 1) % 3 }, 'wave', 'name')}
          >
            {t('Change name', 'Сменить имя')}
          </button>
          <button
            className="loftText"
            onClick={() => commit({ ...f, drawing: 1 - f.drawing }, 'spark', 'starry')}
          >
            {t('Switch constellation', 'Сменить созвездие')}
          </button>
        </>
      )}
      <button className="loftText" onClick={exit}>
        {c === 5 ? t('Back to play', 'К играм') : t('Save for later', 'Продолжу позже')}
      </button>
    </div>
  )
}
