import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { blank, type Library } from '../src/builderModel'
import { fresh, type Profile } from '../src/progress'

test.use({ contextOptions: { reducedMotion: 'reduce' } })
test.beforeEach(() => test.setTimeout(60000))

const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const read = (p: Page, key: string) => p.evaluate((k) => localStorage.getItem(k), key)
const pilot = async (p: Page): Promise<Profile> => JSON.parse((await read(p, 'bq.save0'))!)
const library = async (p: Page): Promise<Library> => JSON.parse((await read(p, 'botquest.builder.0'))!)
const start = async (p: Page) => {
  await p.goto('./')
  await expect(p.locator('.bqe-palette')).toBeVisible()
}
const build = async (p: Page) => {
  await button(p, 'Play modes').click()
  await button(p, 'Level editor').click()
}
const win = { attempts: 1, hints: 0, stars: 3, gems: 1, world: 1 }
async function download(p: Page, name: string) {
  const file = p.waitForEvent('download')
  await button(p, name).click()
  return readFile(await (await file).path(), 'utf8')
}

test('an edit in a single tab is stored as soon as it appears on screen', async ({ page }) => {
  await start(page)
  const saved = await page.evaluate(() => {
    return new Promise((resolve) => {
      const observer = new MutationObserver(() => {
        if (!document.querySelector('.bqe-row')) return
        observer.disconnect()
        resolve(JSON.parse(localStorage.getItem('bq.save0')!).programs['adventurer-1-1'])
      })
      observer.observe(document.querySelector('aside')!, { childList: true, subtree: true })
      document.querySelector<HTMLButtonElement>('.bqe-palette [data-op=move]')!.click()
    })
  })
  expect(saved).toEqual([{ op: 'move' }])
})

test('a stale tab cannot replace a win by opening settings or editing an old draft', async ({
  page,
  context,
}) => {
  await start(page)
  const other = await context.newPage()
  await other.clock.install()
  await start(other)
  await page.bringToFront()
  for (let i = 0; i < 3; i++) await page.locator('.bqe-palette [data-op=move]').click()
  await button(page, 'Run').click()
  await expect(page.locator('.winner')).toBeVisible()
  await page.close()
  await other.bringToFront()
  await button(other, 'Settings').click()
  // Cross a full activity flush, even if the warning was already displayed.
  await other.clock.runFor(16000)
  await other.keyboard.press('Escape')
  await expect(other.getByRole('status')).toContainText('another tab')
  await other.locator('.bqe-palette [data-op=left]').click()
  await expect(other.locator('.bqe-row')).toHaveCount(1)
  expect((await pilot(other)).records['1-1']).toEqual(win)
  other.once('dialog', (d) => d.accept())
  await button(other, 'Load saved pilot').click()
  await expect(other.locator('.bqe-row')).toHaveCount(3)
  await other.reload()
  await expect(other.locator('.bqe-row')).toHaveCount(3)
  await button(other, 'World map').click()
  await expect(other.getByRole('button', { name: /^Mission 2 / })).toBeEnabled()
})

test('two tabs can work on independent pilot slots without redirecting each other', async ({
  page,
  context,
}) => {
  await start(page)
  const other = await context.newPage()
  await start(other)
  await button(other, 'Settings').click()
  await button(other, 'Players').click()
  await other.getByRole('button', { name: /^Pilot 2 / }).click()
  await other.locator('.bqe-palette [data-op=move]').click()
  await page.locator('.bqe-palette [data-op=left]').click()
  const program = async (i: number) => {
    const pilot = JSON.parse((await read(page, 'bq.save' + i))!) as Profile
    return pilot.programs['adventurer-1-1']
  }
  await expect.poll(() => program(0)).toEqual([{ op: 'left' }])
  await expect.poll(() => program(1)).toEqual([{ op: 'move' }])
  expect(await read(page, 'bq.slot')).toBe('1')
  for (const tab of [page, other]) await expect(tab.getByText(/another tab/)).toHaveCount(0)
})

test('editing a stale level draft preserves another tab’s saved level', async ({ page, context }) => {
  await start(page)
  const other = await context.newPage()
  await start(other)
  await build(page)
  await build(other)
  await page.getByLabel('Width').selectOption('6')
  await button(page, 'Save level').click()
  await expect.poll(async () => (await library(page)).saves.length).toBe(1)
  await other.getByLabel('Height').selectOption('7')
  await expect(other.locator('.builder [role=status]').first()).toContainText('another tab')
  await button(other, 'Save level').click()
  await other.reload()
  await build(other)
  const saved = await library(other)
  expect(saved.saves).toEqual([saved.draft])
  expect(saved.draft.grid[0]).toHaveLength(6)
  expect(saved.draft.grid).toHaveLength(5)
})

