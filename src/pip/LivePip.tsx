import { useLayoutEffect, useRef, useState } from 'react'
import { Pip, type Expression } from '../Pip'
import { lipSync } from '../pipVoice'
import { Patch } from './Patches'
import { Icon } from '../Icon'
import { renderer } from './renderer'
import { effects } from './fx'
import { animate, byFace, clamp, duration, type Act, type Pose } from './motion'
import './actor.css'

export type PerformanceCue = { act: Act; beat: number; aim?: number }
export type ActorProps = {
  color: number
  crest: number
  charm?: number
  mood?: number
  reduce: boolean
  large?: boolean
  suspended?: boolean
  look?: number
  action?: PerformanceCue
  face?: Expression
  beat?: number
  guest?: 0 | 1 | 2
  kind?: number
  growth?: number
}
const idle: Act[][] = [
  ['peek', 'laugh', 'wave', 'listen'],
  ['launch', 'wave', 'nod', 'dance'],
  ['listen', 'surprise', 'scan', 'nod'],
  ['nod', 'sleep', 'love', 'wave'],
]

// This player owns no rewards or navigation. Its clock can stop completely on
// reduced motion, behind a modal or offscreen without delaying a game action.
function playActor(
  canvas: HTMLCanvasElement,
  particles: HTMLCanvasElement,
  large: boolean,
  props: ActorProps,
) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    depth: true,
    powerPreference: 'low-power',
  })
  if (!gl) return
  const stage = renderer(gl, large)
  const ctx = particles.getContext('2d')
  let options = props,
    face = props.face ?? 'hello',
    act: Act = props.action?.act ?? byFace[face]
  let last = 0,
    age = 0,
    time = 0,
    count = 0,
    quiet = 0,
    nextIdle = 8,
    handle = 0,
    visible = true
  let deadline = 0,
    slow = 0,
    quality = 1
  let eyesX = 0,
    eyesY = 0,
    turn = 0,
    tilt = 0,
    pointerX = 0,
    pointerY = 0,
    pointerUntil = 0
  let pose: Pose | undefined, transition: Pose | undefined
  let presence = props.guest ? 1 : 0,
    hatch = props.guest === 2 ? 1 : 0
  const screen = window.matchMedia('(prefers-reduced-motion: reduce)')
  const stopped = () => options.reduce || screen.matches
  function start(next: Act) {
    transition = pose
    act = next
    age = 0
    quiet = 0
    nextIdle = 8 + ((count * 2.441) % 5)
  }
  function draw() {
    const reduced = stopped(),
      mood = options.mood ?? 0
    const m = animate({
      act: reduced && options.action ? options.action.act : act,
      face,
      age: reduced ? 0 : age,
      time,
      large,
      mood,
      gx: eyesX,
      gy: eyesY,
      speech: lipSync(),
      reduced,
      aim: options.action?.aim,
    })
    m.turn += (turn - eyesX) * 0.3
    m.nod -= (tilt - eyesY) * 0.21
    if (transition && age < 0.14 && !reduced) {
      const amount = 1 - (1 - age / 0.14) ** 2
      const from = transition
      for (const key of Object.keys(m) as (keyof Pose)[]) {
        if (key === 'scan') continue
        let delta = m[key] - from[key]
        if (key === 'yaw') delta = Math.atan2(Math.sin(delta), Math.cos(delta))
        m[key] = from[key] + amount * delta
      }
    } else transition = undefined
    pose = m
    if (reduced) {
      presence = options.guest ? 1 : 0
      hatch = options.guest === 2 ? 1 : 0
    }
    const orb = stage.frame(
      m,
      { color: options.color, crest: options.crest, charm: options.charm ?? 0 },
      presence > 0.001
        ? {
            presence,
            hatch,
            time: reduced ? 0 : time,
            bounce: reduced ? 0 : Math.max(m.burst, m.hearts, m.laugh),
            kind: options.kind,
            growth: options.growth,
          }
        : undefined,
    )
    if (ctx) effects(ctx, m, time, age, large, reduced, options.charm ?? 0, presence, orb)
  }
  function stoppedOrHidden() {
    return !visible || document.hidden || !!options.suspended || gl!.isContextLost()
  }
  function frame(now: number) {
    handle = 0
    if (stoppedOrHidden() || stopped()) return
    handle = requestAnimationFrame(frame)
    const playing = age < duration[act]
    const fps = large ? (playing || pointerUntil > time ? 90 : 60) : playing ? 40 : 24
    if (last && now < deadline - 1) return
    deadline = Math.max(deadline + 1000 / fps, now)
    const dt = last ? Math.min(0.25, (now - last) / 1000) : 0.016
    // In software rendering, protect responsiveness before spending pixels on AA.
    if (large && last) {
      slow = dt > 0.045 ? slow + 1 : Math.max(0, slow - 1)
      if (slow >= 8 && quality > 0.58) {
        slow = 0
        quality *= 0.75
        resize()
      }
    }
    last = now
    time += dt
    presence += ((options.guest ? 1 : 0) - presence) * (1 - Math.exp(-dt * 8))
    if (presence < 0.001 && !options.guest) hatch = 0
    else if (options.guest) hatch = clamp(hatch + dt * (options.guest === 2 ? 1.7 : -3))
    age += dt
    if (!playing) {
      quiet += dt
      if (large && quiet >= nextIdle) {
        const set = idle[options.mood ?? 0] ?? idle[0]
        start(set[count++ % set.length])
      }
    }
    // Eyes arrive before the gimbal. Return attention to the child after the
    // pointer settles. In the HUD, running code always directs Pip towards BIKO.
    const tracking = (face === 'hello' || large) && time < pointerUntil
    const glance = time % 7.8
    const looking = glance > 4.85 && glance < 5.91
    const sharing = presence > 0.9 && !playing && glance > 1.8 && glance < 3.15
    const gx = tracking
      ? pointerX
      : sharing
        ? 0.93
        : large
          ? looking
            ? 0.64 * Math.sin(time * 0.77)
            : 0
          : (options.look ?? 0) * 0.63
    const gy = tracking ? pointerY : sharing ? -0.8 : face === 'watch' ? -0.77 : looking ? 0.29 : 0
    eyesX += (gx - eyesX) * (1 - Math.exp(-dt * 22))
    eyesY += (gy - eyesY) * (1 - Math.exp(-dt * 22))
    turn += (gx - turn) * (1 - Math.exp(-dt * 6))
    tilt += (gy - tilt) * (1 - Math.exp(-dt * 6))
    draw()
  }
  function refresh() {
    cancelAnimationFrame(handle)
    deadline = last = handle = 0
    if (stoppedOrHidden()) return
    if (stopped()) {
      eyesX = eyesY = turn = tilt = 0
      draw()
    } else handle = requestAnimationFrame(frame)
  }
  function pointer(e: PointerEvent) {
    if (stopped() || !visible || options.suspended) return
    const box = canvas.getBoundingClientRect()
    if (!box.width) return
    pointerX = clamp(((e.clientX - box.left) / box.width - 0.5) * (large ? 2.3 : 1.05), -1, 1)
    pointerY = clamp((0.47 - (e.clientY - box.top) / box.height) * (large ? 2.3 : 1.05), -1, 1)
    pointerUntil = time + (e.pointerType === 'touch' ? 1.2 : 2.6)
  }
  function resize() {
    const width = canvas.clientWidth
    if (width > 0) {
      const n = Math.round(
        clamp(
          width * clamp(window.devicePixelRatio || 1, large ? 1.45 : 1.8, 2) * quality,
          large ? 230 : 110,
          large ? 920 : 300,
        ),
      )
      if (canvas.width !== n) {
        canvas.width = canvas.height = n
        particles.width = particles.height = large ? Math.min(n, 612) : n
      }
    }
    refresh()
  }
  const observer = new IntersectionObserver((entries) => {
    const inside = entries[0].isIntersecting
    if (visible !== inside) {
      visible = inside
      refresh()
    }
  })
  observer.observe(canvas)
  const resizer = new ResizeObserver(resize)
  resizer.observe(canvas)
  window.addEventListener('pointermove', pointer, { passive: true })
  window.addEventListener('pointerdown', pointer, { passive: true })
  document.addEventListener('visibilitychange', refresh)
  screen.addEventListener('change', refresh)
  resize()
  return {
    update(p: ActorProps) {
      const previous = options
      options = p
      face = p.face ?? 'hello'
      const cueChanged = p.action?.beat !== previous.action?.beat || p.action?.act !== previous.action?.act
      if (cueChanged || p.face !== previous.face) start(p.action?.act ?? byFace[face])
      else if (!large && p.beat !== previous.beat && face === 'hello') start('nod')
      if (
        cueChanged ||
        p.reduce !== previous.reduce ||
        p.suspended !== previous.suspended ||
        p.face !== previous.face ||
        p.color !== previous.color ||
        p.crest !== previous.crest ||
        p.charm !== previous.charm ||
        p.mood !== previous.mood ||
        p.guest !== previous.guest ||
        p.kind !== previous.kind ||
        p.growth !== previous.growth
      )
        refresh()
    },
    dispose() {
      cancelAnimationFrame(handle)
      screen.removeEventListener('change', refresh)
      window.removeEventListener('pointermove', pointer)
      window.removeEventListener('pointerdown', pointer)
      document.removeEventListener('visibilitychange', refresh)
      observer.disconnect()
      resizer.disconnect()
      stage.close()
    },
  }
}

