import { test, expect, type Page } from '@playwright/test';
import { STANDAARD_MANDJE, normaal, zetMandje } from './hulp/mandje';
import { form, vulGeldigIn, zetEindpunt } from './hulp/bestellen';

/** Het zichtbare overzicht: glas-kaart op desktop, <details> op mobiel. */
const overzicht = (page: Page, desktop: boolean) =>
  page.locator(desktop ? '[data-overzicht]' : '[data-overzicht-mobiel]');

test.describe('S24 – Bestellen: bestellingsoverzicht en bestellen zonder mandje', () => {
  test('met mandje: overzicht met thumbnail 56px, naam, aantal en prijs, totaal en levering n.t.b.', async ({ page }, info) => {
    const desktop = info.project.name === 'desktop';
    await zetMandje(page, [
      { slug: 'framboos-pistache-cake', aantal: 2 },
      { slug: 'klassieke-brookies', aantal: 1 },
    ]);
    await page.goto('/bestellen');
    const o = overzicht(page, desktop);
    await expect(o).toBeVisible();
    await expect(o).toHaveClass(/glass/);
    if (!desktop) await o.locator('summary').click();
    if (desktop) await expect(o.getByRole('heading', { name: 'Je bestelling' })).toBeVisible();

    const items = o.locator('.overzicht__item');
    await expect(items).toHaveCount(2);
    await expect(items.nth(0).locator('.overzicht__naam')).toHaveText('Framboos-pistache cake');
    expect(normaal(await items.nth(0).locator('.overzicht__detail').textContent())).toBe('2 × vanaf € 32');
    expect(normaal(await items.nth(1).locator('.overzicht__detail').textContent())).toBe('1 × vanaf € 24');
    const img = (await items.nth(0).locator('img').boundingBox())!;
    expect(img.width).toBeCloseTo(56, 0);
    expect(img.height).toBeCloseTo(56, 0);
    await expect(o.locator('.overzicht__totaal dt')).toHaveText('Totaal');
    expect(normaal(await o.locator('[data-overzicht-totaal]').textContent())).toBe('vanaf € 88');
    await expect(o.locator('.overzicht__som dt').first()).toHaveText('Levering');
    await expect(o.locator('.overzicht__som dd').first()).toHaveText('n.t.b.');
  });

  test('overzicht bevat een link "Mandje aanpassen" naar /winkelmandje', async ({ page }, info) => {
    const desktop = info.project.name === 'desktop';
    await zetMandje(page, STANDAARD_MANDJE);
    await page.goto('/bestellen');
    const o = overzicht(page, desktop);
    if (!desktop) await o.locator('summary').click();
    await expect(o.getByRole('link', { name: 'Mandje aanpassen' })).toHaveAttribute('href', '/winkelmandje');
  });

  test('de opmerking uit het mandje staat in het overzicht en gaat mee in de aanvraag', async ({ page }, info) => {
    const desktop = info.project.name === 'desktop';
    await zetMandje(page, STANDAARD_MANDJE, 'Graag een kaartje erbij');
    const eindpunt = await zetEindpunt(page);
    const verzoeken: Record<string, unknown>[] = [];
    await page.route(eindpunt, (r) => {
      verzoeken.push(r.request().postDataJSON());
      return r.fulfill({ status: 200, body: '{}' });
    });
    await page.goto('/bestellen');
    const o = overzicht(page, desktop);
    if (!desktop) await o.locator('summary').click();
    await expect(o.locator('[data-overzicht-opmerking]')).toHaveText('Opmerking: Graag een kaartje erbij');

    await vulGeldigIn(page);
    await form(page).getByRole('button', { name: 'Verstuur bestelling' }).click();
    await expect(page.locator('[data-bevestiging]')).toBeVisible();
    expect(verzoeken[0].opmerking).toBe('Graag een kaartje erbij');
  });

  test('leeg mandje: blok "Wat wil je bestellen?" met verplichte beschrijving en link naar het aanbod; stap Mandje niet afgevinkt', async ({ page }) => {
    await page.goto('/bestellen');
    const blok = page.locator('[data-wens]');
    await expect(blok).toBeVisible();
    await expect(blok.getByRole('heading', { name: 'Wat wil je bestellen?' })).toBeVisible();
    const veld = blok.getByRole('textbox', { name: 'Beschrijf je wens (soort dessert, smaak, aantal personen) (verplicht)' });
    await expect(veld).toBeVisible();
    await expect(veld).toHaveAttribute('required', '');
    await expect(blok.getByRole('link', { name: 'Of kies uit het aanbod' })).toHaveAttribute('href', '/aanbod');
    await expect(page.locator('[data-overzicht]')).toBeHidden();
    await expect(page.locator('[data-overzicht-mobiel]')).toBeHidden();
    const mandje = page.locator('[data-stap="mandje"]');
    await expect(mandje).not.toHaveClass(/is-klaar/);
    await expect(mandje.locator('.voortgang__klaar')).toBeHidden();
  });

  test('leeg mandje zonder beschrijving: foutmelding bij de beschrijving', async ({ page }) => {
    await page.goto('/bestellen');
    await vulGeldigIn(page);
    await form(page).getByRole('button', { name: 'Verstuur bestelling' }).click();
    const veld = page.locator('#wens');
    await expect(veld).toHaveAttribute('aria-invalid', 'true');
    await expect(veld).toBeFocused();
    await expect(page.locator('#wens-fout')).toHaveText('Beschrijf wat je wilt bestellen.');
    await expect(page.locator('[data-foutsamenvatting]')).toBeVisible();
  });

  test('indeling: desktop overzicht rechts en plakkend; mobiel bovenaan als ingeklapte <details>', async ({ page }, info) => {
    await zetMandje(page, STANDAARD_MANDJE);
    await page.goto('/bestellen');
    const naam = (await form(page).getByLabel('Naam').boundingBox())!;
    if (info.project.name === 'desktop') {
      const o = page.locator('[data-overzicht]');
      const b = (await o.boundingBox())!;
      expect(b.x).toBeGreaterThan(naam.x + naam.width);
      await expect(page.locator('[data-overzicht-mobiel]')).toBeHidden();
      await page.evaluate(() => window.scrollTo(0, 700));
      await expect.poll(async () => (await o.boundingBox())!.y).toBeGreaterThanOrEqual(0);
      const na = (await o.boundingBox())!;
      expect(na.y).toBeLessThan(200);
      expect(na.y).toBeGreaterThanOrEqual(68);
    } else {
      const d = page.locator('[data-overzicht-mobiel]');
      await expect(d).toBeVisible();
      await expect(d).not.toHaveAttribute('open', /.*/);
      expect(normaal(await d.locator('summary').textContent())).toBe('Toon je bestelling – vanaf € 56');
      const b = (await d.boundingBox())!;
      expect(b.y + b.height).toBeLessThanOrEqual(naam.y);
      await expect(d.locator('.overzicht__item').first()).toBeHidden();
      await d.locator('summary').click();
      await expect(d).toHaveAttribute('open', '');
      await expect(d.locator('.overzicht__item').first()).toBeVisible();
      await expect(page.locator('[data-overzicht]')).toBeHidden();
    }
  });
});
