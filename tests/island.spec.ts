import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { useTouchScreen } from './touch'
import { fresh, type Profile } from '../src/progress'
import { decode, encode } from '../src/island/studio'
import { lessons, parties, recipes, belt, bins, bugs } from '../src/island/logic'
import { worlds, races } from '../src/island/worlds'
import { directions } from '../src/island/route'

test.use({ contextOptions: { reducedMotion: 'reduce' } })
const data = (p: Page): Promise<Profile> => p.evaluate(() => JSON.parse(localStorage.getItem('bq.save0')!))
const hit = (p: Page, name: string) =>
  p.getByRole('dialog').getByRole('button', { name, exact: true }).click({ timeout: 12000 })
const go = async (p: Page) => {
  await p.goto('./')
  await p.locator('.loftLink').click()
  await p.locator('.isleLink').click()
}
const back = (p: Page) => p.locator('.shipHead .closeBtn').first().click()
const site = (p: Page, n: number) => p.locator('.isleSite').nth(n).click()
const pick = (p: Page, i: number) => p.locator('.skyTiles button').nth(i).click()
const words = ['Up', 'Right', 'Down', 'Left', 'Wait']
async function route(p: Page) {
  await hit(p, 'Show a route')
  await hit(p, 'Run')
  await expect(p.locator('.tripAward')).toBeVisible({ timeout: 7000 })
}