const sprite: Partial<Record<Act, Expression>> = {
  catch: 'spark',
  five: 'cheer',
  spin: 'spark',
  laugh: 'cheer',
  sneeze: 'think',
  dance: 'cheer',
  peek: 'charge',
  nod: 'encourage',
  surprise: 'scan',
  love: 'cheer',
  launch: 'spark',
  sleep: 'charge',
  listen: 'think',
}

export function LivePip(props: ActorProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const particles = useRef<HTMLCanvasElement>(null)
  const actor = useRef<ReturnType<typeof playActor>>(undefined)
  const latest = useRef(props)
  const [fallback, setFallback] = useState(false)
  const large = !!props.large
  useLayoutEffect(() => {
    latest.current = props
    actor.current?.update(props)
  })
  useLayoutEffect(() => {
    const screen = canvas.current!,
      fx = particles.current!
    function mount() {
      try {
        actor.current = playActor(screen, fx, large, latest.current)
      } catch {
        actor.current = undefined
      }
      setFallback(!actor.current)
    }
    function lost(e: Event) {
      e.preventDefault()
      actor.current?.dispose()
      actor.current = undefined
      setFallback(true)
    }
    mount()
    screen.addEventListener('webglcontextlost', lost)
    screen.addEventListener('webglcontextrestored', mount)
    return () => {
      screen.removeEventListener('webglcontextlost', lost)
      screen.removeEventListener('webglcontextrestored', mount)
      actor.current?.dispose()
      actor.current = undefined
      screen.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [large])
  const face = props.face ?? 'hello'
  const move = props.action?.act ?? byFace[face]
  return (
    <span
      className={'pip livePip pip-' + face + (large ? ' bigPip' : '') + (fallback ? ' flatPip' : '')}
      aria-hidden="true"
      data-action={move}
      data-side={move === 'catch' ? ((props.action?.aim ?? 1) < 0 ? 'left' : 'right') : undefined}
    >
      <canvas ref={particles} className="pipParticles" width={300} height={300} />
      <canvas ref={canvas} className="pipSurface" width={300} height={300} />
      {fallback && (
        <span className={'backupPip act-' + move} key={props.action?.beat}>
          <Pip face={sprite[move] ?? face} color={props.color} crest={props.crest} look={props.look} />
          {move === 'catch' && (
            <span className="backupStar">
              <Icon name="star" size={44} />
            </span>
          )}
        </span>
      )}
      {fallback && !!props.guest && <Patch kind={props.guest === 2 ? 'buddy' : 'egg'} />}
    </span>
  )
}
