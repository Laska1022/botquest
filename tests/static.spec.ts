import { test, expect } from '@playwright/test'
import { build, preview } from 'vite'
import { readdirSync } from 'node:fs'
import { join, relative } from 'node:path'

test('production app under a nested path caches every game asset and plays offline', async ({
  page,
  context,
  browserName,
}, info) => {
  const outDir = join(info.outputDir, 'static')
  const port = 4182 + info.parallelIndex
  await build({ logLevel: 'error', build: { outDir } })
  const server = await preview({
    base: '/learn/game/',
    build: { outDir },
    preview: { host: '127.0.0.1', port, strictPort: true },
  })
  const prefix = `http://127.0.0.1:${port}/learn/game/`
  const failures: string[] = []
  page.on('requestfailed', (request) => failures.push(request.url()))
  page.on('response', (response) => {
    if (response.status() >= 400 || !response.url().startsWith(prefix)) failures.push(response.url())
  })
  try {
    await page.goto(prefix)
    await expect
      .poll(() => page.evaluate(() => navigator.serviceWorker.controller?.scriptURL))
      .toBe(prefix + 'sw.js')
    const ready = await page.evaluate(async () => {
      const worker = await navigator.serviceWorker.ready
      const key = (await caches.keys()).find((name) => name.startsWith(`botquest:${worker.scope}:`))
      if (!key) throw new Error('No game cache for ' + worker.scope)
      const cache = await caches.open(key)
      return { scope: worker.scope, assets: (await cache.keys()).map((req) => req.url).sort() }
    })
    expect(ready.scope).toBe(prefix)
    expect(ready.assets).toContain(prefix + 'space.webp')
    expect(ready.assets).toContain(prefix + 'manifest.webmanifest')
    const expected = readdirSync(outDir, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => relative(outDir, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
      .filter((path) => path !== 'sw.js')
      .map((path) => new URL(path, prefix).href)
    expect(ready.assets).toEqual(expected.sort())
  } finally {
    await server.close()
  }

  // WebKit's offline emulation can abort even service worker navigations.
  // Stop the origin for every engine and require a worker response on reload.
  if (browserName !== 'webkit') await context.setOffline(true)
  const response = await page.reload()
  expect(response?.fromServiceWorker()).toBe(true)
  await expect(page.locator('.bqe-palette')).toBeVisible()
  await page.locator('.map').click()
  await page.getByRole('button', { name: /Spaceport/ }).click()
  await page.getByRole('button', { name: /^Mission 1 / }).click()
  await expect(page.locator('.ribbon')).toContainText('Spaceport')
  await page.locator('.bqe-palette button[data-op=move]').click()
  await page.locator('.step').click()
  await expect(page.locator('.bqe-running')).toHaveCount(1)
  await page.evaluate(() => localStorage.setItem('bq.speech', '0'))
  await page.reload()
  await expect(page.locator('.ribbon')).toContainText('Spaceport')
  await expect(page.locator('.bqe-row')).toHaveAttribute('data-op', 'move')
  await page.locator('.shipEntry').click()
  await expect(page.locator('.shipMeter')).toContainText('0/150')
  const clips = await page.evaluate(async () =>
    Promise.all(
      ['en', 'ru'].map(async (lang) => {
        const file = await fetch('./pip/' + lang + '-hello.wav')
        return file.ok && (await file.blob()).size > 30000
      }),
    ),
  )
  expect(clips).toEqual([true, true])
  expect(failures).toEqual([])
})