test('all ten compass pieces, alternate endings and eggs are reachable with a new pilot', async ({
  page: p,
}) => {
  test.setTimeout(90000)
  await go(p)
  await site(p, 0)
  await expect(p.locator('.skyTiles button')).toHaveCount(10)
  await hit(p, 'Dino valley')
  await hit(p, 'Left')
  await expect(p.locator('.tripGoal')).toContainText('Boing')
  for (const k of [
    'ArrowRight',
    'ArrowRight',
    'ArrowDown',
    'ArrowDown',
    'ArrowRight',
    'ArrowRight',
    'ArrowRight',
  ])
    await p.keyboard.press(k)
  await hit(p, 'Giant fern')
  await hit(p, 'Hatch your egg')
  await hit(p, 'Hatch')
  await expect(p.locator('.petStage')).toContainText('Hatchling')
  for (const title of ['Sun chips', 'Loop the loop', 'Stargaze']) await hit(p, title)
  await expect(p.locator('.petStage')).toContainText('Star friend')
  await back(p)
  await site(p, 0)
  for (let i = 1; i < worlds.length; i++) {
    if (i === 1) await hit(p, worlds[i].title.en)
    await route(p)
    await hit(p, worlds[i].reward[0].en)
    await hit(p, 'Next planet')
  }
  const profile = await data(p)
  expect(profile.crew.island).toMatchObject({ visits: 1023, choice: 1, buddies: 2, care: 56, partner: 2 })
  expect(profile.records).toEqual({})
  await p.reload()
  await p.locator('.loftLink').click()
  await p.locator('.isleLink').click()
  await expect(p.locator('.skyRainbow')).toBeVisible()
  await site(p, 3)
  await expect(p.locator('.eggTray button>svg')).toHaveCount(1)
  for (let i = 2; i < 6; i++) {
    await p.locator('.eggTray button').nth(i).click()
    await hit(p, 'Hatch')
  }
  await hit(p, 'Bagel')
  await hit(p, 'A mysterious knock')
  await hit(p, 'Tap back')
  for (const name of ['Moon', 'Star', 'Moon', 'Sun', 'Warm the egg']) await hit(p, name)
  expect((await data(p)).crew.island.buddies).toBe(63)
})
test('eight arcade cabinets support replay and safe interruption, including a real Pip routine', async ({
  page: p,
}) => {
  test.setTimeout(80000)
  await go(p)
  await site(p, 1)
  await hit(p, races[0].title.en)
  for (let i = 0; i < 4; i++) {
    await route(p)
    await hit(p, 'Next game')
  }
  for (const name of ['Spin', 'High five', 'Dance', 'Perform']) await hit(p, name)
  await hit(p, 'Stop')
  expect((await data(p)).crew.island.arcade).toBe(15)
  await hit(p, 'Perform')
  await hit(p, 'Next game')
  const choice = (i: number) => p.locator('.answerRow button').nth(i).click()
  await choice(2)
  await expect(p.locator('.gameStatus')).toContainText('ingredient')
  for (const i of recipes.flat()) await choice(i)
  await hit(p, 'Next game')
  for (const i of belt) await choice(bins[i])
  await hit(p, 'Next game')
  for (const bug of bugs) await choice(bug.index)
  await expect(p.locator('.tripAward')).toBeVisible()
  expect((await data(p)).crew.island.arcade).toBe(255)
  await hit(p, 'Play again')
  await expect(p.locator('.fixRow button')).toHaveCount(6)
})
test('programming the drawing swarm, reopening its file and rejecting damaged drawings offline', async ({
  page: p,
  browserName,
}) => {
  test.setTimeout(50000)
  await go(p)
  await site(p, 2)
  // WebKit's offline simulation also makes local File.text() and FileReader
  // fail. Block HTTP(S) there so a local drawing can still be opened.
  if (browserName === 'webkit') await p.context().route(/^https?:/, (route) => route.abort())
  else await p.context().setOffline(true)
  for (const name of ['Blank', 'Draw', 'Turn 45° right', 'Next color', 'On tap', 'Star', 'Flower'])
    await hit(p, name)
  await p.locator('.penOptions select').first().selectOption('8')
  await p.locator('.penOptions select').last().selectOption('6')
  await hit(p, 'Start')
  await hit(p, 'Tap the stars')
  const v = (await data(p)).crew.island
  expect(v.sketches).toBe(3)
  expect(v.sketch).toEqual({ arms: 6, repeat: 8, start: [0, 1, 3], tap: [5, 6] })
  const handle = p.waitForEvent('download')
  await hit(p, 'Save drawing')
  const file = await handle
  const saved = await readFile(await file.path(), 'utf8')
  expect(saved).toBe(encode(v.sketch))
  await hit(p, 'Blank')
  const input = p.locator('.penRoom input')
  const upload = (text: string) =>
    input.setInputFiles({ name: 'drawing.json', mimeType: 'application/json', buffer: Buffer.from(text) })
  await upload(saved)
  await expect(p.locator('.penStage')).toContainText('Drawing opened')
  expect((await data(p)).crew.island.sketch).toEqual(decode(saved))
  for (const damaged of ['[1,1,1,[99],[]]', JSON.stringify(v), ' '.repeat(1400)]) {
    await upload(damaged)
    await expect(p.locator('.penStage')).toContainText('Yours is safe')
    expect((await data(p)).crew.island).toEqual(v)
  }
})
test('the classroom, creative town design, hidden stars and seasonal decorations persist independently', async ({
  page: p,
}) => {
  test.setTimeout(70000)
  await go(p)
  await hit(p, 'Explore')
  for (let i = 1; i <= 3; i++) await hit(p, 'Hidden light ' + i)
  await hit(p, 'Done')
  await hit(p, 'Design')
  await site(p, 0)
  await site(p, 4)
  await hit(p, 'Repaint')
  await hit(p, 'Done')
  await site(p, 0)
  for (const q of lessons) {
    await hit(p, words[directions(q.solution)[q.hole]])
    await hit(p, 'Next student')
  }
  await hit(p, 'Wings')
  await back(p)
  await site(p, 5)
  await pick(p, 0)
  for (let i = 0; i < parties.length; i++) {
    for (const k of parties[i].pattern.slice(-3)) await p.locator('.answerRow button').nth(k).click()
    if (i < 3) await hit(p, 'Next game')
  }
  await hit(p, 'Visit my island')
  await expect(p.locator('.isleSeason span')).toHaveCount(8)
  const v = (await data(p)).crew.island
  expect(v).toMatchObject({
    part: 2,
    students: 31,
    festival: 15,
    season: 4,
    treasures: 7,
    paint: 1,
    sites: [4, 1, 2, 3, 0, 5],
  })
  await p.reload()
  await p.locator('.shipEntry').click()
  await hit(p, 'My island')
  await hit(p, 'Field guide')
  expect((await data(p)).crew.island).toEqual(v)
  await hit(p, 'Crew')
  await expect(p.locator('.guide')).toContainText('Graduates · 5/5')
})

