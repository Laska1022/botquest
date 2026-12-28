import { useRef, useState } from 'react'
import { Biko } from '../Biko'
import { label, ui } from '../editorStrings'
import { Icon } from '../Icon'
import { pair, translate } from '../strings'
import type { Lang, Op } from '../types'
import { checkExercise, exercises } from './exercises'
import { LabBoard } from './LabBoard'
import './lab.css'

type Props = { lang: Lang; reduce: boolean; cleared: number; onClear: (index: number) => void }
type Draft = {
  answer: string
  misses: number
  hint: boolean
  check?: ReturnType<typeof checkExercise>
}

const prompts = {
  word: pair('Choose or type the missing word', 'Выбери или впиши слово'),
  line: pair('Fill in the missing line', 'Допиши строку'),
  program: pair('Write your program', 'Напиши программу'),
}
const commands: [Op, string][] = [
  ['left', 'robot.turn_left()'],
  ['move', 'robot.move_forward()'],
  ['right', 'robot.turn_right()'],
  ['collect', 'robot.collect()'],
  ['repeat', 'for i in range(2):'],
  ['if', 'if robot.on_crystal():'],
]

function Certificate({ lang }: { lang: Lang }) {
  const ru = lang === 'ru'
  return (
    <section className="bql-certificate">
      <div aria-hidden>
        <Icon name="star" size={32} />
        <Biko mood="happy" hat={1} />
        <Icon name="star" size={32} />
      </div>
      <strong>BotQuest · {ru ? 'Лаборатория Python' : 'Python Lab'}</strong>
      <h3>{ru ? 'Диплом юного программиста' : 'Junior Programmer Certificate'}</h3>
      <div className="bql-sign">{ru ? 'Имя пилота' : 'Pilot’s name'}</div>
      <p>
        {ru
          ? 'За прохождение шести заданий по программированию и помощь БИКО в поисках звёзд и кристаллов.'
          : 'For completing all six coding challenges and guiding BIKO to the stars and crystals.'}
      </p>
      <button type="button" className="action" onClick={() => window.print()}>
        <Icon name="cup" />
        {ru ? 'Распечатать диплом' : 'Print certificate'}
      </button>
    </section>
  )
}

