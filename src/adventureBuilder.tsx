import { useRef, useState } from 'react'
import { Icon } from './Icon'
import { file as download } from './progress'
import type { Board, Lang } from './types'
import {
  loadAdventures,
  storeAdventures,
  parseAdventure,
  sameStages,
  MAX_ADVENTURE_BYTES,
  MAX_ADVENTURES,
  MAX_STAGES,
  MAX_TITLE,
  type Adventure,
  type SavedAdventure,
} from './adventure'

type Props = {
  lang: Lang
  profile: number
  saves: Board[]
  draft: Board
  edit: (board: Board) => void
  onAdventure: (boards: Board[], start?: number, title?: string) => void
}

const tileColors: Record<string, string> = {
  '#': '#956244',
  C: '#a641d6',
  S: '#e46942',
  E: '#21a65f',
  D: '#284a7d',
}
function StageMap({ board }: { board: Board }) {
  const { start, goal, grid } = board
  return (
    <svg className="stageMap" aria-hidden viewBox={'0 0 ' + grid[0].length + ' ' + grid.length}>
      <rect width={grid[0].length} height={grid.length} fill="#def1f5" />
      {grid.flatMap((row, y) =>
        [...row].map((tile, x) =>
          tile === '.' ? null : (
            <rect
              key={y * 12 + x}
              x={x + 0.04}
              y={y + 0.04}
              width=".92"
              height=".92"
              rx=".18"
              fill={tileColors[tile]}
            />
          ),
        ),
      )}
      <circle cx={goal.x + 0.5} cy={goal.y + 0.5} r=".44" fill="#ffc32c" stroke="#be7700" strokeWidth=".1" />
      <path
        d="M0-.46.42.35 0 .21-.42.35Z"
        fill="#1264ae"
        transform={
          'translate(' + (start.x + 0.5) + ' ' + (start.y + 0.5) + ') rotate(' + start.dir * 90 + ')'
        }
      />
    </svg>
  )
}

