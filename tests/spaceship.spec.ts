import { test, expect, type Page } from '@playwright/test'
import { fresh, type Profile } from '../src/progress'
import { exercises } from '../src/lab/exercises'
import { trials, secretTrial } from '../src/orbit/trials'
import { useTouchScreen } from './touch'
import { blank } from '../src/builderModel'

const dialog = (p: Page) => p.getByRole('dialog')
const pilot = (p: Page): Promise<Profile> => p.evaluate(() => JSON.parse(localStorage.getItem('bq.save0')!))
const button = (p: Page, name: string) => dialog(p).getByRole('button', { name, exact: true })
const openShip = async (p: Page) => p.locator('.shipEntry').click()
const back = (p: Page) => p.locator('.shipHead button:first-child').click()
const close = (p: Page) => p.locator('.shipHead button:last-child').click()
async function start(p: Page) {
  await p.addInitScript(() => localStorage.setItem('bq.reduce', '1'))
  await p.goto('./')
}

test('a real repair is unique and the ship restores the victory screen', async ({ page: p }) => {
  await start(p)
  for (let i = 0; i < 3; i++) await p.locator('.bqe-palette button[data-op=move]').click()
  await p.locator('.go').click()
  await expect(p.locator('.winningPart')).toContainText('Ship part found!')
  await p.locator('.winningPart').click()
  await expect(p.locator('.roomTabs button').first()).toContainText('1/50')
  await expect(p.locator('.shipMeter')).toContainText('1/150')
  await close(p)
  await button(p, 'Replay').click()
  await p.locator('.go').click()
  await expect(p.locator('.winningPart')).toContainText('Part already installed')
  await expect(p.locator('.winningPart')).toContainText('1/150')
  await button(p, 'Next mission').click()
  await expect(p.locator('.ribbon')).toContainText('Mission 2')
})

test('teaching, prediction and failure replay preserve the active program and awards', async ({
  page: p,
}) => {
  await start(p)
  await p.locator('.bqe-palette button[data-op=move]').click()
  await openShip(p)
  await button(p, 'Predict the stop').click()
  await button(p, 'Tile 2 / 3').click()
  await expect(p.locator('.reviewRoom')).toContainText('Exactly!')
  await back(p)
  await button(p, 'Teach Pip').click()
  await p.locator('.drillChoices button').first().click()
  await expect(p.locator('.coachBubble')).toContainText('One step')
  for (const i of [1, 0, 2, 2, 1, 0]) {
    await p.locator('.drillChoices button').nth(i).click()
    await expect(p.locator('.fixedChip')).toBeVisible()
    await button(p, 'Next puzzle').click()
  }
  await expect(p.locator('.practiceSteps')).toContainText('6/6')
  await close(p)
  const saved = await pilot(p)
  expect(saved.crew.taught).toBe(63)
  expect(saved.records).toEqual({})
  await p.locator('.go').click()
  await p.getByRole('button', { name: 'Review my run' }).click()
  await button(p, 'Step back').click()
  await expect(p.locator('.reviewRoom')).toContainText('0 / 1')
  await button(p, 'Step forward').click()
  await expect(p.locator('.reviewRoom')).toContainText('stopped before the goal')
  await close(p)
  await p.locator('.go').click()
  await expect(p.locator('.bubble')).toContainText('Teach Pip')
  await p.reload()
  await expect(p.locator('.bqe-row')).toHaveCount(1)
  const after = await pilot(p)
  expect(after.crew.practice[0]).toBe(2)
  expect(after.programs).toEqual(saved.programs)
  expect(after.records['1-1']).toMatchObject({ attempts: 2, hints: 0, stars: 0 })
})