export function PythonLab({ lang, reduce, cleared, onClear }: Props) {
  const ru = lang === 'ru'
  const t = translate(lang)
  const done = (i: number) => !!(cleared & (1 << i))
  const pending = exercises.findIndex((_, i) => !done(i))
  const [index, select] = useState(Math.max(0, pending))
  const [runId, setRunId] = useState(0)
  const [drafts, setDrafts] = useState<Draft[]>(() =>
    exercises.map(() => ({ answer: '', misses: 0, hint: false })),
  )
  const nav = useRef<HTMLElement>(null)
  const draft = drafts[index]
  const { answer, misses, check } = draft
  const exercise = exercises[index]
  const { mode, before, after, hints } = exercise
  const feedback = check && check.lang !== lang ? checkExercise(exercise, answer, lang) : check
  const win = feedback?.result?.win
  const prompt = prompts[mode][lang]
  const update = (patch: Partial<Draft>) =>
    setDrafts(drafts.map((d, i) => (i === index ? { ...d, ...patch } : d)))
  const edit = (value: string) => update({ answer: value, check: undefined })
  function submit() {
    const attempt = checkExercise(exercise, answer, lang)
    const passed = attempt.result?.win
    setRunId((id) => id + 1)
    update({ check: attempt, misses: passed ? 0 : misses + 1, hint: !passed })
    if (passed && !done(index)) onClear(index)
  }
  const textProps = {
    value: answer,
    'aria-label': prompt,
    autoComplete: 'off',
    autoCapitalize: 'off',
    spellCheck: false,
    autoCorrect: 'off',
  }
  return (
    <div className={reduce ? 'bql reduced' : 'bql'} lang={lang}>
      <nav ref={nav} aria-label={t('missions')}>
        {exercises.map((ex, i) => (
          <button
            type="button"
            key={i}
            data-done={done(i)}
            aria-current={i === index ? 'step' : undefined}
            aria-label={`${i + 1}. ${ex.title[lang]}${done(i) ? '. ' + t('completed') : ''}`}
            onClick={() => select(i)}
          >
            {i + 1}
            {done(i) && <Icon name="check" size={15} />}
          </button>
        ))}
      </nav>
      <div className="bql-lesson" key={index}>
        <div>
          <h3>{exercise.title[lang]}</h3>
          <p>{exercise.task[lang]}</p>
          <LabBoard
            key={check ? runId : 'start'}
            board={exercise.board}
            lang={lang}
            result={feedback?.result}
          />
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            submit()
          }}
        >
          <strong>{prompt}</strong>
          {mode === 'program' ? (
            <textarea
              {...textProps}
              rows={7}
              maxLength={24000}
              dir="ltr"
              placeholder="# Python"
              onChange={(event) => edit(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
                event.preventDefault()
                if (event.ctrlKey || event.metaKey) return submit()
                const el = event.currentTarget
                const line = el.value.slice(0, el.selectionStart).split('\n').pop()!
                const indent = line.match(/^ */)![0] + (line.trimEnd().endsWith(':') ? '    ' : '')
                if (
                  el.value.length - (el.selectionEnd - el.selectionStart) + 1 + indent.length >
                  el.maxLength
                )
                  return
                el.setRangeText('\n' + indent, el.selectionStart, el.selectionEnd, 'end')
                edit(el.value)
              }}
            />
          ) : (
            <div className="bql-code" dir="ltr">
              {before}
              <input
                {...textProps}
                maxLength={256}
                className={'bql-' + mode}
                placeholder="…"
                onChange={(event) => edit(event.currentTarget.value)}
              />
              {after}
            </div>
          )}
          {mode === 'word' && (
            <div className="bql-choices">
              {commands.slice(0, 3).map(([op, code]) => {
                const word = code.slice(6, -2)
                return (
                  <button key={op} type="button" aria-pressed={answer === word} onClick={() => edit(word)}>
                    <code>{word}</code>
                    <small>{label(op, lang)}</small>
                  </button>
                )
              })}
            </div>
          )}
          <div className="bql-actions">
            <button className="action primary" type="submit">
              <Icon name="play" size={20} />
              {t('run')}
            </button>
            {win ? (
              pending >= 0 && (
                <button
                  type="button"
                  className="action"
                  onClick={() => {
                    select(pending)
                    nav.current?.querySelectorAll('button')[pending].focus()
                  }}
                >
                  {t('next')}
                  <Icon name="next" size={20} />
                </button>
              )
            ) : (
              <button
                type="button"
                className="action"
                aria-pressed={draft.hint}
                onClick={() => update({ hint: !draft.hint })}
              >
                <Icon name="hint" size={20} />
                {t('hint')}
              </button>
            )}
          </div>
          <div role="status" aria-atomic="true">
            {feedback && (
              <p className={win ? 'bql-pass' : 'bql-error'}>{win ? t('win') : feedback.message}</p>
            )}
            {!win && draft.hint && <p>{hints[misses > 1 ? 1 : 0][lang]}</p>}
          </div>
          {!win && misses >= 3 && (
            <details>
              <summary>{ru ? 'Один из способов' : 'One way to solve it'}</summary>
              <pre>{before + exercise.example + after}</pre>
            </details>
          )}
          {mode !== 'word' && (
            <details>
              <summary>{ui.info[lang]}</summary>
              <p>{ui.codeIntro[lang]}</p>
              {commands.map(([op, code]) => (
                <div className="bql-command" key={op}>
                  <code>{code}</code>
                  <span>
                    {op === 'if' ? (ru ? 'Если под БИКО кристалл' : 'If on a crystal') : label(op, lang)}
                  </span>
                </div>
              ))}
              <p>
                {ru
                  ? 'После двоеточия начни новую строку с отступом в четыре пробела.'
                  : 'After a colon, start a new line with four spaces.'}
              </p>
            </details>
          )}
        </form>
      </div>
      {pending < 0 ? (
        <Certificate lang={lang} />
      ) : (
        <div className="bql-lock">
          <Icon name="lock" size={18} />
          {ru ? 'Пройди 6 заданий и получи диплом' : 'Finish all 6 challenges to earn a certificate'}
        </div>
      )}
    </div>
  )
}
