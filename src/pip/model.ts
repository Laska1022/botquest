import { identity, joint, scaledJoint, type Matrix, type Point } from './geometry'
import type { Pose } from './motion'

export type Form = 'round' | 'case' | 'shield' | 'pearl' | 'collar' | 'star' | 'heart'
export enum Surface {
  Enamel,
  Lens,
  Lit,
  Alloy,
  Under,
  Helmet,
  Jet,
}
export type Draw = (
  kind: Form,
  joint: Matrix,
  sx: number,
  sy: number,
  sz: number,
  paint: number,
  surface?: Surface,
) => void
export type Costume = { color: number; crest: number; charm: number }
const colors = [0xffae08, 0x0ad8c4, 0xb480ff, 0xff6381, 0x46b6ff]
const edges = [0xaa3602, 0x005477, 0x532291, 0x940f47, 0x123c9f]
const ivory = 0xdceeff,
  ink = 0x172948,
  rubber = 0x0d1931,
  metal = 0x59789c,
  cyan = 0x26f5ff,
  coral = 0xfc3150
const { Lens, Lit, Alloy, Under, Helmet, Jet } = Surface
const PI = Math.PI
function link(draw: Draw, m: Matrix, a: Point, b: Point, r: number, tint: number) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2]
  const seg = joint(
    m,
    (a[0] + b[0]) * 0.5,
    (a[1] + b[1]) * 0.5,
    (a[2] + b[2]) * 0.5,
    Math.atan2(dz, Math.hypot(dx, dy)),
    0,
    Math.atan2(-dx, dy),
  )
  draw('collar', seg, r, Math.hypot(dx, dy, dz) * 0.5 + r * 0.48, r, tint, Alloy)
}

