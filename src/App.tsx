import { useState, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import type { CSSProperties } from 'react'
import { Biko, type Mood } from './Biko'
import type { Expression } from './Pip'
import { LivePip } from './pip/LivePip'
import { celebrate } from './pip/friend'
import { Heart } from './pip/Patches'
import { advise } from './companionAdvice'
import { Icon } from './Icon'
import { Scene, Ship, themes, tones } from './Scene'
import { Visitor } from './WorldLife'
import { Builder } from './Builder'
import { markAdventure } from './adventure'
import { GuardianGate, GuardianWin } from './GuardianAtlas'
import { guardians } from './guardians'
import { pickWarmup } from './warmup'
import { Editor, label, CommandIcon } from './Editor'
import { commitDraft, startHistory, type History } from './editProgram'
import { tips } from './editorStrings'
import { summary } from './EditorTools'
import { Stars, Modal, WorldMap, Wardrobe, Report, StoryArt, PilotWarning } from './Panels'
import { initial, run, size } from './engine'
import { explainStop, describeTiles } from './engineMessages'
import { guide as lesson, worlds } from './levels'
import { translate, stories, type Key } from './strings'
import { blockCount } from './campaign/guide'
import { get, save, locale, load, openPilot, total, modes, type Profile } from './progress'
import { useSaveIssue } from './localSave'
import { puzzle, coach, type Game } from './play'
import type { Board, Lang, Level, Result } from './types'
import { play, unlockAudio } from './audio'
import { Spaceship, roomNames, type Destination } from './Spaceship'
import { remember, topic, type Crew } from './crew'
import { hush, usePipVoice } from './pipVoice'
import { companionMessages } from './companionMessages'
import { asset } from './asset'
type Panel =
  | 'settings'
  | 'menu'
  | 'map'
  | 'practice'
  | 'build'
  | 'report'
  | 'profiles'
  | 'wardrobe'
  | 'tip'
  | 'win'
  | 'spaceship'
type Playback = {
  result: Result
  index: number
  running: boolean
  paused?: boolean
  demo?: 'watch' | 'demo'
  done?: boolean
}
const key = (p: Profile, l: Level) => p.mode + '-' + l.id
const getCode = (p: Profile, l: Level) => p.programs[key(p, l)] ?? l.starter ?? []
function boot() {
  const id = Number(get('slot'))
  const slot = Number.isInteger(id) && id >= 0 && id <= 3 ? id : 0
  const source = openPilot(slot)
  const player = source.initial
  const level = puzzle('story', player.mode, player.current)
  return { slot, source, player, level, program: getCode(player, level) }
}
export function App() {
  const [start] = useState(boot),
    [slot, setSlot] = useState(start.slot),
    [source, setSource] = useState(start.source),
    [p, setP] = useState(start.player)
  const saveIssue = useSaveIssue(source)
  const [lang, setLang] = useState(locale),
    t = translate(lang)
  const [level, setLevel] = useState(start.level),
    [game, setGame] = useState<Game>('story')
  const [history, setHistory] = useState(() =>
      startHistory(start.program, !!start.player.assisted[key(start.player, start.level)]),
    ),
    [session, setSession] = useState(0)
  const { program: code, assisted } = history.current
  const [pb, setPb] = useState<Playback>()
  const [panel, open] = useState<Panel>(),
    [hint, setHint] = useState(0)
  const [icons, setIcons] = useState(get('icons') === '1'),
    [speed, setSpeed] = useState(1),
    [editing, setEditing] = useState(false)
  const [sound, setSound] = useState(get('sound') !== '0'),
    [clicks, setClicks] = useState(get('clicks') !== '0')
  const [reduce, setReduce] = useState(
    get('reduce') === null ? matchMedia('(prefers-reduced-motion: reduce)').matches : get('reduce') === '1',
  )
  const [companion, setCompanion] = useState(get('companion') !== '0')
  const [speech, setSpeech] = useState(get('speech') !== '0')
  const say = usePipVoice(lang, companion && speech && sound)
  const [shipPage, setShipPage] = useState<Destination>('deck')
  const [atlasWorld, selectAtlas] = useState(1)
  const [voyage, setVoyage] = useState<Board[]>([])
  const [voyageTitle, setVoyageTitle] = useState<string>()
  const [chapter, setChapter] = useState(0)
  const [fromWin, returnToWin] = useState(false)
  const [newPart, foundPart] = useState(false)
  const [checking, setChecking] = useState(false)
  const [earned, earn] = useState(0)
  const lastActive = useRef(0)
  const { id, world, index, solution } = level,
    wi = world - 1
  const main = game === 'story',
    guardian = game === 'guardian',
    warmup = game === 'warmup',
    custom = game === 'custom',
    free = game === 'free',
    challenge = !custom && !free
  const scored = challenge && !guardian && !warmup
  const traveling = custom && voyage.length > 0
  const moreChapters = traveling && chapter + 1 < voyage.length
  const final = main && id === '10-15',
    demo = pb?.demo
  const frame = pb?.result.frames[pb.index],
    s = frame?.state ?? initial(level),
    active = frame?.block
  const running = !!pb?.running,
    finished = !!pb?.done,
    error = finished && !demo && !(free && pb?.result.error === 'goal') && pb?.result.error
  const { stars, gems, done } = total(p)
  const coaching = useMemo(() => coach(level, code), [level, code])
  const canInsert = hint === 4 && !coaching.solved && coaching.partial.length > 0
  const advice = useMemo(
    () => (companion && checking ? advise(level, code, lang) : undefined),
    [checking, companion, level, code, lang],
  )
  const expression: Expression = error
    ? 'encourage'
    : advice
      ? 'scan'
      : hint || editing
        ? 'think'
        : active?.op === 'collect'
          ? 'spark'
          : active?.op === 'charge'
            ? 'charge'
            : running || pb
              ? 'watch'
              : 'hello'
  const mood: Mood =
    panel === 'win'
      ? 'celebrate'
      : error
        ? 'puzzled'
        : active?.op === 'charge'
          ? 'charge'
          : active?.op === 'collect'
            ? 'discover'
            : active?.op === 'if'
              ? 'thinking'
              : finished
                ? 'happy'
                : running
                  ? 'happy'
                  : hint
                    ? 'surprise'
                    : 'curious'
  const ms = Math.round((demo ? 1000 : 600) / speed)
  const objective = level.objective[lang]
  const showCounter =
    level.counterGoal !== undefined ||
    level.allowed.some((op) => op === 'set' || op === 'add' || op === 'sub')
  const dir = t((['north', 'east', 'south', 'west'] as const)[s.dir])
  const stateText =
    t('here') +
    ' ' +
    (s.x + 1) +
    ' / ' +
    (s.y + 1) +
    ', ' +
    dir +
    '. ' +
    t('star') +
    ' ' +
    (level.goal.x + 1) +
    ' / ' +
    (level.goal.y + 1) +
    (showCounter ? '. ' + t('counter') + ' ' + s.counter : '') +
    describeTiles(s.grid, lang)
  const extras = [
    (world === 9 || final) && !guardian && level.collectAll ? t('collect') : '',
    (world === 9 || final) && !guardian && level.activateAll ? t('activate') : '',
    level.required?.length ? t('use') + ' ' + level.required.map((op) => label(op, lang)).join(', ') : '',
    level.maxBlocks ? t('limit') + ' ' + level.maxBlocks : '',
    level.counterGoal !== undefined ? t('counter') + ' = ' + level.counterGoal : '',
  ]
    .filter(Boolean)
    .join(' · ')
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  useLayoutEffect(() => {
    save('slot', String(slot))
  }, [slot])
  // Persist edits and rewards immediately. Batch timer-only changes instead of
  // replacing the whole pilot once per second just because Settings is open.
  const latest = useRef({ source, player: p })
  useLayoutEffect(() => {
    const previous = latest.current.player
    latest.current = { source, player: p }
    if (p === source.initial && !source.missing) return
    if (
      p.seconds !== previous.seconds &&
      p.seconds % 15 !== 0 &&
      (Object.keys(p) as (keyof Profile)[]).every((k) => k === 'seconds' || p[k] === previous[k])
    )
      return
    void source.write(p)
  }, [p, source])
  useEffect(() => {
    const flush = () => {
      const { source, player } = latest.current
      if (document.hidden && player !== source.initial) void source.write(player)
    }
    document.addEventListener('visibilitychange', flush)
    return () => document.removeEventListener('visibilitychange', flush)
  }, [])
  useEffect(() => {
    for (const [k, v] of Object.entries({ sound, clicks, reduce, icons, companion, speech }))
      save(k, v ? '1' : '0')
  }, [sound, clicks, reduce, icons, companion, speech])
  useEffect(() => {
    const use = () => {
      lastActive.current = Date.now()
      if (sound || clicks) unlockAudio()
    }
    const tap = (e: MouseEvent) => {
      if (clicks && (e.target as Element).closest('button:not(:disabled)')) play('tap')
    }
    window.addEventListener('pointerdown', use)
    window.addEventListener('keydown', use)
    window.addEventListener('click', tap)
    const timer = setInterval(() => {
      if (!document.hidden && Date.now() - lastActive.current < 30000)
        setP((p) => ({ ...p, seconds: Math.min(1e8, source.current(p).seconds + 1) }))
    }, 1000)
    return () => {
      clearInterval(timer)
      window.removeEventListener('pointerdown', use)
      window.removeEventListener('keydown', use)
      window.removeEventListener('click', tap)
    }
  }, [sound, clicks, source])
  function patch(changes: Partial<Profile>) {
    setP((p) => ({ ...p, ...changes }))
  }
  function customize(changes: Partial<Crew>) {
    setP((current) => ({ ...current, crew: { ...current.crew, ...changes } }))
  }
  function board(page: Destination = 'deck', destination = world) {
    selectAtlas(destination)
    returnToWin(panel === 'win')
    setShipPage(page)
    open('spaceship')
    if (page === 'deck') say('hello')
    if (page === 'loft') say(p.crew.friend.mission ? 'remember' : 'meet')
    if (page === 'teach') say('teach')
    if (page === 'predict') say('predict')
    if (page === 'review') say('look')
  }
  function leaveShip() {
    hush()
    open(fromWin ? 'win' : undefined)
  }
  function reset() {
    hush()
    setChecking(false)
    setPb(undefined)
    setHint(0)
    open(undefined)
  }
  function loadGame(g: Game, i = p.current, b?: Board, player = p, seed?: number) {
    setVoyage([])
    const l = puzzle(g, player.mode, i, b, seed)
    setP(g === 'story' && i !== player.current ? { ...player, current: i } : player)
    setGame(g)
    setLevel(l)
    setHistory(startHistory(getCode(player, l), g === 'story' && !!player.assisted[key(player, l)]))
    reset()
    setSession((n) => n + 1)
  }
  function selectPilot(i: number) {
    if (i !== slot) void source.write(p)
    const next = openPilot(i)
    setSlot(i)
    setSource(next)
    loadGame('story', next.initial.current, undefined, next.initial)
  }
  function sail(route: Board[], i = 0, title?: string) {
    loadGame('custom', 0, route[i])
    setVoyage(route)
    setChapter(i)
    setVoyageTitle(title)
  }
  function change(next: History) {
    setHistory(next)
    reset()
    if (!main && !guardian) return
    const draftKey = key(p, level)
    const flags = { ...p.assisted }
    if (main && next.current.assisted) flags[draftKey] = true
    else delete flags[draftKey]
    patch({ assisted: flags, programs: { ...p.programs, [draftKey]: next.current.program } })
  }
  function stat(attempts: number, hints: number, value = 0) {
    if (!scored) return
    setP((current) => {
      const r = current.records[id] ?? { attempts: 0, hints: 0, world, stars: 0, gems: 0 }
      const loot = level.grid.join('').split('C').length - s.grid.join('').split('C').length
      return {
        ...current,
        records: {
          ...current.records,
          [id]: {
            ...r,
            attempts: r.attempts + attempts,
            hints: r.hints + hints,
            stars: Math.max(value, r.stars),
            gems: Math.max(r.gems, value ? 1 + loot : 0),
          },
        },
      }
    })
  }
  function complete(trace: Playback) {
    setPb({ ...trace, running: false, done: true })
    if (!trace.demo && main) {
      const solved = trace.result.win
      const first = solved && !p.records[id]?.stars
      foundPart(first)
      setP((current) => {
        const crew = remember(current.crew, topic(code), solved)
        // A replay can improve the score. Keep the last new discovery in Pip's log.
        if (first) crew.friend = celebrate(crew.friend, id, current.records[id]?.attempts > 1)
        return { ...current, crew }
      })
      if (first) say(final ? 'home' : p.records[id]?.attempts > 1 ? 'bravo' : 'win')
    }
    if (trace.demo || !trace.result.win || free) return
    if (traveling) markAdventure(slot, voyageTitle, voyage, chapter + 1)
    if (guardian) {
      customize({ guardians: p.crew.guardians | (1 << wi) })
      say('thanks')
    }
    const count = assisted ? 1 : size(code) <= level.target ? 3 : 2
    if (warmup) say('thanks')
    if (scored) {
      earn(count)
      stat(0, 0, count)
    }
    open('win')
    if (sound) play(main && index === 15 ? 'area' : 'win')
  }
  function advance(trace: Playback, auto: boolean) {
    const i = trace.index + 1
    if (i >= trace.result.frames.length) {
      complete(trace)
      return
    }
    setPb({ ...trace, index: i, running: auto, paused: false })
    const f = trace.result.frames[i]
    if (sound && !f.error) play(f.block.op)
  }
  function execute(auto: boolean) {
    hush()
    setChecking(false)
    if (running && auto) {
      setPb({ ...pb!, running: false, paused: true })
      return
    }
    if (pb && !finished) {
      if (auto) setPb({ ...pb, running: true, paused: false })
      else advance(pb, false)
      return
    }
    setHint(0)
    stat(1, 0)
    const trace = { result: run(level, code), index: -1, running: auto }
    if (finished && auto) setPb(trace)
    else advance(trace, auto)
  }
  // Start timing the next frame before paint so a slow redraw doesn't add a
  // second wait to every instruction in long programs.
  useLayoutEffect(() => {
    if (!pb || panel || finished || pb.paused) return
    const last = pb.index >= pb.result.frames.length - 1
    if (!running && !last) return
    const timer = setTimeout(
      () => {
        if (last) complete(pb)
        else advance(pb, true)
      },
      last ? Math.max(ms, 430) : pb.index < 0 ? 250 : ms,
    )
    return () => clearTimeout(timer)
  }, [pb, panel, ms])
  function showDemo(kind: 'watch' | 'demo') {
    reset()
    const result = run(level, solution)
    // Replay only a verified prefix. A partially filled loop can behave differently.
    if (kind === 'watch')
      result.frames = result.frames.slice(0, Math.max(1, Math.min(5, result.frames.length - 1)))
    setPb({ index: -1, result, running: true, demo: kind })
  }
  function askPip() {
    if (!checking) {
      setHint(0)
      if (finished) setPb(undefined)
      if (sound) play('pip')
      const next = advise(level, code, lang).text
      say(
        next === companionMessages.ready[lang]
          ? 'ready'
          : next === companionMessages.first[lang]
            ? 'first'
            : next === companionMessages.side[lang]
              ? 'turn'
              : 'look',
      )
      stat(0, 1)
    } else hush()
    setChecking(!checking)
  }
  function help(n: number) {
    hush()
    setChecking(false)
    if (n > 0) {
      setPb(undefined)
      stat(0, 1)
    }
    setHint(n)
  }
  function next() {
    if (moreChapters) return sail(voyage, chapter + 1, voyageTitle)
    if (guardian) return board('atlas', (world % 10) + 1)
    if (warmup) return loadGame('story')
    if (main) {
      if (p.current === 149) open('map')
      else {
        const upcoming = puzzle('story', p.mode, p.current + 1)
        loadGame('story', p.current + 1)
        if (!p.records[upcoming.id] && lesson(upcoming, p.mode).kind === 'tutorial' && upcoming.world > 1)
          open('tip')
      }
    } else if (custom) open('build')
    else if (game === 'daily') loadGame('story')
    else loadGame(game, world)
  }
  function button(name: string, action: () => void, desc: Key, cls = 'round', text = false) {
    return (
      <button className={cls} title={t(desc)} aria-label={t(desc)} onClick={action}>
        <Icon name={name} />
        {text && <span>{t(desc)}</span>}
      </button>
    )
  }
  const title = traveling
    ? (voyageTitle
        ? voyageTitle.length > 14
          ? Array.from(voyageTitle).slice(0, 12).join('') + '…'
          : voyageTitle
        : t('adventure')) +
      ' · ' +
      (chapter + 1) +
      '/' +
      voyage.length
    : guardian
      ? t('guardian') + ' · ' + guardians[wi].name[lang]
      : main
        ? t('goal') + ' ' + index
        : t(game)
  const rules = scored && (
    <div className="rules">
      {[
        t('finish'),
        t('solo'),
        lang === 'ru' ? blockCount(level.target) + ' или меньше' : level.target + ' ' + t('blocks'),
      ].map((r, i) => (
        <div key={i}>
          <Stars n={i + 1} />
          {r}
        </div>
      ))}
    </div>
  )
  const feedback = demo
    ? finished
      ? t('try')
      : active
        ? label(active.op, lang) + ' ' + summary(active, lang) + ' · ' + tips[active.op][lang]
        : t(demo)
    : error
      ? explainStop(error, lang, level, pb!.result)
      : finished
        ? t('ready')
        : undefined
  return (
    <main
      className={reduce ? 'reduced' : ''}
      style={{ '--duration': Math.min(450, ms * 0.78) + 'ms' } as CSSProperties}
    >
      <div
        className="backdrop"
        style={{
          backgroundImage: 'url(' + asset(themes[wi] + '.webp') + ')',
          filter: 'hue-rotate(' + tones[wi] + 'deg)',
        }}
      />
      {main && (world === 4 || world === 7) && (
        <div className="showers" aria-hidden>
          {Array.from({ length: 28 }, (_, i) => (
            <i key={i} style={{ left: ((i * 31) % 100) + '%', animationDelay: -(i * 0.14) + 's' }} />
          ))}
        </div>
      )}
      <div
        className={'sparkles ' + (['valley', 'sea', 'caves'].includes(themes[wi]) ? 'water' : '')}
        aria-hidden
      >
        {Array.from({ length: 22 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 47) % 99) + '%',
              top: 22 + ((i * 13) % 76) + '%',
              animationDelay: -i * 0.37 + 's',
            }}
          />
        ))}
      </div>
      <header>
        <button className="brand" onClick={() => open('menu')} aria-label={'BotQuest · ' + t('menu')}>
          <Biko face />
          <span>
            Bot<b>Quest</b>
          </span>
        </button>
        {button('map', () => open('map'), 'map', 'chip map', true)}
        {button('free', () => open('menu'), 'menu', 'chip games', true)}
        <button
          className="chip shipEntry"
          aria-label={t('spaceship')}
          title={t('spaceship') + ' · ' + done + '/150'}
          onClick={() => board()}
        >
          <Ship />
          <span>{t('spaceship')}</span>
        </button>
        <div className="flex" />
        <button aria-label={t('stars') + ' ' + stars} className="coin" onClick={() => open('wardrobe')}>
          <Icon name="star" size={34} />
          {stars}
        </button>
        <button aria-label={t('gems') + ' ' + gems} className="coin" onClick={() => open('wardrobe')}>
          <Icon name="crystal" size={35} />
          {gems}
        </button>
        {button(
          sound || clicks ? 'sound' : 'mute',
          () => {
            const on = !(clicks || sound)
            setSound(on)
            setClicks(on)
          },
          'sound',
          'round volume',
        )}
        {button('gear', () => open('settings'), 'settings')}
      </header>
      <div className="game">
        <section className="stage">
          <div className="mission">
            {companion && (
              <div className="pipPair">
                <button
                  type="button"
                  className="pipButton"
                  aria-expanded={checking}
                  title={t('askPip')}
                  aria-label={t('askPip')}
                  disabled={running || !!demo || editing}
                  onClick={askPip}
                >
                  <LivePip
                    mood={p.crew.friend.mood}
                    charm={p.crew.friend.charm}
                    reduce={reduce}
                    suspended={!!panel}
                    color={p.crew.color}
                    crest={p.crew.crest}
                    face={expression}
                    look={running ? (s.x / (level.grid[0].length - 1 || 1)) * 2 - 1 : 1}
                    beat={code.length}
                  />
                  <span className="pipName">?</span>
                </button>
                <button
                  className="loftLink"
                  aria-label={t('playPip')}
                  title={t('playPip')}
                  onClick={() => board('loft')}
                >
                  <Heart size={20} />
                  <span>{lang === 'ru' ? 'Играть' : 'Play'}</span>
                </button>
              </div>
            )}
            {advice ? (
              <div className="missionText pipTalk" role="status" aria-live="polite">
                <span className="ribbon">{t('pip')}</span>
                <span className="pipAdvice">
                  {advice.op && <CommandIcon op={advice.op} />}
                  {advice.text}
                  <button
                    className="closeBtn"
                    aria-label={t('close')}
                    onClick={() => {
                      hush()
                      setChecking(false)
                    }}
                  >
                    <Icon name="close" size={20} />
                  </button>
                </span>
              </div>
            ) : (
              <button className="missionText" onClick={() => open('tip')}>
                <span className="ribbon">
                  {main ? worlds[wi][lang] + ' · ' : ''}
                  {title}
                </span>
                <span className="objective">
                  <Icon name="star" size={32} />
                  {objective}
                  <Icon name="info" size={21} />
                </span>
                {extras && <small>{extras}</small>}
              </button>
            )}
            {button(
              challenge ? 'hint' : 'book',
              () => (challenge ? help(hint ? 0 : 1) : open(custom ? 'build' : 'tip')),
              challenge ? 'hint' : custom ? 'build' : 'tip',
              'hintBtn',
              true,
            )}
          </div>
          <div className="arena">
            <Scene
              level={level}
              part={p.crew.island.part}
              state={s}
              mood={mood}
              paint={p.paint}
              hat={p.hat}
              buddy={p.crew.buddy}
              pet={p.crew.pet}
              focus={hint ? coaching.focus : advice?.focus}
              walking={running && active?.op === 'move'}
              description={stateText}
            />
            <span className="sr" aria-live="polite">
              {stateText}
            </span>
          </div>
          <div className="below">
            {warmup && !advice && button('map', () => loadGame('story'), 'resumeStory', 'chip', true)}
            {guardian && !advice && (
              <>
                {button(
                  'cup',
                  () => board('atlas'),
                  'atlas',
                  'chip guardianLink',
                  !level.collectAll && !level.activateAll,
                )}
                {(['C', 'S', 'D'] as const).map((tile, i) => {
                  const count = (grid: string[]) => grid.join('').split(tile).length - 1
                  const total = count(level.grid)
                  if (!total) return null
                  const left = count(s.grid)
                  const title = (
                    lang === 'ru' ? ['Кристаллы', 'Кнопки', 'Двери'] : ['Crystals', 'Switches', 'Doors']
                  )[i]
                  return (
                    <span
                      className={'status guardianCount' + (left ? '' : ' finishedGoal')}
                      title={title}
                      key={tile}
                    >
                      <span className="sr">{title}</span>
                      <Icon name={['crystal', 'hand', 'lock'][i]} size={18} />
                      {total - left}/{total}
                    </span>
                  )
                })}
              </>
            )}
            {advice && button('book', () => board('teach'), 'teach', 'status pipLink', true)}
            {advice &&
              !editing &&
              !demo &&
              code.length > 0 &&
              button('practice', () => board('predict'), 'predictStop', 'status pipLink', true)}
            {level.allowed.includes('charge') || level.energy < 15 ? (
              <span className="status">
                <Icon name="bolt" />
                {t('energy')} {s.energy}/{level.energy}
              </span>
            ) : null}
            {showCounter && (
              <span className="status">
                {t('counter')} <b>{s.counter}</b>
              </span>
            )}
            {custom && button('edit', () => open('build'), 'build', 'chip', true)}
          </div>
          {(feedback || hint > 0 || saveIssue) && (
            <div role="status" className="bubble">
              {saveIssue && (
                <PilotWarning
                  lang={lang}
                  p={p}
                  slot={slot}
                  source={source}
                  issue={saveIssue}
                  reload={() => selectPilot(slot)}
                />
              )}
              {hint ? (
                <>
                  <span className="bubbleTitle">
                    <Icon name="hint" />
                    {t('hint')} {hint}/4
                  </span>
                  <span>
                    {coaching.solved && hint >= 3
                      ? companionMessages.ready[lang]
                      : hint === 3 && !coaching.next
                        ? t('checkEnding')
                        : hint === 4 && !canInsert
                          ? t('demoOnly')
                          : level.hints[hint - 1]?.[lang]}
                  </span>
                  {hint === 3 && coaching.next && (
                    <b className="sample">
                      <CommandIcon op={coaching.next.op} />
                      {label(coaching.next.op, lang)} {summary(coaching.next, lang)}
                    </b>
                  )}
                  {canInsert && (
                    <>
                      <div className="row">
                        {coaching.partial.map((b, i) => (
                          <span key={i} className="sample">
                            <CommandIcon op={b.op} />
                            {label(b.op, lang) + ' ' + summary(b, lang)}
                          </span>
                        ))}
                      </div>
                      <small>{t('hintReplace')}</small>
                    </>
                  )}
                  <div className="row">
                    {canInsert && (
                      <button
                        className="action"
                        disabled={editing}
                        onClick={() => change(commitDraft(history, coaching.partial, true))}
                      >
                        {t('part')}
                      </button>
                    )}
                    <button
                      className="action primary"
                      disabled={editing && hint === 4}
                      onClick={() => (hint === 4 ? showDemo('demo') : help(hint + 1))}
                    >
                      {t(hint === 4 ? 'demo' : 'nextHint')}
                      <Icon name="next" size={18} />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {companion && error && <span className="pipVoice">{t('pip')}</span>}
                  {feedback}
                  {error && (
                    <div className="row">
                      {companion && (
                        <button className="action" onClick={askPip}>
                          {t('askAgain')}
                        </button>
                      )}
                      <button className="action" disabled={editing} onClick={() => board('review')}>
                        {t('reviewRun')}
                      </button>
                      {companion && p.crew.practice[topic(code)] >= 2 && (
                        <button className="action" onClick={() => board('teach')}>
                          {t('teach')}
                        </button>
                      )}
                      {main && !editing && p.records[id]?.attempts >= 2 && (
                        <button
                          className="action primary"
                          onClick={() => loadGame('warmup', pickWarmup(level, error, coaching.next?.op))}
                        >
                          {t('warmup')}
                        </button>
                      )}
                    </div>
                  )}
                </>
              )}
              {demo ? (
                <button className="action" onClick={reset}>
                  {t('stop')}
                </button>
              ) : hint || feedback ? (
                button('close', () => (hint ? help(0) : reset()), 'close', 'closeBtn')
              ) : null}
            </div>
          )}
        </section>
        <aside>
          <div className="editWrap">
            {demo === 'watch' && pb ? (
              <div className="lesson">
                <h2>{level.concept[lang]}</h2>
                <p>{level.hints[1][lang]}</p>
                <div className="row">
                  {pb.result.frames.slice(0, pb.index + 1).map(({ block }, i) => (
                    <span className={'sample ' + (i === pb.index ? 'now' : '')} key={i}>
                      <CommandIcon op={block.op} />
                      {label(block.op, lang)} {summary(block, lang)}
                    </span>
                  ))}
                </div>
                {finished && <p>{scored ? lesson(level, p.mode).prompt[lang] : objective}</p>}
              </div>
            ) : (
              <Editor
                history={history}
                demo={demo ? solution : undefined}
                onChange={change}
                mode={p.mode}
                allowed={level.allowed}
                lang={lang}
                active={active}
                locked={running || !!demo}
                iconsOnly={icons}
                onIcons={() => setIcons(!icons)}
                resetKey={session + '-' + (demo || '')}
                onEditing={setEditing}
                suggest={hint >= 3 ? coaching.next?.op : advice?.op}
              />
            )}
          </div>
          <div className="controls">
            <button
              className="go"
              disabled={editing || (!code.length && !demo) || !!(demo && finished)}
              onClick={() => execute(true)}
            >
              <Icon name={running ? 'pause' : 'play'} size={29} />
              {t(running ? 'pause' : pb && !finished ? 'resume' : 'run')}
            </button>
            <button
              className="step"
              disabled={editing || running || (!code.length && !demo) || !!(demo && finished)}
              onClick={() => execute(false)}
              aria-label={t('step')}
            >
              <Icon name="step" />
              <span>{t('step')}</span>
            </button>
            {button('reset', reset, 'reset', 'restart')}
            <button
              aria-label={t('speed') + ' ' + speed + '×'}
              className="speed"
              onClick={() => setSpeed(speed === 4 ? 0.5 : speed * 2)}
            >
              {speed}×
            </button>
          </div>
        </aside>
      </div>
      {panel && (
        <Modal
          key={panel}
          customHead={panel === 'spaceship'}
          lang={lang}
          title={
            panel === 'win' && warmup
              ? t('trained')
              : panel === 'win' && guardian
                ? t('badge')
                : panel === 'win' && traveling && !moreChapters
                  ? t('finishAdventure')
                  : panel === 'win' && final
                    ? t('end')
                    : panel === 'tip'
                      ? level.title[lang]
                      : t(panel)
          }
          close={() => (panel === 'spaceship' ? leaveShip() : open(undefined))}
        >
          {panel === 'spaceship' && (
            <Spaceship
              p={p}
              start={shipPage}
              voiceOn={speech && sound}
              toggleVoice={() => {
                setSpeech(!(speech && sound))
                if (!sound) setSound(true)
              }}
              atlasWorld={atlasWorld}
              playGuardian={(w) => loadGame('guardian', w)}
              lang={lang}
              crew={p.crew}
              companion={companion}
              say={say}
              level={level}
              code={editing || demo ? [] : code}
              change={customize}
              reduce={reduce}
              close={leaveShip}
              go={(where) => {
                hush()
                open(where)
              }}
            />
          )}
          {panel === 'settings' && (
            <>
              <div className="row">
                <h3>{t('language')}</h3>
                {(['en', 'ru'] as Lang[]).map((l) => (
                  <button
                    key={l}
                    lang={l}
                    className={'action ' + (l === lang ? 'primary' : '')}
                    onClick={() => {
                      save('lang', l)
                      setLang(l)
                    }}
                  >
                    {l === 'en' ? 'English' : 'Русский'}
                  </button>
                ))}
              </div>
              <h3>{t('mode')}</h3>
              <div className="row">
                {modes.map((mode, i) => (
                  <button
                    className={'action ' + (mode === p.mode ? 'primary' : '')}
                    key={mode}
                    disabled={warmup && mode !== p.mode}
                    onClick={() => {
                      if (mode === p.mode) return
                      const player = { ...p, mode }
                      if (custom || free) patch({ mode })
                      else
                        loadGame(
                          game,
                          main ? p.current : world,
                          undefined,
                          player,
                          main ? undefined : Number(id.split('-')[2]),
                        )
                    }}
                  >
                    {t(mode)} · {6 + 2 * i}–{7 + 2 * i}
                  </button>
                ))}
              </div>
              <div className="options">
                {(
                  [
                    ['music', sound, setSound],
                    ['ui', clicks, setClicks],
                    ['motion', reduce, setReduce],
                    ['pipSpeech', speech, setSpeech],
                    [
                      'companion',
                      companion,
                      (value: boolean) => {
                        setCompanion(value)
                        setChecking(false)
                      },
                    ],
                  ] as const
                ).map(([k, v, fn]) => (
                  <label key={k}>
                    <input type="checkbox" checked={v} onChange={() => fn(!v)} />
                    {t(k)}
                  </label>
                ))}
              </div>
              <div className="row">
                {button('profile', () => open('profiles'), 'profiles', 'action', true)}
                {button('star', () => open('wardrobe'), 'wardrobe', 'action', true)}
                {button('report', () => open('report'), 'report', 'action', true)}
              </div>
            </>
          )}
          {panel === 'menu' && (
            <div className="modeMenu">
              {button(
                'map',
                () => (main ? open('map') : loadGame('story')),
                main ? 'story' : 'resumeStory',
                'action',
                true,
              )}
              {button('free', () => loadGame('free'), 'free', 'action', true)}
              {button('edit', () => open('build'), 'build', 'action', true)}
              {button('day', () => loadGame('daily'), 'daily', 'action', true)}
              {button('practice', () => open('practice'), 'practice', 'action', true)}
              {button('bug', () => loadGame('debug'), 'debug', 'action', true)}
              {button('cup', () => loadGame('optimize'), 'optimize', 'action', true)}
              {button('book', () => open('tip'), 'tip', 'action', true)}
              {button('bolt', () => board(), 'spaceship', 'action', true)}
              {companion && button('bubble', () => board('loft'), 'playPip', 'action', true)}
              {button('cup', () => board('atlas'), 'atlas', 'action', true)}
              {button('free', () => board('team'), 'team', 'action', true)}
              {companion && button('book', () => board('teach'), 'teach', 'action', true)}
            </div>
          )}
          {panel === 'build' && (
            <Builder profile={slot} lang={lang} onPlay={(b) => loadGame('custom', 0, b)} onAdventure={sail} />
          )}
          {panel === 'report' && (
            <Report
              slot={slot}
              lang={lang}
              p={source.current(p)}
              previous={source.previous}
              restore={async (data) => {
                if (!(await source.write(data, true))) return source.status()
                if (latest.current.source === source) loadGame('story', data.current, undefined, data)
              }}
            />
          )}
          {panel === 'wardrobe' && <Wardrobe lang={lang} p={p} patch={patch} />}
          {panel === 'profiles' && (
            <>
              <h3>{t('choose')}</h3>
              <div className="modeMenu">
                {[0, 1, 2, 3].map((i) => {
                  const player = i === slot ? p : load(i)
                  return (
                    <button
                      className={'action ' + (i === slot ? 'primary' : '')}
                      key={i}
                      onClick={() => (i === slot ? loadGame('story') : selectPilot(i))}
                    >
                      <Biko face paint={player.paint} />
                      {t('player')} {i + 1} · {total(player).done}/150
                    </button>
                  )
                })}
              </div>
              <p>{t('personal')}</p>
            </>
          )}
          {(panel === 'map' || panel === 'practice') && (
            <WorldMap
              lang={lang}
              p={p}
              level={level}
              practice={panel === 'practice'}
              guardian={(w) => board('atlas', w)}
              choose={(i) => loadGame(panel === 'map' ? 'story' : 'practice', i)}
            />
          )}
          {panel === 'tip' && (
            <>
              {main && (
                <>
                  <StoryArt world={world} />
                  <p>{id === '1-1' ? t('intro') : stories[wi][lang]}</p>
                  <Visitor
                    world={world}
                    lang={lang}
                    won={!!(p.crew.trials & (1 << wi))}
                    play={() => board('trials')}
                  />
                </>
              )}
              <h3>{objective}</h3>
              {guardian && <p>{guardians[wi].story[lang]}</p>}
              {extras && <p>{extras}</p>}
              {scored && (
                <>
                  <h3>
                    {lesson(level, p.mode).label[lang]} · {level.concept[lang]}
                  </h3>
                  <p>{level.hints[1][lang]}</p>
                  <p>{lesson(level, p.mode).prompt[lang]}</p>
                </>
              )}
              {(warmup || guardian) && <p>{level.hints[1][lang]}</p>}
              {companion && <p>{t('askTip')}</p>}
              {!warmup && !guardian && <p>{world <= 2 ? t('how') : t('tool')}</p>}
              <div className="row">
                {button('play', () => open(undefined), 'start', 'action primary', true)}
                {challenge && !editing && button('step', () => showDemo('watch'), 'watch', 'action', true)}
              </div>
              {rules && (
                <>
                  <h3>{t('rules')}</h3>
                  {rules}
                </>
              )}
            </>
          )}
          {panel === 'win' && (
            <div className="winner">
              {guardian ? (
                <GuardianWin world={world} crew={p.crew} lang={lang} change={customize} />
              ) : final ? (
                <StoryArt world={world} fly />
              ) : (
                <div className="pipParty">
                  <Biko mood="celebrate" paint={p.paint} hat={p.hat} />
                  {companion && (
                    <LivePip
                      color={p.crew.color}
                      crest={p.crew.crest}
                      reduce={reduce}
                      mood={p.crew.friend.mood}
                      charm={p.crew.friend.charm}
                      action={{ act: (done + wi) % 2 ? 'dance' : 'spin', beat: done }}
                      face="cheer"
                      look={-1}
                    />
                  )}
                </div>
              )}
              {warmup && (
                <p>
                  {lang === 'ru'
                    ? 'Твоя программа ждёт в сюжетном задании.'
                    : 'Your story program is right where you left it.'}
                </p>
              )}
              {scored && (
                <>
                  <Stars n={earned} large />
                  {main && index === 15 && !final && (
                    <>
                      <StoryArt world={world + 1} />
                      <h3>{worlds[world][lang]}</h3>
                      <p>{stories[world][lang]}</p>
                    </>
                  )}
                  {main && index === 15 && (
                    <GuardianGate world={world} crew={p.crew} lang={lang} play={(w) => board('atlas', w)} />
                  )}
                  {main && index === 15 && (
                    <Visitor
                      world={world}
                      lang={lang}
                      won={!!(p.crew.trials & (1 << wi))}
                      play={() => board('trials')}
                    />
                  )}
                  {main && (
                    <button className="winningPart" onClick={() => board()}>
                      <Ship />
                      <span>
                        {newPart ? t('added') : t('partOwned')} · {roomNames[(index - 1) % 3][lang]}
                        <small>
                          {t('spaceship')} · {done}/150
                        </small>
                      </span>
                      <Icon name="next" />
                    </button>
                  )}
                  {game === 'daily' && <p>{t('today')}</p>}
                  {rules}
                </>
              )}
              <div className="row">
                {button('reset', reset, 'retry', 'action', true)}
                {button(
                  'next',
                  next,
                  warmup
                    ? 'resumeStory'
                    : guardian
                      ? 'atlas'
                      : moreChapters
                        ? 'next'
                        : custom
                          ? 'build'
                          : main
                            ? final
                              ? 'map'
                              : 'next'
                            : game === 'daily'
                              ? 'resumeStory'
                              : 'new',
                  'action primary',
                  true,
                )}
                {guardian && button('map', () => loadGame('story'), 'resumeStory', 'action', true)}
              </div>
            </div>
          )}
        </Modal>
      )}
    </main>
  )
}
