import { useState, useEffect, type CSSProperties } from 'react'
import { Icon } from './Icon'
import { shells } from './Pip'
import { LivePip } from './pip/LivePip'
import { hulls, Pet, ShipArt } from './ShipArt'
import { countBits, repairs, suggested } from './crew'
import { type CoachProps, TeachPip, FlightReview } from './RobotPractice'
import { type Profile, total } from './progress'
import { phrases, hush, type Line } from './pipVoice'
import { pair, translate } from './strings'
import type { Level, Program } from './types'
import { StarTrials } from './orbit/StarTrials'
import { PythonLab } from './lab/PythonLab'
import { GuardianAtlas } from './GuardianAtlas'
import { TeamFlight } from './orbit/TeamFlight'
import { Observatory } from './pip/Observatory'
import { Heart } from './pip/Patches'
import { Island } from './island/Island'
import { district } from './island/shared'
import { mysteryLine } from './pip/Mystery'
import './spaceship.css'

const titles = {
  island: district[7],
  deck: pair('My spaceship', 'Мой корабль'),
  loft: pair('Play with Pip', 'Играть с Пипом'),
  atlas: pair('World guardians', 'Стражи миров'),
  team: pair('Two players', 'Два игрока'),
  teach: pair('Teach Pip', 'Научи Пипа'),
  trials: pair('Star trials', 'Испытания'),
  lab: pair('Python lab', 'Уроки Python'),
  studio: pair('Workshop', 'Мастерская'),
  predict: pair('Predict the stop', 'Угадай клетку'),
  review: pair('Review my run', 'Разбор шагов'),
}
export type Destination = keyof typeof titles
export const roomNames = [
  pair('Engine room', 'Двигатели'),
  pair('Star garden', 'Сад'),
  pair('Bridge', 'Рубка'),
]
const pets = [
  pair('No pet', 'Без питомца'),
  pair('Spark', 'Искра'),
  pair('Mint', 'Мята'),
  pair('Berry', 'Ягода'),
]
const petPrices = [0, 1, 4, 10]

