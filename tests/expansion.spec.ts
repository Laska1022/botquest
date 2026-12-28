import { test, expect, type Page } from '@playwright/test'
import { fresh, type Profile } from '../src/progress'
import { blank } from '../src/builderModel'
import { projects } from '../src/lab/projects'
import { flights } from '../src/orbit/flights'
import { useTouchScreen } from './touch'
const saved = (p: Page): Promise<Profile> => p.evaluate(() => JSON.parse(localStorage.getItem('bq.save0')!))
const button = (p: Page, name: string) => p.getByRole('dialog').getByRole('button', { name, exact: true })
const forward = (p: Page) => p.locator('.bqe-palette [data-op=move]').click()
const hub = async (p: Page, label: string) => {
  await p.locator('.shipEntry').click()
  await button(p, label).click()
}
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('bq.reduce', '1'))
})

test('a guardian can join BIKO without earning story parts or overwriting a draft', async ({ page: p }) => {
  test.setTimeout(55000)
  await p.goto('./')
  await forward(p)
  await p.locator('.map').click()
  await p.locator('.guardianGate').click()
  await expect(p.locator('.guardianHeading')).toContainText('0/10')
  await button(p, 'Help · Coral').press('Enter')
  await p.locator('.hintBtn').click()
  await p.locator('.bubble .closeBtn').click()
  for (const op of ['move', 'move', 'left', 'move', 'move', 'right', 'move', 'move'])
    await p.locator('.bqe-palette [data-op=' + op + ']').click()
  await p.locator('.speed').click()
  await p.locator('.speed').click()
  await p.locator('.go').click()
  await expect(p.locator('.guardianWin')).toContainText('1/10', { timeout: 12000 })
  await button(p, 'Bring along').click()
  await button(p, 'Continue story').click()
  await expect(p.locator('.bqe-row')).toHaveCount(1)
  await expect(p.locator('.scene .guardianFace')).toHaveCount(1)
  await p.reload()
  await hub(p, 'World guardians')
  await expect(p.locator('.guardianHeading')).toContainText('1/10')
  await p.locator('.guardianStart').click()
  await expect(p.locator('.bqe-row')).toHaveCount(8)
  const player = await saved(p)
  expect(player.crew).toMatchObject({ guardians: 1, buddy: 1 })
  expect(player.current).toBe(0)
  expect(player.records).toEqual({})
})

test('mini practice after two failed runs restores the exact story draft and attempt count', async ({
  page: p,
}) => {
  await p.goto('./')
  await forward(p)
  for (let i = 0; i < 2; i++) {
    await p.locator('.go').click()
    await expect(p.getByRole('button', { name: 'Review my run' })).toBeVisible()
  }
  await p.getByRole('button', { name: 'Mini practice' }).click()
  await expect(p.locator('.missionText')).toContainText('Take two steps')
  await forward(p)
  await forward(p)
  await p.locator('.go').click()
  await button(p, 'Continue story').click()
  await expect(p.locator('.bqe-row')).toHaveCount(1)
  const player = await saved(p)
  expect(player.programs['adventurer-1-1']).toEqual([{ op: 'move' }])
  expect(Object.keys(player.records)).toEqual(['1-1'])
  expect(player.records['1-1']).toMatchObject({ attempts: 2, hints: 0, stars: 0 })
})

test('all five paired flights use separate plans, a handoff and a joint launch', async ({ page: p }) => {
  test.setTimeout(90000)
  await p.goto('./')
  await hub(p, 'Two players')
  const name: Record<string, string> = { R: 'Right', U: 'Up', W: 'Wait', D: 'Down', L: 'Left' }
  for (const [i, f] of flights.entries()) {
    for (const [pilot, line] of f.reference.entries()) {
      if (pilot === 1) {
        await expect(p.locator('.flight-handoff')).toBeVisible()
        await expect(p.locator('.team-flight .orbit-blocks')).toHaveCount(0)
        await button(p, 'My turn').click()
      }
      for (const op of line)
        await p
          .locator('.team-flight .orbit-palette')
          .getByRole('button', { name: name[op], exact: true })
          .click()
      await button(p, 'Ready').click()
    }
    if (!i) {
      await button(p, 'Edit Nova').click()
      await expect(p.locator('.orbit-blocks button')).toHaveCount(2)
      await button(p, 'Ready').click()
    }
    await button(p, 'Fly together').click()
    await expect(p.locator('.team-flight .orbit-win')).toBeVisible()
    expect((await saved(p)).crew.team).toBe((1 << (i + 1)) - 1)
    if (i < 4) await button(p, 'Next flight').click()
  }
  await expect(p.locator('.team-flight')).toContainText('All five flights complete')
  await p.reload()
  await p.locator('.shipEntry').click()
  await expect(button(p, 'Two players')).toContainText('5/5')
  expect((await saved(p)).records).toEqual({})
})

