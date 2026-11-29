import { test, expect, type Page } from '@playwright/test';
import { site } from '../src/config/site';
import { vangMailto, zetEindpunt } from './hulp/bestellen';

const form = (page: Page) => page.locator('[data-contactformulier]');

async function vulIn(page: Page) {
  const f = form(page);
  await f.getByLabel('Naam').fill('Jan Test');
  await f.getByLabel('E-mail').fill('jan@voorbeeld.be');
  await f.getByLabel('Onderwerp').selectOption('op-maat');
  await f.getByLabel('Bericht').fill('Kan je een taart in de vorm van een kasteel maken?');
}

test.describe('S27 – Contact', () => {
  test('paginakop met eyebrow CONTACT en h1 "Heb je een vraag?"', async ({ page }) => {
    await page.goto('/contact');
    const kop = page.locator('[data-paginakop]');
    expect(await kop.locator('.eyebrow').innerText()).toBe('CONTACT');
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toHaveText('Heb je een vraag?');
    await expect(h1.locator('.script')).toHaveText('vraag');
  });

  test('contactgegevens uit de site-instellingen met iconen en Instagram-knop', async ({ page }) => {
    await page.goto('/contact');
    const g = page.locator('[data-contactgegevens]');
    await expect(g.getByRole('heading', { name: 'Contactgegevens' })).toBeVisible();
    await expect(g.getByRole('link', { name: site.contact.email })).toHaveAttribute('href', `mailto:${site.contact.email}`);
    await expect(g.getByRole('link', { name: site.contact.telefoon })).toHaveAttribute('href', `tel:${site.contact.telefoonLink}`);
    await expect(g).toContainText(site.contact.regio);
    await expect(g).toContainText(site.contact.afhaaladres);
    for (const m of site.afhaalmomenten) {
      await expect(g).toContainText(m.dag);
      await expect(g).toContainText(m.uren);
    }
    const iconen = g.locator('.gegevens > li > svg');
    await expect(iconen).toHaveCount(4);
    for (const i of await iconen.all()) await expect(i).toHaveAttribute('aria-hidden', 'true');

    const ig = g.getByRole('link', { name: /Stuur me een DM op Instagram/ });
    await expect(ig).toHaveAttribute('href', site.instagram.url);
    await expect(ig).toHaveAttribute('target', '_blank');
    await expect(ig).toHaveAttribute('rel', /noopener/);
    await expect(ig).toHaveClass(/knop--secundair/);
  });

  test('formulier in een glas-kaart: Naam*, E-mail*, Onderwerp (4 keuzes), Bericht* en knop Verstuur', async ({ page }) => {
    await page.goto('/contact');
    const kaart = page.locator('.contact__formulier');
    await expect(kaart).toHaveClass(/glass/);
    const f = form(page);
    await expect(f.getByRole('textbox', { name: 'Naam (verplicht)' })).toBeVisible();
    await expect(f.getByRole('textbox', { name: 'E-mail (verplicht)' })).toHaveAttribute('type', 'email');
    await expect(f.getByRole('textbox', { name: 'Bericht (verplicht)' })).toBeVisible();
    await expect(f.getByRole('combobox', { name: 'Onderwerp' }).locator('option:not([value=""])')).toHaveText([
      'Vraag over het aanbod',
      'Allergieën',
      'Op maat',
      'Andere',
    ]);
    const knop = f.getByRole('button', { name: 'Verstuur' });
    await expect(knop).toHaveClass(/knop--primair/);
    await expect(knop).toHaveAttribute('type', 'submit');
  });

  test('?onderwerp=allergieen kiest "Allergieën" voor (ook via het allergenenpaneel)', async ({ page }) => {
    await page.goto('/contact?onderwerp=allergieen');
    await expect(form(page).getByLabel('Onderwerp')).toHaveValue('allergieen');
    await page.goto('/contact?onderwerp=bestaat-niet');
    await expect(form(page).getByLabel('Onderwerp')).toHaveValue('');
  });

  test('leeg of ongeldig versturen: foutmeldingen en focus op het eerste foute veld', async ({ page }) => {
    await page.goto('/contact');
    const f = form(page);
    await f.getByRole('button', { name: 'Verstuur' }).click();
    await expect(f.getByLabel('Naam')).toBeFocused();
    for (const id of ['contact-naam', 'contact-email', 'contact-bericht']) {
      await expect(page.locator(`#${id}`)).toHaveAttribute('aria-invalid', 'true');
      await expect(page.locator(`#${id}-fout`)).toBeVisible();
    }
    await f.getByLabel('Naam').fill('Jan');
    await f.getByLabel('E-mail').fill('jan@');
    await f.getByLabel('Bericht').fill('Hallo');
    await f.getByRole('button', { name: 'Verstuur' }).click();
    await expect(f.getByLabel('E-mail')).toBeFocused();
    await expect(page.locator('#contact-email-fout')).toContainText('geldig e-mailadres');
  });

  test('succes: melding met role="status" en het formulier wordt leeggemaakt', async ({ page }) => {
    const eindpunt = await zetEindpunt(page, 'https://formulier.test/contact');
    const verzoeken: Record<string, unknown>[] = [];
    await page.route(eindpunt, (r) => {
      verzoeken.push(r.request().postDataJSON());
      return r.fulfill({ status: 200, body: '{}' });
    });
    await page.goto('/contact');
    await vulIn(page);
    await form(page).getByRole('button', { name: 'Verstuur' }).click();
    const succes = page.locator('#contact-succes');
    await expect(succes).toBeVisible();
    await expect(succes).toHaveAttribute('role', 'status');
    await expect(succes).toContainText('Bedankt voor je bericht! Ik antwoord zo snel mogelijk.');
    await expect(form(page).getByLabel('Naam')).toHaveValue('');
    await expect(form(page).getByLabel('Bericht')).toHaveValue('');
    expect(verzoeken[0]).toMatchObject({
      soort: 'contact',
      naam: 'Jan Test',
      email: 'jan@voorbeeld.be',
      onderwerp: 'Op maat',
      bericht: 'Kan je een taart in de vorm van een kasteel maken?',
    });
  });

  test('fout: alles blijft ingevuld en er is een foutmelding met mailto-link', async ({ page }) => {
    const eindpunt = await zetEindpunt(page, 'https://formulier.test/contact');
    await page.route(eindpunt, (r) => r.fulfill({ status: 500, body: '{}' }));
    await page.goto('/contact');
    await vulIn(page);
    await form(page).getByRole('button', { name: 'Verstuur' }).click();
    const melding = form(page).locator('[data-contactmelding]');
    await expect(melding).toBeVisible();
    await expect(melding).toHaveAttribute('role', 'alert');
    await expect(melding.getByRole('link', { name: site.contact.email })).toHaveAttribute('href', `mailto:${site.contact.email}`);
    await expect(form(page).getByLabel('Naam')).toHaveValue('Jan Test');
    await expect(form(page).getByLabel('Bericht')).toHaveValue('Kan je een taart in de vorm van een kasteel maken?');
    await expect(page.locator('#contact-succes')).toBeHidden();
  });

  test('zonder eindpunt wordt een mailto geopend', async ({ page }) => {
    await vangMailto(page);
    await page.goto('/contact');
    await vulIn(page);
    await form(page).getByRole('button', { name: 'Verstuur' }).click();
    await expect(form(page).locator('[data-contactmelding]')).toContainText('Je mailprogramma werd geopend');
    const urls = await page.evaluate(() => (window as unknown as { geopendeMailto: string[] }).geopendeMailto);
    expect(urls).toHaveLength(1);
    expect(urls[0].startsWith(`mailto:${site.contact.email}?subject=`)).toBe(true);
    expect(decodeURIComponent(urls[0])).toContain('bericht: Kan je een taart in de vorm van een kasteel maken?');
  });

  test('honeypot: ingevuld door een bot = niets versturen', async ({ page }) => {
    const eindpunt = await zetEindpunt(page, 'https://formulier.test/contact');
    let verzoeken = 0;
    await page.route(eindpunt, (r) => {
      verzoeken++;
      return r.fulfill({ status: 200, body: '{}' });
    });
    await page.goto('/contact');
    await vulIn(page);
    await page.locator('#contact-website').fill('spam.example', { force: true });
    await form(page).getByRole('button', { name: 'Verstuur' }).click();
    await expect(page.locator('#contact-succes')).toBeVisible();
    expect(verzoeken).toBe(0);
  });

  test('mini-FAQ: minstens 3 <details> die openen en sluiten met Enter en Spatie', async ({ page }) => {
    await page.goto('/contact');
    const faq = page.locator('[data-faq] details');
    expect(await faq.count()).toBeGreaterThanOrEqual(3);
    await expect(faq.locator('summary').nth(0)).toHaveText('Hoe lang op voorhand bestellen?');
    await expect(faq.locator('summary').nth(1)).toHaveText('Leveren jullie ook?');
    await expect(faq.locator('summary').nth(2)).toHaveText('Kan ik allergieën doorgeven?');
    await expect(faq.nth(0)).toContainText(`minstens ${site.minBestelTermijnDagen} dagen`);
    await expect(faq.nth(1)).toContainText('n.t.b.');

    const eerste = faq.nth(0);
    await eerste.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(eerste).toHaveAttribute('open', '');
    await page.keyboard.press('Enter');
    await expect(eerste).not.toHaveAttribute('open', /.*/);
    await page.keyboard.press('Space');
    await expect(eerste).toHaveAttribute('open', '');
    await page.keyboard.press('Space');
    await expect(eerste).not.toHaveAttribute('open', /.*/);
  });

  test('indeling: desktop formulier links, gegevens + FAQ rechts; mobiel gegevens → formulier → FAQ, klikvlakken ≥ 44px', async ({ page }, info) => {
    await page.goto('/contact');
    const g = (await page.locator('[data-contactgegevens]').boundingBox())!;
    const f = (await page.locator('.contact__formulier').boundingBox())!;
    const q = (await page.locator('[data-faq]').boundingBox())!;
    if (info.project.name === 'desktop') {
      expect(g.x).toBeGreaterThan(f.x + f.width);
      expect(q.x).toBeGreaterThan(f.x + f.width);
      expect(q.y).toBeGreaterThan(g.y + g.height);
    } else {
      expect(f.y).toBeGreaterThan(g.y + g.height);
      expect(q.y).toBeGreaterThan(f.y + f.height);
      for (const link of await page.locator('[data-contactgegevens] a').all()) {
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
      for (const s of await page.locator('[data-faq] summary').all()) {
        expect((await s.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
    }
    const scroll = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(scroll).toBeLessThanOrEqual(0);
  });
});
