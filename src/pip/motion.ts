import type { Expression } from '../Pip'
export const tricks = ['five', 'spin', 'laugh', 'sneeze', 'peek', 'dance'] as const
export type Trick = (typeof tricks)[number]
export type Act =
  | Trick
  | 'catch'
  | 'wave'
  | 'surprise'
  | 'nod'
  | 'love'
  | 'launch'
  | 'listen'
  | 'sleep'
  | 'scan'
  | 'watch'
  | 'spark'
  | 'encourage'
export const temperaments = ['playful', 'brave', 'curious', 'calm'] as const
export type Temperament = (typeof temperaments)[number]
export const duration: Record<Act, number> = {
  catch: 3.34,
  five: 2.06,
  spin: 2.88,
  laugh: 2.16,
  sneeze: 2.52,
  peek: 3.05,
  dance: 3.84,
  wave: 2.1,
  surprise: 2.25,
  nod: 1.45,
  love: 2.62,
  launch: 1.86,
  listen: 2.86,
  sleep: 4.8,
  scan: 1.75,
  watch: 0.54,
  spark: 1.1,
  encourage: 1.84,
}
export const byFace: Record<Expression, Act> = {
  hello: 'wave',
  cheer: 'dance',
  scan: 'scan',
  think: 'listen',
  watch: 'watch',
  encourage: 'encourage',
  spark: 'spark',
  charge: 'sleep',
}
export const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n))
const ease = (v: number) => v * v * (3 - 2 * v)
const step = (v: number, a: number, b: number) => ease(clamp((v - a) / (b - a)))
const tau = Math.PI * 2
const { sin, cos, exp } = Math
// A soft attack / hold / release pulse. Use a separate follow-through channel for the antenna.
function pulse(time: number, start: number, peak: number, hold: number, end: number) {
  return step(time, start, peak) * (1 - step(time, hold, end))
}
function spring(time: number, freq: number, drag: number) {
  return time < 0 ? 0 : sin(time * freq) * exp(-time * drag)
}

export type MotionInput = {
  aim?: number
  age: number
  time: number
  act: Act
  face: Expression
  mood: number
  gx: number
  gy: number
  speech: number
  reduced: boolean
  large: boolean
}

