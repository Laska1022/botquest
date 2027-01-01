import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Biko, paints } from './Biko'
import { Icon } from './Icon'
import { adapt, campaign, worlds } from './levels'
import type { Lang, Level } from './types'
import { translate, type Key, stories } from './strings'
import { type Profile, total, readProfile, file } from './progress'
import type { LocalSave, SaveIssue } from './localSave'
import { Ship, themes, tones } from './Scene'
import { asset } from './asset'
import { GuardianGate } from './GuardianAtlas'
import { countBits } from './crew'

export function Modal({
  title,
  lang,
  close,
  children,
  customHead = false,
}: {
  title: string
  lang: Lang
  close: () => void
  children: ReactNode
  customHead?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      className={customHead ? 'shipModal' : undefined}
      ref={ref}
      aria-label={customHead ? undefined : title}
      aria-labelledby={customHead ? 'ship-heading' : undefined}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="paper">
        {!customHead && (
          <div className="dialogHead">
            <h2>{title}</h2>
            <button aria-label={translate(lang)('close')} className="closeBtn" onClick={close}>
              <Icon name="close" />
            </button>
          </div>
        )}
        {children}
      </div>
    </dialog>
  )
}
type Props = { lang: Lang; p: Profile }
export function Stars({ n, large = false }: { n: number; large?: boolean }) {
  return (
    <span className={'stars' + (large ? ' big' : '')} aria-label={n + '/3'}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={i > n ? 'empty' : ''}>
          <Icon name="star" size={large ? 72 : 15} />
        </span>
      ))}
    </span>
  )
}
export function WorldMap({
  lang: l,
  p,
  level,
  choose,
  guardian,
  practice = false,
}: { level: Level; choose: (i: number) => void; practice?: boolean; guardian: (w: number) => void } & Props) {
  const [world, set] = useState(level.world - 1)
  const t = translate(l)
  return (
    <>
      <div className="worlds">
        {worlds.map((w, i) => (
          <button
            key={i}
            className={world === i && !practice ? 'selected' : ''}
            onClick={() => (practice ? choose(i + 1) : set(i))}
          >
            <span
              className="worldPic"
              style={{
                backgroundImage: 'url(' + asset(themes[i] + '.webp') + ')',
                filter: 'hue-rotate(' + tones[i] + 'deg)',
              }}
            />
            <strong>{w[l]}</strong>
            <small>
              {practice
                ? adapt(campaign[i * 15], p.mode).concept[l]
                : campaign.slice(i * 15, i * 15 + 15).filter((a) => p.records[a.id]?.stars).length + '/15'}
            </small>
          </button>
        ))}
      </div>
      {!practice && (
        <>
          <h3>
            {world + 1}. {worlds[world][l]}
          </h3>
          <p>{stories[world][l]}</p>
          <GuardianGate world={world + 1} crew={p.crew} lang={l} play={guardian} />
          <div className="missions">
            {campaign.slice(world * 15, world * 15 + 15).map((a, i) => {
              const locked = i > 0 && !p.records[world + 1 + '-' + i]?.stars
              return (
                <button
                  key={a.id}
                  aria-label={t('goal') + ' ' + (i + 1) + ' ' + a.title[l]}
                  disabled={locked}
                  title={locked ? t('unlock') : a.title[l]}
                  className={a.id === level.id ? 'active' : ''}
                  onClick={() => choose(world * 15 + i)}
                >
                  {locked ? <Icon name="lock" size={18} /> : i + 1}
                  <Stars n={p.records[a.id]?.stars || 0} />
                </button>
              )
            })}
          </div>
        </>
      )}
    </>
  )
}
export function Wardrobe({ lang: l, p, patch }: Props & { patch: (changes: Partial<Profile>) => void }) {
  const t = translate(l),
    { done, stars, gems } = total(p)
  return (
    <>
      <div className="row">
        <div className="portrait">
          <Biko mood="happy" paint={p.paint} hat={p.hat} />
        </div>
        <div>
          <h3>{t('paint')}</h3>
          <div className="row">
            {paints.map((c, i) => (
              <button
                key={c}
                aria-label={t('paint') + ' ' + (i + 1)}
                className="swatch"
                style={{ backgroundColor: c }}
                disabled={done < i * 2}
                onClick={() => patch({ paint: i })}
              >
                {done < i * 2 ? (
                  <>
                    <Icon name="lock" size={16} />
                    {i * 2}
                  </>
                ) : i === p.paint ? (
                  <Icon name="check" />
                ) : (
                  ''
                )}
              </button>
            ))}
          </div>
          <h3>{t('hat')}</h3>
          <div className="row">
            {(['blank', 'crown', 'cap'] as const).map((h, i) => (
              <button
                key={i}
                disabled={done < i * 3}
                className={'action ' + (i === p.hat ? 'primary' : '')}
                onClick={() => patch({ hat: i })}
              >
                {t(h)}
                {done < i * 3 && (
                  <>
                    <Icon name="lock" size={15} />
                    {i * 3}
                  </>
                )}
              </button>
            ))}
          </div>
          <small>{t('connect')}</small>
        </div>
      </div>
      <h3>
        {t('ship')} · {done}/150
      </h3>
      <progress value={done} max={150} />
      <h3>{t('badges')}</h3>
      <div className="row">
        {(['first', 'collector', 'ace', 'home'] as const).map((k, i) => (
          <span className="badge" key={k}>
            <Icon
              name={
                [done, gems, stars >= 15, p.records['10-15']?.stars][i]
                  ? ['cup', 'crystal', 'star', 'flag'][i]
                  : 'lock'
              }
            />
            {t(k)}
          </span>
        ))}
      </div>
    </>
  )
}
export function PilotWarning({
  lang,
  p,
  slot,
  source,
  issue,
  reload,
}: Props & { slot: number; source: LocalSave<Profile>; issue: SaveIssue; reload: () => void }) {
  const t = translate(lang)
  const original = source.original
  return (
    <>
      <p>{t(issue)}</p>
      <div className="row">
        <button className="action" onClick={() => file('pilot-' + (slot + 1) + '.json', JSON.stringify(p))}>
          {t('export')}
        </button>
        {issue === 'conflict' ? (
          <button
            className="action"
            onClick={() => {
              if (confirm(t('discard'))) reload()
            }}
          >
            {t('reloadPilot')}
          </button>
        ) : (
          original != null && (
            <>
              <button className="action" onClick={() => file('original-pilot.json', original)}>
                {t('original')}
              </button>
              <button className="action" onClick={() => void source.write(p, true)}>
                {t('keepRecovered')}
              </button>
            </>
          )
        )}
      </div>
    </>
  )
}

