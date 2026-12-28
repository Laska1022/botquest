// Run in a fresh browser context with no credentials or existing game saves.
import { chromium } from '@playwright/test'
import { existsSync, readFileSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'

const url = new URL(process.argv[2] || process.env.SITE_URL)
if (url.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname))
  throw new Error('Use HTTPS for the published game.')
const expectedAssets = existsSync('dist/index.html')
  ? readFileSync('dist/index.html', 'utf8').match(/\.\/assets\/index-[\w-]+\.(?:css|js)/g)
  : []
const executablePath =
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
  ['/usr/bin/google-chrome', '/usr/bin/chromium'].find((path) => existsSync(path))
const browser = await chromium.launch({ executablePath })
try {
  const page = await browser.newPage({ locale: 'en-US', viewport: { width: 1366, height: 768 } })
  page.setDefaultTimeout(12000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  // New Pages deployments can take a short time to reach the public cache.
  for (let i = 0; i < 18; i++) {
    const response = await page.request.get(url.href, {
      headers: { 'Cache-Control': 'no-cache' },
      timeout: 10000,
    })
    const html = await response.text()
    if (
      response.ok() &&
      html.includes('<title>BotQuest</title>') &&
      expectedAssets.every((asset) => html.includes(asset))
    )
      break
    if (i === 17) throw new Error('The published HTML did not match the game build at ' + url.href)
    await delay(5000)
  }
  await page.goto(url.href, { waitUntil: 'load', timeout: 30000 })
  await page.locator('.pipButton').click()
  await page.locator('.pipAdvice').filter({ hasText: 'BIKO' }).waitFor()
  await page.locator('.scene .pulse').waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: 'test-results/live-pip.png' })
  const move = page.locator('.bqe-palette button[data-op=move]')
  for (let i = 0; i < 3; i++) await move.click()
  await page.getByRole('button', { name: 'Run', exact: true }).click()
  await page.locator('.winner .pip').waitFor()
  await page.screenshot({ path: 'test-results/live-win.png', animations: 'disabled' })
  await page.getByRole('button', { name: 'Next mission' }).click()
  await page.locator('.ribbon').filter({ hasText: 'Mission 2' }).waitFor()
  await page.reload()
  await page.locator('.ribbon').filter({ hasText: 'Mission 2' }).waitFor()
  if (errors.length) throw new Error(errors.join('\n'))
  console.log('Verified Pip, first mission, victory and saved progress at ' + url.href)
} finally {
  await browser.close()
}