test('all trials including the hidden garden and the cooperative boss are playable', async ({ page: p }) => {
  // The full route includes both pilots' programs and over 100 individual controls.
  test.setTimeout(90000)
  await start(p)
  await openShip(p)
  for (let i = 0; i < 3; i++) await p.locator('.findStar').first().click()
  await button(p, 'Star trials').click()
  const acts: Record<string, string> = {
    L: 'Left',
    R: 'Right',
    U: 'Up',
    D: 'Down',
    E: 'Charge',
    W: 'Wait',
    F: 'Call F',
    '?': 'If rain ↓ else ↑',
  }
  for (const [i, trial] of [...trials, secretTrial].entries()) {
    await p.locator('.orbit nav button').nth(i).click()
    for (const [j, route] of trial.reference.entries()) {
      if (j === 1 && route) await p.locator('.orbit-line-name').nth(1).click()
      for (const op of route)
        await p.locator('.orbit-palette').getByRole('button', { name: acts[op], exact: true }).click()
    }
    await p.locator('.orbit-go').click()
    await expect(p.locator('.orbit-win')).toBeVisible()
  }
  await back(p)
  await expect(button(p, 'Star trials')).toContainText('11/11')
  await close(p)
  await p.reload()
  await openShip(p)
  await expect(button(p, 'Star trials')).toContainText('11/11')
  expect((await pilot(p)).records).toEqual({})
})

test('Python lab uses safe input and unlocks the certificate after six challenges', async ({ page: p }) => {
  await start(p)
  await openShip(p)
  await button(p, 'Python lab').click()
  const input = p.locator('.bql input, .bql textarea')
  await input.fill('import os')
  await p.locator('.bql-actions .primary').click()
  await expect(p.locator('.bql-error')).toBeVisible()
  for (const [i, ex] of exercises.entries()) {
    await input.fill(ex.example)
    await p.locator('.bql-actions .primary').click()
    await expect(p.locator('.bql-pass')).toBeVisible()
    if (i < 5) await button(p, 'Next mission').click()
  }
  await expect(p.locator('.bql-certificate')).toContainText('Junior Programmer Certificate')
  expect((await pilot(p)).crew.lab).toBe(63)
  expect((await pilot(p)).records).toEqual({})
})

