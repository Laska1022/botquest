import { useRef, useState } from 'react'
import { asset } from '../asset'
import { Icon } from '../Icon'
import { phrases, hush, speaking, type Line } from '../pipVoice'
import { shells } from '../Pip'
import type { Profile } from '../progress'
import type { CoachProps } from '../RobotPractice'
import { LivePip, type PerformanceCue } from './LivePip'
import { tricks, type Act, type Trick } from './motion'
import { bond, localDay, perform, reply, thresholds, type Friendship } from './friend'
import {
  acts,
  chats,
  greetings,
  levels,
  medals,
  memories,
  names,
  personalities,
  playNames,
} from './conversations'
import { Heart, Patch } from './Patches'
import { Mystery, mysteryLine, SkyMap } from './Mystery'
import { growth } from '../island/save'
import './observatory.css'

export type LoftProps = CoachProps & { p: Profile; voiceOn: boolean; toggleVoice: () => void }
type Page = 'tricks' | 'talk' | 'style' | 'book' | 'quest'
const favorites: Trick[][] = [
  ['laugh', 'peek', 'dance'],
  ['five', 'spin', 'dance'],
  ['sneeze', 'peek', 'spin'],
  ['five', 'peek', 'laugh'],
]

export function Observatory({
  p,
  crew,
  lang,
  change,
  say,
  reduce,
  voiceOn,
  toggleVoice,
  quest,
  island,
}: LoftProps & { quest: boolean; island: () => void }) {
  const t = (en: string, ru: string) => (lang === 'ru' ? ru : en)
  const f = crew.friend
  const { rank, next, points } = bond(f)
  const [tab, setTab] = useState<Page>(quest ? 'quest' : 'tricks')
  const [question, setQuestion] = useState(() => localDay(new Date()) % chats.length)
  const [answered, answer] = useState(false)
  const [cue, cuePip] = useState<PerformanceCue>({ act: 'wave', beat: 0 })
  const [line, setLine] = useState<Line | undefined>(
    quest ? mysteryLine[f.chapter] : f.mission ? 'remember' : 'meet',
  )
  const [caption, captionTo] = useState('')
  const [levelUp, unlock] = useState(false)
  const taps = useRef(0)
  const facts = memories(p, lang)
  const scope = useRef<HTMLDivElement>(null)
  function react(act: Act, phrase?: Line, text = '') {
    hush()
    cuePip((last) => ({ act, beat: last.beat + 1 }))
    setLine(phrase)
    captionTo(text)
    if (phrase) say(phrase)
  }
  function commit(next: Friendship, act: Act, phrase?: Line, text?: string) {
    const tier = bond(next).rank
    const award = tier > rank
    unlock(award)
    change({
      friend: award ? { ...next, charm: tier } : next,
      ...(f.chapter < 3 && next.chapter >= 3
        ? { island: { ...crew.island, buddies: crew.island.buddies | 1 } }
        : {}),
    })
    react(act, phrase, text)
  }
  function trick(a: Trick) {
    commit(perform(f, a), a, a)
  }
  function toss(aim?: number) {
    unlock(false)
    const returning = cue.act === 'catch'
    const target = aim ?? ((cue.aim ?? 1) < 0 ? 0.9 : -0.9)
    if (!returning || !speaking()) {
      const phrase = returning ? 'toss' : 'catch'
      setLine(phrase)
      captionTo(!returning && lang === 'ru' ? 'Лови! Нажми слева или справа, чтобы бросить звезду мне.' : '')
      say(phrase)
    }
    cuePip((last) => ({ act: 'catch', beat: last.beat + 1, aim: target }))
  }
  function tap(e: React.MouseEvent<HTMLButtonElement>) {
    if (cue.act === 'catch' && tab === 'tricks') {
      const box = e.currentTarget.getBoundingClientRect()
      toss(e.detail ? (2 * (e.clientX - box.left)) / box.width - 1 : undefined)
      return
    }
    const order = favorites[f.mood]
    trick(order[taps.current++ % order.length])
  }
  const chat = chats[question]
  function pick(page: Page) {
    setTab(page)
    unlock(false)
    if (scope.current) scope.current.scrollTop = 0
    if (page === 'quest') react(f.chapter >= 3 ? 'love' : 'listen', mysteryLine[f.chapter])
    if (page === 'talk') {
      answer(false)
      react('listen', 'ask')
    }
    if (page === 'style') react(acts[f.mood], undefined, greetings[f.mood][lang])
    if (page === 'book') {
      if (facts.length) react(facts[0].act, undefined, facts[0].text)
      else
        react(
          'love',
          undefined,
          t('We can make memories here. Want to play?', 'Здесь я запоминаю наши приключения. Поиграем?'),
        )
    }
    if (page === 'tricks') react('wave', 'meet')
  }
  const partner = tab === 'tricks' ? crew.island.partner : 0
  const kind = Math.max(0, partner - 1)
  const guest = tab === 'quest' && f.chapter >= 2 ? (f.chapter === 2 ? 1 : 2) : partner ? 2 : 0
  const spoken = line && phrases[line][lang]
  const recall = !quest && cue.beat === 0 && facts.length ? facts[0].text : undefined
  const tabs = [
    ['tricks', 'free', t('Play', 'Игры')],
    ['talk', 'bubble', t('Chat', 'Беседа')],
    ['style', 'gear', t('Style', 'Стиль')],
    ['book', 'book', t('Memories', 'Память')],
  ] as const
  return (
    <section className="loft" aria-label={t('Pip’s observatory', 'Обсерватория Пипа')}>
      <div className="loftShell">
        <div className="loftStage" style={{ backgroundImage: 'url(' + asset('observatory.webp') + ')' }}>
          <div className="loftDust" aria-hidden>
            {Array.from({ length: 27 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: 12 + ((47 * i) % 78) + '%',
                  top: 9 + ((i * 31) % 60) + '%',
                  animationDelay: -(i * 1.14) + 's',
                }}
              />
            ))}
          </div>
          {f.chapter === 5 && (
            <div className="loftConstellation">
              <SkyMap shape={f.drawing} />
            </div>
          )}
          <button
            type="button"
            className="loftActor"
            onClick={tap}
            aria-label={
              cue.act === 'catch'
                ? t('Throw it back', 'Бросить звезду')
                : t('Surprise me, Pip!', 'Удиви меня, Пип!')
            }
          >
            <LivePip
              action={cue}
              mood={f.mood}
              charm={f.charm}
              color={crew.color}
              crest={crew.crest}
              reduce={reduce}
              large
              guest={guest}
              kind={kind}
              growth={growth(crew.island, kind)}
            />
          </button>
          {tab === 'tricks' && (
            <button
              className="loftToss"
              aria-label={
                cue.act === 'catch'
                  ? t('End catch', 'Закончить игру со звездой')
                  : t('Play catch', 'Играть со звездой')
              }
              onClick={() => (cue.act === 'catch' ? pick('tricks') : toss())}
            >
              <Icon name={cue.act === 'catch' ? 'close' : 'star'} size={27} />
              <span>{cue.act === 'catch' ? t('Done', 'Готово') : t('Catch', 'Лови')}</span>
            </button>
          )}
          <button
            className="loftVolume"
            aria-label={t('Pip’s voice', 'Голос Пипа')}
            aria-pressed={voiceOn}
            onClick={() => {
              hush()
              toggleVoice()
            }}
          >
            <Icon name={voiceOn ? 'sound' : 'mute'} size={21} />
          </button>
          {levelUp && (
            <button className="loftAward" onClick={() => pick('style')}>
              <Heart />
              {levels[rank][lang]} · {t('New style!', 'Новый стиль!')}
            </button>
          )}
        </div>
        <div className="loftSpeech">
          <span role="status" aria-live="polite" key={cue.beat}>
            {caption || spoken || t('How do I look?', 'Как я выгляжу?')}
            {recall && <small>{recall}</small>}
          </span>
          {line && voiceOn && (
            <button onClick={() => say(line)} aria-label={t('Repeat', 'Повторить')}>
              <Icon name="sound" size={21} />
            </button>
          )}
        </div>
      </div>
      <div className="loftBoard">
        <div className="loftNav">
          {tabs.map(([id, icon, name]) => (
            <button
              key={id}
              aria-pressed={id === tab || (id === 'tricks' && tab === 'quest')}
              onClick={() => pick(id)}
            >
              <Icon name={icon} size={22} />
              {name}
            </button>
          ))}
        </div>
        <div className="loftPanel" ref={scope}>
          {tab === 'tricks' && (
            <>
              <h3>{t('Pick a trick', 'Выбери трюк')}</h3>
              <div className="loftTricks">
                {tricks.map((id, i) => (
                  <button
                    className={'trick-' + id}
                    key={id}
                    aria-label={playNames[id][lang]}
                    onClick={() => trick(id)}
                  >
                    <Patch kind={id} />
                    <span>{playNames[id][lang]}</span>
                    {!!(f.tried & (1 << i)) && (
                      <i>
                        <Icon name="check" size={14} />
                      </i>
                    )}
                  </button>
                ))}
              </div>
              <button className="loftQuest" onClick={() => pick('quest')}>
                <Patch kind={f.chapter >= 3 ? 'buddy' : 'egg'} />
                <span>
                  <small>
                    {f.chapter === 5
                      ? t('Our little friend', 'Наш малыш')
                      : t('Pip’s adventure', 'Приключение Пипа') + ' · ' + f.chapter + '/5'}
                  </small>
                  {f.chapter === 5
                    ? names[f.petName][lang]
                    : f.chapter
                      ? t('Keep exploring', 'Продолжить')
                      : t('A mysterious knock', 'Таинственный стук')}
                </span>
                <Icon name="next" />
              </button>
            </>
          )}
          {tab === 'talk' && (
            <>
              <h3>
                {question === localDay(new Date()) % chats.length
                  ? t('Today’s chat', 'Разговор дня')
                  : t('Chat with Pip', 'Беседа с Пипом')}
              </h3>
              <p>{chat.question[lang]}</p>
              {chat.options.map(([label, response, act], i) => (
                <button
                  key={i}
                  className="loftChoice"
                  aria-pressed={!!(f.chats & (1 << question)) && ((f.answers >> question) & 1) === i}
                  onClick={() => {
                    answer(true)
                    commit(reply(f, question, i), act, 'guess', response[lang])
                  }}
                >
                  {label[lang]}
                </button>
              ))}
              {answered && (
                <p className="loftSaved">
                  <Heart size={18} />
                  {phrases.guess[lang]} {t('Saved in Memories', 'Записано в памяти')}
                </p>
              )}
              <button
                className="loftText"
                onClick={() => {
                  const n = (question + 1) % chats.length
                  setQuestion(n)
                  answer(false)
                  unlock(false)
                  react('listen', undefined, chats[n].question[lang])
                }}
              >
                {t('Another question', 'Другой вопрос')} <Icon name="next" size={18} />
              </button>
            </>
          )}
          {tab === 'style' && (
            <>
              <h3>{t('Personality', 'Характер')}</h3>
              <div className="loftMoods">
                {personalities.map((name, i) => (
                  <button
                    key={i}
                    aria-pressed={f.mood === i}
                    onClick={() => commit({ ...f, mood: i }, acts[i], undefined, greetings[i][lang])}
                  >
                    {name[lang]}
                  </button>
                ))}
              </div>
              <h4>{t('Shell color', 'Цвет корпуса')}</h4>
              <div className="loftColors">
                {shells.map((c, i) => (
                  <button
                    key={i}
                    aria-label={t(
                      ['Gold', 'Mint', 'Lavender', 'Rose', 'Blue'][i],
                      ['Золото', 'Мята', 'Сирень', 'Роза', 'Синий'][i],
                    )}
                    aria-pressed={crew.color === i}
                    style={{
                      background:
                        'radial-gradient(circle at 34% 17%,' + c[0] + ',' + c[2] + ' 58%,' + c[3] + ')',
                    }}
                    onClick={() => {
                      change({ color: i })
                      react('spin')
                    }}
                  >
                    {i === crew.color && <Icon name="check" />}
                  </button>
                ))}
              </div>
              <h4>{t('Friendship badges', 'Значки дружбы')}</h4>
              <div className="loftBadges">
                {medals.map((n, i) => (
                  <button
                    key={i}
                    title={n[lang]}
                    aria-label={n[lang]}
                    aria-pressed={f.charm === i}
                    disabled={rank < i}
                    onClick={() => commit({ ...f, charm: i }, 'love', 'together')}
                  >
                    {i < 2 ? <Heart size={30} /> : <Icon name="star" size={30} />}
                    {i > rank && (
                      <small>
                        <Icon name="lock" size={15} />
                        {thresholds[i]}
                      </small>
                    )}
                  </button>
                ))}
              </div>
              {next > 0 && (
                <p className="loftSmall">
                  {t(
                    'Each trick, clue and your first four chats earn a heart.',
                    'Заработай сердечки за трюки, находки и первые четыре беседы.',
                  )}
                </p>
              )}
            </>
          )}
          {tab === 'book' && (
            <>
              <h3>{t('I remember…', 'Я помню…')}</h3>
              {!facts.length && (
                <p>
                  {t(
                    'Try a trick, answer a question or finish a mission.',
                    'Выбери трюк, ответь на вопрос или пройди задание.',
                  )}
                </p>
              )}
              {facts.map(({ act, text }, i) => (
                <button className="loftFact" key={i} onClick={() => react(act, undefined, text)}>
                  <Heart size={20} />
                  <span>{text}</span>
                </button>
              ))}
              <button className="loftText" onClick={() => pick('talk')}>
                {t('Chat with Pip', 'Поболтать с Пипом')}
                <Icon name="next" size={18} />
              </button>
            </>
          )}
          {tab === 'quest' && (
            <Mystery f={f} lang={lang} commit={commit} exit={() => pick('tricks')} island={island} />
          )}
        </div>
        <button
          className="loftBond"
          onClick={() => pick('style')}
          aria-label={t('Friendship', 'Дружба') + ' · ' + levels[rank][lang] + ' · ' + points}
        >
          <Heart size={30} />
          <span>{levels[rank][lang]}</span>
          <span className="loftMeter">
            <i style={{ width: (next ? (100 * points) / next : 100) + '%' }} />
          </span>
          <b>{next ? points + '/' + next : points + ' ★'}</b>
        </button>
      </div>
    </section>
  )
}