test('advanced projects retain the original certificate and accept corrected Python', async ({ page: p }) => {
  const player = fresh()
  player.crew.lab = 63
  await p.addInitScript((data) => localStorage.setItem('bq.save0', JSON.stringify(data)), player)
  await p.goto('./')
  await hub(p, 'Python lab')
  await button(p, 'Projects').click()
  await expect(p.locator('.bql-certificate')).toBeVisible()
  await p.locator('.bql-actions .primary').click()
  await expect(p.locator('.bql-error')).toBeVisible()
  for (const [i, project] of projects.entries()) {
    await p.locator('.bql textarea').fill(project.example)
    await p.locator('.bql-actions .primary').click()
    await expect(p.locator('.bql-pass')).toBeVisible()
    if (i < 5) await button(p, 'Next mission').click()
  }
  await expect(p.locator('.bql-projects-done')).toBeVisible()
  expect((await saved(p)).crew.lab).toBe(4095)
  expect((await saved(p)).records).toEqual({})
})

test('a saved adventure resumes and a file only imports boards after a preview', async ({ page: p }) => {
  const stages = [1, 2].map((x) => ({ ...blank(), goal: { x, y: 2 } }))
  await p.addInitScript((data) => localStorage.setItem('botquest.builder.0', JSON.stringify(data)), {
    draft: blank(),
    saves: stages,
  })
  const open = async () => {
    await hub(p, 'Level editor')
    await p.locator('.voyageBuilder summary').click()
  }
  await p.goto('./')
  await open()
  const pane = p.locator('.voyageBuilder')
  await pane.getByRole('textbox').fill('Луна')
  const levels = pane.locator('.row').first().locator('button')
  await levels.nth(0).click()
  await levels.nth(1).click()
  await button(p, 'Save adventure').click()
  const download = p.waitForEvent('download')
  await button(p, 'Export adventure').click()
  const stream = await (await download).createReadStream()
  const pieces: Buffer[] = []
  for await (const chunk of stream) pieces.push(chunk)
  const bytes = Buffer.concat(pieces)
  expect(JSON.parse(bytes.toString())).toEqual({ version: 1, title: 'Луна', stages })
  await pane.locator('.primary').click()
  await forward(p)
  await p.locator('.go').click()
  await expect(p.locator('.winner')).toBeVisible()
  await p.reload()
  await open()
  await pane.getByRole('combobox').selectOption('Луна')
  await button(p, 'Resume adventure').click()
  await expect(p.locator('.ribbon')).toContainText('2/2')
  await p.reload()
  await open()
  const upload = (buffer: Buffer) =>
    pane
      .locator('input[type=file]')
      .setInputFiles({ name: 'route.json', mimeType: 'application/json', buffer })
  await upload(Buffer.from('{"version":1,"title":"Test","stages":[],"completed":10}'))
  await expect(pane.getByRole('status')).toContainText('16 KB')
  await upload(bytes)
  await expect(pane.locator('.voyagePreview')).toContainText('Луна')
  await expect(pane.locator('.primary')).toBeDisabled()
  await button(p, 'Use adventure').click()
  await button(p, 'Save adventure').click()
  await expect(pane.getByRole('status')).toContainText('taken')
  expect(
    await p.evaluate(() => JSON.parse(localStorage.getItem('botquest.adventures.0')!)[0].completed),
  ).toBe(1)
  expect((await saved(p)).records).toEqual({})
})

test.describe('compact Russian touch layout', () => {
  useTouchScreen(320, 658)
  test('the guardian map, project track and co-op controls stay reachable', async ({ page: p }) => {
    await p.addInitScript(() => localStorage.setItem('bq.lang', 'ru'))
    await p.goto('./')
    await p.locator('.shipEntry').tap()
    for (const [name, selector] of [
      ['Два игрока', '.team-flight'],
      ['Уроки Python', '.bql'],
      ['Стражи миров', '.guardianAtlas'],
    ]) {
      await button(p, name).tap()
      await expect(p.locator(selector)).toBeVisible()
      if (name === 'Уроки Python') await button(p, 'Проекты').tap()
      expect(await p.locator('dialog').evaluate((d) => d.scrollWidth - d.clientWidth)).toBeLessThanOrEqual(3)
      if (name !== 'Стражи миров') await p.locator('.shipHead button').first().tap()
    }
    await p.locator('.guardianTrail button').last().tap()
    await p.locator('.guardianStart').tap()
    await expect(p.locator('.ribbon')).toContainText('Сол')
    await expect(p.locator('.go')).toBeInViewport({ ratio: 0.98 })
  })
})
