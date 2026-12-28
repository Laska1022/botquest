import { expect, test } from '@playwright/test'
import { companionMessages as advice } from '../src/companionMessages'

test.beforeEach(async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('.pipButton')).toHaveAccessibleName(/Pip/)
})

test('Pip toggles with the keyboard and reassesses the current plan in both languages', async ({ page }) => {
  const pip = page.locator('.pipButton')
  const message = page.locator('.pipAdvice')
  const focus = page.locator('.scene .pulse')
  await expect(pip).toHaveAttribute('aria-expanded', 'false')
  await pip.press('Enter')
  await expect(pip).toHaveAttribute('aria-expanded', 'true')
  await expect(message).toContainText(advice.first.en)
  await expect(focus).toBeVisible()
  await pip.press('Space')
  await expect(pip).toHaveAttribute('aria-expanded', 'false')
  await expect(message).toBeHidden()
  await expect(focus).toBeHidden()

  await pip.click()
  await page.locator('.bqe-palette [data-op="right"]').click()
  await expect(message).toBeHidden()
  await expect(pip).toHaveAttribute('aria-expanded', 'false')
  await pip.click()
  await expect(message).toContainText(advice.side.en)

  await page.getByRole('button', { name: 'Settings', exact: true }).click()
  await page.getByRole('button', { name: 'Русский' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Закрыть' }).click()
  await expect(pip).toHaveAccessibleName(/Пип/)
  if ((await pip.getAttribute('aria-expanded')) === 'false') await pip.click()
  await expect(message).toContainText(advice.side.ru)
  await expect(page.locator('.bqe-row')).toHaveAttribute('data-op', 'right')
})

test('Pip previews a working plan, gets out of the way on Run and celebrates completion', async ({
  page,
}) => {
  const forward = page.locator('.bqe-palette [data-op="move"]')
  for (let i = 0; i < 3; i++) await forward.click()
  const pip = page.locator('.pipButton')
  await pip.click()
  await expect(page.locator('.pipAdvice')).toContainText(advice.ready.en)
  await expect(page.locator('.bqe-row')).toHaveCount(3)
  await page.getByRole('button', { name: 'Run', exact: true }).click()
  await expect(page.locator('.pipAdvice')).toBeHidden()
  await expect(page.locator('.scene .pulse')).toBeHidden()
  await expect(page.locator('.winner .pip')).toBeVisible()
  await page.getByRole('button', { name: 'Next mission' }).click()
  await expect(pip).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('.ribbon')).toContainText('Mission 2')
})

test.describe('small screen with reduced motion', () => {
  test.use({
    viewport: { width: 360, height: 800 },
    isMobile: true,
    hasTouch: true,
    contextOptions: { reducedMotion: 'reduce' },
  })
  test('Pip leaves the mission readable and supports taps without motion', async ({ page }) => {
    const pip = page.locator('main.reduced .pipButton')
    await expect(pip).toBeInViewport({ ratio: 0.99 })
    await page.evaluate(() => document.fonts.ready)
    const mission = page.locator('.missionText')
    await expect(mission).toBeVisible()
    const a = (await pip.boundingBox())!
    const b = (await mission.boundingBox())!
    expect(
      a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y,
    ).toBe(true)
    await pip.tap()
    await expect(page.locator('.pipAdvice')).toBeInViewport({ ratio: 0.95 })
    await expect(page.locator('.scene .pulse')).toHaveCSS('animation-name', 'none')
    expect(await pip.evaluate((button) => button.getAnimations({ subtree: true }).length)).toBe(0)
    await pip.tap()
    await expect(page.locator('.pipAdvice')).toBeHidden()
  })
})

test('Pip helps after a short run, preserves the draft and can be turned off across reloads', async ({
  page,
}) => {
  await page.locator('button[data-op=move]').click()
  await page.locator('.go').click()
  await expect(page.locator('.pip-encourage')).toBeVisible()
  await page.getByRole('button', { name: 'Ask Pip', exact: true }).click()
  await expect(page.locator('.pipAdvice')).toContainText(advice.facing.en)
  await expect(page.locator('.bqe-row')).toHaveCount(1)
  await page.getByRole('button', { name: 'Settings', exact: true }).click()
  await page.getByText('Pip, my robot helper').click()
  await page.keyboard.press('Escape')
  await expect(page.locator('.pipAdvice')).toBeHidden()
  await page.reload()
  await expect(page.locator('.bqe-row')).toHaveCount(1)
  await expect(page.locator('.pipButton')).toHaveCount(0)
})
