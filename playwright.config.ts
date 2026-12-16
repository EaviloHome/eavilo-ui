import { defineConfig } from '@playwright/test'
const webkit = process.env.EAVILO_WEBKIT === '1'
const url = 'http://127.0.0.1:4386/'
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  workers: 2,
  timeout: 45000,
  expect: { timeout: 6000 },
  reporter: 'list',
  webServer: {
    // Use a separate port so the user's preview can stay open during local tests.
    command: 'node node_modules/vite/bin/vite.js preview --port 4386 --strictPort --bypass-lock',
    url,
    reuseExistingServer: false,
    timeout: 20000,
  },
  use: {
    baseURL: url,
    browserName: webkit ? 'webkit' : 'chromium',
    channel: webkit ? undefined : process.env.EAVILO_CHROME || 'chrome',
    viewport: { width: 1440, height: 920 },
    locale: 'zh-CN',
    headless: true,
    actionTimeout: 6000,
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
    launchOptions: { args: webkit ? [] : ['--no-proxy-server'] },
  },
})
