import { test } from '@playwright/test';
const DIR = 'C:/Users/loicb/AppData/Local/Temp/claude/bb29ab438d8ec006/fe20bf9b-74db-4f75-897a-09b91ffc6642/scratchpad/shots';
test('shots', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  if (info.project.name === 'mobiel') {
    await page.goto('/');
    const form = page.locator('[data-nieuwsbrief-form]');
    await form.locator('input[name="email"]').fill('demi@');
    await form.getByRole('button', { name: 'Inschrijven' }).click();
    await page.locator('.nieuwsbrief').screenshot({ path: `${DIR}/nieuwsbrief-fout.png` });
    await page.goto('/bestellen');
    await page.locator('[data-bestelformulier]').screenshot({ path: `${DIR}/bestellen-form.png` });
    await page.goto('/over-mij');
    await page.locator('h3:text-is("Persoonlijk")').scrollIntoViewIfNeeded();
    await page.locator(':has(> h3:text-is("Persoonlijk"))').first().screenshot({ path: `${DIR}/persoonlijk.png` });
  } else {
    await page.setViewportSize({ width: 640, height: 400 });
    await page.goto('/bestellen');
    await page.screenshot({ path: `${DIR}/zoom-bestellen.png`, fullPage: true });
  }
});
