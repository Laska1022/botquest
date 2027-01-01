import { expect, test } from '@playwright/test'

test.use({ contextOptions: { reducedMotion: 'reduce' } })
for (const op of ['add', 'sub']) {
  test('the counter stays visible and accessible with only ' + op + ' and move', async ({ page }) => {
    const step = op === 'add' ? 1 : -1
    const board = {
      grid: ['..'],
      start: { x: 0, y: 0, dir: 1 },
      goal: { x: 1, y: 0 },
      energy: 20,
      collectAll: false,
      activateAll: false,
      allowed: [op, 'move'],
      counterGoal: step * 2,
    }
    await page.goto('./')
    await page.locator('.games').click()
    await page.getByRole('button', { name: 'Level editor', exact: true }).click()
    await page
      .locator('.builder input[type=file]')
      .first()
      .setInputFiles({
        name: 'counter.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(board)),
      })
    await expect(page.getByText('Level loaded.', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Test level' }).click()
    for (const command of [op, op, 'move']) {
      await page.locator('.bqe-palette [data-op=' + command + ']').click()
    }
    await page.locator('.step').click()
    await expect(page.locator('.missionText')).toContainText('Counter = ' + step * 2)
    await expect(page.locator('.below .status')).toContainText('Counter ' + step)
    await expect(page.locator('.scene')).toHaveAccessibleName(new RegExp('Counter ' + step))
    await expect(page.locator('.arena [aria-live]')).toContainText('Counter ' + step)
    await page.locator('.go').click()
    await expect(page.locator('.winner')).toBeVisible()
  })
}
