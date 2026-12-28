import { useRef, useState } from 'react'
import { Icon } from './Icon'
import { file as download } from './progress'
import { CommandIcon } from './CommandIcon'
import { label } from './editorStrings'
import { Biko } from './Biko'
import { type Board, type Lang, type Op, ops } from './types'
import { explain, parseBoard } from './engine'
import { builderText as txt } from './builderText'
import { blank, brushes, loadLibrary, paint, resize, shares, type Brush } from './builderModel'
import './builder.css'

type Props = {
  lang: Lang
  onPlay: (board: Board) => void
  profile: number
  onAdventure: (boards: Board[]) => void
}
type Message = keyof typeof txt | 'board'

function BrushIcon({ kind }: { kind: Brush }) {
  if (kind === 'B') return <Biko face />
  if (kind === '#')
    return (
      <svg viewBox="0 0 50 50" aria-hidden>
        <path fill="#a95c37" d="M2 34 9 15 27 7 43 15 48 35 31 45 11 43Z" />
        <path fill="#de9757" d="M2 34 9 15 27 7 23 23 31 45 11 43Z" />
        <path fill="#8cce4d" d="M6 19 16 7 30 4 44 17 29 15 16 24Z" />
      </svg>
    )
  if (kind === '.')
    return (
      <svg viewBox="0 0 40 40" aria-hidden>
        <path
          stroke="#263f72"
          strokeWidth="3"
          strokeLinejoin="round"
          fill="#ff8780"
          d="M4 24 23 5 36 18 19 35H15Z"
        />
        <path
          stroke="#263f72"
          strokeWidth="3"
          strokeLinejoin="round"
          fill="white"
          d="M4 24 12 16 25 29 19 35H15Z"
        />
      </svg>
    )
  return <Icon name={{ G: 'star', C: 'crystal', D: 'lock', S: 'hand', E: 'bolt' }[kind]} />
}

const directions = ['north', 'east', 'south', 'west'] as const
const arrows = ['↑', '→', '↓', '←']

