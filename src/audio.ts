let audio: AudioContext | undefined
export function unlockAudio() {
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume()
  } catch {
    /* Silent on unsupported devices. */
  }
}
export function play(name: string) {
  if (!audio || audio.state !== 'running') return
  const ctx = audio
  const sounds: Record<string, number[]> = {
    pip: [675, 930],
    tap: [510],
    move: [270],
    collect: [820, 1260],
    charge: [350, 540, 810],
    activate: [410, 760],
    open: [360, 620],
    win: [550, 740, 990, 1480],
    area: [430, 650, 860, 1290, 1720],
  }
  const beat = name === 'tap' ? 0.055 : name === 'move' ? 0.14 : 0.115
  ;(sounds[name] || [345]).forEach((f, i) => {
    const osc = ctx.createOscillator(),
      g = ctx.createGain(),
      at = ctx.currentTime + beat * i
    osc.type = name === 'move' ? 'triangle' : 'sine'
    osc.frequency.setValueAtTime(f, at)
    osc.frequency.exponentialRampToValueAtTime(
      f * (name === 'move' ? 1.65 : name === 'tap' ? 1.3 : 1.02),
      at + beat,
    )
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(0.075, at + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, at + beat * 1.4)
    osc.connect(g).connect(ctx.destination)
    osc.start(at)
    osc.stop(at + beat * 1.5)
  })
}
