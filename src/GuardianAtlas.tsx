import { useState } from 'react'
import { guardians } from './guardians'
import { countBits, type Crew } from './crew'
import { GuardianFace } from './GuardianFace'
import { worlds } from './levels'
import { themes } from './Scene'
import { asset } from './asset'
import { Icon } from './Icon'
import { translate } from './strings'
import type { Lang } from './types'
import './guardians.css'

type Props = { world: number; crew: Crew; lang: Lang; play: (world: number) => void }
export function GuardianGate({ world, crew, lang, play }: Props) {
  const got = !!(crew.guardians & (1 << (world - 1)))
  const t = translate(lang)
  return (
    <button className="guardianGate" onClick={() => play(world)}>
      <GuardianFace world={world} happy={got} />
      <span>
        {t('guardian')} · {guardians[world - 1].name[lang]}
        <small>{got ? t('badge') + ' ✓' : guardians[world - 1].task[lang]}</small>
      </span>
      <Icon name={got ? 'cup' : 'next'} />
    </button>
  )
}

export function GuardianAtlas({
  lang,
  crew,
  world,
  play,
  change,
}: Props & { change: (patch: Partial<Crew>) => void }) {
  const [chosen, pick] = useState(world)
  const q = guardians[chosen - 1]
  const got = !!(crew.guardians & (1 << (chosen - 1)))
  const following = crew.buddy === chosen
  const ru = lang === 'ru'
  const n = countBits(crew.guardians)
  return (
    <section className="guardianAtlas">
      <div className="guardianHeading">
        <strong>
          {n === 10
            ? ru
              ? 'Все миры спасены!'
              : 'All worlds saved!'
            : ru
              ? 'Выбери стража и помоги ему'
              : 'Choose a guardian to help'}
        </strong>
        <span>
          <Icon name="cup" size={20} />
          {n}/10
        </span>
      </div>
      <div className="guardianTrail">
        <svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden>
          <path
            d="M100 52Q190 8 300 52T500 52T700 52T900 52Q1030 100 900 148Q810 192 700 148T500 148T300 148T100 148"
            fill="none"
            stroke="#a5eaff"
            strokeWidth="4"
            strokeDasharray="8 12"
            opacity=".85"
          />
        </svg>
        {guardians.map((g, i) => {
          const won = !!(crew.guardians & (1 << i))
          return (
            <button
              key={i}
              aria-pressed={chosen === i + 1}
              className={won ? 'collected' : ''}
              aria-label={i + 1 + ' · ' + g.name[lang] + (won ? ' ✓' : '')}
              onClick={() => pick(i + 1)}
            >
              <GuardianFace world={i + 1} happy={won} />
              <span>{won ? <Icon name="check" size={15} /> : i + 1}</span>
            </button>
          )
        })}
      </div>
      <div className="guardianBrief" aria-live="polite">
        <div
          className="guardianSpot"
          style={{ backgroundImage: 'url(' + asset(themes[chosen - 1] + '.webp') + ')' }}
        >
          <div key={chosen}>
            <GuardianFace world={chosen} happy={got} />
          </div>
          <strong>{q.name[lang]}</strong>
        </div>
        <div className="guardianSpeech">
          <small>
            {chosen} · {worlds[chosen - 1][lang]} · {q.skill[lang]}
          </small>
          <h3>{q.task[lang]}</h3>
          <p>{got ? q.rescued[lang] : q.story[lang]}</p>
          <div className="row">
            <button className="action primary guardianStart" onClick={() => play(chosen)}>
              <Icon name="play" size={19} />
              {got ? translate(lang)('retry') : ru ? 'Помочь' : 'Help'} · {q.name[lang]}
            </button>
            {got && (
              <button
                className="action"
                aria-pressed={following}
                onClick={() => change({ buddy: following ? 0 : chosen })}
              >
                <Icon name={following ? 'check' : 'star'} size={19} />
                {following ? (ru ? 'Оставить дома' : 'Send home') : ru ? 'Взять с собой' : 'Bring along'}
              </button>
            )}
          </div>
        </div>
      </div>
      <p>
        {ru
          ? 'Подсказки бесплатны. Собирай значки и бери стража в полёт!'
          : 'Hints are free. Collect a badge and take its guardian on your next mission!'}
      </p>
    </section>
  )
}
export function GuardianWin({
  world,
  crew,
  lang,
  change,
}: {
  world: number
  crew: Crew
  lang: Lang
  change: (patch: Partial<Crew>) => void
}) {
  const q = guardians[world - 1]
  const ru = lang === 'ru'
  return (
    <div className="guardianWin">
      <div className="guardianMedal">
        <GuardianFace world={world} happy />
      </div>
      <h3>
        {q.name[lang]} · {countBits(crew.guardians)}/10
      </h3>
      <p>{q.rescued[lang]}</p>
      <button
        className="action"
        aria-pressed={crew.buddy === world}
        onClick={() => change({ buddy: crew.buddy === world ? 0 : world })}
      >
        <Icon name={crew.buddy === world ? 'check' : 'star'} size={18} />
        {crew.buddy === world ? (ru ? 'В команде' : 'On your crew') : ru ? 'Взять с собой' : 'Bring along'}
      </button>
    </div>
  )
}
