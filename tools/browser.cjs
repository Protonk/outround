const { readFile } = require('node:fs/promises');
const { resolve, sep } = require('node:path');
const { webkit, chromium } = require('playwright');

const root = process.env.LIVE || 'https://letters.test/outround/';
const engine = process.env.ENGINE ?? 'webkit';
async function launch() {
  if (engine === 'webkit') return await webkit.launch();
  if (engine === 'chromium') {
    return await chromium.launch({
      args: [
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
      ],
    });
  }
  throw Error('Use webkit or chromium');
}
async function pageFor(browser, path = '', options = {}, init) {
  const page = await browser.newPage({ viewport: { width: 960, height: 780 }, ...options });
  if (engine === 'chromium') page.setDefaultTimeout(120000);
  const requests = [], errors = [];
  page.on('request', (r) => requests.push(r.url()));
  page.on('pageerror', (err) => errors.push(err.message));
  if (!process.env.LIVE) {
    await page.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (!url.href.startsWith(root)) return route.abort();
      const file = decodeURIComponent(url.pathname.slice(new URL(root).pathname.length)) || 'index.html';
      const local = resolve('site', file);
      if (!local.startsWith(resolve('site') + sep)) return route.abort();
      try {
        const body = await readFile(local);
        await route.fulfill({
          body,
          contentType: {
            js: 'text/javascript',
            css: 'text/css',
            html: 'text/html; charset=utf-8',
            svg: 'image/svg+xml',
          }[file.split('.').at(-1)] ?? 'text/plain',
        });
      } catch {
        await route.fulfill({ status: 404, body: 'Missing file' });
      }
    });
  }
  if (init) await page.addInitScript(init);
  await page.goto(root + path);
  return { page, requests, errors };
}
module.exports = { launch, pageFor, engine, root };
