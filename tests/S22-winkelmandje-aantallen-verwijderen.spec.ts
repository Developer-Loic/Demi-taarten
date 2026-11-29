import { test, expect, type Page } from '@playwright/test';
import { OPMERKING_SLEUTEL, STANDAARD_MANDJE, leesMandjeOpslag, normaal, zetMandje } from './hulp/mandje';

const sectie = (page: Page) => page.locator('[data-mandje]');
const rij = (page: Page, naam: string) =>
  sectie(page).locator('[data-mandje-rij]').filter({ has: page.getByRole('heading', { level: 3, name: naam }) });
const badge = (page: Page) => page.locator('header [data-mandje-teller]');
const totaal = async (page: Page) => normaal(await sectie(page).locator('[data-mandje-totaal]').textContent());

test.describe('S22 – Winkelmandje: aantallen, verwijderen en opmerking', () => {
  test.beforeEach(async ({ page }) => {
    await zetMandje(page, STANDAARD_MANDJE);
    await page.goto('/winkelmandje');
  });

  test('hoeveelheidskiezer: icoonknoppen 44×44 met toegankelijke namen, aantal in aria-live="polite"', async ({ page }) => {
    const r = rij(page, 'Framboos-pistache cake');
    for (const naam of ['Aantal Framboos-pistache cake verlagen', 'Aantal Framboos-pistache cake verhogen']) {
      const knop = r.getByRole('button', { name: naam });
      const b = (await knop.boundingBox())!;
      expect(b.width).toBeGreaterThanOrEqual(44);
      expect(b.height).toBeGreaterThanOrEqual(44);
    }
    await expect(r.locator('[data-aantal]')).toHaveAttribute('aria-live', 'polite');
  });

  test('+ verhoogt het aantal, herberekent bedragen en badge, en blijft bewaard na herladen', async ({ page }) => {
    const r = rij(page, 'Framboos-pistache cake');
    await r.getByRole('button', { name: 'Aantal Framboos-pistache cake verhogen' }).click();
    await expect(r.locator('[data-aantal]')).toHaveText('2');
    expect(await totaal(page)).toBe('vanaf € 88');
    expect(normaal(await sectie(page).locator('[data-mandje-subtotaal]').textContent())).toBe('vanaf € 88');
    await expect(badge(page)).toHaveText('3');

    await page.reload();
    await expect(rij(page, 'Framboos-pistache cake').locator('[data-aantal]')).toHaveText('2');
    expect(await totaal(page)).toBe('vanaf € 88');
    await expect(badge(page)).toHaveText('3');
  });

  test('− is uitgeschakeld bij 1; maximum 10, dan is + uitgeschakeld', async ({ page }) => {
    const r = rij(page, 'Klassieke brookies');
    const min = r.getByRole('button', { name: 'Aantal Klassieke brookies verlagen' });
    const plus = r.getByRole('button', { name: 'Aantal Klassieke brookies verhogen' });
    await expect(min).toBeDisabled();
    for (let i = 0; i < 9; i++) await plus.click();
    await expect(r.locator('[data-aantal]')).toHaveText('10');
    await expect(plus).toBeDisabled();
    await expect(min).toBeEnabled();
    expect((await leesMandjeOpslag(page))[1]).toEqual({ slug: 'klassieke-brookies', aantal: 10 });
    await min.click();
    await expect(r.locator('[data-aantal]')).toHaveText('9');
    await expect(plus).toBeEnabled();
  });

  test('Verwijderen: item weg, bedragen herberekend, aankondiging en focus naar het volgende item', async ({ page }) => {
    await rij(page, 'Framboos-pistache cake').getByRole('button', { name: 'Framboos-pistache cake verwijderen' }).click();
    await expect(sectie(page).locator('[data-mandje-rij]')).toHaveCount(1);
    expect(await totaal(page)).toBe('vanaf € 24');
    await expect(badge(page)).toHaveText('1');
    await expect(sectie(page).locator('[data-mandje-melding]')).toHaveText(
      'Framboos-pistache cake verwijderd uit je mandje.',
    );
    await expect(sectie(page).locator('[data-mandje-melding]')).toHaveAttribute('role', 'status');
    await expect(page.getByRole('heading', { level: 3, name: 'Klassieke brookies' })).toBeFocused();
    expect(await leesMandjeOpslag(page)).toEqual([STANDAARD_MANDJE[1]]);
  });

  test('het laatste item verwijderen toont de lege staat en zet de focus op de titel', async ({ page }) => {
    await page.getByRole('button', { name: 'Framboos-pistache cake verwijderen' }).click();
    await page.getByRole('button', { name: 'Klassieke brookies verwijderen' }).click();
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toHaveText('Je mandje is nog leeg');
    await expect(h1).toBeFocused();
    await expect(sectie(page).getByRole('link', { name: 'Bekijk het aanbod' })).toBeVisible();
    await expect(badge(page)).toBeHidden();
  });

  test('opmerking wordt bewaard in localStorage en staat er na herladen nog', async ({ page }) => {
    const veld = page.getByRole('textbox', { name: 'Opmerking bij je bestelling' });
    await expect(veld).toBeVisible();
    await veld.fill('Graag met een kaartje "Proficiat!"');
    expect(await page.evaluate((s) => localStorage.getItem(s), OPMERKING_SLEUTEL)).toBe('Graag met een kaartje "Proficiat!"');
    await page.reload();
    await expect(page.getByRole('textbox', { name: 'Opmerking bij je bestelling' })).toHaveValue(
      'Graag met een kaartje "Proficiat!"',
    );
  });

  test('kiezer en Verwijderen overlappen niet met de productinfo; de plakkende balk toont het nieuwe bedrag', async ({ page }, info) => {
    for (const r of await sectie(page).locator('[data-mandje-rij]').all()) {
      const tekst = (await r.locator('.mandje-rij__info').boundingBox())!;
      const kiezer = (await r.locator('[data-hoeveelheid]').boundingBox())!;
      const weg = (await r.locator('[data-verwijder]').boundingBox())!;
      for (const b of [kiezer, weg]) {
        const overlapt =
          b.x < tekst.x + tekst.width && b.x + b.width > tekst.x && b.y < tekst.y + tekst.height && b.y + b.height > tekst.y;
        expect(overlapt).toBe(false);
      }
      const overlaptOnderling =
        kiezer.x < weg.x + weg.width && kiezer.x + kiezer.width > weg.x && kiezer.y < weg.y + weg.height && kiezer.y + kiezer.height > weg.y;
      expect(overlaptOnderling).toBe(false);
    }
    await page.getByRole('button', { name: 'Aantal Klassieke brookies verhogen' }).click();
    if (info.project.name === 'mobiel') {
      expect(normaal(await sectie(page).locator('[data-mandje-balk]').textContent())).toContain('Totaal vanaf € 80');
    } else {
      expect(await totaal(page)).toBe('vanaf € 80');
    }
  });
});