function StageEditor({ lang, onPlay, profile, onAdventure }: Props) {
  const [route, setRoute] = useState<Board[]>([])
  const key = 'botquest.builder.' + profile
  const [library, setLibrary] = useState(() => {
    try {
      return loadLibrary(localStorage.getItem(key))
    } catch {
      return loadLibrary(null)
    }
  })
  const { draft: b, saves } = library
  const [brush, setBrush] = useState<Brush>('#')
  const [message, setMessage] = useState<Message>()
  const [history, setHistory] = useState<Board[]>([])
  const upload = useRef<HTMLInputElement>(null)
  const width = b.grid[0].length,
    height = b.grid.length
  const t = (id: keyof typeof txt) => txt[id][lang]

  function persist(next: typeof library, notice?: Message) {
    setLibrary(next)
    setMessage(notice)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      setMessage('unavailable')
    }
  }
  function replace(draft: Board, notice?: Message) {
    setHistory([...history.slice(-31), b])
    persist({ draft, saves }, notice)
  }
  function update(next: Partial<Board>) {
    replace({ ...b, ...next })
  }
  function save() {
    const text = JSON.stringify(b)
    const known = saves.some((other) => JSON.stringify(other) === text)
    persist({ draft: b, saves: known ? saves : [b, ...saves] }, 'saved')
  }
  async function load(file: File) {
    try {
      if (file.size > 65536) return setMessage('board')
      replace(parseBoard(await file.text(), lang), 'imported')
    } catch {
      setMessage('board')
    }
  }
  function commands(op: Op, required: boolean) {
    const list = required ? (b.required ?? []) : b.allowed
    const next = list.includes(op)
      ? list.filter((x) => x !== op)
      : ops.filter((x) => list.includes(x) || x === op)
    if (required) update({ required: next })
    else if (!next.length) setMessage('oneCommand')
    else update({ allowed: next, required: b.required?.filter((x) => next.includes(x)) })
  }
  function dimension(axis: 'width' | 'height', value: number) {
    return (
      <label>
        {t(axis)}{' '}
        <select
          value={value}
          onChange={(e) => {
            const n = Number(e.target.value)
            update(axis === 'width' ? resize(b, n, height) : resize(b, width, n))
          }}
        >
          {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
    )
  }
  // Inputs commit only valid integers. Switching a field off removes the goal.
  function numeric(
    prop: 'energy' | 'maxBlocks' | 'counterGoal',
    title: keyof typeof txt,
    min: number,
    max: number,
  ) {
    const optional = prop !== 'energy'
    return (
      <div className="builder-numeric">
        <label>
          {optional && (
            <input
              type="checkbox"
              checked={b[prop] !== undefined}
              onChange={(e) =>
                update({ [prop]: e.target.checked ? (prop === 'maxBlocks' ? 12 : 1) : undefined })
              }
            />
          )}
          {t(title)}
        </label>
        {b[prop] !== undefined && (
          <input
            type="number"
            aria-label={t(title)}
            key={b[prop]}
            min={min}
            max={max}
            defaultValue={b[prop]}
            required
            onBlur={(e) => {
              const n = e.target.valueAsNumber
              if (!Number.isInteger(n) || n < min || n > max) e.target.value = String(b[prop])
              else if (n !== b[prop]) update({ [prop]: n })
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur()
            }}
          />
        )}
      </div>
    )
  }

  return (
    <section className="builder">
      <div className="builder-row">
        {dimension('width', width)}
        {dimension('height', height)}
        <label>
          {t('direction')}{' '}
          <select
            value={b.start.dir}
            onChange={(e) => update({ start: { ...b.start, dir: Number(e.target.value) } })}
          >
            {directions.map((d, i) => (
              <option key={d} value={i}>
                {arrows[i]} {t(d)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p>{t('guide')}</p>
      <div className="builder-paint">
        <div className="builder-brushes">
          {brushes.map((item) => (
            <button key={item} data-kind={item} aria-pressed={item === brush} onClick={() => setBrush(item)}>
              <BrushIcon kind={item} />
              {t(item)}
            </button>
          ))}
        </div>
        <div className="builder-map">
          <div
            style={{
              width: 'calc(var(--builder-tile, 50px) * ' + width + ')',
              gridTemplateColumns: 'repeat(' + width + ',minmax(36px,1fr))',
            }}
          >
            {b.grid.flatMap((row, y) =>
              [...row].map((char, x) => {
                const item = char as Brush,
                  pos = { x, y }
                const kinds: Brush[] = item === '.' ? [] : [item]
                if (shares(b.start, pos)) kinds.push('B')
                if (shares(b.goal, pos)) kinds.push('G')
                const contents = kinds.map(t).join(', ') || t('free')
                return (
                  <button
                    key={x + '-' + y}
                    aria-label={t('tile') + ' ' + (x + 1) + ', ' + (y + 1) + ' — ' + contents}
                    onClick={() => {
                      const next = paint(b, pos, brush)
                      if (typeof next === 'string') setMessage(next)
                      else update(next)
                    }}
                  >
                    {kinds.map((k) => (
                      <span key={k} data-kind={k}>
                        <BrushIcon kind={k} />
                        {k === 'B' && <b>{arrows[b.start.dir]}</b>}
                      </span>
                    ))}
                  </button>
                )
              }),
            )}
          </div>
        </div>
      </div>
      <div className="builder-row">
        <button className="action primary" onClick={() => onPlay(b)}>
          <Icon name="play" size={18} />
          {t('play')}
        </button>
        <button className="action" onClick={save}>
          {t('save')}
        </button>
        <button
          className="builder-link"
          disabled={!history.length}
          onClick={() => {
            setHistory(history.slice(0, -1))
            persist({ draft: history[history.length - 1], saves })
          }}
        >
          {t('undo')}
        </button>
      </div>
      <p role="status">{message === 'board' ? explain('board', lang) : message ? t(message) : t('hint')}</p>
      <details>
        <summary>{t('settings')}</summary>
        <div className="builder-goals">
          <span>
            <Icon name="star" size={18} />
            {t('goal')}
          </span>
          <label>
            <input
              type="checkbox"
              checked={b.collectAll}
              onChange={(e) => update({ collectAll: e.target.checked })}
            />
            {t('collect')}
          </label>
          <label>
            <input
              type="checkbox"
              checked={b.activateAll}
              onChange={(e) => update({ activateAll: e.target.checked })}
            />
            {t('activate')}
          </label>
          {numeric('energy', 'energy', 1, 999)}
          {numeric('maxBlocks', 'blocks', 1, 128)}
          {numeric('counterGoal', 'counter', -9999, 9999)}
        </div>
        {[false, true].map((required) => (
          <details key={String(required)}>
            <summary>{required ? t('required') : t('commands')}</summary>
            <div className="builder-commands">
              {(required ? b.allowed : ops).map((op) => (
                <label key={op}>
                  <input
                    type="checkbox"
                    checked={(required ? b.required : b.allowed)?.includes(op) ?? false}
                    onChange={() => commands(op, required)}
                  />
                  <CommandIcon op={op} size={18} />
                  {label(op, lang)}
                </label>
              ))}
            </div>
          </details>
        ))}
      </details>
      <div className="builder-row">
        <button className="builder-link" onClick={() => replace(blank())}>
          {t('reset')}
        </button>
        <button className="builder-link" onClick={() => upload.current?.click()}>
          {t('upload')}
        </button>
        <input
          type="file"
          ref={upload}
          accept=".json,application/json"
          hidden
          aria-label={t('upload')}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void load(file)
            e.target.value = ''
          }}
        />
        <button
          className="builder-link"
          onClick={() => download('botquest.json', JSON.stringify(b, null, 2))}
        >
          {t('download')}
        </button>
      </div>
      {saves.length > 0 && (
        <label>
          {t('load')}
          <select value="" onChange={(e) => replace(saves[Number(e.target.value)], 'imported')}>
            <option disabled value="">
              —
            </option>
            {saves.map(({ grid }, i) => (
              <option key={i} value={i}>
                {t('level')} {saves.length - i} · {grid[0].length} × {grid.length}
              </option>
            ))}
          </select>
        </label>
      )}
      {saves.length > 0 && (
        <details className="voyageBuilder">
          <summary>{lang === 'ru' ? 'Моё приключение' : 'My adventure'}</summary>
          <p>
            {lang === 'ru'
              ? 'Добавляй сохранённые уровни по порядку. Сыграйте вместе на одном устройстве.'
              : 'Add saved levels in order. Play together on this device.'}
          </p>
          <div className="row">
            {saves.map((saved, i) => (
              <button
                className="action"
                key={i}
                disabled={route.length >= 10}
                onClick={() => setRoute([...route, saved])}
              >
                <Icon name="plus" size={16} />
                {t('level')} {saves.length - i}
              </button>
            ))}
          </div>
          <div className="row">
            {route.map((saved, i) => (
              <button key={i} className="action" onClick={() => setRoute(route.filter((_, j) => i !== j))}>
                {i + 1}. {t('level')} {saves.length - saves.indexOf(saved)}
                <Icon name="close" size={16} />
              </button>
            ))}
          </div>
          <button className="action primary" disabled={!route.length} onClick={() => onAdventure(route)}>
            <Icon name="play" size={17} />
            {lang === 'ru' ? 'Начать приключение' : 'Start adventure'} · {route.length}/10
          </button>
        </details>
      )}
    </section>
  )
}

export function Builder(props: Props) {
  return <StageEditor key={props.profile} {...props} />
}
