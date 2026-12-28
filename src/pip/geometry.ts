// Compact, column-major joint transforms. Pip looks towards +Z. Units are half a visor wide.
export type Matrix = Float32Array
export type Point = [number, number, number]
export function scaledJoint(m: Matrix, scale: number) {
  for (let i = 0; i < 12; i++) m[i] *= scale
  return m
}
export const identity = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])

export function joint(m: Matrix, x: number, y: number, z: number, pitch = 0, yaw = 0, roll = 0): Matrix {
  const a = Math.sin(pitch),
    b = Math.cos(pitch),
    c = Math.sin(yaw),
    d = Math.cos(yaw),
    e = Math.sin(roll),
    f = Math.cos(roll)
  const out = new Float32Array(16)
  for (let i = 0; i < 3; i++) {
    const u = m[i],
      v = m[i + 4],
      w = m[i + 8]
    const right = u * f + v * e,
      up = v * f - u * e
    const forward = right * c + w * d
    out[i] = right * d - w * c
    out[i + 4] = up * b + forward * a
    out[i + 8] = forward * b - up * a
    out[i + 12] = m[i + 12] + u * x + v * y + w * z
  }
  out[15] = 1
  return out
}

export type Mesh = { vertices: Float32Array; indices: Uint16Array }
const power = (n: number, exponent: number) => Math.sign(n) * Math.pow(Math.abs(n), exponent)

// Sample a rounded shell with an analytic normal. The profile exponent controls the
// shoulder radius. A smaller exponent makes a flatter faceplate or a machined collar.
export function shell(exponent: number, segments = 32, vertical = exponent): Mesh {
  const vertices: number[] = [],
    indices: number[] = []
  const rows = segments / 2
  for (let i = 0; i <= rows; i++) {
    const angle = (i / rows - 0.5) * Math.PI
    const y = Math.sin(angle),
      radius = Math.cos(angle)
    for (let j = 0; j <= segments; j++) {
      const t = (j / segments) * Math.PI * 2
      const x = Math.sin(t),
        z = Math.cos(t)
      vertices.push(
        power(x, exponent) * power(radius, vertical),
        power(y, vertical),
        power(z, exponent) * power(radius, vertical),
        power(x, 2 - exponent) * power(radius, 2 - vertical),
        power(y, 2 - vertical),
        power(z, 2 - exponent) * power(radius, 2 - vertical),
      )
      if (i && j) {
        const k = i * (segments + 1) + j
        indices.push(k - segments - 2, k - segments - 1, k, k - segments - 2, k, k - 1)
      }
    }
  }
  return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) }
}

// Domed enamel pins. Front/back rings share a silhouette but have separate normals.
export function badge(heart: boolean): Mesh {
  const segments = 80,
    vertices: number[] = [],
    indices: number[] = []
  for (let i = 0; i <= 16; i++) {
    const angle = (i / 16 - 0.5) * Math.PI
    const r = Math.cos(angle),
      z = Math.sin(angle)
    for (let j = 0; j <= segments; j++) {
      const t = (j * Math.PI * 2) / segments,
        f = 0.82 + 0.18 * Math.cos(5 * t)
      const x = heart ? Math.sin(t) ** 3 : Math.sin(t) * f
      const y = heart
        ? (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2) / 16
        : Math.cos(t) * f
      vertices.push(r * x, r * y, z, x * r, y * r, z)
      if (i && j) {
        const k = i * (segments + 1) + j
        indices.push(k - segments - 2, k, k - segments - 1, k - segments - 2, k - 1, k)
      }
    }
  }
  return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) }
}
