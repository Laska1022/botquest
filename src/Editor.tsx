import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import type { Block, Lang, Mode, Op, Program } from './types'
import { size, explain } from './engine'
import { checkProgram } from './validation'
import { gap, split, blockAt, edit, newBlock, listAt, clone } from './editProgram'
import { CommandIcon, family } from './CommandIcon'
import { BlockSettings, Tool, TapArt, summary, Popup } from './EditorTools'
import type { RowAction } from './EditorTools'
import { PythonPane } from './PythonPane'
import { useBlockDrag } from './useBlockDrag'
import { label, tips, ui } from './editorStrings'
import './editor.css'

export { CommandIcon } from './CommandIcon'
export { label, commandLabels } from './editorStrings'
type Props = {
  program: Program
  onChange: (p: Program) => void
  allowed: Op[]
  lang: Lang
  mode: Mode
  active?: Block
  locked: boolean
  iconsOnly: boolean
  onIcons: () => void
  resetKey: string
  suggest?: Op
  onEditing?: (busy: boolean) => void
}

export function Editor(props: Props) {
  return <Workspace key={props.resetKey} {...props} />
}

function Workspace({
  program,
  onChange,
  allowed,
  lang: l,
  mode,
  active,
  locked,
  iconsOnly,
  onIcons,
  suggest,
  onEditing,
}: Props) {
  const [past, setPast] = useState<Program[]>([])
  const [future, setFuture] = useState<Program[]>([])
  const [anchor, setAnchor] = useState({ program, at: String(program.length) })
  const cursor = anchor.program === program ? anchor.at : String(program.length)
  const [menu, setMenu] = useState<string>()
  const [python, setPython] = useState(false)
  const [guide, setGuide] = useState(false)
  const [all, setAll] = useState(false)
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  const [page, setPage] = useState(0)
  const [grid, setGrid] = useState({ cols: 4, rows: 2 })
  const capacity = grid.rows * grid.cols
  const root = useRef<HTMLDivElement>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const editorLocked = locked || editing
  const suggestedPage = suggest ? Math.floor(allowed.indexOf(suggest) / capacity) : -1
  const pages = Math.ceil(allowed.length / capacity)
  const current = Math.min(page, pages - 1)
  const visible = allowed.slice(current * capacity, (current + 1) * capacity)
  const editingChange = useRef(onEditing)
  useEffect(() => {
    editingChange.current = onEditing
  }, [onEditing])
  useEffect(() => {
    const fn = editingChange.current
    fn?.(editing)
    return () => {
      if (editing) fn?.(false)
    }
  }, [editing])

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      const cols = width < 348 && !iconsOnly ? 3 : 4
      const rows = height < 340 ? 1 : height < 555 ? 2 : height < 715 ? 3 : 4
      setGrid({ rows, cols })
    })
    observer.observe(root.current!)
    return () => observer.disconnect()
  }, [iconsOnly])
  useEffect(() => {
    if (suggestedPage >= 0) setPage(suggestedPage)
  }, [suggest, suggestedPage])
  useEffect(() => {
    if (!error) return
    const id = setTimeout(() => setError(''), 4200)
    return () => clearTimeout(id)
  }, [error])
  const shown = useRef(anchor)
  useLayoutEffect(() => {
    if (editing) return
    // A restored program should open at its first line. Scroll only on an edit
    // or during playback, not on a language switch or when opening a menu.
    if (!active && shown.current === anchor) return
    shown.current = anchor
    const selector = active ? '.bqe-running' : python ? '.bqe-code > span:last-child' : '.bqe-cursor'
    if (selector)
      root.current?.querySelector(selector)?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [active, anchor, python, editing])

  function commit(next: Program, at = String(next.length)) {
    if (locked) return
    const issue = checkProgram(next)
    if (issue) {
      setError(explain(issue, l))
      return
    }
    setError('')
    setPast((p) => [...p.slice(-99), program])
    setFuture([])
    setAnchor({ program: next, at })
    onChange(next)
  }
  function restore(back: boolean) {
    const list = back ? past : future
    if (!list.length || editorLocked) return
    const next = list[list.length - 1]
    if (back) {
      setPast(past.slice(0, -1))
      setFuture([...future, program])
    } else {
      setFuture(future.slice(0, -1))
      setPast([...past, program])
    }
    setAnchor({ program: next, at: String(next.length) })
    setError('')
    onChange(next)
  }
  function put(at: string, b?: Block, source?: string) {
    if (editorLocked) return
    if (b?.op === 'define' && split(at).path) {
      setError(ui.top[l])
      return
    }
    const result = edit(program, at, b, source)
    if (result) commit(result.next, result.cursor)
  }
  function insert(op: Op) {
    // Functions always live at the top level, outside any selected loop.
    const at = op === 'define' && split(cursor).path ? String(program.length) : cursor
    put(at, newBlock(op, program))
  }
  const drag = useBlockDrag(
    scroll,
    ({ op, source, at }) => {
      if (at) put(at, source ? blockAt(program, source) : newBlock(op, program), source)
    },
    !editorLocked && !python,
  )
  function act(address: string, kind: RowAction) {
    const { path, index } = split(address)
    const b = blockAt(program, address)
    setMenu(undefined)
    if (kind === 'remove') put(address)
    if (kind === 'up' && index > 0) put(gap(path, index - 1), b, address)
    if (kind === 'down' && index + 1 < listAt(program, path).length) put(gap(path, index + 2), b, address)
    if (kind === 'duplicate') {
      const duplicate = b.op === 'define' ? { ...b, name: newBlock('define', program).name } : b
      put(gap(path, index + 1), duplicate)
    }
  }
  function keyRow(e: KeyboardEvent<HTMLButtonElement>, address: string) {
    const { path, index } = split(address)
    const dir = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0
    if (dir) {
      e.preventDefault()
      if (e.shiftKey) act(address, dir < 0 ? 'up' : 'down')
      const focus = gap(path, index + dir)
      requestAnimationFrame(() =>
        scroll.current?.querySelector<HTMLButtonElement>('[data-before="' + focus + '"] .bqe-main')?.focus(),
      )
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault()
      act(address, 'remove')
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
      e.preventDefault()
      act(address, 'duplicate')
    }
  }
  function keyWorkspace(e: KeyboardEvent) {
    if (menu || all || guide || editorLocked || !(e.ctrlKey || e.metaKey)) return
    const key = e.key.toLowerCase()
    if (key === 'z' || key === 'y') {
      e.preventDefault()
      restore(key === 'z' && !e.shiftKey)
    }
  }

  function slot(at: string, large: boolean) {
    const selected = (drag.preview ? drag.preview.at : cursor) === at
    return (
      <button
        key={'slot' + at}
        data-at={at}
        title={ui.insert[l]}
        aria-label={ui.insert[l]}
        aria-pressed={selected}
        disabled={editorLocked}
        className={'bqe-slot' + (selected ? ' bqe-cursor' : '') + (large ? ' bqe-slot-lg' : '')}
        onClick={() => setAnchor({ program, at })}
      >
        {large && <Tool name="plus" size={19} />}
      </button>
    )
  }
  function rows(list: Program, path = '', depth = 0): React.ReactNode {
    const children = list.map((block, i) => {
      const { op } = block
      const at = gap(path, i)
      const next = gap(path, i + 1)
      const value = summary(block, l)
      const text = label(op, l)
      const nested = !!block.body
      const showMenu = () => setMenu(at)
      return (
        <Fragment key={at}>
          {slot(at, false)}
          <div className={'bqe-piece bqe-' + family[op] + (drag.preview?.source === at ? ' bqe-moving' : '')}>
            <div
              className={'bqe-row' + (block === active ? ' bqe-running' : '')}
              data-op={op}
              data-before={at}
              data-after={next}
            >
              <button
                className="bqe-grip"
                title={ui.drag[l]}
                aria-label={ui.drag[l]}
                disabled={locked}
                onPointerDown={(e) => drag.start(e, op, at)}
                onClick={showMenu}
              >
                <svg width="15" height="22" viewBox="0 0 15 22" fill="currentColor" aria-hidden>
                  {[4, 11, 18].flatMap((y) =>
                    [4, 11].map((x) => <circle key={x + ',' + y} cx={x} cy={y} r="2" />),
                  )}
                </svg>
              </button>
              <button
                className="bqe-main"
                disabled={locked}
                title={tips[op][l] + ' ' + ui.keyboard[l]}
                aria-label={text + ' ' + value}
                onClick={showMenu}
                onKeyDown={(e) => keyRow(e, at)}
                onPointerDown={(e) => {
                  if (e.pointerType === 'mouse') drag.start(e, op, at)
                }}
              >
                <CommandIcon op={op} size={23} />
                {!iconsOnly && <span className="bqe-name">{text}</span>}
                {value && <span className="bqe-value">{value}</span>}
                <span className="bqe-more">
                  <Tool name={value ? 'edit' : 'gear'} size={17} />
                </span>
              </button>
              <button
                className="bqe-remove"
                disabled={locked}
                title={ui.remove[l]}
                aria-label={ui.remove[l] + ' ' + text}
                onClick={() => act(at, 'remove')}
              >
                <Tool name="close" size={20} />
              </button>
            </div>
            {nested && (
              <div className="bqe-branch">
                {rows(block.body!, at + '.body', depth + 1)}
                {block.else && (
                  <>
                    <span className="bqe-else">{ui.else[l]}</span>
                    {rows(block.else, at + '.else', depth + 1)}
                  </>
                )}
              </div>
            )}
          </div>
        </Fragment>
      )
    })
    return (
      <>
        {children}
        {slot(gap(path, list.length), depth > 0 || list.some((b) => b.body))}
      </>
    )
  }
  function iconButton(
    name: keyof typeof ui,
    action: () => void,
    disabled = false,
    tool: string = name,
    show = false,
  ) {
    return (
      <button
        type="button"
        title={ui[name][l]}
        aria-label={ui[name][l]}
        className={'bqe-icon bqe-tool-' + name}
        disabled={disabled}
        onClick={action}
      >
        <Tool name={tool} size={21} />
        {show && <span>{ui[name][l]}</span>}
      </button>
    )
  }
  function dismiss(e: MouseEvent<HTMLDivElement>) {
    if (e.target === e.currentTarget && !locked) setAnchor({ program, at: String(program.length) })
  }
  return (
    <div
      className={'bqe' + (iconsOnly ? ' bqe-icons' : '') + (mode === 'explorer' ? ' bqe-young' : '')}
      ref={root}
      onKeyDown={keyWorkspace}
      {...drag.handlers}
    >
      {!editing && (
        <>
          <div className="bqe-title bqe-heading">
            <strong>{ui.commands[l]}</strong>
            {pages > 1 && (
              <div className="bqe-pages">
                <button aria-label={ui.more[l] + ' −'} onClick={() => setPage((current + pages - 1) % pages)}>
                  <Tool name="back" size={17} />
                </button>
                <button
                  title={ui.more[l]}
                  aria-label={ui.more[l]}
                  className="bqe-pick"
                  onClick={() => setAll(true)}
                >
                  {current + 1}/{pages}
                </button>
                <button aria-label={ui.more[l] + ' +'} onClick={() => setPage((current + 1) % pages)}>
                  <Tool name="next" size={17} />
                </button>
              </div>
            )}
            {iconButton(iconsOnly ? 'words' : 'icons', onIcons)}
            <button
              className="bqe-view"
              aria-label={python ? ui.blockView[l] : ui.py[l]}
              title={python ? ui.blockView[l] : ui.py[l]}
              onClick={() => setPython(!python)}
            >
              <Tool name={python ? 'icons' : 'py'} size={18} />
              <span>{python ? ui.blockView[l] : 'Python'}</span>
            </button>
          </div>
          <div
            className={'bqe-palette' + (allowed.length > 3 ? ' bqe-many' : '')}
            style={{ gridTemplateColumns: 'repeat(' + Math.min(allowed.length, grid.cols) + ',1fr)' }}
          >
            {visible.map((op) => (
              <button
                key={op}
                data-op={op}
                className={'bqe-tile bqe-' + family[op] + (suggest === op ? ' bqe-suggest' : '')}
                aria-label={label(op, l)}
                title={tips[op][l]}
                disabled={locked}
                onClick={() => insert(op)}
                onPointerDown={(e) => drag.start(e, op)}
              >
                <CommandIcon op={op} size={40} />
                {!iconsOnly && <span>{label(op, l)}</span>}
              </button>
            ))}
          </div>
        </>
      )}
      <div className="bqe-title bqe-program-title">
        <strong>{python ? 'Python' : ui.program[l]}</strong>
        {editing ? (
          <>
            {iconButton('cancel', () => setEditing(false), false, 'close', true)}
            <button form="bqe-code" type="submit" className="bqe-apply">
              <Tool name="check" size={19} />
              {ui.apply[l]}
            </button>
          </>
        ) : (
          <>
            {!!program.length && !python && <span className="bqe-count">{size(program)}</span>}
            <div className="bqe-tools">
              {python && (
                <>
                  {iconButton('info', () => setGuide(true), false, 'book')}
                  {iconButton('edit', () => setEditing(true), locked)}
                </>
              )}
              {iconButton('undo', () => restore(true), locked || !past.length)}
              {iconButton('redo', () => restore(false), locked || !future.length)}
              {iconButton('clear', () => commit([]), locked || !program.length)}
            </div>
          </>
        )}
      </div>
      {python ? (
        <PythonPane
          program={program}
          allowed={allowed}
          lang={l}
          active={active}
          editing={editing}
          guide={guide}
          close={() => setGuide(false)}
          save={(p) => {
            setEditing(false)
            commit(p)
          }}
        />
      ) : (
        <div
          className={'bqe-canvas' + (drag.preview?.at ? ' bqe-dropping' : '')}
          ref={scroll}
          onClick={dismiss}
        >
          {program.length ? (
            rows(program)
          ) : (
            <div className="bqe-empty" data-at="0">
              <TapArt />
              {ui.start[l]}
            </div>
          )}
        </div>
      )}
      {all && (
        <Popup title={ui.more[l]} lang={l} close={() => setAll(false)}>
          <div className="bqe-palette bqe-many bqe-picker">
            {allowed.map((op) => (
              <button
                key={op}
                className={'bqe-tile bqe-' + family[op]}
                aria-label={label(op, l)}
                title={tips[op][l]}
                disabled={locked}
                onClick={() => {
                  insert(op)
                  setAll(false)
                  setPage(Math.floor(allowed.indexOf(op) / capacity))
                }}
              >
                <CommandIcon op={op} size={24} />
                {!iconsOnly && <span>{label(op, l)}</span>}
              </button>
            ))}
          </div>
        </Popup>
      )}
      {menu && !locked && (
        <BlockSettings
          program={program}
          address={menu}
          lang={l}
          close={() => setMenu(undefined)}
          pick={(at) => {
            setAnchor({ program, at })
            setMenu(undefined)
          }}
          act={(kind) => act(menu, kind)}
          save={(b) => {
            const { path, index } = split(menu)
            const next = clone(program)
            listAt(next, path)[index] = b
            commit(next, b.body ? menu + '.body.' + b.body.length : gap(path, index + 1))
            setMenu(undefined)
          }}
        />
      )}
      {error && (
        <div className="bqe-error" role="alert" onClick={() => setError('')}>
          {error}
        </div>
      )}
      {drag.preview &&
        createPortal(
          <div
            className={'bqe-ghost bqe-' + family[drag.preview.op]}
            style={{ top: drag.preview.y, left: drag.preview.x }}
          >
            <CommandIcon op={drag.preview.op} />
            {!iconsOnly && label(drag.preview.op, l)}
          </div>,
          document.body,
        )}
    </div>
  )
}
