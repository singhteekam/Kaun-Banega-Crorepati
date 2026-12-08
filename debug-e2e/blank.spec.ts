import { test } from '@playwright/test';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const dist = join(process.cwd(), 'dist');
const types: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.mp3': 'audio/mpeg' };

test.use({ channel: 'msedge', viewport: { width: 360, height: 760 } });

test('renders', async ({ page }) => {
  page.on('console', (m) => console.log('CONSOLE', m.type(), m.text()));
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message, e.stack));
  page.on('requestfailed', (r) => console.log('REQFAILED', r.url(), r.failure()?.errorText));
  await page.route('http://app.test/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    const file = join(dist, path);
    if (path !== '/' && existsSync(file)) {
      return route.fulfill({ body: readFileSync(file), contentType: types[extname(file)] ?? 'application/octet-stream' });
    }
    return route.fulfill({ body: readFileSync(join(dist, 'index.html')), contentType: 'text/html' });
  });
  for (const url of ['http://app.test/', 'http://app.test/HomePage']) {
    await page.goto(url);
    await page.waitForTimeout(6000);
    console.log('URL', page.url());
    await page.screenshot({ path: `debug-e2e/shot-${url.endsWith('/') ? 'root' : 'home'}.png` });
    console.log('MAIN', await page.evaluate(() => {
      const m = document.querySelector('main');
      const s = m ? getComputedStyle(m) : null;
      const b = getComputedStyle(document.body);
      return JSON.stringify({ opacity: s?.opacity, display: s?.display, vis: s?.visibility, bodyBg: b.backgroundColor, bodyColor: b.color, styles: document.querySelectorAll('style,link[rel=stylesheet]').length });
    }));
  }
});
