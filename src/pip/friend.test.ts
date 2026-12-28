import { test, expect } from 'vitest'
import { fresh, readProfile, total } from '../progress'
import { bond, celebrate, limits, localDay, newFriend, perform, readFriend, reply } from './friend'
import { animate, duration, focalLength, tricks, type Act } from './motion'
import { model } from './model'
import { hatchling } from './hatchling'
import { chats, memories } from './conversations'
import { voiceMotion } from '../../scripts/voice-motion.mjs'
import { phrases } from '../pipVoice'

test('old profiles and damaged optional memories keep repairs, settings and programs', () => {
  const p = fresh()
  p.crew.plant = 2
  p.programs['engineer-1-1'] = [{ op: 'move' }]
  p.records['1-1'] = { stars: 2, gems: 1, attempts: 3, hints: 1, world: 1 }
  const withFriend = (friend: unknown) => JSON.stringify({ ...p, crew: { ...p.crew, friend } })
  expect(readProfile(withFriend(undefined))).toEqual(p)
  expect(readProfile(withFriend({ notes: 'discarded' }))).toEqual(p)
  for (const [key, cap] of Object.entries(limits)) {
    for (const invalid of [-1, 0.5, cap + 1, 'hello', null]) {
      const data = withFriend({ [key]: invalid })
      expect(() => readProfile(data)).toThrow()
      expect(readProfile(data, true)).toEqual(p)
    }
  }
  expect(readFriend({ favorite: 4, answers: 4095, recent: 1, charm: 3 })).toMatchObject({
    favorite: 0,
    recent: 0,
    answers: 0,
    charm: 0,
  })
})

test('hearts come from new actions, allow replays and never depend on attendance', () => {
  let f = newFriend()
  for (const a of tricks) f = perform(perform(f, a), a)
  expect(bond(f)).toEqual({ rank: 1, points: 6, next: 7 })
  for (let j = 0; j < chats.length; j++) f = reply(reply(f, j, 0), j, 1)
  expect(f.answers).toBe((1 << chats.length) - 1)
  expect(bond(f).points).toBe(10)
  const pilot = fresh()
  pilot.crew.friend = celebrate({ ...f, chapter: 5, charm: 3, petName: 1 }, '10-15', true)
  const data = JSON.stringify(pilot)
  const p = readProfile(data)
  expect(p).toEqual(pilot)
  expect(bond(p.crew.friend)).toEqual({ rank: 3, points: 15, next: 0 })
  expect(total(p)).toEqual({ done: 0, gems: 0, stars: 0 })
  expect(memories(p, 'en')[0].text).toContain('World 10, mission 15')
  expect(memories(p, 'ru')[1].text).toContain('Комета')
  expect(localDay(new Date(2028, 2, 1, 1)) - localDay(new Date(2028, 1, 29, 23))).toBe(1)
  expect(localDay(new Date(2028, 0, 1, 1))).toBe(localDay(new Date(2028, 0, 1, 23)))
})

test('spoken clips carry bounded mouth envelopes with a quiet ending', () => {
  const curves = voiceMotion()
  expect(Object.keys(curves)).toHaveLength(78)
  for (const lang of ['ru', 'en'] as const)
    for (const name of Object.keys(phrases)) {
      if (lang === 'ru' && ['look', 'repeat'].includes(name)) continue
      const samples = curves[lang + '-' + name]
      expect(samples).toMatch(/^[A-Z]{15,96}$/)
      expect(samples).toMatch(/[K-Z]/)
      expect(samples.at(-1)).toBe('A')
    }
})

test.each(Object.keys(duration) as Act[])(
  '%s has finite poses and a static, readable reduced-motion equivalent',
  (act) => {
    const base = {
      act,
      face: 'hello' as const,
      large: true,
      mood: 2,
      gx: 0,
      gy: 0,
      speech: 0.5,
      reduced: false,
    }
    const still = animate({ ...base, time: 0, age: 0.01, reduced: true })
    expect(animate({ ...base, time: 1.6, age: 0.7 * duration[act], reduced: true })).toEqual(still)
    expect(still).toMatchObject({ roll: 0, yaw: 0, x: 0, y: 0, z: 0, trail: 0, flash: 0, burst: 0 })
    for (let i = 0; i < 33; i++) {
      const time = (i * duration[act]) / 32
      const pose = animate({ ...base, time, age: time })
      expect(Object.values(pose).every(Number.isFinite)).toBe(true)
      let valid = true
      const counts: Record<string, number> = {}
      const inspect: Parameters<typeof model>[0] = (name, m, a, b, c) => {
        counts[name] = (counts[name] || 0) + 1
        if (!m.every(Number.isFinite) || Math.min(a, b, c) <= 0) valid = false
      }
      model(inspect, pose, { color: 0, crest: i % 3, charm: i % 4 }, true, 1)
      hatchling(inspect, { time, presence: 1, hatch: i / 32, bounce: pose.laugh, kind: i % 6, growth: 1 })
      expect(valid).toBe(true)
      expect(counts.pearl).toBeLessThanOrEqual(112)
      expect(counts.star ?? 0).toBeLessThanOrEqual(8)
    }
  },
)

test('a dancing Pip and fully grown companions fit the two-character camera', () => {
  let edge = 0
  for (let i = 0; i <= 120; i++) {
    const age = (duration.dance * i) / 120
    const pose = animate({
      act: 'dance',
      face: 'hello',
      time: age,
      age,
      mood: 0,
      large: true,
      reduced: false,
      gx: 0,
      gy: 0,
      speech: 0,
    })
    const focal = focalLength(pose, true, 1)
    const project: Parameters<typeof model>[0] = (_, m, x, y, z) => {
      // Horizontal extent of the joint's ellipsoid at its camera depth.
      const radius = Math.hypot(m[0] * x, m[4] * y, m[8] * z)
      edge = Math.max(edge, ((Math.abs(m[12]) + radius) * focal) / (10.8 - m[14]))
    }
    model(project, pose, { color: 0, crest: 0, charm: 0 }, true, 1)
    hatchling(project, { presence: 1, hatch: 1, bounce: pose.burst, growth: 1, kind: i % 6, time: age })
  }
  expect(edge).toBeLessThan(0.99)
})

test('catch follows the chosen wrist through both landings and releases the prop', () => {
  const at = (aim: number, u: number, reduced = false) =>
    animate({
      act: 'catch',
      face: 'hello',
      aim,
      large: true,
      mood: 0,
      age: u * duration.catch,
      time: 0,
      gx: 0,
      gy: 0,
      speech: 0,
      reduced,
    })
  for (const side of [-1, 1]) {
    for (const u of [0.23, 0.29, 0.34, 0.66, 0.71, 0.75]) {
      const pose = at(side, u)
      const hand = u < 0.5 ? side : -side
      expect(pose.orbX).toBeCloseTo(hand * 1.27)
      expect(pose.orbY).toBeCloseTo((hand < 0 ? pose.left : pose.right) - 0.75)
      expect(hand < 0 ? pose.scoopL : pose.scoopR).toBe(1)
    }
    expect(at(side, 0.505).orbY).toBeGreaterThan(1)
    expect(at(side, 0.89).orbZ).toBeGreaterThan(4)
    expect(at(side, 1).orb).toBe(0)
    expect(at(side, 0.5, true).orbX).toBeCloseTo(1.27 * side)
  }
})
