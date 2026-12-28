import { useState } from 'react'
import { Icon } from '../Icon'
import { asset } from '../asset'
import { pair as t } from '../strings'
import { LivePip, type PerformanceCue } from '../pip/LivePip'
import { names, trickLabel } from './friends'
import { careBits, eggs, growth } from './save'
import { checked, has, steps, type PortProps } from './shared'
import { Badge, Confetti } from './Art'
import { worlds } from './worlds'
import { hush, phrases } from '../pipVoice'
import type { Act } from '../pip/motion'

const snacks = [
  t('Moon berries', 'Лунные ягоды'),
  t('Sun chips', 'Солнечные чипсы'),
  t('Pink jelly', 'Розовое желе'),
  t('Book biscuits', 'Книжное печенье'),
  t('Sea grapes', 'Морской виноград'),
  t('Honey stars', 'Медовые звёзды'),
]
const tastes = [
  t('Mmm… that tickles my nose!', 'М-м-м… нос щекочет!'),
  t('Crunchy rays of sunshine!', 'Хрустящие лучики!'),
  t('Boing! Just like a trampoline!', 'Прыг! Как на батуте!'),
  t('I ate page five!', 'Я съел пятую страницу!'),
  t('A bubble just popped!', 'Ой, пузырёк лопнул!'),
  t('Sticky… even my toes!', 'Даже лапки слиплись!'),
]
const color = ['#37d6b2', '#ff9327', '#fb6c89', '#9566d7', '#189add', '#f6bd26']
export function Hatchery({ v, crew, lang, t, save, reduce, visit, meet, say, selection }: PortProps) {
  const f = crew.friend,
    available = eggs(v.visits, f)
  const choices = steps(6)
  const [id, pick] = useState(
    () => selection ?? choices.find((i) => has(available & ~v.buddies, i)) ?? Math.max(0, v.partner - 1),
  )
  const [cue, act] = useState<PerformanceCue>({ act: 'wave', beat: 0 })
  const [line, caption] = useState('')
  const seen = has(available, id),
    alive = has(v.buddies, id)
  const name = names(f)[id][lang],
    care = careBits(v, id),
    size = growth(v, id)
  function show(action: Act, text: string) {
    hush()
    act((prev) => ({ act: action, beat: prev.beat + 1 }))
    caption(text)
  }
  function hatch() {
    save({ buddies: checked(v.buddies, id), partner: id + 1 })
    show('love', t('Oh, hello, little one!', 'Ой, привет, малыш!'))
    say('hatch')
  }
  const moves: [string, Act, string][] = [
    [snacks[id][lang], 'laugh', tastes[id][lang]],
    [
      trickLabel[id][lang],
      (['dance', 'spin', 'peek', 'sneeze', 'five', 'laugh'] as Act[])[id],
      t('Again! One more time!', 'Ещё! Давай ещё!'),
    ],
    [t('Stargaze', 'Считать звёзды'), 'spark', t('Look, a shooting star!', 'Смотри, звезда падает!')],
  ]
  function treat(i: number) {
    const next = checked(care, i)
    const changed = care !== 7 && next === 7
    save({ care: v.care | (next << (id * 3)) })
    const phrase = changed ? 'crown' : !care ? 'friend' : undefined
    show(changed ? 'dance' : moves[i][1], phrase ? phrases[phrase][lang] : moves[i][2])
    if (phrase) say(phrase)
  }
  return (
    <div className="skySplit babyRoom">
      <div className="nursery">
        <div className="loftStage" style={{ backgroundImage: 'url(' + asset('observatory.webp') + ')' }}>
          <button
            className="loftActor"
            aria-label={t('Play together', 'Поиграть вместе')}
            onClick={() =>
              alive
                ? treat(1)
                : seen
                  ? hatch()
                  : show('listen', t('Let’s go on an adventure!', 'Отправимся в путь!'))
            }
          >
            <LivePip
              large
              color={crew.color}
              crest={crew.crest}
              charm={f.charm}
              mood={f.mood}
              guest={alive ? 2 : 1}
              action={cue}
              reduce={reduce}
              kind={id}
              growth={size}
            />
          </button>
          {size === 1 && <Confetti />}
        </div>
        <p role="status">
          {line ||
            (alive
              ? t(
                  'Try all three activities to grow a star crown.',
                  'Попробуй все три занятия, и появится корона!',
                )
              : t('A surprise inside every egg.', 'В каждом яйце сюрприз.'))}
        </p>
      </div>
      <div className="tripDeck">
        <div className="eggTray">
          {choices.map((i) => (
            <button
              key={i}
              aria-label={names(f)[i][lang]}
              aria-pressed={id === i}
              style={{ borderColor: color[i] }}
              onClick={() => {
                pick(i)
                show('wave', '')
              }}
            >
              <span style={{ filter: 'hue-rotate(' + [0, 241, 179, 123, 52, 280][i] + 'deg)' }}>
                <Badge icon={has(v.buddies, i) ? 'star' : 'egg'} />
              </span>
              {!has(available, i) && <Icon name="lock" size={16} />}
            </button>
          ))}
        </div>
        <h3>
          {name} {size === 1 ? '♛' : ''}
        </h3>
        {alive ? (
          <>
            <div className="petStage">
              {size === 1
                ? t('Star friend', 'Звёздный друг')
                : size
                  ? t('Growing wings', 'Растут крылья')
                  : t('Hatchling', 'Малыш')}
            </div>
            {moves.map(([label], i) => (
              <button className="skyAction" key={i} onClick={() => treat(i)}>
                <Badge icon={['candy', 'game', 'orbit'][i]} />
                {label}
                {has(care, i) && <Icon name="check" />}
              </button>
            ))}
            <button
              className="skyAction strong"
              aria-pressed={v.partner === id + 1}
              onClick={() => {
                save({ partner: v.partner === id + 1 ? 0 : id + 1 })
                show(
                  'wave',
                  v.partner === id + 1
                    ? t('See you at the hatchery!', 'Увидимся в яслях!')
                    : t('We’ll do tricks with Pip!', 'Будем показывать трюки с Пипом!'),
                )
              }}
            >
              {v.partner === id + 1
                ? t('Stay at the hatchery', 'Остаться в яслях')
                : t('Join Pip’s tricks', 'К Пипу на трюки')}
            </button>
          </>
        ) : seen ? (
          <button className="skyAction sunshine" onClick={hatch}>
            <Badge icon="egg" />
            {t('Hatch', 'Вылупиться')}
          </button>
        ) : (
          <>
            <p>
              {id === 0
                ? t('Follow the mysterious knock with Pip.', 'Узнай с Пипом, кто стучит.')
                : t('Find this egg on either planet.', 'Яйцо есть на любой из этих планет.')}
            </p>
            {id !== 0 && (
              <p>
                {worlds[id - 1].title[lang]} · {worlds[id + 4].title[lang]}
              </p>
            )}
            <button className="skyAction strong" onClick={() => (id === 0 ? meet() : visit(0))}>
              {id === 0 ? t('A mysterious knock', 'Таинственный стук') : t('Choose a planet', 'К планетам')}
              <Icon name="next" />
            </button>
          </>
        )}
      </div>
    </div>
  )
}
