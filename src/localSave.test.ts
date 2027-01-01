import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { fresh, openPilot } from './progress'

const store = new Map<string, string>()
const setItem = vi.fn((key: string, value: string) => {
  store.set(key, value)
})
beforeEach(() => {
  store.clear()
  setItem.mockReset()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem,
  })
  vi.stubGlobal('navigator', {})
})
afterEach(() => vi.unstubAllGlobals())

test('missing and unreadable saves both open a pilot, only the missing slot can autosave', async () => {
  const first = openPilot(0)
  expect(first.missing).toBe(true)
  expect(await first.write(first.initial)).toBe(true)
  const raw = '{"programs":'
  store.set('bq.save1', raw)
  const second = openPilot(1)
  expect(second.missing).toBe(false)
  expect(second.original).toBe(raw)
  expect(second.status()).toBe('damaged')
  const updated = { ...second.initial, seconds: 15 }
  expect(await second.write(updated)).toBe(false)
  expect(store.get('bq.save1')).toBe(raw)
  expect(await second.write(updated, true)).toBe(true)
  expect(second.previous).toBe(raw)
  expect(second.status()).toBeUndefined()
  expect(openPilot(1).initial).toEqual(updated)
  expect(openPilot(0).initial).toEqual(fresh())
})

test('a stale writer cannot replace or import over a newer save even without a storage event', async () => {
  const a = openPilot(0)
  const b = openPilot(0)
  const changed = { ...a.initial, current: 42 }
  expect(await a.write(changed)).toBe(true)
  expect(await b.write({ ...b.initial, seconds: 15 })).toBe(false)
  expect(await b.write(fresh(), true)).toBe(false)
  expect(b.status()).toBe('conflict')
  expect(b.previous).toBeNull()
  expect(openPilot(0).initial).toEqual(changed)
})

test('a clock update alone lets the second tab save an edit and keeps the later time', async () => {
  const first = openPilot(0)
  await first.write(first.initial)
  const other = openPilot(0)
  await first.write({ ...first.initial, seconds: 15 })
  expect(await other.write({ ...other.initial, current: 42, seconds: 3 })).toBe(true)
  expect(openPilot(0).initial).toMatchObject({ seconds: 15, current: 42 })
  expect(await other.write({ ...other.initial, current: 43, seconds: 4 })).toBe(true)
  expect(openPilot(0).initial).toMatchObject({ seconds: 15, current: 43 })
  expect(await first.write({ ...first.initial, seconds: 30 })).toBe(false)
  expect(first.status()).toBe('conflict')
  expect(await other.write(fresh(), true)).toBe(true)
  expect(openPilot(0).initial.seconds).toBe(0)
})

test('a timer flush after reopening a won mission preserves edits from another tab', async () => {
  const pilot = fresh()
  // A win and the file reader build the same record in different property orders.
  pilot.records['1-1'] = { attempts: 1, hints: 0, world: 1, stars: 2, gems: 1 }
  store.set('bq.save0', JSON.stringify(pilot))
  const timer = openPilot(0)
  const editor = openPilot(0)
  expect(await timer.write({ ...timer.initial, seconds: 15 })).toBe(true)
  expect(await editor.write({ ...editor.initial, current: 1 })).toBe(true)
  expect(openPilot(0).initial).toEqual({ ...pilot, seconds: 15, current: 1 })

  const better = openPilot(0)
  const record = { ...better.initial.records['1-1'], stars: 3 }
  expect(await better.write({ ...better.initial, records: { '1-1': record }, seconds: 30 })).toBe(true)
  expect(await editor.write({ ...editor.initial, current: 2 })).toBe(false)
  expect(editor.status()).toBe('conflict')
  expect(openPilot(0).initial.records['1-1'].stars).toBe(3)
})

test('checks the revision after acquiring the shared lock, including on recovery', async () => {
  store.set('bq.save0', 'unreadable')
  const stale = openPilot(0)
  const other = JSON.stringify({ ...fresh(), current: 11 })
  const request = vi.fn((key: string, commit: () => boolean) => {
    store.set(key, other)
    return commit()
  })
  vi.stubGlobal('navigator', { locks: { request } })
  expect(await stale.write(stale.initial, true)).toBe(false)
  expect(request).toHaveBeenCalledWith('bq.save0', expect.any(Function))
  expect(stale.status()).toBe('conflict')
  expect(store.get('bq.save0')).toBe(other)
  expect(setItem).not.toHaveBeenCalled()
})

test('a failed backup leaves the live slot intact and a retry saves the exact original', async () => {
  const raw = JSON.stringify({ ...fresh(), current: 6 }, null, 2)
  store.set('bq.save0', raw)
  const pilot = openPilot(0)
  setItem.mockImplementationOnce(() => {
    throw new Error('Storage full')
  })
  expect(await pilot.write(fresh(), true)).toBe(false)
  expect(pilot.status()).toBe('storage')
  expect(store.get('bq.save0')).toBe(raw)
  expect(await pilot.write(fresh(), true)).toBe(true)
  expect(pilot.previous).toBe(raw)
  expect(pilot.status()).toBeUndefined()
  expect(openPilot(0).initial).toEqual(fresh())
})

test('failed reads cannot be mistaken for an empty slot even if access later returns', async () => {
  const original = JSON.stringify({ ...fresh(), current: 6 })
  store.set('bq.save0', original)
  const read = vi.spyOn(localStorage, 'getItem').mockImplementationOnce(() => {
    throw new Error('Storage unavailable')
  })
  const pilot = openPilot(0)
  read.mockRestore()
  expect(pilot.status()).toBe('storage')
  expect(await pilot.write(pilot.initial, true)).toBe(false)
  expect(store.get('bq.save0')).toBe(original)
})
