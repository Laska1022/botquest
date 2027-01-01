import { expect, test, type Page } from '@playwright/test'
import type { Profile } from '../src/progress'

test.use({ contextOptions: { reducedMotion: 'reduce' } })
test.beforeEach(async ({ page }) => {
  test.setTimeout(60000)
  await page.goto('./')
})
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const saved = (p: Page): Promise<Profile> => p.evaluate(() => JSON.parse(localStorage.getItem('bq.save0')!))
const move = (p: Page) => p.locator('.bqe-palette [data-op=move]').click()
async function hints(p: Page, n = 4) {
  await button(p, 'Hint').click()
  for (let i = 1; i < n; i++) await button(p, 'Next hint').click()
}

test('a Sensor Island hint gives a useful loop and Undo restores the original draft', async ({ page }) => {
  await button(page, 'World map').click()
  await page.getByRole('button', { name: /Sensor Island/ }).click()
  await page.getByRole('button', { name: /^Mission 1 / }).click()
  await move(page)
  await hints(page)
  await button(page, 'Use these blocks').click()
  const id = 'adventurer-4-1'
  await expect(page.locator('.bqe-row').first()).toHaveAttribute('data-op', 'repeat')
  await expect.poll(async () => (await saved(page)).assisted[id]).toBe(true)
  await button(page, 'Undo').click()
  await expect(page.locator('.bqe-row')).toHaveAttribute('data-op', 'move')
  await expect.poll(async () => (await saved(page)).assisted[id]).toBeUndefined()
  await button(page, 'Redo').click()
  await expect.poll(async () => (await saved(page)).assisted[id]).toBe(true)
  await page.reload()
  await expect(page.locator('.bqe-row').first()).toHaveAttribute('data-op', 'repeat')
})

test('undoing Clear restores the scoring limit even across reload', async ({ page }) => {
  await hints(page)
  await button(page, 'Use these blocks').click()
  await button(page, 'Clear program').click()
  await button(page, 'Undo').click()
  await expect.poll(async () => (await saved(page)).assisted['adventurer-1-1']).toBe(true)
  await page.reload()
  await move(page)
  await move(page)
  await button(page, 'Run').click()
  await expect(page.locator('.winner .stars.big')).toHaveAttribute('aria-label', '1/3')
})

test('a winning plan needs no extra block in either language', async ({ page }) => {
  for (let i = 0; i < 3; i++) await move(page)
  await hints(page, 3)
  await expect(page.getByRole('status')).toContainText('run the plan')
  await expect(page.locator('.bubble .sample, .bqe-suggest')).toHaveCount(0)
  await button(page, 'Settings').click()
  await button(page, 'Русский').click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('status')).toContainText('Запустим план')
  await button(page, 'Ещё подсказка').click()
  await expect(button(page, 'Вставить блоки')).toHaveCount(0)
  await expect(page.locator('.bqe-row')).toHaveCount(3)
})

test('both kinds of demonstration preserve Undo and Redo', async ({ page }) => {
  await move(page)
  await move(page)
  await button(page, 'Clear program').click()
  await hints(page)
  await button(page, 'Watch solution').click()
  await button(page, 'End demo').click()
  await button(page, 'Undo').click()
  await expect(page.locator('.bqe-row')).toHaveCount(2)
  await page.locator('.missionText').click()
  await button(page, 'Watch BIKO try the first steps').click()
  await button(page, 'End demo').click()
  await button(page, 'Redo').click()
  await expect(page.locator('.bqe-row')).toHaveCount(0)
  await button(page, 'Undo').click()
  await expect(page.locator('.bqe-row')).toHaveCount(2)
})
