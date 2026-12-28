import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from '../Icon'
import { Biko } from '../Biko'
import { asset } from '../asset'
import { countBits } from '../crew'
import { LivePip } from '../pip/LivePip'
import { Patch } from '../pip/Patches'
import { playNames } from '../pip/conversations'
import { hush } from '../pipVoice'
import { duration, type Trick } from '../pip/motion'
import { steps, labels, checked, has, usePanelStart, type PortProps } from './shared'
import { arrows, directions, type Direction, travel } from './route'
import { extras, lessons, teach, parties, recipes, bins, belt, bugs, broken } from './logic'
import { races } from './worlds'
import { Badge, Confetti } from './Art'
import { Voyage } from './Voyage'
import { growth } from './save'
export function Arcade(props: PortProps) {
  const { lang, t, v } = props
  const [id, pick] = useState(-1)
  usePanelStart(id)
  const game = { ...props, id, leave: () => pick(-1), next: () => pick((id + 1) % 8) }
  if (id >= 0 && id < 4) return <Voyage {...game} key={id} arcade />
  if (id === 4) return <Dance {...game} />
  if (id >= 5) return <Lab {...game} key={id} />
  return (
    <div className="skyList arcadeList">
      <h3>
        {t('Choose a game', 'Выбери игру')} · {countBits(v.arcade)}/8
      </h3>
      <div className="skyTiles">
        {[...races, ...extras].map(({ title, icon }, i) => (
          <button key={i} aria-label={title[lang]} onClick={() => pick(i)}>
            <Badge icon={icon} />
            {title[lang]}
            {has(v.arcade, i) && (
              <i>
                <Icon name="check" size={17} />
              </i>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
type Game = PortProps & { id: number; leave: () => void; next: () => void }
const danceMoves: Trick[] = ['five', 'spin', 'dance', 'peek']
function Dance({ t, lang, crew, v, save, reduce, say, next, leave }: Game) {
  const [score, compose] = useState<Trick[]>([])
  const [i, step] = useState(-1)
  const [beat, animate] = useState(0)
  const started = i >= 0 && i < score.length,
    done = !!score.length && i === score.length
  const current = score[i]
  const small = reduce || window.matchMedia('(prefers-reduced-motion:reduce)').matches
  useEffect(() => {
    if (!started) return
    const h = window.setTimeout(() => step((n) => n + 1), small ? 840 : duration[current] * 1000)
    return () => clearTimeout(h)
  }, [started, current, small, i])
  useLayoutEffect(() => {
    if (done && !has(v.arcade, 4)) save({ arcade: checked(v.arcade, 4) })
  }, [done, save, v])
  useEffect(() => () => hush(), [])
  const friend = crew.friend
  const kind = Math.max(0, v.partner - 1)
  function edit(moves: Trick[]) {
    step(-1)
    compose(moves)
  }
  return (
    <div className="skySplit">
      <div className="nursery">
        <div className="loftStage" style={{ backgroundImage: 'url(' + asset('observatory.webp') + ')' }}>
          <div className="loftActor">
            <LivePip
              large
              action={{ act: current ?? (done ? 'love' : 'wave'), beat: beat * 10 + i }}
              reduce={reduce}
              color={crew.color}
              crest={crew.crest}
              mood={friend.mood}
              charm={friend.charm}
              guest={v.partner ? 2 : 0}
              kind={kind}
              growth={growth(v, kind)}
            />
          </div>
          {done && <Confetti />}
        </div>
        <p role="status">
          {started
            ? playNames[current][lang]
            : done
              ? t('Standing ovation!', 'Браво! Бис!')
              : t(
                  'Choose 3 to 6 moves. I’ll dance them in order!',
                  'Выбери от 3 до 6 движений. Я станцую их по порядку!',
                )}
        </p>
      </div>
      <div className="tripDeck">
        <h3>{extras[0].title[lang]}</h3>
        <div className="danceButtons">
          {danceMoves.map((a) => (
            <button key={a} disabled={started || score.length === 6} onClick={() => edit([...score, a])}>
              <Patch kind={a} />
              {playNames[a][lang]}
            </button>
          ))}
        </div>
        <div className="danceScore">
          {steps(6).map((k) => (
            <button
              key={k}
              className={i === k ? 'active' : ''}
              disabled={started || !score[k]}
              onClick={() => edit(score.filter((_, j) => j !== k))}
              aria-label={
                score[k]
                  ? t('Remove ', 'Удалить ') + playNames[score[k]][lang] + ' ' + (k + 1)
                  : String(k + 1)
              }
            >
              {score[k] ? <Patch kind={score[k]} /> : k + 1}
            </button>
          ))}
        </div>
        <div className="skyLine">
          <button
            className="skyBack"
            aria-label={t('Start over', 'Начать заново')}
            disabled={started || !score.length}
            onClick={() => edit([])}
          >
            <Icon name="reset" />
          </button>
          <button
            className="skyAction strong"
            disabled={score.length < 3}
            onClick={() => {
              if (started) {
                hush()
                step(-1)
              } else {
                animate((n) => n + 1)
                step(0)
                say('dance')
              }
            }}
          >
            {started ? t('Stop', 'Стоп') : t('Perform', 'Выступить')}
          </button>
        </div>
        <div className="skyLine">
          <button className="skyQuiet" onClick={leave}>
            {t('All games', 'Все игры')}
          </button>
          {done && (
            <button className="skyQuiet" onClick={next}>
              {t('Next game', 'Дальше')}
              <Icon name="next" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export function Festival(props: PortProps) {
  const { v, t, lang, save } = props
  const [id, pick] = useState(-1)
  usePanelStart(id)
  if (id >= 0)
    return <Lab key={id} {...props} id={8 + id} leave={() => pick(-1)} next={() => pick((id + 1) % 4)} />
  return (
    <div className="skyList partyList">
      <h3>{t('A holiday whenever you like!', 'Праздник в любое время!')}</h3>
      <p>{t('Finish a pattern to decorate your island.', 'Закончи узор и укрась остров.')}</p>
      <div className="skyTiles">
        {parties.map(({ icon, title }, i) => (
          <button key={i} aria-label={title[lang]} onClick={() => pick(i)}>
            <Badge icon={icon} />
            {title[lang]}
            {has(v.festival, i) && (
              <i>
                <Icon name="check" size={17} />
              </i>
            )}
          </button>
        ))}
      </div>
      {v.festival > 0 && (
        <div className="skyLine seasonal">
          <button className="skyAction" aria-pressed={v.season === 0} onClick={() => save({ season: 0 })}>
            {t('Clear sky', 'Ясно')}
          </button>
          {parties.map(
            ({ icon, title }, i) =>
              has(v.festival, i) && (
                <button
                  key={i}
                  className="skyAction"
                  aria-label={title[lang] + t(' sky', ' на острове')}
                  aria-pressed={v.season === i + 1}
                  onClick={() => save({ season: i + 1 })}
                >
                  <Badge icon={icon} />
                </button>
              ),
          )}
        </div>
      )}
    </div>
  )
}

function Lab({ v, t, id, lang, save, leave, next, home, say }: Game) {
  const event = parties[id - 8]
  const [round, advance] = useState(0)
  const [at, step] = useState(0)
  const [wrong, again] = useState(false)
  const [won, win] = useState(false)
  const recipe = recipes[round],
    bug = bugs[round]
  const title = event ? event.title[lang] : extras[id - 4].title[lang]
  const task = event
    ? event.task[lang]
    : id === 5
      ? t('Make each order from left to right.', 'Готовь заказ слева направо.')
      : id === 6
        ? t('Sort the first item into the matching box.', 'Разложи предметы по коробкам. Начни слева.')
        : t('Spot the one different block in the bottom program.', 'Найди неверный блок в нижней строке.')
  const art = event
    ? event.art
    : id === 5
      ? ['candy', 'drop', 'star']
      : id === 6
        ? ['bolt', 'leaf', 'mirror']
        : ['bug', 'sun', 'key']
  const sample = event ? event.pattern : id === 5 ? recipe : id === 6 ? belt : bug.pattern
  const cursor = event ? sample.length - 3 + at : at
  const show = id === 6 ? sample.slice(at, at + 4) : sample
  const total = event ? 3 : id === 6 ? belt.length : 3
  const page = event || id === 6 ? at : round
  const hint = event
    ? t('Look at the pattern before the gap.', 'Взгляни на узор перед пропуском.')
    : id === 5
      ? t('Find the next ingredient with a blue border.', 'Нужный продукт в синей рамке.')
      : id === 6
        ? t('Which box shows the same picture?', 'На какой коробке есть такой рисунок?')
        : t('Compare the two rows one column at a time.', 'Сравни верх и низ по одному столбцу.')
  function tryIt(i: number) {
    const right = id === 6 ? bins[sample[at]] : id === 7 ? bug.index : sample[cursor]
    if (i !== right) {
      again(true)
      return
    }
    again(false)
    if (id === 5 && at < recipe.length - 1) {
      step(at + 1)
      return
    }
    if (page === total - 1) {
      win(true)
      say('bravo')
      save(
        event ? { festival: checked(v.festival, id - 8), season: id - 7 } : { arcade: checked(v.arcade, id) },
      )
    } else if (id === 5 || id === 7) {
      step(0)
      advance(round + 1)
    } else step(at + 1)
  }
  return (
    <div className="skyList logicGame">
      <div className="skyLine">
        <button className="skyBack" aria-label={t('Back', 'Назад')} onClick={leave}>
          <Icon name="back" />
        </button>
        <h3>{title}</h3>
        <b>
          {won ? total : page + 1}/{total}
        </b>
      </div>
      {won ? (
        <div className="tripAward">
          <Confetti />
          <Badge icon={event ? event.icon : extras[id - 4].icon} />
          <h3>
            {event ? t('Your island is decorated!', 'Остров украшен!') : t('You did it!', 'Получилось!')}
          </h3>
          <button className="skyAction strong" onClick={event ? home : next}>
            {event ? t('Visit my island', 'На мой остров') : t('Next game', 'Дальше')}
            <Icon name="next" />
          </button>
          {event && (
            <button className="skyAction" onClick={next}>
              {t('Next game', 'Следующая игра')}
              <Icon name="next" />
            </button>
          )}
          <button
            className="skyQuiet"
            onClick={() => {
              advance(0)
              step(0)
              win(false)
            }}
          >
            {t('Play again', 'Ещё раз')}
          </button>
        </div>
      ) : (
        <>
          <p>{task}</p>
          <div className="logicTray" key={page}>
            {show.map((op, i) => (
              <span
                key={i}
                className={
                  id === 7
                    ? ''
                    : i === (id === 6 ? 0 : cursor)
                      ? 'current'
                      : i < (id === 6 ? 0 : cursor)
                        ? 'got'
                        : ''
                }
              >
                {event && i >= cursor ? '?' : <Badge icon={art[op]} />}
              </span>
            ))}
          </div>
          <div className={'logicTray answerRow' + (id === 7 ? ' fixRow' : '')}>
            {id === 6
              ? [0, 1].map((i) => (
                  <button key={i} onClick={() => tryIt(i)} aria-label={t('Box ', 'Коробка ') + (i + 1)}>
                    {art.map((icon, j) => bins[j] === i && <Badge icon={icon} key={j} />)}
                  </button>
                ))
              : (id === 7 ? broken(bug) : steps(3)).map((op, i) => (
                  <button key={i} aria-label={t('Pick ', 'Выбрать ') + (i + 1)} onClick={() => tryIt(i)}>
                    <Badge icon={art[op]} />
                  </button>
                ))}
          </div>
          <p className="gameStatus" role="status">
            {wrong ? hint : t('Take your time.', 'Можно не спешить.')}
          </p>
        </>
      )}
    </div>
  )
}

export function School({ t, lang, v, save, p, say, reduce, selection }: PortProps) {
  const [index, choose] = useState(
    () =>
      selection ??
      Math.max(
        0,
        lessons.findIndex((_, i) => !has(v.students, i)),
      ),
  )
  const q = lessons[index],
    words = labels(t)
  const [answer, pick] = useState<Direction>()
  const [frame, seek] = useState(0)
  const frames = answer === undefined ? travel(q, []) : teach(q, answer)
  const state = frames[Math.min(frame, frames.length - 1)]
  const playing = frame < frames.length - 1
  const announced = useRef(false)
  const won = state.won
  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => seek((i) => i + 1), reduce ? 75 : 360)
    return () => clearTimeout(timer)
  }, [frame, playing, reduce, index])
  useLayoutEffect(() => {
    if (!won || announced.current) return
    announced.current = true
    save({ students: checked(v.students, index) })
    say('thanks')
  }, [won, v, index, say, save])
  function visit(i: number) {
    hush()
    choose(i)
    seek(0)
    pick(undefined)
    announced.current = false
  }
  const turns = directions(q.solution)
  return (
    <div className="skySplit">
      <div className="classroom">
        <div className="skyLine studentList">
          {lessons.map(({ pupil }, i) => (
            <button key={i} aria-pressed={index === i} aria-label={pupil[lang]} onClick={() => visit(i)}>
              <Biko paint={i} face mood={has(v.students, i) ? 'happy' : 'curious'} />
              {has(v.students, i) && <Icon name="check" size={15} />}
            </button>
          ))}
        </div>
        <div className="schoolBoard">
          {[...q.map.join('')].map((c, i) => (
            <span key={i}>
              {c === '#' ? (
                <i className="spaceRock" />
              ) : c === 'G' ? (
                <Badge icon="flag" />
              ) : c === '*' && !state.picked.includes(i) ? (
                <Badge icon="star" />
              ) : c === '!' ? (
                <Badge icon="bolt" />
              ) : null}
            </span>
          ))}
          <div
            className="tripPawn"
            style={{
              left: (100 * (state.bot % 3)) / 3 + '%',
              top: (100 * Math.floor(state.bot / 3)) / 3 + '%',
            }}
          >
            <Biko paint={index} mood={won ? 'celebrate' : state.fault ? 'surprise' : 'curious'} />
          </div>
        </div>
        <p>
          {q.pupil[lang]} · {countBits(v.students)}/5
        </p>
        {won && <Confetti />}
      </div>
      <div className="tripDeck">
        <h3>{won ? t('Thank you, teacher!', 'Спасибо, учитель!') : q.line[lang]}</h3>
        <div className="logicTray schoolProgram">
          {turns.map((d, i) => (
            <span key={i} className={frame === i + 1 ? 'current' : ''}>
              {i === q.hole || (q.double && i === q.hole + 1)
                ? answer === undefined
                  ? '?'
                  : arrows[answer]
                : arrows[d]}
            </span>
          ))}
        </div>
        <p role="status">
          {won
            ? t('Another bot graduated.', 'Ещё один выпускник!')
            : answer !== undefined && !playing
              ? t('Oops! Which arrow would help?', 'Ой! Какая стрелка поможет?')
              : t('Fill the missing step.', 'Заполни пропуск.')}
        </p>
        {won ? (
          <button className="skyAction strong" onClick={() => visit((index + 1) % 5)}>
            {t('Next student', 'Дальше')}
            <Icon name="next" />
          </button>
        ) : (
          <div className="tripArrows">
            {([3, 0, 2, 1, 4] as Direction[]).map((i) => (
              <button
                disabled={playing}
                onClick={() => {
                  pick(i)
                  seek(0)
                }}
                key={i}
                aria-label={words[i]}
              >
                {arrows[i]}
              </button>
            ))}
          </div>
        )}
        <h4>{t('BIKO’s workshop', 'Мастерская БИКО')}</h4>
        <div className="skyLine parts">
          {[
            t('Classic', 'Классика'),
            t('Jets', 'Турбины'),
            t('Wings', 'Крылья'),
            t('Scarf', 'Шарф'),
            t('Skates', 'Ролики'),
          ].map((name, i) => (
            <button
              key={i}
              title={name}
              aria-label={name}
              aria-pressed={v.part === i}
              onClick={() => save({ part: i })}
            >
              <Biko part={i} paint={p.paint} hat={p.hat} />
            </button>
          ))}
        </div>
        <small>
          {
            [
              t('Classic', 'Классика'),
              t('Jets', 'Турбины'),
              t('Wings', 'Крылья'),
              t('Scarf', 'Шарф'),
              t('Skates', 'Ролики'),
            ][v.part]
          }{' '}
          · {t('Worn on missions', 'Для заданий')}
        </small>
      </div>
    </div>
  )
}
