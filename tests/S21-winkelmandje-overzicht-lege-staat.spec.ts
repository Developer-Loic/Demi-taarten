import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { formatPrijs } from '../src/lib/formaat';
import { MANDJE_SLEUTEL, STANDAARD_MANDJE, leesMandjeOpslag, normaal, zetMandje } from './hulp/mandje';

const sectie = (page: Page) => page.locator('[data-mandje]');
const badge = (page: Page) => page.locator('header [data-mandje-teller]');

test.describe('S21 – Winkelmandje: opslag, overzicht en lege staat', () => {
  test('één mandje-module met lezen, toevoegen, aantal wijzigen, verwijderen, leegmaken en een event', async () => {
    const bron = readFileSync('src/scripts/mandje.ts', 'utf-8');
    expect(bron).toContain("MANDJE_SLEUTEL = 'demi-mandje'");
    expect(bron).toContain("MANDJE_EVENT = 'mandje:gewijzigd'");
    for (const fn of ['leesMandje', 'voegToe', 'zetAantal', 'verwijder', 'leegMandje']) {
      expect(bron, fn).toMatch(new RegExp(`export function ${fn}\\(`));
    }
  });

  test('het mandje staat in localStorage als lijst van { slug, aantal } en een wijziging stuurt mandje:gewijzigd uit', async ({ page }) => {
    await zetMandje(page, STANDAARD_MANDJE);
    await page.goto('/winkelmandje');
    expect(await leesMandjeOpslag(page)).toEqual(STANDAARD_MANDJE);
    await page.evaluate(() => {
      (window as unknown as { events: unknown[] }).events = [];
      window.addEventListener('mandje:gewijzigd', (e) =>
        (window as unknown as { events: unknown[] }).events.push((e as CustomEvent).detail.items),
      );
    });
    await sectie(page).getByRole('button', { name: 'Aantal Klassieke brookies verhogen' }).click();
    const events = await page.evaluate(() => (window as unknown as { events: unknown[] }).events);
    expect(events).toEqual([[STANDAARD_MANDJE[0], { slug: 'klassieke-brookies', aantal: 2 }]]);
  });

  test('kapotte JSON laat de site niet crashen: lege staat', async ({ page }) => {
    const fouten: string[] = [];
    page.on('pageerror', (e) => fouten.push(e.message));
    await zetMandje(page, '{kapot');
    await page.goto('/winkelmandje');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Je mandje is nog leeg');
    await expect(badge(page)).toBeHidden();
    expect(fouten).toEqual([]);
  });

  test('onbekende slugs en ongeldige items worden genegeerd en uit localStorage verwijderd', async ({ page }) => {
    const fouten: string[] = [];
    page.on('pageerror', (e) => fouten.push(e.message));
    await zetMandje(page, [
      { slug: 'bestaat-niet', aantal: 2 },
      { slug: 'framboos-pistache-cake', aantal: 1 },
      { slug: 'klassieke-brookies', aantal: 'veel' },
      'rommel',
    ]);
    await page.goto('/winkelmandje');
    await expect(sectie(page).locator('[data-mandje-rij]')).toHaveCount(1);
    expect(await leesMandjeOpslag(page)).toEqual([{ slug: 'framboos-pistache-cake', aantal: 1 }]);
    await expect(badge(page)).toHaveText('1');
    expect(fouten).toEqual([]);
  });

  test('leeg mandje: illustratie, titel "Je mandje is nog leeg" en knop "Bekijk het aanbod"', async ({ page }) => {
    await page.goto('/winkelmandje');
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toHaveText('Je mandje is nog leeg');
    await expect(h1.locator('.script')).toHaveText('leeg');
    await expect(sectie(page).locator('svg.taartdoos')).toBeVisible();
    const knop = sectie(page).getByRole('link', { name: 'Bekijk het aanbod' });
    await expect(knop).toBeVisible();
    await expect(knop).toHaveAttribute('href', '/aanbod');
    await expect(knop).toHaveClass(/knop--primair/);
    await expect(sectie(page).locator('[data-mandje-overzicht]')).toBeHidden();
  });

  test('gevuld mandje: titel "Je mandje" en per item foto, naam (h3), porties + prijs en aantal', async ({ page }) => {
    await zetMandje(page, STANDAARD_MANDJE);
    await page.goto('/winkelmandje');
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toHaveText('Je mandje');
    await expect(h1.locator('.script')).toHaveText('mandje');

    const rijen = sectie(page).locator('[data-mandje-rij]');
    await expect(rijen).toHaveCount(2);
    const verwacht = [
      { naam: 'Framboos-pistache cake', prijs: '8–10 pers. · vanaf € 32' },
      { naam: 'Klassieke brookies', prijs: 'doos van 6 · vanaf € 24' },
    ];
    for (const [i, v] of verwacht.entries()) {
      const rij = rijen.nth(i);
      await expect(rij.getByRole('heading', { level: 3 })).toHaveText(v.naam);
      expect(normaal(await rij.locator('[data-prijs]').textContent())).toBe(v.prijs);
      await expect(rij.locator('[data-aantal]')).toHaveText('1');
      const foto = rij.locator('img');
      await expect(foto).toBeVisible();
      expect((await foto.getAttribute('alt'))!.length).toBeGreaterThan(5);
      expect(await foto.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    }
  });

  test('glas-kaart OVERZICHT: subtotaal, levering n.t.b., totaal, knop naar /bestellen en betaalinfo', async ({ page }) => {
    await zetMandje(page, [
      { slug: 'framboos-pistache-cake', aantal: 2 },
      { slug: 'klassieke-brookies', aantal: 1 },
    ]);
    await page.goto('/winkelmandje');
    const kaart = sectie(page).locator('[data-mandje-overzicht]');
    await expect(kaart).toHaveClass(/glass/);
    await expect(kaart.getByRole('heading', { name: 'Overzicht' })).toBeVisible();
    expect(normaal(await kaart.locator('[data-mandje-subtotaal]').textContent())).toBe('vanaf € 88');
    await expect(kaart.locator('dd').nth(1)).toHaveText('n.t.b.');
    expect(normaal(await kaart.locator('[data-mandje-totaal]').textContent())).toBe('vanaf € 88');
    const knop = kaart.getByRole('link', { name: 'Verder naar bestellen' });
    await expect(knop).toHaveAttribute('href', '/bestellen');
    await expect(knop).toHaveClass(/knop--primair/);
    await expect(kaart).toContainText('Betalen gebeurt na bevestiging door Demi.');
  });

  test('teller-badge toont het totale aantal stuks op elke pagina, ook na herladen; verborgen bij 0', async ({ page }) => {
    await zetMandje(page, [
      { slug: 'framboos-pistache-cake', aantal: 2 },
      { slug: 'klassieke-brookies', aantal: 1 },
    ]);
    for (const pad of ['/', '/aanbod', '/winkelmandje', '/contact']) {
      await page.goto(pad);
      await expect(badge(page)).toBeVisible();
      await expect(badge(page)).toHaveText('3');
      await expect(page.locator('header [data-mandje-link]')).toHaveAttribute('aria-label', 'Winkelmandje, 3 items');
    }
    await page.reload();
    await expect(badge(page)).toHaveText('3');
    await page.evaluate((s) => localStorage.removeItem(s), MANDJE_SLEUTEL);
    await page.reload();
    await expect(badge(page)).toBeHidden();
  });

  test('bedragen in Belgisch formaat', async ({ page }) => {
    expect(formatPrijs(56).replace(/ /g, ' ')).toBe('€ 56');
    expect(formatPrijs(56.5).replace(/ /g, ' ')).toBe('€ 56,50');
    await zetMandje(page, STANDAARD_MANDJE);
    await page.goto('/winkelmandje');
    expect(await sectie(page).locator('[data-mandje-totaal]').textContent()).toBe('vanaf € 56');
  });

  test('indeling: desktop items links en overzicht rechts (sticky); mobiel onder elkaar met plakkende totaalbalk', async ({ page }, info) => {
    await zetMandje(page, STANDAARD_MANDJE);
    await page.goto('/winkelmandje');
    const lijst = sectie(page).locator('[data-mandje-lijst]');
    const kaart = sectie(page).locator('[data-mandje-overzicht]');
    const balk = sectie(page).locator('[data-mandje-balk]');
    const l = (await lijst.boundingBox())!;
    const k = (await kaart.boundingBox())!;
    const scroll = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(scroll).toBeLessThanOrEqual(0);

    if (info.project.name === 'desktop') {
      expect(k.x).toBeGreaterThan(l.x + l.width);
      expect(await kaart.evaluate((el) => getComputedStyle(el).position)).toBe('sticky');
      await expect(balk).toBeHidden();
    } else {
      expect(k.y).toBeGreaterThan(l.y + l.height);
      const foto = (await lijst.locator('img').first().boundingBox())!;
      expect(foto.width).toBeCloseTo(80, 0);
      const rijen = lijst.locator('[data-mandje-rij]');
      const r1 = (await rijen.nth(0).boundingBox())!;
      const r2 = (await rijen.nth(1).boundingBox())!;
      expect(r2.y).toBeGreaterThanOrEqual(r1.y + r1.height - 1);

      await expect(balk).toBeVisible();
      expect(normaal(await balk.textContent())).toContain('Totaal vanaf € 56');
      await expect(balk.getByRole('link', { name: 'Bestellen' })).toHaveAttribute('href', '/bestellen');
      // Plakt onderaan het scherm.
      const b = (await balk.boundingBox())!;
      expect(Math.round(b.y + b.height)).toBe(812);
    }
  });
});
