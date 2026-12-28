import { useEffect, useState, type CSSProperties } from 'react'
import { Biko } from '../Biko'
import { Icon } from '../Icon'
import { hush, phrases } from '../pipVoice'
import { asset } from '../asset'
import { countBits } from '../crew'
import type { LoftProps } from '../pip/Observatory'
import { Badge, House, Confetti } from './Art'
import { swap, eggs, type Island as Record } from './save'
import { checked, has, steps, district, type PortProps, labels } from './shared'
import { Expeditions } from './Voyage'
import { Hatchery } from './Hatchery'
import { Studio } from './ArtStudio'
import { Arcade, Festival, School } from './Puzzles'
import { Guide } from './Guide'
import './island.css'

export function Island(props: LoftProps & { site: number; setSite: (id: number) => void; meet: () => void }) {
  const { site, setSite, crew, change, lang } = props
  const v = crew.island
  const [selection, select] = useState<number>()
  const save = (delta: Partial<Record>) => change({ island: { ...v, ...delta } })
  const t = (en: string, ru: string) => (lang === 'ru' ? ru : en)
  const home = () => setSite(7)
  function visit(id: number, item?: number) {
    hush()
    select(item)
    if (id < 6 && !has(v.built, id)) save({ built: checked(v.built, id) })
    setSite(id)
  }
  const game: PortProps = { ...props, v, t, save, home, visit, selection }
  const Panel = [Expeditions, Arcade, Studio, Hatchery, School, Festival, Guide, Town][site]
  return (
    <section className="sky" key={site} aria-label={district[site][lang]}>
      <Panel {...game} />
    </section>
  )
}

