import { test, expect, type Page } from '@playwright/test'
import { useTouchScreen } from './touch'
import { fresh, type Profile } from '../src/progress'

const save = (page: Page): Promise<Profile> =>
  page.evaluate(() => JSON.parse(localStorage.getItem('bq.save0')!))
const press = (p: Page, name: string) =>
  p.getByRole('dialog').getByRole('button', { name, exact: true }).click()
const open = (p: Page) => p.locator('.loftLink').press('Enter')

test('Pip remembers a pilot, earned tricks and conversations without changing a draft', async ({
  page: p,
}) => {
  // Keep full animation through the tricks, reload, and switch to a second pilot.
  test.setTimeout(120000)
  await p.goto('./')
  await p.locator('.bqe-palette [data-op=move]').click()
  await open(p)
  await expect(p.locator('.loftSpeech')).toContainText('Captain')
  await press(p, 'Pip’s voice')
  await expect(p.locator('.loftVolume')).toHaveAttribute('aria-pressed', 'false')
  for (const [i, name] of ['High five', 'Spin', 'Tickle', 'Space dust', 'Peekaboo', 'Dance'].entries()) {
    await press(p, name)
    expect((await save(p)).crew.friend.tried).toBe((1 << (i + 1)) - 1)
  }
  await press(p, 'Dance')
  await press(p, 'Style')
  await press(p, 'Calm')
  await press(p, 'Lavender')
  await press(p, 'Chat')
  await p.locator('.loftPanel .loftChoice').first().click()
  await expect(p.locator('.loftSaved')).toBeVisible()
  await press(p, 'Memories')
  await expect(p.locator('.loftFact').first()).toContainText('answer')
  await p.reload()
  await open(p)
  await expect(p.locator('.loftSpeech')).toContainText('answer')
  await expect(p.locator('.loftVolume')).toHaveAttribute('aria-pressed', 'false')
  await press(p, 'Style')
  await expect(p.locator('.loftMoods button').last()).toHaveAttribute('aria-pressed', 'true')
  await press(p, 'Sun star')
  await p.keyboard.press('Escape')
  await expect(p.locator('.bqe-row')).toHaveCount(1)
  expect((await save(p)).crew).toMatchObject({ friend: { mood: 3, charm: 2, tried: 63 }, color: 2 })
  expect((await save(p)).records).toEqual({})
  await p.getByRole('button', { name: 'Settings', exact: true }).click()
  await press(p, 'Players')
  await p.getByRole('button', { name: /Pilot 2/ }).click()
  await open(p)
  await expect(p.locator('.loftBond')).toContainText('0/3')
  await press(p, 'Memories')
  await expect(p.locator('.loftFact')).toHaveCount(0)
})

test('the knock has two routes, gentle retries and resumable per-pilot rewards', async ({ page: p }) => {
  test.setTimeout(120000)
  await p.goto('./')
  await open(p)
  await p.locator('.loftQuest').click()
  await press(p, 'Tap back')
  await press(p, 'Sun')
  await expect(p.locator('.loftSpeech')).toContainText('moon')
  await press(p, 'Try the lights')
  await press(p, 'Moon')
  await press(p, 'Star')
  await press(p, 'Sun')
  await expect(p.locator('.loftSpeech')).toContainText('glowing')
  await press(p, 'Save for later')
  await p.reload()
  await p.locator('.shipEntry').click()
  await press(p, 'Play with Pip')
  await p.locator('.loftQuest').click()
  await press(p, 'Warm the egg')
  await press(p, 'Comet')
  await press(p, 'Comet')
  await press(p, 'Light up the sky')
  await expect(p.locator('.loftConstellation')).toBeVisible()
  await p.reload()
  await open(p)
  await expect(p.locator('.loftSpeech')).toContainText('Comet')
  expect((await save(p)).crew.friend).toMatchObject({ chapter: 5, petName: 1, drawing: 1, path: 1 })
})

test('older saves, keyboard shortcuts, no WebGL and immediate action changes', async ({ page: p }) => {
  const older = fresh()
  older.crew.plant = 2
  older.programs['adventurer-1-1'] = [{ op: 'move' }, { op: 'move' }]
  await p.addInitScript(
    (data) => {
      const fn = HTMLCanvasElement.prototype.getContext
      Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
        value: function (type: string, ...args: unknown[]) {
          return type.startsWith('webgl') ? null : Reflect.apply(fn, this, [type, ...args])
        },
      })
      localStorage.setItem('bq.save0', data)
    },
    JSON.stringify({ ...older, crew: { ...older.crew, friend: undefined, island: undefined } }),
  )
  await p.goto('./')
  await open(p)
  await expect(p.locator('.bigPip .backupPip')).toBeVisible()
  await press(p, 'Play catch')
  await expect(p.locator('.backupStar')).toBeVisible()
  await expect(p.locator('.bigPip')).toHaveAttribute('data-side', 'left')
  await p.locator('.loftActor').press('Space')
  await expect(p.locator('.bigPip')).toHaveAttribute('data-side', 'right')
  await press(p, 'End catch')
  await expect(p.locator('.backupStar')).toHaveCount(0)
  await p.locator('.loftActor').press('Space')
  await press(p, 'Peekaboo')
  await expect(p.locator('.bigPip')).toHaveAttribute('data-action', 'peek')
  await p.locator('.loftQuest').click()
  await press(p, 'Tap back')
  for (const symbol of ['Moon', 'Star', 'Moon', 'Sun']) await press(p, symbol)
  await expect(p.locator('.bigPip > .pipPatch')).toBeVisible()
  await p.keyboard.press('Escape')
  expect((await save(p)).crew.plant).toBe(2)
  await expect(p.locator('.bqe-row')).toHaveCount(2)
})

test.describe('small Russian observatory', () => {
  useTouchScreen(320, 658)
  test.use({ contextOptions: { reducedMotion: 'reduce' } })
  test('plays and remembers a trick with motion turned off and no horizontal overflow', async ({
    page: p,
  }) => {
    await p.addInitScript(() => localStorage.setItem('bq.lang', 'ru'))
    await p.goto('./')
    await p.locator('.loftLink').tap()
    await expect(p.locator('.loftActor')).toBeInViewport()
    await p.locator('.loftActor').tap()
    await p.getByRole('button', { name: 'Вираж', exact: true }).tap()
    await expect(p.locator('.loftSpeech')).toContainText('вираж')
    expect(await p.locator('.loft').evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0)
    for (const tab of ['Стиль', 'Беседа', 'Память', 'Игры']) {
      await p.getByRole('button', { name: tab, exact: true }).tap()
      expect(await p.locator('dialog').evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(
        2,
      )
    }
    await p.locator('.loftQuest').tap()
    await press(p, 'Постучать в ответ')
    for (const item of ['Луна', 'Звезда', 'Луна', 'Солнце']) await press(p, item)
    await press(p, 'Согреть яйцо')
    await expect(p.locator('.loftSpeech')).toContainText('малыш')
  })
})
