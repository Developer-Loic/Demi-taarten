import { test, expect, type Page } from '@playwright/test';
import { verzamelVTAnimaties, wachtOpAnimaties, type VTAnimatie } from './hulp/beweging';
import { STANDAARD_MANDJE, zetMandje } from './hulp/mandje';

const groep = (lijst: VTAnimatie[], naam: string) => lijst.filter((a) => a.pseudo === `::view-transition-group(${naam})`);

/** Houdt bij welke view-transition-names de productfoto's krijgen (vóór de wissel). */
async function volgNamen(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __namen: string[] };
    w.__namen = [];
    document.addEventListener('astro:before-swap', () => {
      document.querySelectorAll<HTMLElement>('[data-morph]').forEach((el) => w.__namen.push(getComputedStyle(el).viewTransitionName));
      // Uniek op de oude pagina?
      const alle = [...document.querySelectorAll('*')].map((el) => getComputedStyle(el).viewTransitionName).filter((n) => n !== 'none');
      if (new Set(alle).size !== alle.length) w.__namen.push('DUBBEL');
    });
  });
}

/** Alle view-transition-names op de huidige pagina zoals ze tijdens een paginaovergang gelden. */
async function namenTijdensOvergang(page: Page) {
  return page.evaluate(() => {
    document.documentElement.setAttribute('data-astro-transition', 'forward');
    const namen = [...document.querySelectorAll('*')].map((el) => getComputedStyle(el).viewTransitionName).filter((n) => n !== 'none');
    document.documentElement.removeAttribute('data-astro-transition');
    return namen;
  });
}