const sites = [
  [24, 35],
  [50, 30],
  [76, 34],
  [22, 71],
  [48, 72],
  [73, 69],
]
const hidden = [
  [9, 9],
  [87, 71],
  [22, 73],
]
type Mode = 'visit' | 'swap' | 'walk'
const xy = (x: number, y: number): CSSProperties => ({ left: x + '%', top: y + '%' })
function Town({ v, save, t, p, crew, lang, visit, say }: PortProps) {
  const [mode, setMode] = useState<Mode>('visit')
  const [anchor, setAnchor] = useState(-1)
  const [[x, y], move] = useState([50, 48])
  const [found, setFound] = useState(false)
  const ready = eggs(v.visits, crew.friend) & ~v.buddies
  const n = countBits(v.built)
  const stars = countBits(v.treasures)
  const tasks = [
    phrases.town[lang] + ' ' + t('Pick a plot.', 'Выбери участок.'),
    t('Pick a house to play or a new plot to build.', 'Зайди в домик или выбери участок.'),
    t('All six buildings are ready!', 'Все шесть домиков готовы!'),
  ]
  const clue = [
    t('Check the rings of that planet.', 'Посмотри на кольца планеты.'),
    t('Where does the water go?', 'Куда течёт вода?'),
    t('I see something by the blue crystals.', 'Вижу что-то у голубых кристаллов.'),
  ]
  const word =
    mode === 'walk'
      ? stars === 3
        ? t('All three stars! A crown for BIKO.', 'Все три звезды! Корона для БИКО.')
        : found
          ? t('Found a secret star!', 'Тайная звезда найдена!')
          : clue[hidden.findIndex((_, i) => !has(v.treasures, i))]
      : mode === 'swap'
        ? anchor < 0
          ? t('Pick a plot to move.', 'Выбери, что переместить.')
          : t('Now pick a second plot.', 'Теперь выбери второй участок.')
        : tasks[n === 0 ? 0 : n === 6 ? 2 : 1]
  function walk(a: number, b: number) {
    a = Math.max(6, Math.min(94, a))
    b = Math.max(8, Math.min(79, b))
    move([a, b])
    const i = hidden.findIndex(
      ([u, w], j) => !has(v.treasures, j) && Math.abs(a - u) < 6 && Math.abs(b - w) < 7,
    )
    setFound(i >= 0)
    if (i >= 0) {
      save({ treasures: checked(v.treasures, i) })
      say('secret')
    }
  }
  function key(d: number) {
    walk(x + [0, 5, 0, -5][d], y + [-7, 0, 7, 0][d])
  }
  function pick(i: number) {
    if (mode === 'swap') {
      if (anchor < 0) setAnchor(i)
      else {
        save({ sites: swap(v.sites, anchor, i) })
        setAnchor(-1)
      }
    } else visit(v.sites[i])
  }
  useEffect(() => {
    if (mode !== 'walk') return
    function onKey(e: KeyboardEvent) {
      const d = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.key)
      if (d >= 0) {
        e.preventDefault()
        key(d)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  function switchMode(next: Mode) {
    setMode(mode === next ? 'visit' : next)
    setAnchor(-1)
    setFound(false)
  }
  const scores = [
    countBits(v.visits),
    countBits(v.arcade),
    countBits(v.sketches),
    countBits(v.buddies),
    countBits(v.students),
    countBits(v.festival),
  ]
  const completed = scores.map((m, i) => m === [10, 8, 2, 6, 5, 4][i])
  return (
    <div className="town">
      <div className="isleScene" style={{ backgroundImage: 'url(' + asset('islandhome.webp') + ')' }}>
        <svg className="islePaths" aria-hidden viewBox="0 0 150 100">
          <path
            d="M36 36Q58 32 75 30T114 36L110 64Q79 74 33 69ZM75 30 72 70M34 54 112 48"
            stroke="#ffedb0"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeDasharray="1.6 3.2"
            fill="none"
          />
        </svg>
        {v.visits === 1023 && <div className="skyRainbow" aria-hidden />}
        <div className={'isleSites' + (mode === 'walk' ? ' exploring' : '')}>
          {sites.map(([a, b], i) => {
            const id = v.sites[i],
              built = has(v.built, id),
              title = district[id][lang],
              active = mode === 'swap' && anchor === i
            return (
              <button
                key={i}
                className={'isleSite' + (built ? ' built' : '') + (active ? ' selected' : '')}
                disabled={mode === 'walk'}
                aria-label={title}
                aria-pressed={mode === 'swap' ? active : undefined}
                onClick={() => pick(i)}
                style={xy(a, b)}
              >
                <span className="isleShadow" />
                <House id={id} paint={v.paint} />
                {!built && (
                  <b>
                    <Icon name="plus" />
                  </b>
                )}
                {built && completed[id] && (
                  <i>
                    <Badge icon="star" />
                  </i>
                )}
                {id === 3 && !!ready && (
                  <em>
                    <Badge icon="egg" />
                  </em>
                )}
                <span className="isleTag">{title}</span>
              </button>
            )
          })}
        </div>
        {mode === 'walk' && (
          <>
            <div
              className="isleWalk"
              onPointerUp={(e) => {
                const r = e.currentTarget.getBoundingClientRect()
                walk(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100)
              }}
            />
            {hidden.map(
              ([a, b], i) =>
                !has(v.treasures, i) && (
                  <button
                    className="isleFind"
                    key={i}
                    style={xy(a, b)}
                    aria-label={t('Hidden light ', 'Тайный огонёк ') + (i + 1)}
                    onClick={() => walk(a, b)}
                  >
                    ✦
                  </button>
                ),
            )}
            <span className="isleWalker" style={xy(x, y)}>
              {v.treasures === 7 && <span>♛</span>}
              <Biko mood={found ? 'celebrate' : 'curious'} hat={p.hat} paint={p.paint} part={v.part} />
            </span>
            {found && <Confetti key={v.treasures} />}
          </>
        )}
        {v.season > 0 && (
          <div className="isleSeason">
            {steps(8).map((i) => (
              <span key={i} style={{ left: ((7 + i * 13) % 100) + '%', animationDelay: -i * 2.42 + 's' }}>
                <Badge icon={['', 'sprout', 'sun', 'leaf', 'snow'][v.season]} />
              </span>
            ))}
          </div>
        )}
        <div className="isleCaption">
          <span>{mode === 'walk' ? stars + '/3' : n + '/6'}</span>
          <span role="status">{word}</span>
        </div>
      </div>
      <div className="isleBar">
        {mode === 'visit' ? (
          <>
            <button onClick={() => switchMode('walk')}>
              <Icon name="map" />
              {t('Explore', 'Гулять')}
            </button>
            <button onClick={() => switchMode('swap')}>
              <Icon name="edit" />
              {t('Design', 'Дизайн')}
            </button>
            <button onClick={() => visit(6)}>
              <Icon name="book" />
              {district[6][lang]}
            </button>
          </>
        ) : (
          <>
            {mode === 'swap' ? (
              <button onClick={() => save({ paint: (v.paint + 1) % 6 })}>
                <Badge icon="sun" />
                {t('Repaint', 'Цвет')}
              </button>
            ) : (
              [3, 0, 2, 1].map((d) => (
                <button className="isleArrow" key={d} aria-label={labels(t)[d]} onClick={() => key(d)}>
                  {['↑', '→', '↓', '←'][d]}
                </button>
              ))
            )}
            <button className="strong" onClick={() => switchMode(mode)}>
              {t('Done', 'Готово')}
              <Icon name="check" />
            </button>
          </>
        )}
      </div>
    </div>
  )
}
