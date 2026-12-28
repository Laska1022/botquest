import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Icon } from './Icon'
import { CommandIcon, family } from './CommandIcon'
import { label, sensors, tips, ui } from './editorStrings'
import type { Block, Lang, Sensor, Test, Program, Condition, Op } from './types'
import { validName } from './validation'
import { gap, split, listAt, blockAt } from './editProgram'

const toolPaths = {
  undo: 'M9 4 3 10l6 6M4 10h9q8 0 8 9',
  redo: 'M15 4l6 6-6 6m5-6h-9q-8 0-8 9',
  clear: 'M3 6h18M9 6V3h6v3M5 6l1 13q0 2 2 2h8q2 0 2-2l1-13M10 10v7m4-7v7',
  words: 'M3 6h18M3 12h13M3 18h18',
  icons: 'M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h6v6h-6z',
  py: 'm6 7-5 5 5 5m12-10 5 5-5 5m-4-13-4 16',
  up: 'M12 20V4M5 11l7-7 7 7',
  down: 'M12 4v16m-7-7 7 7 7-7',
  duplicate: 'M9 9h12v12H9zM5 15H3V3h12v2',
  more: 'M5 6h14m-7 6v9m-5-4 5 5 5-5',
}
export function Tool({ name, size = 22 }: { name: string; size?: number }) {
  if (!Object.hasOwn(toolPaths, name)) return <Icon name={name} size={size} />
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={toolPaths[name as keyof typeof toolPaths]} />
    </svg>
  )
}

export function TapArt() {
  return (
    <svg className="bqe-tap" viewBox="0 0 96 86" aria-hidden="true">
      <ellipse cx="49" cy="76" rx="27" ry="5" fill="#c5daed" opacity=".62" />
      <g transform="rotate(-20 48 40)">
        <circle cx="43" cy="23" r="21" fill="#d6ecff" />
        <circle cx="43" cy="23" r="14" fill="#b2dbff" />
        <g stroke="#6399d5" strokeWidth="3.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 24h-7m9-9-6-3m13-4-4-5m17 0V0m18 10 4-4M66 21h7" />
          <path
            d="M36 67q-8-10-14-23-3-8 4-8 4 0 11 10V24a6 6 0 0 1 12 0v11q4-7 10-1l1 4q5-5 10 2v4q9-3 9 7v5q0 10-7 16H45q-6 0-9-5Z"
            fill="#fff"
          />
          <path d="M49 33v7m11-3v6m10 0v4" strokeWidth="3.4" />
        </g>
      </g>
    </svg>
  )
}

