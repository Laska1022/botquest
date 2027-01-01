import { test, expect } from '@playwright/test'
import { campaign } from '../src/levels'
import { fresh } from '../src/progress'
import { toPython } from '../src/python'
const sizes = [
  [320, 568],
  [568, 320],
  [360, 800],
  [390, 844],
  [412, 915],
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1920, 1080],
  [2560, 1440],
  [844, 390],
]
test('both languages fit phone, tablet and desktop viewports', async ({ page }) => {
  await page.goto('./')
  await page.locator('button[data-op=move]').click()
  for (const locale of ['en', 'ru']) {
    if (locale === 'ru') {
      await page.locator('header button:last-child').click()
      await page.getByText('Русский').click()
      await page.keyboard.press('Escape')
    }
    await page.evaluate(() => document.fonts.ready)
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height })
      const failures = await page.evaluate(() => {
        const errors: string[] = []
        const play = document.querySelector('.loftLink')!.getBoundingClientRect()
        const pip = document.querySelector('.pipButton')!.getBoundingClientRect()
        if (play.top < pip.bottom) errors.push('Play with Pip overlaps Ask Pip')
        for (const selector of [
          '.brand',
          '.map',
          '.games',
          '.shipEntry',
          '.coin',
          '.missionText',
          '.hintBtn',
          '.loftLink',
          '.bqe-tile',
          '.controls button',
          '.bqe-row',
        ]) {
          for (const el of document.querySelectorAll(selector)) {
            const r = el.getBoundingClientRect()
            if (
              r.x < -2 ||
              r.y < 0 ||
              r.right > innerWidth + 1 ||
              r.bottom > innerHeight + 1 ||
              r.width < 26 ||
              r.height < 24 ||
              el.scrollWidth > el.clientWidth + 3
            )
              errors.push(selector + ' ' + el.textContent)
          }
        }
        return errors
      })
      expect(failures, locale + ' ' + width + 'x' + height).toEqual([])
    }
  }
})
test('pause freezes playback, restart preserves edits and switching track restores its drafts', async ({
  page,
}) => {
  await page.goto('./')
  for (let i = 0; i < 3; i++) await page.locator('button[data-op=move]').click()
  await page.locator('.go').click()
  await page.getByRole('button', { name: 'Pause' }).click()
  const pos = await page.locator('.scene').getAttribute('aria-label')
  await page.waitForTimeout(750)
  expect(await page.locator('.scene').getAttribute('aria-label')).toBe(pos)
  await page.locator('.restart').click()
  await expect(page.locator('.bqe-row')).toHaveCount(3)
  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByRole('button', { name: /Engineer/ }).click()
  await expect(page.locator('.bqe-row')).toHaveCount(0)
  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByRole('button', { name: /Adventurer/ }).click()
  await expect(page.locator('.bqe-row')).toHaveCount(3)
})
test('launch the spaceship with the final Engineer program entered via Python', async ({ page }) => {
  // Allow for Python entry and rendering all 70 playback frames in software.
  test.setTimeout(60000)
  await page.addInitScript((p) => localStorage.setItem('bq.save0', JSON.stringify(p)), {
    ...fresh(),
    mode: 'engineer',
    current: 149,
  })
  await page.goto('./')
  await expect(page.locator('.missionText')).toContainText('launch')
  await page.getByRole('button', { name: 'View Python' }).click()
  await page.locator('.bqe-tool-edit').click()
  await page.locator('.bqe textarea').fill(toPython(campaign[149].solution).code)
  await page.getByRole('button', { name: 'Apply' }).click()
  await page.locator('.speed').click()
  await page.locator('.speed').click()
  await page.locator('.go').click()
  await expect(page.getByRole('dialog', { name: 'BIKO is home!' })).toBeVisible({ timeout: 45000 })
  await expect(page.locator('.ship.launch')).toHaveCount(1)
  await expect(page.locator('header .coin').first()).toHaveText('3')
})
