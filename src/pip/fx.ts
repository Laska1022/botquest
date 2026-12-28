import type { Pose } from './motion'
import type { Matrix } from './geometry'
import { clamp, focalLength } from './motion'
const { PI, sin, cos } = Math
const tau = 2 * PI
const colors = ['#fff4b4', '#31f6ff', '#ffcf48', '#ff7eae', '#c1afff', '#9bfbff']
const sparkle = new Path2D('M0 -1 Q.12 -.15 .8 0 Q.12 .15 0 1 Q-.12 .15 -.8 0 Q-.12 -.15 0 -1')
const heart = new Path2D('M0 .88 C-1.7 -.32 -.55 -1.35 0 -.54 C.55 -1.35 1.7 -.32 0 .88')
function stamp(
  ctx: CanvasRenderingContext2D,
  shape: Path2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number,
  tilt: number,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(tilt)
  ctx.scale(r, r)
  ctx.fillStyle = color
  ctx.globalAlpha = clamp(alpha)
  ctx.fill(shape)
  ctx.restore()
}
function halo(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  alpha: number,
) {
  c.save()
  c.globalAlpha = clamp(alpha)
  c.translate(x, y)
  c.scale(w, h)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, color)
  g.addColorStop(0.36, color + '82')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}

// Camera-facing light and particle pass. No particle timers, the whole system can
// seek, pause and disappear with the active performance in one frame.
export function effects(
  c: CanvasRenderingContext2D,
  m: Pose,
  time: number,
  age: number,
  large: boolean,
  reduced: boolean,
  charm: number,
  guest = 0,
  orb?: Matrix,
) {
  const k = c.canvas.width / 500
  c.setTransform(k, 0, 0, k, 0, 0)
  c.clearRect(0, 0, 500, 500)
  const focal = focalLength(m, large, guest) * 250
  const lens = focal / (10.8 - m.z)
  const scale = lens * (1 - 0.38 * guest)
  const cx = 250 + (m.x - 0.84 * guest) * lens,
    cy = 250 - (m.y - 0.055 + 0.44 * guest) * lens
  const x = cx + sin(m.roll) * scale * 1.58,
    y = cy + cos(m.roll) * scale * 1.58
  if (large) {
    halo(c, 250 + 0.27 * (cx - 250), 452, 119, 18, '#02082f', 0.7 - m.y * 0.46)
    halo(c, 250 + 0.4 * (x - 250), 450, 66, 11, '#2efaff', 0.35 * m.thrust)
    halo(c, cx, cy, 238, 223, '#33b3f9', 0.16)
  }
  c.globalCompositeOperation = 'lighter'
  if (orb) {
    const projection = focal / (10.8 - orb[14])
    const px = 250 + orb[12] * projection,
      py = 250 - orb[13] * projection
    const radius = projection * (1 - 0.38 * guest)
    halo(c, px, py, 0.81 * radius, 0.81 * radius, '#ffac21', 0.75 * m.orb)
    if (!reduced)
      for (let i = 0; i < 8; i++) {
        const phase = (age * 1.44 + i * 0.391) % 1
        const a = i * 2.4 + age
        const r = radius * (0.32 + phase * 0.36)
        stamp(
          c,
          sparkle,
          px + r * cos(a),
          py + r * sin(a),
          radius * 0.071,
          '#fff3a8',
          sin(phase * PI) * m.orb,
          a,
        )
      }
  }
  halo(c, x, y, 63, 65, '#1ca6fd', 0.52)
  halo(c, x, y + 15, 20, 58, '#79eaff', 0.76)
  if (!reduced) {
    for (let i = 0; i < (large ? 15 : 6); i++) {
      const f = (time * (1.13 + (i % 4) * 0.23) + i * 0.367) % 1
      stamp(
        c,
        sparkle,
        x + sin(i * 4.4 + time * 0.82) * (15 + f * 21),
        y + f * (92 + sin(i) * 18),
        5 * (1 - f),
        '#8cffff',
        (1 - f) * 0.92,
        i * 1.35,
      )
    }
    if (m.trail > 0) {
      c.save()
      c.translate(cx, cy)
      c.rotate(-0.33)
      for (let j = 0; j < 3; j++) {
        c.beginPath()
        c.ellipse(0, 0, 212 + j * 5, 39 + j * 12, 0, -time * 7 + j * 2, -time * 7 + 4 + j * 2)
        c.lineWidth = 6 - j * 2
        c.strokeStyle = ['#ffe890', '#fd9656', '#aafcff'][j]
        c.globalAlpha = m.trail * 0.94
        c.stroke()
      }
      c.restore()
    }
    if (m.flash > 0) halo(c, cx + 128, cy - 86, 110, 110, '#ffdf75', m.flash)
    const burst = Math.max(m.burst, m.dust)
    if (burst > 0) {
      const dust = m.dust > 0
      for (let i = 0; i < 32; i++) {
        const phase = (age * (dust ? 1.2 : 0.73) + i * 0.474) % 1
        const rad = (dust ? 74 : 132) + phase * 138
        const a = tau * i * 0.618 + phase * (dust ? 0.23 : 0.62)
        const px = cx + cos(a) * rad,
          py = cy + sin(a) * rad + phase * phase * 58
        stamp(
          c,
          sparkle,
          px,
          py,
          6 + 8 * phase,
          dust ? '#9feeff' : colors[i % 6],
          burst * sin(phase * PI),
          i + age * 2,
        )
      }
    }
    if (large && charm === 3) {
      for (let i = 0; i < 12; i++) {
        const a = (i * tau) / 12 + time * 0.74
        stamp(
          c,
          sparkle,
          cx + cos(a) * 196,
          cy + sin(a) * 148,
          7,
          '#ffe389',
          0.54 + 0.27 * cos(2 * a + time * 3),
          a,
        )
      }
    }
  }
  c.globalCompositeOperation = 'source-over'
  if (m.hearts > 0)
    for (let i = 0; i < 9; i++) {
      const f = (age * 0.68 + i * 0.77) % 1
      stamp(
        c,
        heart,
        cx + (i % 2 ? 1 : -1) * (100 + 100 * f + 15 * sin(f * 7 + i)),
        cy + 60 - f * 230,
        9 + 13 * f,
        i % 2 ? '#ff67aa' : '#ff8396',
        m.hearts * sin(PI * f),
        sin(i + time * 2) * 0.47,
      )
    }
}
