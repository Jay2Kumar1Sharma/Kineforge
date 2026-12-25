import { existsSync } from 'node:fs';
import { join } from 'node:path';

export const browserName = process.env.BROWSER || 'chrome';
export const chromeProtocol = browserName === 'chrome' || browserName === 'chromium';
export const full = process.env.FULL === '1';

function chromePath() {
  const paths = process.platform === 'win32'
    ? [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA]
      .filter(Boolean).map(dir => join(dir, 'Google', 'Chrome', 'Application', 'chrome.exe'))
    : process.platform === 'darwin'
      ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
      : ['/usr/bin/google-chrome', '/usr/bin/chromium'];
  const executablePath = paths.find(existsSync);
  if (!executablePath) throw new Error('Set PUPPETEER_EXECUTABLE_PATH to an installed Chrome executable.');
  return executablePath;
}

export async function launch({ executablePath = process.env.PUPPETEER_EXECUTABLE_PATH, args = [] } = {}) {
  if (browserName === 'chrome') {
    const { default: puppeteer } = await import('puppeteer-core');
    return puppeteer.launch({ executablePath: executablePath || chromePath(), headless: true, args: ['--no-sandbox', ...args] });
  }
  if (!['chromium', 'firefox', 'webkit'].includes(browserName)) throw new Error('Use BROWSER=chrome, chromium, firefox or webkit.');
  const playwright = await import('playwright').catch(error => {
    if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
    throw new Error('Install Playwright and its selected browser on the verification machine.');
  });
  const browser = await playwright[browserName].launch({ headless: true, ...(chromeProtocol && { args }) });
  return {
    close: () => browser.close(),
    async newPage({ hasTouch = false } = {}) {
      const page = await browser.newPage({ hasTouch });
      const context = page.context();
      const source = (fn, args) => `(${fn})(${args.map(a => JSON.stringify(a) ?? 'undefined').join(',')})`;
      return {
        on: (...args) => page.on(...args),
        close: () => context.close(),
        click: (...args) => page.click(...args),
        bringToFront: () => page.bringToFront(),
        screenshot: ({ optimizeForSpeed, ...options } = {}) => page.screenshot(options),
        goto: (...args) => page.goto(...args),
        reload: (...args) => page.reload(...args),
        goBack: (...args) => page.goBack(...args),
        setContent: (...args) => page.setContent(...args),
        addScriptTag: (...args) => page.addScriptTag(...args),
        evaluate: (fn, ...args) => args.length <= 1 ? page.evaluate(fn, ...args) : page.evaluate(source(fn, args)),
        evaluateOnNewDocument: fn => page.addInitScript(fn),
        setViewport: ({ width, height }) => page.setViewportSize({ width, height }),
        emulateMediaFeatures: ([{ value }]) => page.emulateMedia({ reducedMotion: value }),
        waitForFunction: (fn, options, ...args) => page.waitForFunction(args.length > 1 ? source(fn, args) : fn, args.length === 1 ? args[0] : undefined, options),
        mouse: {
          move: (...args) => page.mouse.move(...args),
          click: (x, y, { count, ...options } = {}) => page.mouse.click(x, y, { ...options, ...(count !== undefined && { clickCount: count }) }),
          down: (...args) => page.mouse.down(...args),
          up: (...args) => page.mouse.up(...args),
          wheel: ({ deltaX = 0, deltaY = 0 }) => page.mouse.wheel(deltaX, deltaY),
        },
        keyboard: page.keyboard,
        ...(chromeProtocol && {
          createCDPSession: () => context.newCDPSession(page),
          async metrics() {
            const session = await context.newCDPSession(page);
            try {
              await session.send('Performance.enable');
              const { metrics } = await session.send('Performance.getMetrics');
              return Object.fromEntries(metrics.map(({ name, value }) => [name, value]));
            } finally { await session.detach(); }
          },
          touchscreen: {
            async tap(x, y) { await page.touchscreen.tap(x, y); },
            async touchStart(x, y) { await touch('touchStart', [{ x, y }]); },
            async touchMove(x, y) { await touch('touchMove', [{ x, y }]); },
            async touchEnd() { await touch('touchEnd', []); },
          },
        }),
      };
      async function touch(type, touchPoints) {
        const session = await context.newCDPSession(page);
        try { await session.send('Input.dispatchTouchEvent', { type, touchPoints }); }
        finally { await session.detach(); }
      }
    },
  };
}