test.describe('S34 – Gedeelde elementen (morph)', () => {
  test('de aangeklikte productfoto heeft view-transition-name product-[slug] op Home én Aanbod', async ({ page }) => {
    await page.goto('/');
    await volgNamen(page);
    const kaart = page.locator('[data-favorieten] [data-product]').first();
    await kaart.scrollIntoViewIfNeeded();
    const slug = (await kaart.getAttribute('data-product'))!;
    await kaart.locator('.productkaart__naam a').click();
    await expect(page).toHaveURL(new RegExp(`/aanbod#${slug}$`));
    const namen = await page.evaluate(() => (window as unknown as { __namen: string[] }).__namen);
    expect(namen).toEqual([`product-${slug}`]);
  });

  test('Home → favoriet: de foto morpht naar dezelfde kaart op Aanbod en de pagina scrolt naar die kaart', async ({ page }) => {
    await page.goto('/');
    const kaart = page.locator('[data-favorieten] [data-product]').first();
    await kaart.scrollIntoViewIfNeeded();
    const slug = (await kaart.getAttribute('data-product'))!;
    const animaties = verzamelVTAnimaties(page, 2000);
    await kaart.locator('.productkaart__naam a').click();
    const lijst = await animaties;
    const morph = groep(lijst, `product-${slug}`);
    expect(morph.length, JSON.stringify(lijst.map((a) => a.pseudo))).toBe(1);
    expect(morph[0].duur).toBe(500);
    // Beide snapshots (oud én nieuw) bestaan: echte morph, geen losse fade.
    expect(lijst.some((a) => a.pseudo === `::view-transition-old(product-${slug})`)).toBe(true);
    await expect(page).toHaveURL(new RegExp(`/aanbod#${slug}$`));
    await expect(page.locator(`article#${slug}`)).toBeInViewport();
    await expect(page.locator(`article#${slug}`)).toBeFocused();
  });

  test('Winkelmandje → Bestellen: de productfoto\'s morphen naar de thumbnails van het overzicht (desktop)', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'het overzicht met thumbnails naast het formulier is desktop');
    await zetMandje(page, STANDAARD_MANDJE);
    await page.goto('/winkelmandje');
    await expect(page.locator('[data-mandje-rij]')).toHaveCount(2);
    const animaties = verzamelVTAnimaties(page, 2000);
    await page.locator('.mandje__verder').click();
    const lijst = await animaties;
    await expect(page).toHaveURL(/\/bestellen$/);
    for (const { slug } of STANDAARD_MANDJE) {
      expect(groep(lijst, `product-${slug}`).length, slug).toBe(1);
      expect(lijst.some((a) => a.pseudo === `::view-transition-new(product-${slug})`)).toBe(true);
    }
    await expect(page.locator('.overzicht--desktop li[data-slug]')).toHaveCount(2);
  });

  test('de paginatitel (h1) morpht licht: fade + scale 0.98 → 1', async ({ page }, testInfo) => {
    await page.goto('/aanbod');
    const animaties = verzamelVTAnimaties(page, 2500);
    if (testInfo.project.name === 'mobiel') {
      await page.getByRole('button', { name: 'Menu openen' }).click();
      await page.waitForTimeout(400);
      await page.locator('dialog#mobiel-menu').getByRole('link', { name: 'Contact', exact: true }).click();
    } else {
      await page.getByRole('navigation', { name: 'Hoofdmenu' }).getByRole('link', { name: 'Contact', exact: true }).click();
    }
    const lijst = await animaties;
    const nieuw = lijst.find((a) => a.pseudo === '::view-transition-new(paginatitel)');
    expect(nieuw?.naam).toBe('titel-in');
    expect(lijst.find((a) => a.pseudo === '::view-transition-old(paginatitel)')?.naam).toBe('vt-fade-uit');
    const kf = await page.evaluate(() => {
      for (const sheet of [...document.styleSheets]) {
        try {
          for (const r of [...sheet.cssRules]) if (r instanceof CSSKeyframesRule && r.name === 'titel-in') return r.cssText;
        } catch {
          /* externe stylesheet */
        }
      }
      return '';
    });
    expect(kf).toContain('scale(0.98)');
    expect(kf).toContain('opacity: 0');
  });

  test('nooit twee elementen met dezelfde view-transition-name op één pagina', async ({ page }) => {
    await zetMandje(page, STANDAARD_MANDJE);
    for (const pad of ['/', '/aanbod', '/galerij', '/winkelmandje', '/bestellen', '/over-mij', '/contact', '/stijlgids']) {
      await page.goto(pad);
      const namen = await namenTijdensOvergang(page);
      expect(new Set(namen).size, `${pad}: ${namen.join(', ')}`).toBe(namen.length);
      expect(namen).toContain('inhoud');
    }
    // Ook tijdens een echte morph (Home → Aanbod) staan er geen dubbele namen op de oude pagina.
    await page.goto('/');
    await volgNamen(page);
    const kaart = page.locator('[data-favorieten] [data-product]').nth(1);
    await kaart.scrollIntoViewIfNeeded();
    await kaart.locator('.productkaart__naam a').click();
    await expect(page).toHaveURL(/\/aanbod#/);
    expect(await page.evaluate(() => (window as unknown as { __namen: string[] }).__namen)).not.toContain('DUBBEL');
    const namen = await namenTijdensOvergang(page);
    expect(new Set(namen).size).toBe(namen.length);
  });

  test('mobiel: ook vanuit de carrousel morpht de foto naar Aanbod (visuele controle)', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobiel', 'carrousel enkel op mobiel');
    await page.goto('/');
    const rij = page.locator('[data-favorieten-rij]');
    await rij.scrollIntoViewIfNeeded();
    // Naar de tweede kaart in de carrousel scrollen.
    const kaart = page.locator('[data-favorieten] [data-product]').nth(1);
    await kaart.evaluate((el) => el.scrollIntoView({ inline: 'center', block: 'center' }));
    await page.waitForTimeout(300);
    await wachtOpAnimaties(page);
    const slug = (await kaart.getAttribute('data-product'))!;
    const animaties = verzamelVTAnimaties(page, 2000);
    await kaart.locator('.productkaart__naam a').click();
    await page.waitForTimeout(250);
    await testInfo.attach('morph-halverwege', { body: await page.screenshot(), contentType: 'image/png' });
    const lijst = await animaties;
    expect(groep(lijst, `product-${slug}`).length).toBe(1);
    await expect(page.locator(`article#${slug}`)).toBeInViewport();
  });
});