// Forward kinematics on a common root. Helmet, folded fins and hands remain rigid
// through a spin. The wrist and the antenna tip follow through independently.
export function model(draw: Draw, m: Pose, costume: Costume, large: boolean, guest = 0) {
  const { color, crest, charm } = costume
  const gold = colors[color] ?? colors[0],
    edge = edges[color] ?? edges[0]
  const body = scaledJoint(
    joint(
      identity,
      m.x - 0.84 * guest,
      m.y - 0.055 + 0.44 * guest,
      m.z,
      m.pitch,
      m.yaw + 0.24 * guest,
      m.roll,
    ),
    1 - 0.38 * guest,
  )
  const helmet = joint(body, 0, 0.225 + (m.stretch - 1) * 0.85, 0, m.nod, m.turn, m.tilt)
  const thruster = joint(body, 0, -1.29 - (m.stretch - 1) * 0.75, 0)
  // Compact hover motor with ceramic bell, two isolation rings and a hot plasma core.
  draw('round', joint(body, 0, -0.817, 0), 0.665, 0.615 * m.stretch, 0.576, gold, Under)
  draw('collar', joint(body, 0, -0.71, 0), 0.656, 0.074, 0.588, ink, Under)
  draw('collar', joint(thruster, 0, 0.08, 0), 0.505, 0.13, 0.468, rubber, Alloy)
  draw('collar', joint(thruster, 0, 0.032, 0), 0.518, 0.049, 0.476, cyan, Lit)
  draw('collar', joint(thruster, 0, -0.052, 0), 0.455, 0.057, 0.426, metal, Alloy)
  draw('pearl', joint(thruster, 0, -0.14, 0), 0.324, 0.11, 0.313, cyan, Lit)
  draw('round', joint(thruster, 0, -0.163 - 0.095 * m.thrust, 0), 0.205, 0.204 * m.thrust, 0.2, cyan, Jet)
  const badge = joint(body, 0, -0.927, 0.57, 0.14)
  draw('pearl', badge, 0.27, 0.262, 0.084, ink, Alloy)
  draw('pearl', joint(badge, 0, 0, 0.041), 0.216, 0.21, 0.068, metal, Alloy)
  draw('round', joint(badge, 0, 0, 0.066), 0.177, 0.173, 0.063, rubber)
  draw(
    charm === 2 ? 'star' : 'heart',
    joint(badge, 0, 0.007, 0.13),
    0.129,
    0.117,
    0.036,
    charm === 1 ? 0xff416c : charm === 2 ? 0xffda23 : cyan,
    Lit,
  )
  if (large) {
    const vent = joint(body, 0, -0.86, -0.536, -0.035, PI)
    draw('case', vent, 0.385, 0.19, 0.046, ink, Alloy)
    for (let k = -1; k <= 1; k++)
      draw(
        'case',
        joint(vent, 0, k * 0.08, 0.044),
        0.231,
        0.014,
        0.009,
        k === 0 ? cyan : metal,
        k === 0 ? Lit : Alloy,
      )
  }
  // Matched lift fins. The smaller lower pair trails the stroke of the larger pair.
  for (const s of [-1, 1]) {
    const fin = joint(body, s * 1.1, -0.12, -0.29, 0, -s * (0.24 + m.flap), -s * (0.85 + m.flap))
    draw('round', joint(fin, 0, 0.4, 0), 0.223, 0.667, 0.137, 0x88c8f6)
    draw('round', joint(fin, 0, 0.46, 0.015), 0.2, 0.612, 0.147, ivory)
    draw('round', joint(fin, 0, 0.47, 0.145), 0.064, 0.38, 0.035, cyan, Lit)
    const mini = joint(body, s * 1.025, -0.17, -0.29, 0, -s * 0.14, -s * (1.687 - m.flap * 0.57))
    draw('round', joint(mini, 0, 0.38, 0), 0.153, 0.485, 0.099, 0x269de5)
    draw('round', joint(mini, 0, 0.4, 0.029), 0.126, 0.435, 0.108, cyan, Lit)
    draw('pearl', joint(body, s * 0.99, -0.138, -0.255), 0.26, 0.244, 0.26, ink)
  }
  // Antenna spring, tip, and enamel shell with recessed, layered glass.
  const aerial = joint(helmet, 0, 1.019, 0, 0, 0, -0.23 + m.whip)
  draw('collar', joint(helmet, 0, 0.944, 0), 0.194, 0.064, 0.194, edge, Alloy)
  draw('collar', joint(helmet, 0, 0.997, 0), 0.13, 0.062, 0.13, ink, Alloy)
  const bend: Point = [-0.029, 0.243, 0.003]
  const tip: Point = [0.027 - 0.158 * m.whip, 0.49 - 0.08 * m.whip * m.whip, 0]
  link(draw, aerial, [0, 0, 0], bend, 0.044, rubber)
  link(draw, aerial, bend, tip, 0.039, metal)
  draw('pearl', joint(aerial, ...bend), 0.064, 0.053, 0.064, cyan, Lit)
  const bob = joint(aerial, ...tip, 0, 0, 0.23 - m.whip * 1.85)
  if (crest === 0) draw('round', bob, 0.173, 0.173, 0.173, coral)
  else draw(crest === 1 ? 'star' : 'heart', bob, 0.251, 0.25, 0.141, crest === 1 ? 0xffcc06 : coral)
  draw('case', helmet, 1.226, 0.935, 0.905, gold, Helmet)
  draw('shield', joint(helmet, 0, -0.021, 0.501), 1.104, 0.784, 0.594, edge, Lens)
  for (const s of [-1, 1]) {
    const ear = joint(helmet, s * 1.156, 0.004, 0, 0, 0, (-s * PI) / 2)
    draw('collar', ear, 0.438, 0.111, 0.421, edge, Alloy)
    draw('collar', joint(ear, 0, 0.109, 0), 0.401, 0.082, 0.396, rubber, Alloy)
    draw('collar', joint(ear, 0, 0.158, 0), 0.342, 0.062, 0.344, cyan, Lit)
    draw('collar', joint(ear, 0, 0.236, 0), 0.346, 0.093, 0.347, ivory)
    draw('pearl', joint(ear, 0, 0.307, 0), 0.259, 0.081, 0.26, 0x89a6c2, Alloy)
    draw('pearl', joint(ear, 0, 0.359, 0), 0.183, 0.064, 0.184, ink)
    draw('pearl', joint(ear, 0, 0.406, 0), 0.122, 0.034, 0.124, cyan, Lit)
  }
  if (large) {
    for (const s of [-1, 1]) {
      const slot = joint(helmet, s * 0.715, -0.099, -0.852, 0.02, -s * 0.26, 0)
      draw('case', slot, 0.099, 0.286, 0.052, edge, Alloy)
      for (let j = -1; j <= 1; j++) draw('case', joint(slot, 0, j * 0.127, -0.052), 0.073, 0.028, 0.02, ink)
    }
    const aft = joint(helmet, 0, 0.058, -0.905, 0, PI)
    draw('pearl', aft, 0.372, 0.372, 0.047, edge, Alloy)
    draw('pearl', joint(aft, 0, 0, 0.029), 0.32, 0.32, 0.052, ink)
    draw('star', joint(aft, 0, 0, 0.079), 0.236, 0.236, 0.036, 0xffed81, Lit)
  }
  let orb: Matrix | undefined
  if (m.orb > 0.002) {
    orb = scaledJoint(
      joint(body, m.orbX, m.orbY, m.orbZ, -0.13, 0.42 * Math.sin(m.orbAngle), m.orbAngle),
      m.orb,
    )
    draw('star', orb, 0.318, 0.318, 0.162, 0xff9d09)
    draw('star', joint(orb, 0, 0, 0.056), 0.263, 0.263, 0.169, 0xffe242, Lit)
    draw('pearl', joint(orb, -0.041, 0.044, 0.217), 0.047, 0.032, 0.016, 0xffffff, Lit)
  }
  // Control the hands as end effectors. Elbows follow a bent arc so the two
  // forearms clear the visor when covering it and stretch toward the camera for a high five.
  for (const s of [-1, 1]) {
    const lift = s === 1 ? m.right : m.left
    const reach = s === 1 ? m.reach : 0
    const open = lift * m.palm
    const scoop = s === 1 ? m.scoopR : m.scoopL
    const shoulder: Point = [s * 0.535, -0.847, 0.11]
    const cover = m.cover
    const hand: Point = [
      s * (1.038 + 0.39 * Math.sin(lift * 1.8) - 0.43 * reach - 0.658 * cover - 0.69 * m.hug),
      -0.913 + lift * 1.01 + 1.24 * cover + 0.06 * m.hug + 0.029 * s * Math.sin(7 * m.whip),
      0.347 + 0.34 * lift + 0.95 * cover + 0.44 * m.hug + 1.01 * reach,
    ]
    hand[0] += (s * 1.27 - hand[0]) * scoop
    hand[1] += (-1.118 + lift - hand[1]) * scoop
    hand[2] += (1.1 - hand[2]) * scoop
    const elbow: Point = [
      s * (0.86 + 0.19 * lift + 0.055 * cover),
      -0.83 + 0.15 * lift + 0.12 * cover,
      0.19 + 0.67 * cover + 0.38 * m.hug + 0.48 * reach,
    ]
    link(draw, body, shoulder, elbow, 0.126, ink)
    draw('pearl', joint(body, ...elbow), 0.145, 0.148, 0.141, metal, Alloy)
    link(draw, body, elbow, hand, 0.16, ink)
    const cuff = joint(
      body,
      ...hand,
      -0.24 + 0.2 * open - 1.04 * scoop,
      -s * (0.35 - 2.89 * cover),
      s * (0.31 - lift * 0.52),
    )
    draw('pearl', cuff, 0.242 + 0.109 * cover, 0.266 + 0.094 * cover, 0.234, ivory)
    draw('pearl', joint(cuff, -s * 0.195, 0.02 + 0.105 * lift, 0.064), 0.112, 0.146, 0.129, ivory)
    if (open > 0.01 || large) {
      for (let i = -1; i <= 1; i++) {
        const h = 0.083 + open * (i === 0 ? 0.116 : 0.087)
        draw(
          'pearl',
          joint(cuff, i * (0.103 + open * 0.024), 0.14 + h * 0.58, 0, 0, 0, -i * open * 0.15),
          0.081,
          h,
          0.133,
          ivory,
        )
      }
    }
    if (large || reach > 0.05) {
      draw('pearl', joint(cuff, 0, 0, 0.216), 0.135, 0.124, 0.033, 0xbad9ea)
      draw('pearl', joint(cuff, 0, 0, 0.239), 0.101, 0.091, 0.024, cyan, Lit)
    }
  }
  return orb
}
