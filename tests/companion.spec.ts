import { expect, test, type Locator } from '@playwright/test'
import { companionMessages as advice } from '../src/companionMessages'
import { useTouchScreen } from './touch'
import { fresh } from '../src/progress'

// The fallback SVG shares the character's expression class with its wrapper.
// Check the visible drawing in either rendering mode.
const pipDrawing = (actor: Locator) => actor.locator('.pipSurface:visible, .backupPip > svg.pip')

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
  await expect(pipDrawing(page.locator('.winner .livePip.pip-cheer'))).toBeVisible()
  await page.getByRole('button', { name: 'Next mission' }).click()
  await expect(pip).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('.ribbon')).toContainText('Mission 2')
})

test.describe('small screen with reduced motion', () => {
  useTouchScreen(360, 800)
  test.use({ contextOptions: { reducedMotion: 'reduce' } })
  test('pressing Ask Pip keeps the Play button clear on a small phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.evaluate((pilot) => localStorage.setItem('bq.save0', JSON.stringify(pilot)), {
      ...fresh(),
      current: 30,
      programs: { 'adventurer-3-1': [{ op: 'move' }] },
    })
    await page.reload()
    const ask = page.locator('.pipButton')
    const play = page.locator('.loftLink')
    await ask.tap()
    await expect(page.locator('.below .pipLink')).toHaveCount(2)
    await ask.hover()
    await page.mouse.down()
    const a = (await ask.boundingBox())!
    const b = (await play.boundingBox())!
    await page.mouse.up()
    expect(a.y + a.height).toBeLessThanOrEqual(b.y)
    await play.tap()
    await expect(page.locator('.loft')).toBeVisible()
  })
  test('advice controls never cover the goal or board when a program is present', async ({ page }) => {
    test.setTimeout(60000)
    // A short message above the five-row board and the dense seven-row finale.
    for (const [lang, mode, current, tiles] of [
      ['en', 'adventurer', 60, 25],
      ['ru', 'adventurer', 60, 25],
      ['en', 'engineer', 149, 49],
      ['ru', 'engineer', 149, 49],
    ] as const) {
      await page.evaluate(
        ({ lang, pilot }) => {
          localStorage.setItem('bq.lang', lang)
          localStorage.setItem('bq.save0', JSON.stringify(pilot))
        },
        { lang, pilot: { ...fresh(), current, mode } },
      )
      await page.reload()
      await page.locator('.bqe-palette [data-op=move]').tap()
      await page.evaluate(() => document.fonts.ready)
      for (const adviceOpen of [false, true]) {
        if (adviceOpen) {
          await page.locator('.pipButton').tap()
          await expect(page.locator('.below .pipLink')).toHaveCount(2)
        }
        for (const [width, height] of [
          [320, 568],
          [360, 640],
          [375, 667],
          [390, 844],
          [568, 320],
          [640, 360],
          [844, 390],
        ]) {
          await page.setViewportSize({ width, height })
          const covered = await page.evaluate(() => {
            const controls = Array.from(
              document.querySelectorAll('.below > *, .loftLink, .pipButton, .missionText, .hintBtn, aside'),
              (el) => el.getBoundingClientRect(),
            )
            const tiles = document.querySelectorAll('.scene rect[fill="url(#edge)"]')
            return {
              tiles: tiles.length,
              hidden: Array.from(tiles).filter((tile) => {
                const t = tile.getBoundingClientRect()
                return (
                  t.width < 15 ||
                  t.height < 9 ||
                  t.left < 0 ||
                  t.top < 0 ||
                  t.right > innerWidth ||
                  t.bottom > innerHeight ||
                  controls.some(
                    (b) => t.left < b.right && t.right > b.left && t.top < b.bottom && t.bottom > b.top,
                  )
                )
              }).length,
            }
          })
          const context = [mode, lang, width + '×' + height, adviceOpen ? 'advice' : 'mission'].join(' ')
          expect(covered, context).toEqual({ tiles, hidden: 0 })
        }
      }
    }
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
  await expect(pipDrawing(page.locator('.pipButton .livePip.pip-encourage'))).toBeVisible()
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
