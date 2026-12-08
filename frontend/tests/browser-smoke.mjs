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
    await nav.getByRole('link', { name: 'Patients', exact: true }).click();
    await page.getByRole('heading', { name: 'Patients', exact: true }).waitFor();
    const reference = 'DEMO-' + width;
    const name = 'Demo Patient ' + width;
    const register = page.getByRole('button', { name: 'Register patient', exact: true });
    await page.getByLabel('Fictional display name').fill(name);
    await page.getByLabel('Demo reference').fill(reference);
    await register.click();
    await page.getByText(name + ' registered successfully.', { exact: true }).waitFor();
    await page.getByRole('cell', { name: reference, exact: true }).waitFor();
    await page.reload();
    await page.getByRole('cell', { name: reference, exact: true }).waitFor();
    await page.getByLabel('Fictional display name').fill(name);
    await page.getByLabel('Demo reference').fill(reference);
    await register.click();
    await page.getByRole('alert').filter({ hasText: 'already registered' }).waitFor();
    assert.equal(await page.getByRole('cell', { name: reference, exact: true }).count(), 1);
    await nav.getByRole('link', { name: 'Appointments', exact: true }).click();
    await page.getByRole('heading', { name: 'Appointments', exact: true }).waitFor();
    await page.getByLabel('Schedule date (SAST)').fill('2026-12-12');
    const patientSelect = page.getByLabel('Patient', { exact: true });
    await patientSelect.locator('option').filter({ hasText: name + ' (' + reference + ')' }).waitFor({ state: 'attached' });
    await patientSelect.selectOption({ label: name + ' (' + reference + ')' });
    await page.getByLabel('Visit time (SAST)').fill('09:00');
    const book = page.getByRole('button', { name: 'Book appointment', exact: true });
    await book.click();
    await page.getByText('Appointment booked successfully.', { exact: true }).waitFor();
    await page.getByRole('cell', { name, exact: true }).waitFor();
    await page.reload();
    await page.getByLabel('Schedule date (SAST)').fill('2026-12-12');
    await page.getByRole('cell', { name, exact: true }).waitFor();
    await patientSelect.selectOption({ label: name + ' (' + reference + ')' });
    await page.getByLabel('Visit time (SAST)').fill('09:00');
    await book.click();
    await page.getByRole('alert').filter({ hasText: 'already has a booking' }).waitFor();
    assert.equal(await page.getByRole('cell', { name, exact: true }).count(), 1);
    for (const title of ['Patient queue']) {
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
