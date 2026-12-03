// Run with Playwright installed externally; this repository has no runtime dependencies.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
const root = path.resolve(__dirname, '..');
const codes = ['en','zh-Hans','zh-Hant','de','fr','it','es-MX','es-ES','ja','ko','nl','sv','pt-BR','pl'];
const url = (file, query = '') => pathToFileURL(path.join(root, file)).href + query;
(async () => {
  const browser = await chromium.launch({headless:true, ...(process.env.BROWSER_EXECUTABLE ? {executablePath:process.env.BROWSER_EXECUTABLE} : {})});
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(String(error)));
  let states = 0;
  async function check(code, sections) {
    assert.equal(await page.locator('html').getAttribute('lang'), code);
    assert.equal(await page.locator('article:visible').count(), 1);
    assert.equal(await page.locator('article:visible section').count(), sections);
    assert.equal(await page.locator('#language-select').inputValue(), code);
    assert.equal(await page.locator('#language-select option').count(),14);
    assert.ok((await page.title()).startsWith('WoodCut Pro: Cut List & Layout | '));
    assert.ok(await page.locator('.language-control label').innerText());
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'horizontal overflow');
    assert.ok(await page.locator('article:visible').evaluate(article => [...article.querySelectorAll('a[href^="#"]')].every(a => document.getElementById(a.hash.slice(1)))), 'broken TOC');
    assert.ok(await page.locator('[data-page-link]').evaluateAll(links => links.every(a => new URL(a.href).searchParams.get('lang') === document.documentElement.lang)));
    states++;
  }
  for (const width of [320,390,1440]) {
    await page.setViewportSize({width,height:1000});
    for (const kind of ['privacy','support']) {
      await page.goto(url(`woodcut-pro-${kind}.html`, '?lang=en'));
      for (const code of codes) {
        await page.selectOption('#language-select',code);
        await check(code,kind === 'privacy' ? 12 : 9);
      }
    }
  }
  // Every localized entry must work directly from disk, including its sibling-page link.
  for (const code of codes.filter(c=>c!=='en')) {
    for (const kind of ['privacy','support']) {
      await page.goto(url(`localizations/${code}-${kind}.html`));
      await check(code,kind === 'privacy' ? 12 : 9);
      const targetKind = kind === 'privacy' ? 'support' : 'privacy';
      await page.locator(`header [data-page-link="${targetKind}"]`).click();
      await check(code,targetKind === 'privacy' ? 12 : 9);
    }
  }
  await page.goto(url('woodcut-pro-privacy.html','?lang=es-mx'));
  await check('es-MX',12);
  await page.selectOption('#language-select','ja');
  await page.selectOption('#language-select','pl');
  await page.goBack(); await check('ja',12);
  await page.goBack(); await check('es-MX',12);
  await page.goForward(); await check('ja',12);
  await page.evaluate(() => {location.hash = 'ko-section-2';});
  await page.waitForFunction(() => document.documentElement.lang === 'ko');
  await page.reload(); await check('ko',12);
  for (const [hint,expected] of [['es-MX','es-MX'],['es-ES','es-ES'],['pt-BR','pt-BR'],['nl-NL','nl'],['sv-SE','sv'],['ja-JP','ja'],['ko-KR','ko'],['pl-PL','pl']]) {
    const context = await browser.newContext({locale:hint});
    const localized = await context.newPage();
    await localized.goto(url('woodcut-pro-support.html'));
    assert.equal(await localized.locator('html').getAttribute('lang'),expected);
    await context.close();
  }
  // The fallback remains readable and navigable without JavaScript.
  const noJS = await browser.newContext({javaScriptEnabled:false});
  const fallback = await noJS.newPage();
  await fallback.goto(url('localizations/ja-privacy.html'));
  assert.equal(await fallback.locator('article').first().getAttribute('lang'),'ja');
  assert.equal(await fallback.locator('.language-control:visible').count(),0);
  assert.equal(await fallback.locator('.language-fallback a').count(),14);
  await noJS.close();
  fs.mkdirSync(path.join(root,'review'),{recursive:true});
  for (const [kind,width] of [['privacy',1440],['support',390],['privacy',320]]) {
    await page.setViewportSize({width,height:1000});
    await page.goto(url(`woodcut-pro-${kind}.html`,'?lang=zh-Hans'));
    await page.screenshot({path:path.join(root,'review',`${kind}-${width}.png`)});
  }
  assert.deepEqual(errors,[]);
  const result = {date:'2026-12-03',browser:await browser.version(),states, widths:[320,390,1440],localizedEntryFiles:26,browserLocaleCases:8,checks:['14-language selection','one visible article','section counts','no overflow','TOC anchors','cross-page language','direct file links','history','hash reload','no-JS fallback'],pageErrors:errors};
  fs.writeFileSync(path.join(root,'review/browser-check.json'),JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify(result));
  await browser.close();
})().catch(error=>{console.error(error);process.exit(1)});
