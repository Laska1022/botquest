import { readdirSync, readFileSync } from 'node:fs'

// Extract 24 mouth poses per second from the shipped PCM clips at build time.
// The browser can follow the real playhead without a microphone or another AudioContext.
export function voiceMotion() {
  const envelopes = {}
  for (const name of readdirSync('public/pip').sort()) {
    if (!name.endsWith('.wav')) continue
    const wav = readFileSync('public/pip/' + name)
    if (wav.readUInt16LE(22) !== 1 || wav.readUInt32LE(24) !== 24000 || wav.readUInt16LE(34) !== 16)
      throw new Error('Expected 24 kHz mono PCM16 for ' + name)
    let levels = ''
    for (let i = 44; i < wav.length; i += 2000) {
      let energy = 0
      for (let j = i; j + 1 < Math.min(wav.length, i + 2000); j += 2) energy += wav.readInt16LE(j) ** 2
      const volume = Math.sqrt(energy / 1000)
      levels += String.fromCharCode(
        65 + Math.round(25 * Math.max(0, Math.min(1, (volume - 250) / 5600)) ** 0.72),
      )
    }
    envelopes[name.slice(0, -4)] = levels
  }
  return envelopes
}
