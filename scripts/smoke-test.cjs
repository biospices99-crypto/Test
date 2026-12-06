// End-to-end smoke test. Start `npm run preview` first, then run `npm run test:smoke`.
// Usage: node scripts/smoke-test.cjs [baseUrl] [screenshotDir]
const { chromium } = require('playwright');
const fs = require('node:fs');

const BASE = process.argv[2] || 'http://localhost:4173/';
const SHOTS = process.argv[3] || '';
const VIEWPORTS = [
  [390, 844],
  [1024, 768],
  [1920, 1080],
];
const COMPLEMENT = { A: 'T', T: 'A', C: 'G', G: 'C' };
const failures = [];

const check = (ok, msg) => {
  if (!ok) failures.push(msg);
};

async function audit(page, label) {
  const info = await page.evaluate(() => {
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
    };
    const small = [...document.querySelectorAll('button, input, [role="radio"]')]
      .filter(visible)
      .map((el) => {
        const r = el.getBoundingClientRect();
        return { t: (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) };
      })
      .filter((r) => r.w < 48 || r.h < 48);
    return { hscroll: document.documentElement.scrollWidth > window.innerWidth + 1, small };
  });
  check(!info.hscroll, `${label}: horizontal scroll`);
  check(info.small.length === 0, `${label}: small targets ${JSON.stringify(info.small)}`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${label}.png`, fullPage: true });
}

async function enterLab(page, index) {
  await page.locator('article').nth(index).getByRole('button').click();
  await page.getByTestId('lab-start').click();
}

async function builder(page, label, { mistake, switchLang }) {
  const templates = () =>
    page.$$eval('[data-testid="builder-strands"] > div.flex > div', (cols) => cols.map((c) => c.firstElementChild.textContent));

  if (mistake) {
    const answer = await page.locator('button[aria-pressed="true"]').getAttribute('data-answer');
    const wrong = Object.keys(COMPLEMENT).find((b) => b !== answer);
    await page.getByTestId(`base-${wrong}`).click();
    check(await page.locator('[role="status"]').first().isVisible(), `${label}: no feedback after wrong base`);
  }
  while (await page.locator('button[aria-pressed="true"]').count()) {
    const answer = await page.locator('button[aria-pressed="true"]').getAttribute('data-answer');
    await page.getByTestId(`base-${answer}`).click();
    if (switchLang) {
      const tiles = () => page.$$eval('[data-testid="builder-strands"] > div.flex > div', (cols) => cols.map((c) => c.lastElementChild.textContent).join(''));
      const before = await tiles();
      await page.locator('header nav > button').last().click();
      const after = await tiles();
      check(before.length > 0 && before === after, `${label}: language switch lost lab state (${before} vs ${after})`);
      await page.locator('header nav > button').last().click();
      switchLang = false;
    }
  }
  await audit(page, `${label}-builder-l1`);
  await page.getByTestId('to-level-2').click();
  const template = await templates();
  for (const b of template) await page.getByTestId(`base-${COMPLEMENT[b]}`).click();
  await page.getByTestId('lab-complete').waitFor();
  await audit(page, `${label}-builder-done`);
  await page.getByTestId('next-lab').click();
}

async function pcr(page, label, { mistake }) {
  await page.getByTestId('lab-start').click();
  if (mistake) await page.getByTestId('temp-extend').click();
  for (const s of ['denature', 'anneal', 'extend']) await page.getByTestId(`temp-${s}`).click();
  for (let i = 0; i < 4; i++) {
    const run = page.getByTestId('run-cycle');
    await run.waitFor();
    await page.waitForFunction(() => !document.querySelector('[data-testid="run-cycle"]')?.disabled);
    await run.click();
  }
  await page.getByTestId('fast-forward').click({ timeout: 10_000 });
  await page.waitForFunction(() => document.querySelector('[data-testid="copy-counter"]')?.textContent === '1,073,741,824', null, { timeout: 10_000 });
  await page.getByTestId('lab-complete').waitFor();
  await audit(page, `${label}-pcr-done`);
  await page.getByTestId('next-lab').click();
}

async function detective(page, label, { mistake }) {
  await page.getByTestId('lab-start').click();
  for (let round = 0; round < 2; round++) {
    if (mistake && round === 1) {
      await page.locator('[data-testid^="sample-"][data-match="false"]').first().click();
      await page.getByTestId('confirm-match').click();
    }
    await page.locator('[data-testid^="sample-"][data-match="true"]').click();
    if (round === 0) await audit(page, `${label}-detective-r1`);
    await page.getByTestId('confirm-match').click();
    if (round === 0) await page.getByTestId('next-round').click();
  }
  await page.getByTestId('lab-complete').waitFor();
  await audit(page, `${label}-detective-done`);
  await page.getByTestId('next-lab').click();
}

async function crispr(page, label, { mistake }) {
  await page.getByTestId('lab-start').click();
  if (mistake) await page.locator('[data-correct="false"]').first().click();
  await audit(page, `${label}-crispr-step1`);
  await page.locator('[data-correct="true"]').click();
  await page.getByTestId('activate-cas9').click();
  await page.getByTestId('repair-nhej').click({ timeout: 5000 });
  await page.getByTestId('lab-complete').waitFor();
  await audit(page, `${label}-crispr-done`);
  await page.getByTestId('see-results').click();
}

async function fullRun(browser, [w, h], lang, mistakes) {
  const label = `${lang}-${w}`;
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(BASE);
  if (lang === 'en') await page.locator('header nav > button').last().click();
  check((await page.evaluate(() => document.documentElement.dir)) === (lang === 'ar' ? 'rtl' : 'ltr'), `${label}: wrong dir`);
  await audit(page, `${label}-home`);

  await enterLab(page, 0);
  await builder(page, label, { mistake: mistakes, switchLang: mistakes });
  await pcr(page, label, { mistake: mistakes });
  await detective(page, label, { mistake: mistakes });
  await crispr(page, label, { mistake: mistakes });

  const expectedPoints = mistakes ? '400 / 500' : '500 / 500';
  check((await page.getByTestId('results-labs').innerText()) === '4 / 4', `${label}: results labs`);
  check((await page.getByTestId('results-points').innerText()) === expectedPoints, `${label}: points ${await page.getByTestId('results-points').innerText()} != ${expectedPoints}`);
  await page.getByTestId('cert-name').fill('Test Visitor');
  check((await page.getByTestId('cert-shown-name').innerText()) === 'Test Visitor', `${label}: certificate name`);
  await audit(page, `${label}-results`);
  await page.getByTestId('finish-reset').click();
  check((await page.evaluate(() => document.documentElement.lang)) === 'ar', `${label}: reset did not restore Arabic`);
  check((await page.locator('header').innerText()).includes('0/4'), `${label}: reset did not clear progress`);
  check(errors.length === 0, `${label}: console errors ${errors.join(' | ')}`);
  await page.close();
}

async function idleReset(browser) {
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  await page.clock.install();
  await page.goto(BASE);
  await enterLab(page, 0);
  await page.clock.runFor(61_000);
  check(await page.getByTestId('keep-exploring').isVisible(), 'idle: countdown dialog not shown after 60s');
  await page.getByTestId('keep-exploring').click();
  await page.clock.runFor(30_000);
  check(!(await page.getByTestId('keep-exploring').isVisible()), 'idle: dialog reappeared too early after Keep Exploring');
  await page.clock.runFor(32_000);
  await page.clock.runFor(11_000);
  check(await page.getByTestId('lab-start').count() === 0 && (await page.locator('article').count()) === 4, 'idle: session not reset to home');
  await page.close();
}

async function kioskAttract(browser) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.clock.install();
  await page.goto(BASE + '?kiosk=true');
  check(await page.evaluate(() => document.documentElement.classList.contains('kiosk')), 'kiosk: class not applied');
  await page.clock.runFor(61_000);
  check(await page.getByTestId('attract').isVisible(), 'kiosk: attract loop not shown');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/kiosk-attract.png` });
  await page.getByTestId('attract').dispatchEvent('pointerdown');
  check((await page.getByTestId('attract').count()) === 0, 'kiosk: attract loop not dismissed');
  await page.close();
}

async function offline(browser) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(BASE);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.reload();
  check((await page.locator('article').count()) === 4, 'offline: app did not load from cache');
  const fontsOk = await page.evaluate(async () => {
    await document.fonts.ready;
    return document.fonts.check('16px Tajawal');
  });
  check(fontsOk, 'offline: Tajawal font not available');
  await context.close();
}

(async () => {
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.launch();
  for (const vp of VIEWPORTS) {
    for (const lang of ['ar', 'en']) {
      const withMistakes = vp[0] === 390 && lang === 'ar';
      await fullRun(browser, vp, lang, withMistakes);
      console.log(`✓ full run ${lang} ${vp[0]}x${vp[1]}${withMistakes ? ' (with mistakes)' : ''}`);
    }
  }
  await idleReset(browser);
  console.log('✓ idle reset');
  await kioskAttract(browser);
  console.log('✓ kiosk attract');
  await offline(browser);
  console.log('✓ offline');
  await browser.close();
  if (failures.length) {
    console.error(`\n${failures.length} problem(s):\n- ${failures.join('\n- ')}`);
    process.exit(1);
  }
  console.log('\nAll smoke checks passed.');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
