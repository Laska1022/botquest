import { identity, joint, scaledJoint } from './geometry'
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
export function hatchling(draw: Draw, { presence, hatch, time, bounce, kind = 0, growth = 0 }: Guest) {
  if (presence < 0.002) return
  const { sin, cos } = Math,
    c = palette[kind] ?? palette[0]
  const wobble = 0.06 * sin(time * 2) + 0.2 * bounce * sin(time * 13)
  const root = scaledJoint(
    joint(
      identity,
      0.99,
      -0.77 + sin(time * 2.1) * 0.067 + bounce * 0.31,
      0.4,
      -0.025 - 0.08 * bounce,
      -0.195 + 0.14 * cos(time * 1.39),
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
  draw('pearl', baby, 0.73, 0.674, 0.627, c)
  draw('round', joint(baby, 0, -0.136, 0.271), 0.625, 0.545, 0.414, 0xfff0cf)
  for (const s of [-1, 1]) {
    const ear = joint(baby, s * 0.415, 0.417, -0.098, -0.22, 0, -s * (0.607 + 0.125 * sin(time * 4)))
    draw('pearl', joint(ear, 0, 0.16, 0), 0.174, 0.36, 0.135, c)
    draw('pearl', joint(ear, 0, 0.227, 0.088), 0.089, 0.211, 0.06, kind === 2 ? 0xffca64 : 0xfe82a4)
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
      -s * (1.44 + 0.25 * sin(time * 4.3) - 0.55 * bounce),
    )
    draw('pearl', joint(arm, 0, 0.148, 0), 0.136, 0.247, 0.168, c)
    if (growth) draw('round', joint(arm, 0, 0.42, -0.11), 0.122, 0.286, 0.09, 0x9cfffb)
    if (kind === 3 || kind === 5) draw('round', joint(ear, 0.088 * s, 0.31, 0), 0.105, 0.12, 0.095, 0xffe350)
  }
  draw('pearl', joint(baby, 0, -0.116, 0.679), 0.092, 0.058 + 0.044 * bounce, 0.028, ink)
  draw('round', joint(baby, 0, -0.143, 0.702), 0.056, 0.027, 0.013, blush)
  draw('star', joint(baby, 0, 0.425, 0.48, -0.51, 0.03), 0.139, 0.135, 0.053, 0xffcd34, Surface.Lit)
}