function Workshop({ lang, crew, change, companion, say, p, reduce }: { p: Profile } & CoachProps) {
  const ru = lang === 'ru'
  const [greeting, setGreeting] = useState<Line>('hello')
  const unlocked =
    total(p).done +
    countBits(crew.taught) +
    countBits(crew.trials) +
    countBits(crew.lab) +
    countBits(crew.team) +
    countBits(crew.guardians)
  const palette = (colors: string[], key: 'hull' | 'color', name: string) => (
    <div className="row">
      {colors.map((color, i) => (
        <button
          key={color}
          className="swatch"
          style={{ background: color }}
          aria-label={name + ' ' + (i + 1)}
          aria-pressed={crew[key] === i}
          onClick={() => change({ [key]: i })}
        >
          {crew[key] === i && <Icon name="check" />}
        </button>
      ))}
    </div>
  )
  return (
    <section className="deckWorkshop">
      {companion && (
        <div className="customPip">
          <button
            aria-label={ru ? 'Поговорить с Пипом' : 'Chat with Pip'}
            onClick={() => {
              const next = greeting === 'hello' ? 'predict' : greeting === 'predict' ? 'turn' : 'hello'
              setGreeting(next)
              say(next)
            }}
          >
            <LivePip
              face={greeting === 'predict' ? 'think' : 'hello'}
              color={crew.color}
              crest={crew.crest}
              reduce={reduce}
              mood={crew.friend.mood}
              charm={crew.friend.charm}
            />
          </button>
          <span aria-live="polite">{phrases[greeting][lang]}</span>
          <h3>{ru ? 'Цвет Пипа' : 'Pip’s color'}</h3>
          {palette(
            shells.map((c) => c[2]),
            'color',
            translate(lang)('pip'),
          )}
          <div className="row">
            {(ru ? ['Шарик', 'Звезда', 'Сердце'] : ['Orb', 'Star', 'Heart']).map((name, i) => (
              <button
                key={i}
                className="action"
                aria-pressed={crew.crest === i}
                onClick={() => change({ crest: i })}
              >
                {name}
              </button>
            ))}
          </div>
          <button
            className="action"
            onClick={() => change({ practice: [0, 0, 0] })}
            disabled={!crew.practice.some(Boolean)}
          >
            {ru ? 'Забыть трудные темы' : 'Clear practice memory'}
          </button>
        </div>
      )}
      <div>
        <h3>{ru ? 'Краска для корабля' : 'Ship paint'}</h3>
        {palette(hulls, 'hull', ru ? 'Корабль' : 'Hull')}
        <div className="workShip">
          <ShipArt p={p} room={1} boost={false} />
        </div>
        <h3>{ru ? 'Роботы-питомцы' : 'Robot pets'}</h3>
        <p>
          {ru
            ? 'Решай задания и задачи на борту. Твой счёт'
            : 'Solve missions or onboard puzzles. Your total'}{' '}
          · {unlocked}
        </p>
        <div className="row">
          {pets.map((pet, i) => {
            const locked = unlocked < petPrices[i] && !(i === 3 && crew.secrets === 7)
            return (
              <button
                className="petPick"
                key={i}
                disabled={locked}
                aria-pressed={crew.pet === i}
                onClick={() => change({ pet: i })}
              >
                {i ? <Pet kind={i} /> : <Icon name="close" />}
                {pet[lang]}
                {locked && (
                  <small>
                    <Icon name="lock" size={14} />
                    {petPrices[i]}
                  </small>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

type Props = CoachProps & {
  voiceOn: boolean
  toggleVoice: () => void
  p: Profile
  start: Destination
  atlasWorld: number
  playGuardian: (world: number) => void
  level: Level
  code: Program
  go: (where: 'map' | 'build' | 'wardrobe') => void
  close: () => void
}
export function Spaceship(props: Props) {
  const { p, lang, crew, change, companion, say, reduce, level, code, start, go, close } = props
  const ru = lang === 'ru'
  const [view, setView] = useState(start)
  const [site, setSite] = useState(7)
  const [quest, startQuest] = useState(false)
  const [trial, setTrial] = useState(start === 'trials' ? level.world - 1 : undefined)
  const [room, choose] = useState(1)
  const [boost, ignite] = useState(false)
  const [message, messageTo] = useState<Line>('hello')
  const [found, find] = useState(false)
  const [flying, launch] = useState(false)
  const { done } = total(p)
  const parts = repairs(p.records)
  const topic = suggested(crew)
  const trouble = Math.max(...crew.practice) >= 2
  const teachTitle = companion ? titles.teach[lang] : ru ? 'Тренировка' : 'Practice blocks'
  const heading =
    view === 'teach' ? teachTitle : view === 'island' ? district[site][lang] : titles[view][lang]
  function tell(line: Line) {
    messageTo(line)
    say(line)
  }
  function board(page: Destination, mystery = false) {
    hush()
    startQuest(mystery)
    setSite(7)
    setTrial(undefined)
    setView(page)
    if (page === 'island' && view !== 'island' && !crew.island.built) say('town')
    if (page === 'teach') say('teach')
    if (page === 'predict') say('predict')
    if (page === 'studio') say('hello')
    if (page === 'loft')
      say(mystery ? mysteryLine[crew.friend.chapter] : crew.friend.mission ? 'remember' : 'meet')
  }
  useEffect(() => {
    const dialog = document.querySelector<HTMLDialogElement>('dialog[open]')
    if (dialog) dialog.scrollTop = 0
    const target =
      dialog?.querySelector<HTMLElement>('.tripBoard') ?? dialog?.querySelector<HTMLElement>('.shipHeading')
    target?.focus({ preventScroll: true })
  }, [view, site])
  function visit(i: number) {
    choose(i)
    find(false)
    launch(false)
    if (i === 0) {
      ignite(true)
      tell('engine')
    }
    if (i === 1) tell(crew.plant === 0 ? 'garden' : 'hello')
    if (i === 2) tell('bridge')
  }
  const rooms = roomNames.map((n) => n[lang])
  function action() {
    if (room === 0) {
      ignite(!boost)
      tell(boost ? 'hello' : 'engine')
    }
    if (room === 1) {
      if (crew.plant === 3) board('studio')
      else {
        change({ plant: crew.plant + 1 })
        tell(crew.plant === 2 ? 'thanks' : 'garden')
      }
    }
    if (room === 2) go('map')
    find(false)
  }
  const roomAction = [
    boost ? (ru ? 'Выключить' : 'Power down') : ru ? 'Зажигание' : 'Ignition',
    crew.plant === 3
      ? ru
        ? 'К питомцам'
        : 'Meet pets'
      : (ru ? 'Полить' : 'Water plant') + ' ' + crew.plant + '/3',
    translate(lang)('map'),
  ]
  const content = found
    ? crew.secrets === 7
      ? ru
        ? 'Ягода теперь в команде!'
        : 'Berry joined the crew!'
      : ru
        ? 'Найдена тайная звезда!'
        : 'Secret star found!'
    : flying
      ? phrases.home[lang]
      : companion
        ? phrases[message][lang]
        : rooms[room]
  function secret(i: number) {
    const flags = crew.secrets | (1 << i)
    change({ secrets: flags, ...(flags === 7 ? { pet: 3 } : {}) })
    find(true)
    launch(false)
    say('thanks')
  }
  return (
    <section className={'shipHub ' + (view === 'deck' ? 'onDeck' : 'inRoom')}>
      <div className="shipHead">
        {view !== 'deck' && (
          <button
            className="closeBtn"
            aria-label={view === 'island' && site !== 7 ? titles.island[lang] : titles.deck[lang]}
            onClick={() => board(view === 'island' && site !== 7 ? 'island' : 'deck')}
          >
            <Icon name="back" />
          </button>
        )}
        <h2 id="ship-heading" className="shipHeading" tabIndex={-1}>
          {heading}
        </h2>
        {view === 'loft' && (
          <button className="isleLink" onClick={() => board('island')} aria-label={titles.island[lang]}>
            <Icon name="map" size={21} />
            <span>{titles.island[lang]}</span>
          </button>
        )}
        {view === 'deck' && (
          <div className="shipMeter">
            <span>{translate(lang)('ship')} </span>
            {done}/150
            <div>
              <i style={{ width: done / 1.5 + '%' }} />
            </div>
          </div>
        )}
        {view === 'deck' && companion && (
          <button className="loftDoor" onClick={() => board('loft')}>
            <Heart />
            {titles.loft[lang]}
          </button>
        )}
        <button className="closeBtn" aria-label={translate(lang)('close')} onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      {view === 'deck' ? (
        <>
          <div
            className={'spaceBay' + (flying ? ' shipFlying' : '')}
            style={{ '--tint': hulls[crew.hull] } as CSSProperties}
          >
            <div className="spaceDust" aria-hidden>
              {Array.from({ length: 42 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    left: ((i * 43) % 99) + '%',
                    top: ((i * 17) % 96) + '%',
                    animationDelay: (i % 5) + 's',
                  }}
                />
              ))}
            </div>
            <ShipArt p={p} room={room} boost={boost || flying} />
            {[
              [5, 17],
              [55, 86],
              [91, 12],
            ].map(
              ([x, y], i) =>
                !(crew.secrets & (1 << i)) && (
                  <button
                    key={i}
                    style={{ left: x + '%', top: y + '%' }}
                    className="findStar"
                    onClick={() => secret(i)}
                    aria-label={(ru ? 'Тайная звезда ' : 'Secret star ') + (i + 1)}
                  >
                    <Icon name="star" size={26} />
                  </button>
                ),
            )}
            <div className="roomTargets">
              {rooms.map((name, i) => (
                <button
                  key={i}
                  title={name}
                  aria-label={(ru ? 'Войти · ' : 'Visit · ') + name}
                  onClick={() => visit(i)}
                />
              ))}
            </div>
          </div>
          <div className="roomTabs">
            {rooms.map((name, i) => (
              <button key={i} aria-pressed={room === i} onClick={() => visit(i)}>
                <Icon name={['bolt', 'day', 'map'][i]} />
                <span>{name}</span>
                <small>{parts[i]}/50</small>
              </button>
            ))}
          </div>
          <div className="deckTalk">
            {companion && (
              <button
                className="crewPortrait"
                aria-label={ru ? 'Повтори, Пип' : 'Say it again, Pip'}
                onClick={() => say(found ? 'thanks' : message)}
              >
                <LivePip
                  reduce={reduce}
                  mood={crew.friend.mood}
                  charm={crew.friend.charm}
                  face={found || flying ? 'cheer' : boost ? 'spark' : 'hello'}
                  color={crew.color}
                  crest={crew.crest}
                />
              </button>
            )}
            <div aria-live="polite">
              <strong>{content}</strong>
              <small>
                {parts[room] === 50
                  ? ru
                    ? 'Отсек отремонтирован!'
                    : 'Room fully repaired!'
                  : (ru ? 'Детали из сюжетных заданий' : 'Parts from story missions') +
                    ' ' +
                    (room + 1) +
                    ', ' +
                    (room + 4) +
                    ', ' +
                    (room + 7) +
                    ', ' +
                    (room + 10) +
                    ', ' +
                    (room + 13)}
              </small>
            </div>
            <button className="action primary" onClick={action}>
              {roomAction[room]}
              <Icon name="next" size={18} />
            </button>
          </div>
          <div className="shipTools">
            {(
              [
                ['teach', 'book', teachTitle, countBits(crew.taught) + '/6'],
                ['studio', 'gear', titles.studio[lang], countBits(crew.secrets) + '/3 ★'],
                [
                  'trials',
                  'bolt',
                  titles.trials[lang],
                  countBits(crew.trials) + (crew.secrets === 7 ? '/11' : '/10'),
                ],
                ['lab', 'edit', titles.lab[lang], countBits(crew.lab) + '/12'],
                ['atlas', 'cup', titles.atlas[lang], countBits(crew.guardians) + '/10'],
                ['team', 'free', titles.team[lang], countBits(crew.team) + '/5'],
              ] as const
            ).map(([id, icon, name, score]) => (
              <button key={id} aria-label={name} onClick={() => board(id)}>
                <Icon name={icon} size={29} />
                <span>
                  {name}
                  <small>{score}</small>
                </span>
              </button>
            ))}
          </div>
          {trouble && (
            <button className="focusDrill" onClick={() => board('teach')}>
              {ru ? 'Давай потренируемся' : 'Let’s practise'} ·{' '}
              {(ru ? ['Шаги', 'Повороты', 'Циклы'] : ['Steps', 'Turns', 'Loops'])[topic % 3]}{' '}
              <Icon name="next" size={18} />
            </button>
          )}
          <div className="deckExtras">
            <button className="isleLink" onClick={() => board('island')}>
              <Icon name="map" />
              {titles.island[lang]}
            </button>
            {crew.secrets === 7 && (
              <button
                onClick={() => {
                  board('trials')
                  setTrial(10)
                }}
              >
                <Icon name="star" />
                {ru ? 'Тайный сад' : 'Secret garden'}
              </button>
            )}
            {code.length > 0 && (
              <button onClick={() => board('predict')}>
                <Icon name="practice" />
                {titles.predict[lang]}
              </button>
            )}
            <button onClick={() => go('build')}>
              <Icon name="edit" />
              {translate(lang)('build')}
            </button>
            <button onClick={() => go('wardrobe')}>
              <Icon name="profile" />
              {translate(lang)('wardrobe')}
            </button>
            {done === 150 && (
              <button
                onClick={() => {
                  find(false)
                  launch((v) => !v)
                  tell('home')
                }}
              >
                <Icon name="play" />
                {ru ? 'Домой!' : 'Fly home!'}
              </button>
            )}
          </div>
        </>
      ) : view === 'island' ? (
        <Island {...props} site={site} setSite={setSite} meet={() => board('loft', true)} />
      ) : view === 'loft' ? (
        <Observatory {...props} quest={quest} island={() => board('island')} />
      ) : view === 'atlas' ? (
        <GuardianAtlas
          crew={crew}
          lang={lang}
          change={change}
          world={props.atlasWorld}
          play={props.playGuardian}
        />
      ) : (
        <div className="shipActivity">
          {view === 'team' && (
            <TeamFlight
              lang={lang}
              reduce={reduce}
              cleared={crew.team}
              onClear={(i) => change({ team: crew.team | (1 << i) })}
            />
          )}
          {view === 'studio' && <Workshop {...props} />}
          {view === 'teach' && <TeachPip {...props} />}
          {view === 'trials' && (
            <StarTrials
              startAt={trial}
              bonus={crew.secrets === 7}
              lang={lang}
              reduce={reduce}
              cleared={crew.trials}
              onClear={(i) => change({ trials: crew.trials | (1 << i) })}
            />
          )}
          {view === 'lab' && (
            <PythonLab
              lang={lang}
              reduce={reduce}
              cleared={crew.lab}
              onClear={(i) => change({ lab: crew.lab | (1 << i) })}
            />
          )}
          {(view === 'predict' || view === 'review') && (
            <FlightReview
              level={level}
              code={code}
              lang={lang}
              say={say}
              reduce={reduce}
              replay={view === 'review'}
            />
          )}
        </div>
      )}
    </section>
  )
}