export function Popup({
  title,
  lang,
  close,
  children,
}: {
  title: string
  lang: Lang
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className="bqe-popup"
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div>
        <div className="bqe-title">
          <strong>{title}</strong>
          <button aria-label={ui.close[lang]} onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function summary(b: Block, l: Lang) {
  const part = (t: Test) =>
    (t.not ? ui.not[l] + ' ' : '') +
    sensors[t.sensor][l] +
    (['eq', 'gt', 'lt'].includes(t.sensor) ? ' ' + (t.n ?? 0) : '')
  const c = b.cond
  if (c) return part(c) + (c.logic && c.other ? ' ' + ui[c.logic][l] + ' ' + part(c.other) : '')
  if (b.op === 'define') return (b.name ?? 'go') + '(p)'
  if (b.op === 'call') return (b.name ?? 'go') + '(' + (b.n ?? 1) + ')'
  if (b.op === 'repeat') return '× ' + (b.n ?? 2)
  if (['set', 'add', 'sub'].includes(b.op)) return String(b.n ?? (b.op === 'set' ? 0 : 1))
  return ''
}

function SensorControl({ test, lang, set }: { test: Test; lang: Lang; set: (test: Test) => void }) {
  return (
    <div className="bqe-field">
      <label>
        <input
          type="checkbox"
          checked={test.not ?? false}
          onChange={(e) => set({ ...test, not: e.target.checked })}
        />
        {ui.not[lang]}
      </label>
      <select
        value={test.sensor}
        aria-label={ui.sensor[lang]}
        onChange={(e) => set({ ...test, sensor: e.target.value as Sensor })}
      >
        {Object.entries(sensors).map(([id, title]) => (
          <option key={id} value={id}>
            {title[lang]}
          </option>
        ))}
      </select>
      {['eq', 'gt', 'lt'].includes(test.sensor) && (
        <input
          type="number"
          aria-label={ui.count[lang]}
          value={Number.isNaN(test.n) ? '' : (test.n ?? 0)}
          min="-99"
          max="99"
          required
          onChange={(e) => set({ ...test, n: e.target.valueAsNumber })}
        />
      )}
    </div>
  )
}
function ConditionFields({ cond, lang, set }: { cond: Condition; lang: Lang; set: (c: Condition) => void }) {
  return (
    <>
      <SensorControl test={cond} lang={lang} set={(c) => set({ ...cond, ...c })} />
      <div className="bqe-field" role="group" aria-label={ui.join[lang]}>
        {(['and', 'or'] as const).map((logic) => (
          <button
            key={logic}
            type="button"
            aria-pressed={cond.logic === logic}
            onClick={() =>
              set({
                ...cond,
                logic: cond.logic === logic ? undefined : logic,
                other: cond.logic === logic ? undefined : (cond.other ?? { sensor: 'crystal' }),
              })
            }
          >
            {ui[logic][lang]}
          </button>
        ))}
      </div>
      {cond.other && <SensorControl test={cond.other} lang={lang} set={(other) => set({ ...cond, other })} />}
    </>
  )
}

export type RowAction = 'up' | 'down' | 'duplicate' | 'remove'
export function BlockSettings({
  program,
  address,
  lang,
  close,
  save,
  act,
  pick,
}: {
  program: Program
  address: string
  lang: Lang
  close: () => void
  save: (b: Block) => void
  act: (kind: RowAction) => void
  pick: (at: string) => void
}) {
  const original = blockAt(program, address)
  const [b, set] = useState<Block>({ ...newDefault(original.op), ...original })
  const { path, index } = split(address)
  const list = listAt(program, path)
  const configurable = b.cond || b.name !== undefined || b.n !== undefined
  const canParam = path && program[Number(path.split('.')[0])].op === 'define'
  const names = program.filter((a) => a.op === 'define' && a !== original).map((a) => a.name ?? 'go')
  const invalid =
    b.name !== undefined && (!validName(b.name) || (b.op === 'define' && names.includes(b.name)))
  const min = b.op === 'repeat' ? 1 : 0
  return (
    <Popup title={label(b.op, lang)} lang={lang} close={close}>
      <div className={'bqe-tip bqe-' + family[b.op]}>
        <CommandIcon op={b.op} />
        {tips[b.op][lang]}
      </div>
      {configurable && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!invalid) save(b)
          }}
        >
          {b.name !== undefined && (
            <div className="bqe-field">
              <label>
                {ui.name[lang]}
                <input
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={16}
                  list={b.op === 'call' ? 'bqe-defs' : undefined}
                  value={b.name}
                  onChange={(e) => set({ ...b, name: e.target.value })}
                />
              </label>
              <datalist id="bqe-defs">
                {names.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
              {b.op === 'define' && '(p)'}
            </div>
          )}
          {b.n !== undefined && (
            <div className="bqe-field">
              <button
                type="button"
                aria-label={label('sub', lang)}
                disabled={b.n === 'p' || b.n <= min}
                onClick={() => set({ ...b, n: Math.max(min, (Number(b.n) || 0) - 1) })}
              >
                −
              </button>
              {b.n === 'p' ? (
                <strong>p</strong>
              ) : (
                <input
                  type="number"
                  min={min}
                  max="99"
                  inputMode="numeric"
                  required
                  aria-label={ui.count[lang]}
                  value={Number.isNaN(b.n) ? '' : b.n}
                  onChange={(e) => set({ ...b, n: e.target.valueAsNumber })}
                />
              )}
              <button
                type="button"
                aria-label={label('add', lang)}
                disabled={b.n === 'p' || b.n >= 99}
                onClick={() => set({ ...b, n: Math.min(99, (Number(b.n) || 0) + 1) })}
              >
                +
              </button>
              {canParam && (
                <button
                  type="button"
                  aria-pressed={b.n === 'p'}
                  onClick={() => set({ ...b, n: b.n === 'p' ? min || 1 : 'p' })}
                >
                  p
                </button>
              )}
            </div>
          )}
          {b.cond && <ConditionFields cond={b.cond} lang={lang} set={(cond) => set({ ...b, cond })} />}
          {b.op === 'if' && (
            <div className="bqe-field">
              <label>
                <input
                  type="checkbox"
                  checked={!!b.else}
                  onChange={(e) => set({ ...b, else: e.target.checked ? (original.else ?? []) : undefined })}
                />
                {ui.else[lang]}
              </label>
            </div>
          )}
          {invalid && <p role="alert">{ui.invalid[lang]}</p>}
          <button className="bqe-save" disabled={invalid} type="submit">
            <Icon name="check" />
            {ui.apply[lang]}
          </button>
        </form>
      )}
      <div className="bqe-ops">
        {(['up', 'down', 'duplicate', 'remove'] as const).map((kind) => (
          <button
            key={kind}
            disabled={(kind === 'up' && !index) || (kind === 'down' && index === list.length - 1)}
            onClick={() => act(kind)}
          >
            <Tool name={kind === 'remove' ? 'clear' : kind} />
            {ui[kind][lang]}
          </button>
        ))}
      </div>
      <div className="bqe-where">
        <span>{ui.insert[lang]}</span>
        <button onClick={() => pick(address)}>{ui.before[lang]}</button>
        {b.body && <button onClick={() => pick(address + '.body.' + b.body!.length)}>{ui.body[lang]}</button>}
        <button onClick={() => pick(gap(path, index + 1))}>{ui.after[lang]}</button>
      </div>
    </Popup>
  )
}
function newDefault(op: Op): Block {
  if (op === 'if' || op === 'while' || op === 'until') return { op, cond: { sensor: 'clear' } }
  if (op === 'define') return { op, name: 'go' }
  if (op === 'repeat') return { op, n: 2 }
  if (op === 'call') return { op, name: 'go', n: 1 }
  if (['set', 'add', 'sub'].includes(op)) return { op, n: op === 'set' ? 0 : 1 }
  return { op }
}