test('recovery keeps good entries and the original pilot and library until explicitly saved', async ({
  page,
}) => {
  const badPilot = JSON.stringify({
    ...fresh(),
    records: { '1-1': win },
    programs: { 'adventurer-1-1': [{ op: 'move' }], 'adventurer-1-2': [{ op: 'typo' }] },
  })
  const badLevels = JSON.stringify({ draft: blank(), saves: [blank(), { ...blank(), energy: -1 }] })
  await start(page)
  await page.evaluate(
    ([p, l]) => {
      localStorage.setItem('bq.save0', p)
      localStorage.setItem('botquest.builder.0', l)
    },
    [badPilot, badLevels],
  )
  await page.reload()
  await expect(page.locator('.bqe-row')).toHaveCount(1)
  await expect(button(page, 'Stars 3')).toBeVisible()
  await expect(page.getByRole('status')).toContainText('original is untouched')
  expect(await download(page, 'Download original')).toBe(badPilot)
  await page.reload()
  await expect(page.locator('.bqe-row')).toHaveCount(1)
  expect(await read(page, 'bq.save0')).toBe(badPilot)
  await button(page, 'Save recovered progress').click()
  await expect(page.getByRole('status')).toHaveCount(0)
  expect(await read(page, 'bq.save0.previous')).toBe(badPilot)
  expect((await pilot(page)).programs).toEqual({ 'adventurer-1-1': [{ op: 'move' }] })
  await build(page)
  await page.getByLabel('Width').selectOption('7')
  expect(await read(page, 'botquest.builder.0')).toBe(badLevels)
  await button(page, 'Save recovered levels').click()
  await expect.poll(() => read(page, 'botquest.builder.0.previous')).toBe(badLevels)
  expect(await download(page, 'Download previous levels')).toBe(badLevels)
  await page.reload()
  await expect(button(page, 'Stars 3')).toBeVisible()
  await build(page)
  expect((await library(page)).saves).toEqual([blank()])
  await expect(page.getByLabel('Width')).toHaveValue('7')
})

test('malformed imports never reach confirmation and an accepted replacement keeps the old pilot', async ({
  page,
}) => {
  await start(page)
  await page.locator('.bqe-palette [data-op=right]').click()
  await button(page, 'Settings').click()
  await button(page, 'Parent & teacher report').click()
  const upload = (data: unknown) =>
    page.locator('.report input[type=file]').setInputFiles({
      name: 'pilot.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(data)),
    })
  const dialogs: string[] = []
  page.on('dialog', async (dialog) => {
    dialogs.push(dialog.message())
    if (dialogs.length === 1) await dialog.dismiss()
    else await dialog.accept()
  })
  await upload({ ...fresh(), records: false, programs: 42 })
  await expect(page.locator('.report [role=status]')).toContainText('Check the file')
  await upload({ ...fresh(), records: { '1-999': { ...win, gems: 144 } } })
  await expect(page.locator('.report [role=status]')).toContainText('Check the file')
  expect((await pilot(page)).programs['adventurer-1-1']).toEqual([{ op: 'right' }])
  expect(dialogs).toEqual([])
  await upload({ ...fresh(), records: { '1-1': win } })
  await expect.poll(() => dialogs.length).toBe(1)
  expect(dialogs[0]).toContain('Completed 1/150')
  expect(await read(page, 'bq.save0.previous')).toBeNull()
  expect((await pilot(page)).programs['adventurer-1-1']).toEqual([{ op: 'right' }])
  await upload({ ...fresh(), records: { '1-1': win } })
  await expect(button(page, 'Stars 3')).toBeVisible()
  expect(dialogs).toHaveLength(2)
  const previous = (await read(page, 'bq.save0.previous'))!
  expect(JSON.parse(previous).programs['adventurer-1-1']).toEqual([{ op: 'right' }])
  await page.reload()
  await expect(button(page, 'Stars 3')).toBeVisible()
  await button(page, 'Settings').click()
  await button(page, 'Parent & teacher report').click()
  expect(await download(page, 'Export previous pilot')).toBe(previous)
})