export function Report({
  lang: l,
  p,
  slot,
  previous,
  restore,
}: Props & {
  slot: number
  previous: string | null
  restore: (p: Profile) => Promise<SaveIssue | undefined>
}) {
  const t = translate(l),
    { done } = total(p)
  const [status, set] = useState<Key>()
  const rows = Object.values(p.records)
  function sum(k: 'hints' | 'attempts', w?: number) {
    return rows.filter((r) => !w || r.world === w).reduce((n, r) => n + r[k], 0)
  }
  const topics = worlds.map((w, i) => {
    const items = campaign.slice(i * 15, i * 15 + 15)
    const complete = items.filter((a) => p.records[a.id]?.stars)
    const n = sum('attempts', i + 1),
      help = sum('hints', i + 1)
    return {
      title: w[l],
      n,
      help,
      complete,
      score: help + n - complete.length,
      next:
        items.find((a) => !p.records[a.id]?.stars) ??
        items.find((a) => p.records[a.id]?.stars < 3) ??
        items[14],
    }
  })
  const focus = topics
    .filter((a) => a.n > 0 && a.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
  return (
    <section className="report">
      <h3>
        {t('player')} {slot + 1} · {t(p.mode)}
      </h3>
      <p>
        {t('completed')} {done}/150 · {t('time')} {Math.round(p.seconds / 6) / 10}
      </p>
      <p>
        {t('atlas')} {countBits(p.crew.guardians)}/10 · {t('team')} {countBits(p.crew.team)}/5 · Python{' '}
        {countBits(p.crew.lab)}/12
      </p>
      <table>
        <thead>
          <tr>
            {(['concept', 'missions', 'attempts', 'hints'] as const).map((k) => (
              <th key={k}>{t(k)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {topics.map((a, i) => (
            <tr key={i}>
              <td>
                {a.title}
                <small>
                  {Array.from(
                    new Set(
                      campaign
                        .slice(15 * i, 15 * i + 15)
                        .filter((v) => p.records[v.id]?.attempts)
                        .map((v) => adapt(v, p.mode).concept[l]),
                    ),
                  ).join(', ')}
                </small>
              </td>
              <td>{a.complete.length}/15</td>
              <td>{a.n}</td>
              <td>{a.help}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {t('attempts')} {sum('attempts')} · {t('hints')} {sum('hints')}
      </p>
      <h3>{t('recommend')}</h3>
      {(focus.length ? focus : [topics.find((a) => a.complete.length < 15) ?? topics[9]]).map((a) => (
        <p key={a.title}>
          {a.next.id} · {a.next.title[l]} — {adapt(a.next, p.mode).concept[l]}
        </p>
      ))}
      <details>
        <summary>{t('completed')}</summary>
        <p>{topics.flatMap((a) => a.complete.map((b) => b.title[l])).join(' · ') || '0'}</p>
      </details>
      <div className="row">
        <button className="action" onClick={() => window.print()}>
          {t('print')}
        </button>
        <button className="action" onClick={() => file('pilot-' + (slot + 1) + '.json', JSON.stringify(p))}>
          {t('export')}
        </button>
        {previous !== null && (
          <button className="action" onClick={() => file('previous-pilot-' + (slot + 1) + '.json', previous)}>
            {t('previous')}
          </button>
        )}
        <label className="action import">
          {t('import')}
          <input
            type="file"
            accept=".json"
            onChange={async (e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (!f) return
              try {
                if (f.size > 4000000) throw Error()
                const data = readProfile(await f.text())
                if (!e.target.isConnected) return
                const incoming = total(data)
                const summary = [
                  t('player') + ' ' + (slot + 1) + ' · ' + t(data.mode),
                  t('completed') + ' ' + incoming.done + '/150 · ' + t('stars') + ' ' + incoming.stars,
                  t('confirm'),
                ]
                if (confirm(summary.join('\n'))) set((await restore(data)) ?? 'saved')
              } catch {
                set('bad')
              }
            }}
          />
        </label>
      </div>
      {status && <p role="status">{t(status)}</p>}
      <small>{t('personal')}</small>
    </section>
  )
}
export function StoryArt({ world, fly = false }: { world: number; fly?: boolean }) {
  return (
    <div className="storyArt" style={{ backgroundImage: 'url(' + asset(themes[world - 1] + '.webp') + ')' }}>
      <Ship flying={fly} />
      {!fly && <Biko dir={1} mood="surprise" />}
    </div>
  )
}