test('a field guide link starts the selected trip and a repair preserves later commands', async ({
  page: p,
}) => {
  await go(p)
  await hit(p, 'Field guide')
  await hit(p, 'Treasures')
  await p.locator('.guide .skyTiles button').nth(1).click()
  await expect(p.locator('.tripBoard')).toBeFocused()
  await expect(p.locator('.tripView h3')).toHaveText('Bubble reef')
  await hit(p, 'Program')
  for (const name of ['Left', 'Right', 'Down', 'Right', 'Run']) await hit(p, name)
  await expect(p.locator('.tripGoal')).toContainText('Boing')
  await hit(p, 'Right')
  await expect(p.locator('.tripCode button')).toHaveCount(4)
  await hit(p, 'Run')
  await expect(p.locator('.tripAward')).toBeVisible()
  await p.reload()
  expect((await data(p)).crew.island.visits).toBe(2)
})

test('Russian keyboard route, egg, pet growth, art and flight book survive a reload', async ({ page: p }) => {
  test.setTimeout(50000)
  await p.addInitScript(() => {
    localStorage.setItem('bq.lang', 'ru')
    localStorage.setItem('bq.sound', '0')
  })
  await go(p)
  await hit(p, 'Экспедиции')
  await hit(p, 'Долина динозавров')
  for (const k of ['Right', 'Right', 'Down', 'Down', 'Right', 'Right', 'Right'])
    await p.keyboard.press('Arrow' + k)
  await hit(p, 'Огромный папоротник')
  await hit(p, 'Вылупи малыша')
  await hit(p, 'Вылупиться')
  await hit(p, 'Солнечные чипсы')
  await expect(p.locator('.nursery')).toContainText('крылышки')
  await hit(p, 'Вираж')
  await hit(p, 'Считать звёзды')
  await expect(p.locator('.nursery')).toContainText('Звёздная корона')
  await back(p)
  await hit(p, 'Рисовалка')
  await hit(p, 'Старт')
  await hit(p, 'Коснись звёзд')
  await p.reload()
  await p.locator('.loftLink').click()
  await p.locator('.isleLink').click()
  await hit(p, 'Мой альбом')
  await hit(p, 'Сувениры')
  await expect(p.locator('.guide')).toContainText('Огромный папоротник')
  await hit(p, 'Команда')
  await p.locator('.friends button').nth(1).click()
  await expect(p.locator('.petStage')).toContainText('Звёздный друг')
  expect((await data(p)).crew.island).toMatchObject({
    visits: 1,
    buddies: 2,
    care: 56,
    partner: 2,
    sketches: 3,
  })
})

test.describe('on a small touch screen', () => {
  useTouchScreen(320, 568)
  test('Russian touch controls, reduced motion, compact header and star play', async ({ page: p }) => {
    test.setTimeout(45000)
    const old = fresh()
    old.crew.plant = 3
    await p.addInitScript((s) => {
      localStorage.setItem('bq.lang', 'ru')
      localStorage.setItem('bq.save0', s)
    }, JSON.stringify(old))
    await p.goto('./')
    await p.locator('.loftLink').tap()
    await p.locator('.loftToss').tap()
    await p.locator('.loftActor').tap()
    await expect(p.locator('.bigPip')).toHaveAttribute('data-action', 'catch')
    await p.locator('.isleLink').tap()
    const fits = async () =>
      expect(await p.locator('dialog').evaluate((d) => d.scrollWidth - d.clientWidth)).toBeLessThanOrEqual(2)
    await fits()
    await p.locator('.isleSite').first().tap()
    await p.locator('.skyTiles button').last().tap()
    await expect(p.locator('.tripBoard')).toBeInViewport()
    await fits()
    await p.getByRole('button', { name: 'Вправо', exact: true }).tap()
    await expect(p.locator('.tripCode button')).toHaveCount(1)
    await back(p)
    await p.setViewportSize({ width: 640, height: 360 })
    for (let i = 1; i < 6; i++) {
      await site(p, i)
      await fits()
      await back(p)
    }
    expect((await data(p)).crew.plant).toBe(3)
    expect((await data(p)).crew.island.built).toBe(63)
  })
})
