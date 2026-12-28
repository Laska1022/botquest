import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import type { Block, Lang, Op, Program, Sensor } from './types'
import { newBlock } from './editProgram'
import { parsePython, toPython } from './python'
import { tips, ui, sensors } from './editorStrings'
import { Popup } from './EditorTools'

function Reference({ allowed, lang: l, close }: { allowed: Op[]; lang: Lang; close: () => void }) {
  const conditions = allowed.some((op) => ['if', 'while', 'until'].includes(op))
  return (
    <Popup title={ui.info[l]} lang={l} close={close}>
      <div className="bqe-guide">
        <p>{ui.codeIntro[l]}</p>
        <p>{ui.codeRules[l]}</p>
        {allowed.map((op) => (
          <p key={op}>
            <code>{toPython([newBlock(op, [])]).code}</code>
            {tips[op][l]}
          </p>
        ))}
        {conditions && (
          <>
            <p>{ui.codeLogic[l]}</p>
            {Object.entries(sensors).map(([sensor, s]) => (
              <p key={sensor}>
                <code>
                  {toPython([{ op: 'if', cond: { sensor: sensor as Sensor }, body: [] }]).code.split('\n')[0]}
                </code>
                {s[l]}
              </p>
            ))}
          </>
        )}
        {allowed.includes('define') && <p>{ui.codeName[l]}</p>}
        <p>{ui.codeLimits[l]}</p>
      </div>
    </Popup>
  )
}

function tint(line: string) {
  return line
    .split(/(\b(?:if|for|while|in|else|def|pass|not|or|and|range|robot|counter|p|\d+)\b)/g)
    .map((word, i) =>
      i % 2 ? (
        <span
          key={i}
          className={
            /^(?:robot|p|counter)$/.test(word)
              ? 'bqe-object'
              : /^\d+$/.test(word)
                ? 'bqe-literal'
                : 'bqe-keyword'
          }
        >
          {word}
        </span>
      ) : (
        word
      ),
    )
}

type Props = {
  lang: Lang
  allowed: Op[]
  program: Program
  active?: Block
  editing: boolean
  guide: boolean
  close: () => void
  save: (p: Program) => void
}

export function PythonPane({ lang: l, allowed, program, active, editing, guide, close, save }: Props) {
  const { code, lines } = useMemo(() => toPython(program), [program])
  const [error, setError] = useState('')
  const text = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    setError('')
    if (editing) text.current?.focus()
  }, [editing])
  const blocks = new Map([...lines.entries()].map(([b, i]) => [i, b]))
  function apply(e: FormEvent) {
    e.preventDefault()
    try {
      save(parsePython(text.current!.value, l, allowed))
      setError('')
    } catch (e) {
      setError((e as Error).message)
      text.current?.focus()
    }
  }
  function indent(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== 'Tab' && e.key !== 'Enter') return
    if (e.nativeEvent.isComposing) return
    if (e.shiftKey || e.metaKey || e.ctrlKey || e.altKey) return
    const el = e.currentTarget
    const line = el.value.slice(0, el.selectionStart).split('\n').pop()!
    const spaces =
      e.key === 'Tab'
        ? '    '
        : '\n' + (line.match(/^ */)?.[0] ?? '') + (line.trim().endsWith(':') ? '    ' : '')
    e.preventDefault()
    el.setRangeText(spaces, el.selectionStart, el.selectionEnd, 'end')
    if (el.selectionEnd === el.value.length) el.scrollTop = el.scrollHeight
  }
  return (
    <>
      {editing ? (
        <form id="bqe-code" className="bqe-edit" onSubmit={apply}>
          <textarea
            ref={text}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            dir="ltr"
            aria-label={ui.py[l]}
            maxLength={24000}
            defaultValue={code}
            onKeyDown={indent}
            onChange={() => setError('')}
          />
          {error && <div role="alert">{error}</div>}
        </form>
      ) : (
        <pre className="bqe-code" tabIndex={0}>
          {code.split('\n').map((line, i) => {
            const b = blocks.get(i + 1)
            return (
              <span
                className={active && b === active ? 'bqe-running' : ''}
                title={b ? tips[b.op][l] : undefined}
                key={i}
              >
                <small aria-hidden="true" data-num={i + 1} />
                {tint(line)}
                {'\n'}
              </span>
            )
          })}
        </pre>
      )}
      {guide && <Reference allowed={allowed} lang={l} close={close} />}
    </>
  )
}
