import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { name: 'Every visit starts here.' }).waitFor();
    await page.getByText('Connected', { exact: true }).nth(1).waitFor();
    assert.equal(await page.getByText('Connected', { exact: true }).count(), 2);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    const nav = page.getByRole('navigation', { name: 'Main navigation' });
    for (const title of ['Patients', 'Appointments', 'Patient queue']) {
      await nav.getByRole('link', { name: title, exact: true }).click();
      await page.getByRole('heading', { name: title, exact: true }).waitFor();
      await page.getByText('In development', { exact: true }).waitFor();
    }
    await page.reload();
    await page.getByRole('heading', { name: 'Patient queue', exact: true }).waitFor();
    await nav.getByRole('link', { name: 'Overview', exact: true }).click();
    await page.getByText('Connected', { exact: true }).nth(1).waitFor();
    assert.deepEqual(errors, []);
    await page.close();
    console.log('Browser smoke passed at width ' + width);
  }
} finally { await browser.close(); }
