import { test, expect } from '@playwright/test'
import { build, preview } from 'vite'
import { join } from 'node:path'

test('production app under a nested path caches every game asset and plays offline', async ({
  page,
  context,
}, info) => {
  const outDir = join(info.outputDir, 'static')
  await build({ logLevel: 'error', build: { outDir } })
  const server = await preview({
    base: '/learn/game/',
    build: { outDir },
    preview: { host: '127.0.0.1', port: 4182, strictPort: true },
  })
  try {
    const prefix = 'http://127.0.0.1:4182/learn/game/'
    const failures: string[] = []
    page.on('requestfailed', (request) => failures.push(request.url()))
    page.on('response', (response) => {
      if (response.status() >= 400 || !response.url().startsWith(prefix)) failures.push(response.url())
    })
    await page.goto(prefix)
    const ready = await page.evaluate(async () => {
      const worker = await navigator.serviceWorker.ready
      if (!navigator.serviceWorker.controller)
        await new Promise((r) =>
          navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }),
        )
      const assets = (await (await caches.open((await caches.keys())[0])).keys()).map((req) => req.url)
      return { scope: worker.scope, assets }
    })
    expect(ready.scope).toBe(prefix)
    expect(ready.assets).toContain(prefix + 'space.webp')
    expect(ready.assets).toContain(prefix + 'manifest.webmanifest')
    expect(ready.assets.every((x) => x.startsWith(prefix))).toBe(true)
    await context.setOffline(true)
    await page.reload()
    await expect(page.locator('.bqe-palette')).toBeVisible()
    await page.locator('.map').click()
    await page.getByRole('button', { name: /Spaceport/ }).click()
    await page.getByRole('button', { name: /^Mission 1 / }).click()
    await expect(page.locator('.ribbon')).toContainText('Spaceport')
    await page.locator('.bqe-palette button[data-op=move]').click()
    await page.locator('.step').click()
    await expect(page.locator('.bqe-running')).toHaveCount(1)
    expect(failures).toEqual([])
  } finally {
    await context.setOffline(false)
    await new Promise<void>((resolve) => server.httpServer.close(() => resolve()))
  }
})