export function animate(input: MotionInput) {
  const { act, face, age, mood, gx, gy, large, reduced } = input
  const time = reduced ? 0 : input.time
  const energy = [1, 0.96, 0.85, 0.55][mood] ?? 1
  const t = age / duration[act]
  const calm = mood === 3
  const active = age >= 0 && t < 1
  const u = reduced
    ? ((
        { catch: 0.24, spin: 0.83, peek: 0.63, sneeze: 0.64, five: 0.52, launch: 0.46 } as Partial<
          Record<Act, number>
        >
      )[act] ?? 0.44)
    : t
  const hover = sin(time * 1.91) * 0.094 + sin(time * 3.36 + 0.3) * 0.027
  const blinkTime = (time + 0.24 * sin(time * 0.73) + 0.46 * mood) % 9.85
  const blink = Math.max(
    pulse(blinkTime, 2.7, 2.78, 2.82, 2.97),
    pulse(blinkTime, 7.19, 7.28, 7.31, 7.46),
    pulse(blinkTime, 7.51, 7.58, 7.61, 7.73),
  )
  const voice = reduced ? 0 : input.speech
  const smile = face === 'cheer' || face === 'spark'
  const thoughtful = face === 'scan' || face === 'think'
  const tired = face === 'charge'
  const motion = {
    x: sin(time * 1.43 + 0.6) * 0.055 * energy,
    y: hover * energy,
    z: 0,
    pitch: 0,
    yaw: 0,
    roll: Math.sin(time * 2.15) * 0.038 * energy,
    tilt: (calm ? 0.04 : 0.08) * sin(time * 1.22) + gx * -0.042,
    turn: gx * 0.3,
    nod: -gy * 0.21 + sin(time * 2.23) * 0.026 - voice * 0.054,
    stretch: 1,
    whip: sin(time * 3.32 - 0.4) * 0.099,
    flap: sin(time * 13) * 0.105 + cos(time * 1.91) * 0.12,
    thrust: 1 + 0.18 * cos(time * 15) - hover,
    left: 0.062 + 0.058 * sin(2.1 * time - 0.4),
    right: 0.062 + 0.058 * sin(2.1 * time - 1.3),
    reach: 0,
    cover: 0,
    hug: 0,
    palm: 0,
    eyeX: gx * 0.132,
    eyeY: gy * 0.099,
    shutL: tired ? 1 : blink,
    shutR: tired ? 1 : blink,
    laugh: smile ? 0.97 : 0,
    stars: 0,
    shock: thoughtful ? 0.45 : 0,
    puzzle: thoughtful ? 0.65 : 0,
    talk: voice,
    smile: thoughtful ? 0.12 : smile ? 1 : 0.8,
    scan: 3,
    blush: smile ? 1 : 0.84,
    trail: 0,
    flash: 0,
    hearts: 0,
    burst: 0,
    dust: 0,
    orb: 0,
    orbX: 0,
    orbY: 0,
    orbZ: 0,
    orbAngle: 0,
    scoopL: 0,
    scoopR: 0,
  }
  const m = motion
  const beat = (a: number, b: number, c: number, d: number) => pulse(u, a, b, c, d)
  if (active) {
    const hold = beat(0, 0.16, 0.72, 1)
    switch (act) {
      case 'wave': {
        const wave = beat(0, 0.23, 0.71, 0.98)
        m.left = wave * (1.26 + 0.18 * sin(5 * tau * u))
        m.tilt += 0.15 * wave
        m.turn += 0.08 * wave
        m.z += 0.25 * wave
        m.shutL = Math.max(m.shutL, beat(0.24, 0.32, 0.39, 0.5))
        m.palm = 0.56 * wave
        break
      }
      case 'catch': {
        // Three ballistic arcs, with a short catch / compression before each
        // throw. Aim is in stage coordinates. Each catch uses the same wrist
        // position as the mesh, so the prop stays in the palm during the dip.
        const aim = clamp(input.aim ?? 0.9, -1, 1)
        const side = aim < 0 ? -1 : 1
        const arrive = clamp(u / 0.23),
          pass = clamp((u - 0.35) / 0.31),
          send = clamp((u - 0.76) / 0.18)
        const height = (v: number) => 4 * v * (1 - v)
        const first = beat(0.014, 0.19, 0.354, 0.48),
          second = beat(0.43, 0.61, 0.762, 0.91)
        const dip = beat(0.23, 0.287, 0.302, 0.35) + beat(0.66, 0.705, 0.718, 0.76)
        const wrist = -0.29 - 0.32 * dip
        m.orb = beat(0.008, 0.074, 0.894, 0.958)
        m.orbX = aim * (1 - arrive) + 1.27 * side * (arrive - 2 * pass + send * 0.94)
        m.orbY =
          wrist +
          0.91 * (1 - arrive) +
          0.34 * height(arrive) +
          (1.51 + 0.13 * Math.abs(aim)) * height(pass) +
          0.7 * height(send) +
          0.24 * send
        m.orbZ = 1.15 + 2.92 * (1 - arrive) + 0.2 * height(pass) + 4.75 * send
        m.orbAngle = side * (arrive * 0.85 + pass * tau + send * 2.51)
        m.scoopR = side === 1 ? first : second
        m.scoopL = side === 1 ? second : first
        m.left = m.scoopL * (0.46 - 0.32 * dip)
        m.right = m.scoopR * (0.46 - 0.32 * dip)
        // The eyes lead the crossing. A small recoil travels from the wrist
        // through the motor and finally out to the tip of the antenna.
        const focus = beat(0, 0.055, 0.81, 0.965)
        const ahead = clamp(pass + 0.095 * height(pass))
        const impact = spring(u - 0.23, 46, 16) + spring(u - 0.66, 46, 16)
        const reach = side * (first - second)
        m.palm = 0.92 * focus
        m.x += 0.148 * reach
        m.y += 0.095 * height(pass) - 0.16 * dip
        m.roll -= 0.082 * reach
        m.stretch += 0.047 * height(pass) - 0.053 * dip
        m.thrust += 0.29 * dip + 0.17 * height(send)
        m.whip += 0.52 * impact
        m.flap += 0.28 * impact
        m.tilt -= 0.073 * m.orbX * focus
        m.turn = m.turn * (1 - focus) + 0.225 * m.orbX * focus
        m.nod = m.nod * (1 - focus) - 0.145 * m.orbY * focus + 0.09 * dip
        m.eyeX = m.eyeX * (1 - focus) + 0.117 * side * (1 - 2 * ahead) * focus
        m.eyeY = m.eyeY * (1 - focus) + 0.103 * clamp(m.orbY - 0.15, -1, 1) * focus
        m.laugh = beat(0.72, 0.81, 0.9, 1)
        m.shock = 0.62 * beat(0.32, 0.47, 0.56, 0.72)
        m.burst = beat(0.8, 0.87, 0.94, 1)
        break
      }
      case 'five': {
        const prep = beat(0.01, 0.23, 0.29, 0.48)
        const slap = beat(0.26, 0.48, 0.61, 0.93)
        m.z += 1.37 * slap - 0.48 * prep
        m.y += slap * 0.08 - prep * 0.14
        m.roll += 0.16 * prep - 0.21 * slap
        m.right = slap * 1.25
        m.palm = slap
        m.reach = slap
        m.shutR = Math.max(m.shutR, beat(0.41, 0.46, 0.58, 0.72))
        m.whip += 0.5 * spring(u - 0.44, 33, 7)
        m.flash = beat(0.4, 0.48, 0.49, 0.71)
        m.burst = beat(0.43, 0.46, 0.67, 0.93)
        break
      }
      case 'spin': {
        const prep = beat(0.01, 0.18, 0.22, 0.44),
          turn = step(u, 0.21, 0.78),
          fly = beat(0.18, 0.4, 0.56, 0.84)
        m.yaw = tau * turn - 0.48 * prep + 0.19 * spring(u - 0.74, 27, 11)
        m.x += 0.36 * sin(tau * turn)
        m.y += 0.42 * fly - 0.21 * prep + 0.18 * spring(u - 0.75, 29, 10)
        m.stretch += 0.14 * beat(0.21, 0.27, 0.3, 0.47) - 0.1 * prep
        m.tilt += 0.13 * hold
        m.roll += 0.39 * fly
        m.turn -= 0.27 * prep
        m.thrust += 0.67 * fly
        m.left = m.right = 0.65 * hold
        m.whip += 0.54 * spring(u - 0.22, 24, 3) - 0.54 * spring(u - 0.75, 34, 10)
        m.trail = beat(0.21, 0.35, 0.62, 0.87)
        m.laugh = beat(0.58, 0.74, 0.84, 0.98)
        m.stars = beat(0.12, 0.19, 0.28, 0.35)
        break
      }
      case 'laugh': {
        const giggle = Math.abs(sin(u * tau * 3.6)) * hold
        m.laugh = hold
        m.y += giggle * 0.24
        m.nod += giggle * 0.26 - hold * 0.12
        m.stretch += 0.12 * giggle - 0.07 * hold
        m.whip += sin(7.2 * tau * u - 1) * hold * 0.18
        m.roll += sin(2.1 * tau * u) * 0.19 * hold
        m.hug = 0.8 * hold
        m.blush += 0.16 * hold
        m.talk = Math.max(m.talk, giggle)
        m.hearts = hold
        break
      }
      case 'sneeze': {
        const breathe = beat(0.01, 0.28, 0.35, 0.46),
          sneeze = beat(0.34, 0.45, 0.5, 0.71)
        m.y += breathe * 0.16 - sneeze * 0.25 + spring(u - 0.53, 25, 8) * 0.22
        m.z += breathe * 0.12 - sneeze * 0.98
        m.nod += sneeze * 0.48 - breathe * 0.43
        m.whip += spring(u - 0.44, 35, 6) * 0.96
        m.stretch += 0.08 * breathe - 0.13 * sneeze
        m.shock = breathe
        m.shutR = m.shutL = Math.max(blink, beat(0.32, 0.38, 0.58, 0.71))
        m.eyeY += 0.1 * breathe
        m.left = m.right = 0.81 * sneeze
        m.dust = beat(0.39, 0.47, 0.56, 0.9)
        m.puzzle = beat(0.62, 0.69, 0.82, 0.97)
        m.tilt -= m.puzzle * 0.28
        break
      }
      case 'peek': {
        const cover = beat(0, 0.17, 0.57, 0.71),
          peek = beat(0.29, 0.4, 0.46, 0.53),
          reveal = beat(0.55, 0.72, 0.81, 1)
        m.cover = cover
        m.y += -0.29 * cover + 0.3 * reveal
        m.z += 0.46 * reveal
        m.shutL = m.shutR = Math.max(blink, cover)
        m.shutR -= peek
        m.turn += 0.24 * peek
        m.tilt += 0.24 * peek - 0.11 * reveal
        m.right = -peek * 0.56 + reveal * 0.72
        m.left = 0.72 * reveal
        m.shock = reveal
        m.whip += 0.44 * spring(u - 0.63, 35, 6)
        m.burst = beat(0.63, 0.67, 0.81, 0.94)
        break
      }
      case 'dance': {
        const a = sin(tau * 3 * u),
          b = cos(tau * 6 * u),
          h = hold * energy
        m.x += a * 0.47 * h
        m.y -= 0.2 * b * h
        m.roll += a * h * 0.38
        m.yaw += sin(tau * 3 * u + 0.68) * 0.4 * h
        m.tilt -= 0.22 * a * h
        m.stretch -= 0.06 * b * h
        m.left = h * (0.66 + 0.67 * a)
        m.right = h * (0.66 - 0.67 * a)
        m.thrust += h * (0.37 + 0.37 * b)
        m.stars = hold
        m.whip += 0.32 * sin(tau * 6 * u - 0.74) * h
        m.burst = hold
        m.palm = hold
        break
      }
      case 'sleep': {
        m.shutL = m.shutR = Math.max(blink, hold)
        m.nod += 0.188 * hold
        m.hug = hold * 0.57
        m.y -= 0.25 * hold
        m.turn -= hold * 0.15
        break
      }
      case 'love': {
        m.hug = hold
        m.tilt += 0.17 * hold
        m.laugh = hold
        m.hearts = hold
        m.z += 0.41 * hold
        break
      }
      case 'surprise':
      case 'spark':
      case 'launch': {
        const prep = beat(0.01, 0.17, 0.2, 0.32),
          fly = beat(0.17, 0.38, 0.57, 0.85)
        m.whip += 0.53 * spring(u - 0.21, 24, 5)
        m.y += fly * (act === 'launch' ? 0.52 : 0.23) - prep * 0.22
        m.stretch += 0.09 * fly - 0.09 * prep
        m.z += fly * 0.28
        m.left = m.right = 0.78 * fly
        m.thrust += 0.6 * fly
        m.shock = act === 'surprise' ? hold : 0
        m.stars = act === 'surprise' ? 0 : fly
        m.burst = beat(0.25, 0.32, 0.61, 0.87)
        break
      }
      case 'listen':
      case 'scan':
        m.tilt -= 0.21 * hold
        m.puzzle = hold
        m.nod += 0.17 * hold
        m.turn += 0.22 * hold
        m.right = 0.37 * hold
        if (act === 'scan') m.scan = 1.08 - step(u, 0.08, 0.83) * 2.16
        break
      case 'encourage':
      case 'nod':
        m.tilt += 0.19 * beat(0, 0.18, 0.29, 0.67)
        m.nod += 0.21 * sin(u * tau * 2.4) * hold
        m.laugh = beat(0.35, 0.47, 0.72, 0.95)
        m.left = 0.37 * hold
        m.puzzle = beat(0.01, 0.11, 0.22, 0.42)
        m.hearts = beat(0.4, 0.49, 0.68, 0.88)
        break
      case 'watch':
        m.nod += 0.065 * sin(u * Math.PI)
        break
    }
  }
  if (!reduced) {
    // Float the wrists back into idle instead of snapping on the last frame.
    const relax = active ? step(t, 0.91, 1) : 1
    m.left += (0.062 + 0.058 * sin(2.1 * time - 0.4) - m.left) * relax
    m.right += (0.062 + 0.058 * sin(2.1 * time - 1.3) - m.right) * relax
  }
  if (!large) {
    m.z *= 0.44
    m.x *= 0.45
    m.y *= 0.47
    m.left *= 0.81
    m.right *= 0.81
    m.turn *= 0.77
    m.pitch *= 0.6
  }
  if (reduced) {
    m.x =
      m.y =
      m.z =
      m.roll =
      m.pitch =
      m.yaw =
      m.whip =
      m.flap =
      m.tilt =
      m.turn =
      m.nod =
      m.scan =
      m.reach =
      m.cover =
        0
    m.scan = 3
    m.stretch = m.thrust = 1
    m.trail = m.dust = m.burst = m.flash = m.hearts = 0
  }
  return motion
}
export type Pose = ReturnType<typeof animate>

// Leave headroom for the antenna and the upward spring of a launch. Ease the
// camera back only at the edge of the frame. Lights use the same projection.
export function focalLength(p: Pose, large: boolean, guest = 0) {
  const falloff = p.y + 0.2 * p.z + 0.8 * (p.stretch - 1)
  const lift = Math.max(0, falloff - (large ? 0.108 : 0.035))
  // Ease out with the guest's entrance. Leave room for both wingtips at
  // full growth, even at the widest point of a side-to-side dance.
  const focal = large ? 4.67 * (1 - 0.12 * guest) : 4.94
  return focal / (1 + (0.39 * lift * lift) / (0.055 + lift))
}
