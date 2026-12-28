import { badge, shell, type Mesh } from './geometry'
import { model, type Costume, type Draw, type Form } from './model'
import { hatchling, type Guest } from './hatchling'
import { focalLength, type Pose } from './motion'
import { fragment, vertex } from './shaders'

// One instance buffer per shape, shared by the moving parts. Seven draw calls
// independent of the number of joints, and no texture fetches on the CPU.
export function renderer(gl: WebGL2RenderingContext, large: boolean) {
  const program = gl.createProgram()
  if (!program) throw Error('No WebGL program')
  const clean: (() => void)[] = []
  function shader(type: number, text: string) {
    const stage = gl.createShader(type)
    if (!stage) throw Error('No shader')
    gl.shaderSource(stage, text)
    gl.compileShader(stage)
    gl.attachShader(program, stage)
    gl.deleteShader(stage)
  }
  shader(gl.VERTEX_SHADER, vertex)
  shader(gl.FRAGMENT_SHADER, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const error = gl.getProgramInfoLog(program)
    gl.deleteProgram(program)
    throw Error(error || 'Cannot link shader')
  }
  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)
  gl.enable(gl.CULL_FACE)
  gl.clearColor(0, 0, 0, 0)
  function location(name: string) {
    return gl.getUniformLocation(program, name)
  }
  const eyes = location('eyes'),
    starLight = location('starLight'),
    gaze = location('gaze'),
    mouth = location('mouth'),
    focal = location('focal')
  function buffer(target: number) {
    const id = gl.createBuffer()
    if (!id) throw Error('No WebGL buffer')
    gl.bindBuffer(target, id)
    clean.push(() => gl.deleteBuffer(id))
    return id
  }
  const floats = 24
  function batch({ vertices, indices }: Mesh, max: number) {
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    clean.push(() => gl.deleteVertexArray(vao))
    buffer(gl.ARRAY_BUFFER)
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)
    for (let i = 0; i < 2; i++) {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12)
    }
    buffer(gl.ELEMENT_ARRAY_BUFFER)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)
    const data = new Float32Array(floats * max)
    const instances = buffer(gl.ARRAY_BUFFER)
    gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW)
    for (let i = 0; i < 6; i++) {
      gl.enableVertexAttribArray(i + 2)
      gl.vertexAttribPointer(i + 2, i === 5 ? 3 : 4, gl.FLOAT, false, floats * 4, i * 16)
      gl.vertexAttribDivisor(i + 2, 1)
    }
    return { vao, instances, data, count: 0, size: indices.length }
  }
  const batches = {
    pearl: batch(shell(0.93, large ? 20 : 12), 112),
    heart: batch(badge(true), 4),
    star: batch(badge(false), 8),
    shield: batch(shell(0.775, large ? 72 : 36, 0.8), 2),
    collar: batch(shell(1, large ? 24 : 16, 0.31), 32),
    case: batch(shell(0.72, large ? 56 : 32), 16),
    round: batch(shell(1, large ? 28 : 16), 40),
  } satisfies Record<Form, unknown>
  const all = Object.values(batches)
  const draw: Draw = (form, m, x, y, z, rgb, material = 0) => {
    const b = batches[form],
      i = b.count++ * floats
    b.data.set(m, i)
    b.data[i + 16] = x
    b.data[i + 17] = y
    b.data[i + 18] = z
    b.data[i + 19] = material
    b.data[i + 20] = (rgb >> 16) / 255
    b.data[i + 21] = ((rgb >> 8) & 255) / 255
    b.data[i + 22] = (rgb & 255) / 255
  }
  return {
    frame(p: Pose, suit: Costume, guest?: Guest) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform1f(focal, focalLength(p, large, guest?.presence))
      gl.uniform4f(eyes, p.shutL, p.shutR, p.laugh, p.stars)
      gl.uniform4f(gaze, p.eyeX, p.eyeY, p.shock, p.puzzle)
      gl.uniform4f(mouth, p.talk, p.smile, p.scan, p.blush)
      const orb = model(draw, p, suit, large, guest?.presence)
      if (orb) gl.uniform4f(starLight, orb[12], orb[13], orb[14], p.orb)
      else gl.uniform4f(starLight, 0, 0, 0, 0)
      if (guest) hatchling(draw, guest, orb)
      for (const b of all) {
        if (!b.count) continue
        gl.bindVertexArray(b.vao)
        gl.bindBuffer(gl.ARRAY_BUFFER, b.instances)
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, b.data, 0, b.count * floats)
        gl.drawElementsInstanced(gl.TRIANGLES, b.size, gl.UNSIGNED_SHORT, 0, b.count)
        b.count = 0
      }
      return orb
    },
    close() {
      gl.bindVertexArray(null)
      for (const release of clean) release()
      gl.useProgram(null)
      gl.deleteProgram(program)
    },
  }
}