test.describe('small screen', () => {
  useTouchScreen(360, 800)
  test('Russian touch controls and customization persist per pilot', async ({ page: p }) => {
    await p.addInitScript(() => localStorage.setItem('bq.lang', 'ru'))
    await start(p)
    await p.locator('.shipEntry').tap()
    await p.locator('.roomTabs button').first().tap()
    await expect(p.locator('.coreSpin')).toHaveCount(1)
    await p.locator('.roomTabs button').nth(1).tap()
    for (let i = 0; i < 3; i++) await p.locator('.deckTalk .primary').tap()
    await button(p, 'Мастерская').tap()
    await button(p, 'Пип 2').tap()
    await button(p, 'Сердце').tap()
    await button(p, 'Корабль 4').tap()
    await close(p)
    await p.reload()
    await openShip(p)
    await expect(p.locator('.deckTalk')).toContainText('К питомцам')
    await button(p, 'Мастерская').tap()
    await expect(button(p, 'Сердце')).toHaveAttribute('aria-pressed', 'true')
    await expect(button(p, 'Пип 2')).toHaveAttribute('aria-pressed', 'true')
    await expect(button(p, 'Корабль 4')).toHaveAttribute('aria-pressed', 'true')
    await close(p)
    await p.locator('header button:last-child').tap()
    await button(p, 'Игроки').tap()
    await dialog(p).locator('.modeMenu button').nth(1).tap()
    await openShip(p)
    await expect(p.locator('.deckTalk')).toContainText('Полить 0/3')
    expect((await pilot(p)).crew).toMatchObject({ plant: 3, hull: 3, color: 1, crest: 2 })
  })
})
test('pause on the final move suspends completion until the player resumes', async ({ page: p }) => {
  await start(p)
  await p.locator('.bqe-palette button[data-op=move]').click()
  await p.locator('.go').click()
  await p.locator('.go').click()
  await p.waitForTimeout(820)
  expect((await pilot(p)).crew.practice).toEqual([0, 0, 0])
  await expect(p.getByRole('button', { name: 'Review my run' })).toHaveCount(0)
  await p.locator('.go').click()
  await expect(p.getByRole('button', { name: 'Review my run' })).toBeVisible()
  expect((await pilot(p)).crew.practice).toEqual([1, 0, 0])
})
test('keyboard navigation, Pip speech and mute work together', async ({ page: p }) => {
  await p.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      document.documentElement.dataset.requested = this.src
      this.addEventListener(
        'playing',
        () => {
          document.documentElement.dataset.playing = this.src
        },
        { once: true },
      )
      return play.call(this)
    }
  })
  await start(p)
  await p.locator('.shipEntry').press('Enter')
  await expect(p.locator('html')).toHaveAttribute('data-playing', /en-hello\.wav$/)
  await p.locator('.roomTabs button').nth(2).press('Space')
  await expect(p.locator('.deckTalk')).toContainText('Pick a star')
  await expect(p.locator('html')).toHaveAttribute('data-playing', /en-bridge\.wav$/)
  await p.keyboard.press('Escape')
  await p.locator('header button:last-child').press('Enter')
  await dialog(p).getByRole('checkbox', { name: 'Pip’s voice' }).uncheck()
  await p.keyboard.press('Escape')
  await p.reload()
  await openShip(p)
  await p.locator('.roomTabs button').first().press('Enter')
  await expect(p.locator('.deckTalk')).toContainText('Engines on')
  await close(p)
  expect(await p.locator('html').getAttribute('data-requested')).toBeNull()
})
test('importing a legacy pilot, improving a star rating and exporting retain one part and the same program', async ({
  page: p,
}) => {
  const old = { ...fresh(), crew: undefined, assisted: undefined }
  old.programs['adventurer-1-1'] = Array.from({ length: 3 }, () => ({ op: 'move' as const }))
  old.records['1-1'] = { stars: 1, hints: 4, attempts: 1, world: 1, gems: 1 }
  await start(p)
  const report = async () => {
    await p.locator('header button:last-child').click()
    await button(p, 'Parent & teacher report').click()
  }
  await report()
  p.once('dialog', (message) => message.accept())
  await p.locator('input[type=file]').setInputFiles({
    name: 'old.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(old)),
  })
  await expect(p.locator('.bqe-row')).toHaveCount(3)
  await p.locator('.go').click()
  await expect(p.locator('.winningPart')).toContainText('Part already installed')
  await expect(p.locator('.winningPart')).toContainText('1/150')
  await button(p, 'Replay').click()
  await p.reload()
  await report()
  const download = p.waitForEvent('download')
  await button(p, 'Export progress').click()
  const file = await (await download).createReadStream()
  let json = ''
  for await (const piece of file) json += piece.toString()
  const restored = JSON.parse(json)
  expect(restored.programs).toEqual(old.programs)
  expect(restored.records['1-1'].stars).toBe(3)
  expect(restored.crew).toEqual(fresh().crew)
})
test('a custom adventure follows the chosen order without awarding story parts', async ({ page: p }) => {
  const saves = [1, 2].map((x) => ({ ...blank(), goal: { x, y: 2 } }))
  const library = JSON.stringify({ draft: blank(), saves })
  await p.addInitScript((value) => localStorage.setItem('botquest.builder.0', value), library)
  await start(p)
  await openShip(p)
  await button(p, 'Level editor').click()
  await p.locator('.voyageBuilder summary').click()
  const choices = p.locator('.voyageBuilder .row').first().locator('button')
  await choices.first().click()
  await choices.nth(1).click()
  await p.locator('.voyageBuilder .primary').click()
  for (let n = 1; n <= 2; n++) {
    await expect(p.locator('.ribbon')).toContainText(n + '/2')
    for (let i = 0; i < n; i++) await p.locator('.bqe-palette button[data-op=move]').click()
    await p.locator('.go').click()
    if (n === 1) await button(p, 'Next mission').click()
  }
  await expect(dialog(p)).toContainText('Adventure complete!')
  expect((await pilot(p)).records).toEqual({})
  expect(await p.evaluate(() => JSON.parse(localStorage.getItem('botquest.builder.0')!).saves)).toEqual(saves)
})
test('a completed original pilot gets every repair and can launch', async ({ page: p }) => {
  const data = fresh()
  for (let w = 1; w <= 10; w++)
    for (let i = 1; i <= 15; i++)
      data.records[w + '-' + i] = { world: w, gems: 1, stars: 3, hints: 0, attempts: 1 }
  await p.addInitScript(
    (s) => localStorage.setItem('bq.save0', s),
    JSON.stringify({ ...data, crew: undefined }),
  )
  await start(p)
  await openShip(p)
  await expect(p.locator('.shipMeter')).toContainText('150/150')
  await button(p, 'Fly home!').click()
  await expect(p.locator('.shipFlying')).toBeVisible()
  await expect(p.locator('.deckTalk')).toContainText('home')
})
