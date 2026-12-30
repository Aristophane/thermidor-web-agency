import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import { createApp } from '../src/server.js';
import { createStore } from '../src/store.js';
import { agencyApps } from '../src/agency-apps.js';
import { CONTACT_ADDRESS } from '../src/contact-email.js';

const base = 'http://127.0.0.1:3159';
const output = 'artifacts/qa-prospect';
mkdirSync(output, { recursive: true });
const store = createStore(':memory:');
const project = agencyApps.find(app => app.slug === 'pepeleprospecteur');
store.apps.save({ ...project, published: 1, position: 0, category: 'web' });
const emails = [];
const { app } = createApp({
  store, env: { NODE_ENV: 'test', BASE_URL: base },
  mailer: { async sendMail(mail) {
    emails.push(mail);
    return { accepted: [mail.to.address || mail.to] };
  } }
});
const server = app.listen(3159, '127.0.0.1');
await once(server, 'listening');
let browser;
try {
  browser = await chromium.launch({ channel: 'msedge', headless: true, timeout: 20000 });
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const errors = [], posts = [];
  page.on('pageerror', e => { console.error(e); errors.push(e.message); });
  page.on('request', request => {
    if (new URL(request.url()).origin !== base) errors.push(request.url());
    if (request.method() === 'POST') posts.push(request.postData());
  });
  const noOverflow = async () => assert.deepEqual(await page.evaluate(() => {
    if (document.documentElement.scrollWidth <= innerWidth) return [];
    return [...document.querySelectorAll('body *')].filter(el => el.getBoundingClientRect().right > innerWidth)
      .slice(0, 5).map(el => [el.tagName, el.className, el.getBoundingClientRect().right, innerWidth]);
  }), []);
  const capture = async (label, width) => {
    await noOverflow();
    if ([1440,390].includes(width)) await page.screenshot({path: output + '/' + label + '-' + width + '.png'});
  };
  const accessibility = async () => {
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
    assert.deepEqual(violations.map(v => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]), []);
  };
  for (const width of [1440, 390, 320, 768, 900]) {
    const prefix = width === 768 ? '/en' : '';
    const path = base + prefix + '/apps/' + project.slug;
    await page.setViewportSize({ width, height: 900 });
    await page.goto(path);
    await page.locator('.prospect-actions .button').click();
    await page.waitForURL(path + '/demo');
    await page.locator('#screen h1').waitFor();
    if (await page.locator('#replay').isVisible()) await page.locator('#replay').click();
    await capture('search', width);
    if (width === 1440) await accessibility();
    await page.locator('#tour .next').click();
    await page.locator('.pin').first().waitFor();
    await capture('results', width);
    if (width === 1440) await accessibility();
    await page.locator('.pin').first().click();
    await page.locator('#detail[open]').waitFor();
    await capture('profile', width);
    await page.locator('#profile-guide .next').click();
    await page.locator('#detail textarea').fill('Local note <test>');
    await page.locator('#detail [name="date"]').fill('2031-04-04');
    await page.locator('#detail button[type="submit"]').click();
    await page.locator('.v2-followup h1').waitFor();
    await capture('tracking', width);
    assert.match(await page.locator('#tracking').innerText(), /Local note <test>/);
    await page.locator('#tour .next').click();
    await page.locator('[data-filter=todo]').click();
    assert.equal(await page.locator('#tracking tbody tr').count(),1);
    await page.locator('.v2-cell-button').first().click();
    assert.equal(await page.locator('#detail [name="date"]').inputValue(), '2031-04-04');
    await page.keyboard.press('Escape');
    await page.locator('#search').click();
    await page.locator('[data-family="0"]').click();
    if (width === 1440) {
      await page.locator('#criteria button[type=submit]').click();
      const familyCount = await page.locator('.pin').count();
      await page.locator('#search').click();
      await page.locator('[data-activity="0"]').click();
      await page.locator('#criteria button[type=submit]').click();
      assert.ok(await page.locator('.pin').count() < familyCount);
      await page.locator('#search').click();
    }
    await page.locator('[data-activity="0"]').click();
    await page.locator('#region').selectOption('53');
    await page.locator('details summary').click();
    await page.locator('[name=size]').selectOption('1–4');
    await page.locator('[name=email]').check();
    await page.locator('#criteria button[type=submit]').click();
    assert.ok(await page.locator('.pin').count() < 24);
    await page.locator('.v2-layout-toggle').click();
    await page.locator('[data-sort=name]').click();
    assert.match(await page.locator('.v2-table').innerText(), /Rennes/);
    const [download] = await Promise.all([page.waitForEvent('download'),page.locator('.csv').click()]);
    assert.equal(download.suggestedFilename(), 'PepeLeProspecteur-demo.csv');
    await page.locator('.v2-follow').first().click();
    await page.locator('#detail .close').click();
    await page.locator('#replay').click();
    await page.locator('#tour .skip').click();
    await page.reload();
    await page.locator('#screen h1').waitFor();
    assert.equal(await page.locator('#tour').isVisible(), false);
    await page.locator('#follow').click();
    assert.doesNotMatch(await page.locator('#tracking').innerText(), /Local note/);
    if (width === 1440) await accessibility();
    await page.locator('.access').click();
    await page.waitForURL(path + '#access');
    if ([1440,768].includes(width)) {
      await page.locator('#access [name="name"]').fill('Demo');
      await page.locator('#access [name="email"]').fill('demo@example.com');
      await page.locator('#access [name="company"]').fill('Demo Company');
      await page.locator('#access [name="phone"]').fill('+33 1 00 00 00 00');
      await page.locator('#access [name="message"]').fill('I would like to try the prospecting tool.');
      await page.locator('#access button').click();
      await page.locator('#access .form-status.success').waitFor();
      assert.equal(emails.at(-2).to, CONTACT_ADDRESS);
      assert.match(emails.at(-2).subject, /PepeLeProspecteur/);
      assert.equal(emails.at(-1).to.address, 'demo@example.com');
      for (const mail of emails.slice(-2)) assert.ok(mail.text.includes('+33 1 00 00 00 00'));
    }
    console.log('Verified at', width);
  }
  await page.goto(base + '/apps/' + project.slug + '#demo');
  await page.waitForURL(base + '/apps/' + project.slug + '/demo');
  assert.equal(posts.length, 2);
  assert.doesNotMatch(posts.join(''), /Local|2031-04-04/);
  assert.deepEqual(errors, []);
  console.log('Demo and access form verified.');
} finally {
  await browser?.close();
  server.close();
  store.close();
}
