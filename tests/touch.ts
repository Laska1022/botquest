import { test } from '@playwright/test'

export function useTouchScreen(width: number, height: number) {
  test.use({
    viewport: { width, height },
    hasTouch: true,
    // Firefox supports taps and narrow viewports but rejects mobile emulation.
    isMobile: async ({ browserName }, use) => use(browserName !== 'firefox'),
  })
}