export function AdventureBuilder({ lang, profile, saves, draft, edit, onAdventure }: Props) {
  const t = (en: string, ru: string) => (lang === 'ru' ? ru : en)
  const [open, expand] = useState(false)
  const [list, setList] = useState<SavedAdventure[]>(() => {
    try {
      return loadAdventures(profile)
    } catch {
      return []
    }
  })
  const [selected, select] = useState('')
  const [title, rename] = useState('')
  const [stages, setStages] = useState<Board[]>([])
  const [editing, setEditing] = useState<number>()
  const [preview, show] = useState<Adventure>()
  const [notice, tell] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const saved = list.find((s) => s.adventure.title === selected)
  const updating = saved && title.trim() === selected
  const current = updating && sameStages(saved.adventure.stages, stages) ? saved : undefined
  const completed = current?.completed ?? 0
  const base = t('Adventure ', 'Приключение ')
  let count = list.length + 1
  while (list.some((item) => item.adventure.title === base + count)) count++
  const fallback = base + count
  const play = (start: number) => onAdventure(stages, start, current?.adventure.title)
  const importLabel = t('Import adventure', 'Загрузить приключение')

  function arrange(next: Board[]) {
    setStages(next)
    setEditing(undefined)
    tell('')
  }
  function choose(item?: Adventure, fromFile = false) {
    arrange(item?.stages ?? [])
    rename(item?.title ?? '')
    select(fromFile ? '' : (item?.title ?? ''))
    show(undefined)
    if (fromFile)
      tell(t('Ready to try. Save to keep it.', 'Попробуй сыграть. Сохрани, чтобы оставить у себя.'))
  }
  function shift(i: number, by: number) {
    const next = stages.slice()
    next.splice(i + by, 0, ...next.splice(i, 1))
    arrange(next)
  }
  function persist(next: SavedAdventure[]) {
    try {
      storeAdventures(profile, list, next)
      setList(next)
      return true
    } catch {
      tell(
        t(
          'Could not save. Export a file to keep your adventure.',
          'Не удалось сохранить. Скачай файл с приключением.',
        ),
      )
      return false
    }
  }
  function keep(exporting: boolean) {
    let adventure: Adventure
    try {
      adventure = parseAdventure(JSON.stringify({ version: 1, title: title.trim() || fallback, stages }))
    } catch {
      return tell(t('Try a different title.', 'Придумай другое название.'))
    }
    if (exporting) return download('botquest-adventure.json', JSON.stringify(adventure))
    if (!updating && list.some((s) => s.adventure.title === adventure.title))
      return tell(t('That title is taken. Pick a new one.', 'Такое название уже есть. Придумай другое.'))
    if (!updating && list.length >= MAX_ADVENTURES)
      return tell(t('Your shelf is full. Export a file first.', 'Место закончилось. Сначала скачай файл.'))
    if (
      updating &&
      saved.completed &&
      !current &&
      !confirm(t('Replace the route and start over?', 'Заменить маршрут и начать заново?'))
    )
      return
    const next = [{ adventure, completed }, ...list.filter((s) => s.adventure.title !== adventure.title)]
    if (!persist(next)) return
    choose(adventure)
    tell(t('Adventure saved on this device.', 'Приключение сохранено на устройстве.'))
  }
  async function inspect(file: File) {
    show(undefined)
    tell('')
    try {
      if (file.size > MAX_ADVENTURE_BYTES) throw Error()
      show(parseAdventure(await file.text()))
    } catch {
      tell(t('Choose a BotQuest adventure file up to 16 KB.', 'Выбери файл приключения BotQuest до 16 КБ.'))
    }
  }
  return (
    <details className="voyageBuilder" onToggle={(e) => expand(e.currentTarget.open)}>
      <summary>{t('My adventure', 'Моё приключение')}</summary>
      {open && (
        <>
          {list.length > 0 && (
            <div className="builder-row">
              <label>
                {t('Saved adventures', 'Мои приключения')}
                <select
                  aria-label={t('Saved adventures', 'Мои приключения')}
                  value={selected}
                  onChange={(e) => choose(list.find((s) => s.adventure.title === e.target.value)?.adventure)}
                >
                  <option value="">{t('New adventure', 'Новое приключение')}</option>
                  {list.map(({ adventure, completed }) => (
                    <option key={adventure.title} value={adventure.title}>
                      {adventure.title} · {completed}/{adventure.stages.length}
                    </option>
                  ))}
                </select>
              </label>
              {saved && (
                <button
                  className="builder-link"
                  onClick={() => {
                    if (
                      confirm(t('Delete this saved adventure?', 'Удалить это приключение?')) &&
                      persist(list.filter((s) => s !== saved))
                    )
                      choose()
                  }}
                >
                  {t('Delete adventure', 'Удалить приключение')}
                </button>
              )}
            </div>
          )}
          <label>
            {t('Adventure title', 'Название приключения')}
            <input
              type="text"
              value={title}
              maxLength={MAX_TITLE}
              placeholder={fallback}
              onChange={(e) => {
                rename(e.target.value)
                tell('')
              }}
            />
          </label>
          <p>
            {saves.length
              ? t(
                  'Tap levels in the order you want to play.',
                  'Выбери уровни в том порядке, в котором хочешь играть.',
                )
              : t(
                  'Save a level above or import an adventure below.',
                  'Сохрани уровень выше или загрузи готовое приключение.',
                )}
          </p>
          <div className="row">
            {saves.map((saved, i) => (
              <button
                className="action"
                key={i}
                disabled={stages.length >= MAX_STAGES}
                onClick={() => arrange([...stages, saved])}
              >
                <Icon name="plus" size={16} />
                {t('Level', 'Уровень')} {saves.length - i}
              </button>
            ))}
          </div>
          <ol className="voyageStages">
            {stages.map((board, i) => {
              const match = saves.findIndex((s) => sameStages([s], [board]))
              const num = ' ' + (i + 1)
              return (
                <li key={i}>
                  <span>
                    <StageMap board={board} />
                    {i < completed ? '✓ ' : ''}
                    {i + 1}.{' '}
                    {match < 0
                      ? board.grid[0].length + ' × ' + board.grid.length
                      : t('Level ', 'Уровень ') + (saves.length - match)}
                  </span>
                  <button disabled={!i} aria-label={t('Move up', 'Выше') + num} onClick={() => shift(i, -1)}>
                    ↑
                  </button>
                  <button
                    disabled={i === stages.length - 1}
                    aria-label={t('Move down', 'Ниже') + num}
                    onClick={() => shift(i, 1)}
                  >
                    ↓
                  </button>
                  <button
                    aria-label={t('Edit stage', 'Изменить этап') + num}
                    title={t('Edit stage', 'Изменить этап') + num}
                    onClick={(e) => {
                      edit(board)
                      setEditing(i)
                      tell('')
                      e.currentTarget
                        .closest('.builder')
                        ?.querySelector('.builder-paint')
                        ?.scrollIntoView({ block: 'nearest' })
                    }}
                  >
                    <Icon name="edit" size={18} />
                  </button>
                  <button
                    aria-label={t('Remove stage', 'Убрать этап') + num}
                    title={t('Remove stage', 'Убрать этап') + num}
                    onClick={() => arrange(stages.filter((_, j) => i !== j))}
                  >
                    <Icon name="close" size={18} />
                  </button>
                </li>
              )
            })}
          </ol>
          {editing !== undefined && (
            <div className="builder-row">
              <button
                className="action"
                onClick={() => arrange(stages.map((b, i) => (i === editing ? draft : b)))}
              >
                {t('Use edited level for stage ', 'Обновить этап ')}
                {editing + 1}
              </button>
              <button className="builder-link" onClick={() => setEditing(undefined)}>
                {t('Cancel', 'Отмена')}
              </button>
            </div>
          )}
          <div className="builder-row">
            <button className="action primary" disabled={!stages.length} onClick={() => play(0)}>
              <Icon name="play" size={17} />
              {completed
                ? t('Replay adventure', 'Пройти заново')
                : t('Start adventure', 'Начать приключение')}{' '}
              · {stages.length}/{MAX_STAGES}
            </button>
            {completed > 0 && completed < stages.length && (
              <button className="action" onClick={() => play(completed)}>
                {t('Resume adventure', 'Продолжить приключение')}
              </button>
            )}
            <button className="action" disabled={!stages.length || !!current} onClick={() => keep(false)}>
              {updating && !current
                ? t('Update adventure', 'Обновить приключение')
                : t('Save adventure', 'Сохранить приключение')}
            </button>
          </div>
          <p role="status">
            {notice ||
              (current
                ? t('Stages completed', 'Пройдено этапов') + ' · ' + completed + '/' + stages.length
                : t(
                    'Save before playing to continue later.',
                    'Сохрани перед игрой, чтобы продолжить позже.',
                  ))}
          </p>
          <div className="builder-row">
            <button className="builder-link" onClick={() => input.current?.click()}>
              {importLabel}
            </button>
            <input
              ref={input}
              type="file"
              hidden
              accept=".json,application/json"
              aria-label={importLabel}
              onChange={(e) => {
                const f = e.target.files?.[0]
                e.target.value = ''
                if (f) void inspect(f)
              }}
            />
            <button className="builder-link" disabled={!stages.length} onClick={() => keep(true)}>
              {t('Export adventure', 'Скачать приключение')}
            </button>
          </div>
          {preview && (
            <div className="voyagePreview">
              <strong>
                {preview.title} · {t('Stages', 'Этапов')} {preview.stages.length}
              </strong>
              <p>
                {t(
                  'Replace the draft? Saved adventures stay on your shelf.',
                  'Заменить черновик? Сохранённые приключения останутся у тебя.',
                )}
              </p>
              <div className="builder-row">
                <button className="action" onClick={() => choose(preview, true)}>
                  {t('Use adventure', 'Открыть приключение')}
                </button>
                <button className="builder-link" onClick={() => show(undefined)}>
                  {t('Cancel', 'Отмена')}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </details>
  )
}
