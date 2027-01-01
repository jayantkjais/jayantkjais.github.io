import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

// Serve only the files in docs through Playwright. Localhost supplies the
// secure context required by Web Crypto without starting a separate server.
const origin = 'http://127.0.0.1:8931/';
const root = new URL('../docs/', import.meta.url);
let browser;

before(async () => {
  const executablePath = process.env.CHROME_BIN;
  browser = await chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' });
});

after(() => browser?.close());

async function open(t, width, height) {
  const phone = width < 600;
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: phone,
    isMobile: phone,
    reducedMotion: 'reduce',
    colorScheme: phone ? 'dark' : 'light',
  });
  page.setDefaultTimeout(8000);
  const errors = [];
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const req = route.request();
    const address = new URL(req.url());
    if (!req.url().startsWith(origin) || req.method() !== 'GET') {
      errors.push('Unexpected request to ' + address.hostname);
      return route.abort();
    }
    const file = new URL(address.pathname.slice(1) || 'index.html', root);
    if (!file.href.startsWith(root.href)) return route.abort();
    return route.fulfill({ path: fileURLToPath(file) });
  });
  return page;
}

for (const [width, height] of [[320, 568], [390, 844], [1366, 768]]) {
  test('all five samples share one workspace at ' + width + 'px', async t => {
    const p = await open(t, width, height);
    await p.goto(origin);
    await p.waitForSelector('#wipe:enabled');
    await p.evaluate(() => document.fonts.ready);
    const select = id => p.locator('#link-' + id).click();
    const panel = p.locator('.project:visible');
    const preview = panel.locator('.work');
    const initial = await preview.boundingBox();

    async function check(id) {
      assert.equal(await panel.getAttribute('id'), id);
      const box = await preview.boundingBox();
      assert.ok(Math.abs(box.height - initial.height) <= 1, id + ' changes height');
      assert.ok(Math.abs(box.width - initial.width) <= 1, id + ' changes width');
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }

    await p.press('#wipe', 'ArrowLeft');
    if (width < 600) {
      const swipe = p.locator('#wipe');
      await swipe.scrollIntoViewIfNeeded();
      const box = await swipe.boundingBox();
      const input = await p.context().newCDPSession(p);
      const touch = fraction => [{ x: box.x + fraction * box.width, y: box.y + box.height / 2 }];
      await input.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: touch(.7) });
      for (const step of [.6, .45, .3]) {
        await input.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: touch(step) });
      }
      await input.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await input.detach();
      assert.ok(Number(await swipe.inputValue()) < 45);
      await p.tap('#diff');
    } else {
      await p.click('#diff');
    }
    assert.ok(await p.isVisible('canvas'));
    await check('frameassay');

    await p.press('#link-frameassay', 'ArrowRight');
    await p.click('#scan');
    await p.waitForSelector('#audit:visible');
    assert.equal(await p.innerText('#count'), '4 of 6 match');
    await check('keepsake-check');

    await select('tabspool');
    await p.waitForSelector('#find-tabs:enabled');
    await p.press('#find-tabs', 'Enter');
    await p.waitForSelector('#bookmarks input:focus');
    await p.keyboard.press('Space');
    assert.equal(await p.innerText('#tab-note'), '8 links selected');
    const file = p.waitForEvent('download');
    await p.click('#export-tabs');
    const bookmarks = await readFile(await (await file).path(), 'utf8');
    assert.equal(bookmarks.match(/<DT><A HREF=/g)?.length, 8);
    assert.doesNotMatch(bookmarks, /Weekend trip/);
    await check('tabspool');

    await select('pathlift');
    await p.waitForSelector('#seats:enabled');
    await p.press('#seats', 'Enter');
    assert.equal(await p.innerText('#phase'), '404');
    await p.keyboard.press('Enter');
    assert.equal(await p.innerText('.seats :focus'), '6');
    await p.keyboard.press('Space');
    assert.equal(await p.innerText('#seat-title'), 'Seat 6 selected');
    await check('pathlift');

    await select('movelint');
    await p.waitForSelector('#move:enabled');
    for (const folder of ['package', 'service']) {
      await p.click('[data-path="' + folder + '"]');
      const path = p.locator('#file-name');
      assert.match(await path.textContent(), /\/refund\.ts$/);
      assert.ok(await path.evaluate(el => el.clientHeight <= parseFloat(getComputedStyle(el).lineHeight) + 1));
      await check('movelint');
    }

    await p.goBack();
    await check('pathlift');
    assert.equal(await p.innerText('#seat-title'), 'Seat 6 selected');
    await select('frameassay');
    assert.ok(await p.isVisible('canvas'));
  });
}

test('a changed original never inherits the saved credential and can be retried', async t => {
  const p = await open(t, 390, 844);
  await p.route('**/tools/eagle.png', route => route.fulfill({ body: 'wrong file' }), { times: 1 });
  await p.goto(origin);
  await p.getByRole('button', { name: 'Retry' }).waitFor();
  assert.ok(await p.isHidden('#records'));
  assert.ok(await p.isDisabled('#wipe'));
  await p.press('#diff', 'Enter');
  await p.waitForSelector('#wipe:enabled');
  assert.ok(await p.isVisible('#records'));
  assert.equal(await p.evaluate(() => document.activeElement.id), 'diff');
});

test('only the slider takes pointer input over the comparison', async t => {
  const p = await open(t, 390, 844);
  await p.goto(origin);
  await p.waitForSelector('#wipe:enabled');
  for (const layer of ['img.jpeg', 'img.png', 'canvas', '.split-line']) {
    const events = await p.locator('#compare ' + layer).evaluate(el => getComputedStyle(el).pointerEvents);
    assert.equal(events, 'none', layer);
  }
  await p.tap('#night');
  await p.tap('#diff');
  await p.tap('#diff');
  assert.ok(await p.isHidden('canvas'));
});
