import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 900 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:4000/', { waitUntil: 'domcontentloaded' });
  await page.getByText('Read-only demo', { exact: true }).waitFor();
  await page.getByRole('group', { name: 'Total appointments' }).getByText('8', { exact: true }).waitFor();
  await page.getByRole('group', { name: 'Average wait' }).getByText('10.0 min', { exact: true }).waitFor();
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  await nav.getByRole('link', { name: 'Patients', exact: true }).click();
  await page.getByRole('cell', { name: 'DEMO-9001', exact: true }).waitFor();
  assert.equal(await page.getByRole('button', { name: 'Register patient', exact: true }).count(), 0);
  await nav.getByRole('link', { name: 'Appointments', exact: true }).click();
  await page.getByText('8 appointments', { exact: true }).waitFor();
  assert.equal(await page.getByRole('button', { name: 'Book appointment', exact: true }).count(), 0);
  assert.equal(await page.getByRole('button', { name: 'Check in', exact: true }).count(), 0);
  await nav.getByRole('link', { name: 'Patient queue', exact: true }).click();
  await page.getByRole('article').first().waitFor();
  assert.equal(await page.getByRole('article').count(), 3);
  assert.equal(await page.getByRole('button', { name: 'Start consultation', exact: true }).count(), 0);
  assert.equal(await page.getByRole('button', { name: 'Complete visit', exact: true }).count(), 0);
  const response = await page.request.post('http://127.0.0.1:4000/api/v1/patients', { data: { displayName: 'Demo Patient 99', demoReference: 'DEMO-99' } });
  assert.equal(response.status(), 403);
  assert.equal((await response.json()).error.code, 'DEMO_READ_ONLY');
  assert.deepEqual(errors, []);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
  await page.close();
  console.log('Read-only Docker demo smoke passed');
} finally { await browser.close(); }
