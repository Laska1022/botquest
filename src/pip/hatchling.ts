import { identity, joint, scaledJoint, type Matrix } from './geometry'
import { Surface, type Draw } from './model'
import { clamp } from './motion'

export type Guest = {
  presence: number
  hatch: number
  time: number
  bounce: number
  kind?: number
  growth?: number
}
const ink = 0x181637,
  blush = 0xff6489
const palette = [0x38d9c4, 0xfd9b36, 0xff708d, 0xa674ec, 0x4eb2f4, 0xfcce38]
export function hatchling(
  draw: Draw,
  { presence, hatch, time, bounce, kind = 0, growth = 0 }: Guest,
  orb?: Matrix,
) {
  if (presence < 0.002) return
  const { sin, cos } = Math,
    c = palette[kind] ?? palette[0]
  const watch = orb ? clamp(Math.hypot(orb[0], orb[1], orb[2]) * 1.6) : 0
  const lookUp = orb ? clamp((orb[13] + 0.77) * 0.45) * watch : 0
  const wobble = 0.06 * sin(time * 2 + kind) + 0.2 * bounce * sin(time * 13)
  const root = scaledJoint(
    joint(
      identity,
      0.99,
      -0.77 + sin(time * 2.1) * 0.067 + bounce * 0.31,
      0.4,
      -0.025 - 0.08 * bounce - 0.34 * lookUp,
      -0.195 + 0.14 * cos(time * 1.39) + (orb ? 0.21 * clamp(orb[12] - 0.99, -1, 1) * watch : 0),
      wobble,
    ),
    presence,
  )
  if (hatch < 0.998) {
    const egg = scaledJoint(joint(root, 0, 0, 0, 0, 3.7 * hatch, 0), 1 - hatch)
    draw('round', egg, 0.604, 0.849, 0.61, c)
    draw('round', joint(egg, 0, -0.179, 0), 0.624, 0.666, 0.629, c)
    draw('collar', joint(egg, 0, -0.12, 0), 0.624, 0.079, 0.635, 0xffbe21, Surface.Alloy)
    for (let i = 0; i < 8; i++) {
      const ring = joint(egg, 0, 0, 0, 0, (Math.PI * i) / 4)
      draw('pearl', joint(ring, 0, 0.36, 0.537, -0.35), 0.088, 0.101, 0.046, 0xa3ffef, Surface.Lit)
      draw('pearl', joint(ring, 0.186, -0.47, 0.533, 0.42), 0.078, 0.084, 0.033, 0x228bab)
    }
    draw('round', joint(egg, 0, -0.121, 0.624), 0.253, 0.253, 0.057, 0x802c26, Surface.Alloy)
    draw('star', joint(egg, 0, -0.114, 0.676), 0.233, 0.233, 0.083, 0xffc342, Surface.Lit)
  }
  if (hatch < 0.002) return
  const baby = scaledJoint(
    joint(root, 0, 0, 0, 0, -(1 - hatch) * Math.PI * 2, 0),
    hatch * (1 + 0.18 * growth),
  )
  const blink = 1 - clamp((0.089 - Math.abs(((time + 0.31) % 4.1) - 0.75)) / 0.075)
  const earLength = [0.36, 0.22, 0.4, 0.255, 0.29, 0.18][kind]
  const accent = [0xff9ede, 0xffe384, 0xffc034, 0xaff8ff, 0x81fcff, 0xf57754][kind]
  draw('pearl', baby, 0.73, 0.674, 0.627, c)
  draw('round', joint(baby, 0, -0.136, 0.271), 0.625, 0.545, 0.414, 0xfff0cf)
  for (const s of [-1, 1]) {
    const ear = joint(
      baby,
      s * 0.415,
      0.417,
      -0.098,
      -0.22,
      0,
      -s * ([0.607, 0.8, 0.23, 1.25, 1.64, 0.4][kind] + 0.125 * sin(time * 4)),
    )
    draw('pearl', joint(ear, 0, 0.16, 0), kind === 1 ? 0.24 : 0.174, earLength, 0.135, c)
    draw('pearl', joint(ear, 0, 0.213, 0.088), kind === 1 ? 0.142 : 0.089, earLength * 0.59, 0.06, accent)
    if (kind === 4)
      draw('pearl', joint(ear, 0.234 * s, 0.218, -0.034, 0, 0, -s * 0.24), 0.137, 0.271, 0.114, accent)
    if (kind === 3)
      draw(
        'collar',
        joint(baby, 0.242 * s, 0.01, 0.606, Math.PI * 0.5, s * 0.21),
        0.195,
        0.036,
        0.207,
        accent,
        Surface.Alloy,
      )
    draw('pearl', joint(baby, 0.247 * s, -0.597, 0.137), 0.185, 0.132, 0.221, 0xffb838)
    const eye = joint(baby, 0.238 * s, 0.015, 0.642, 0, s * 0.22)
    draw('pearl', eye, 0.081, 0.026 + blink * 0.096, 0.054, ink)
    if (blink > 0.55)
      draw('pearl', joint(eye, -0.024, 0.048, 0.05), 0.027, 0.031, 0.013, 0xffffff, Surface.Lit)
    draw('pearl', joint(baby, 0.404 * s, -0.132, 0.572, 0, s * 0.44), 0.077, 0.039, 0.028, blush)
    const arm = joint(
      baby,
      s * 0.553,
      -0.179,
      0.134,
      0,
      0,
      -s * (1.44 + 0.25 * sin(time * 4.3) - 0.55 * bounce - 0.35 * lookUp),
    )
    draw('pearl', joint(arm, 0, 0.148, 0), 0.136, 0.247, 0.168, c)
    if (growth)
      draw('round', joint(arm, 0, 0.34 + 0.044 * growth, -0.11), 0.109, 0.126 + 0.116 * growth, 0.09, accent)
    if (kind === 3 || kind === 5) draw('round', joint(ear, 0.088 * s, 0.31, 0), 0.105, 0.12, 0.095, 0xffe350)
  }
  if (kind === 1 || kind === 4) {
    for (let i = 0; i < 3; i++)
      draw(
        'pearl',
        joint(baby, 0, 0.65 - 0.091 * i * i, 0.046 - 0.275 * i, -0.32 * i),
        0.127,
        0.217,
        0.12,
        accent,
      )
  }
  if (growth === 1) {
    const crown = joint(baby, 0, 0.703, 0, 0.1, 0, sin(time * 2) * 0.112)
    draw('collar', crown, 0.26, 0.061, 0.225, 0xffb221, Surface.Alloy)
    for (const i of [-1, 0, 1])
      draw(
        'pearl',
        joint(crown, 0.189 * i, 0.077, 0.039, 0, 0, -i * 0.35),
        0.069,
        i ? 0.114 : 0.173,
        0.075,
        0xffd524,
      )
  }
  draw('pearl', joint(baby, 0, -0.116, 0.679), 0.092, 0.058 + 0.044 * bounce, 0.028, ink)
  draw('round', joint(baby, 0, -0.143, 0.702), 0.056, 0.027, 0.013, blush)
  draw('star', joint(baby, 0, 0.425, 0.48, -0.51, 0.03), 0.139, 0.135, 0.053, 0xffcd34, Surface.Lit)
}
