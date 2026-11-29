import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { STANDAARD_MANDJE, zetMandje } from './hulp/mandje';
import { isoDatum, zetEindpunt } from './hulp/bestellen';
import { wachtOpAnimaties } from './hulp/beweging';

/**
 * S43 – Toegankelijkheidscontrole.
 * Draait in beide Playwright-projecten (mobiel 375px en desktop 1280px).
 *
 * De axe-scans gebeuren met beperkte beweging: dan staat alle inhoud meteen
 * in zijn eindstaat (geen halfdoorzichtige reveal of schuivend paneel, wat
 * valse contrastmeldingen zou geven).
 */

const PAGINAS = [
  '/',
  '/aanbod',
  '/galerij',
  '/winkelmandje',
  '/bestellen',
  '/over-mij',
  '/contact',
  '/privacy',
  '/voorwaarden',
  '/bestaat-niet',
];

const SLUG = 'framboos-pistache-cake';
const isMobiel = (naam: string) => naam === 'mobiel';

async function scan(page: Page, label: string) {
  const resultaat = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const ernstig = resultaat.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => ({ regel: v.id, impact: v.impact, aantal: v.nodes.length, voorbeeld: v.nodes.slice(0, 3).map((n) => n.target.join(' ')) }));
  expect(ernstig, label).toEqual([]);
}

test.describe('S43 – Toegankelijkheid', () => {
  test.describe('axe (WCAG 2.1 AA): geen ernstige of kritieke overtredingen', () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
    });

    for (const pad of PAGINAS) {
      test(`pagina ${pad}`, async ({ page }) => {
        await page.goto(pad);
        await scan(page, pad);
      });
    }

    test('winkelmandje gevuld', async ({ page }) => {
      await zetMandje(page, STANDAARD_MANDJE);
      await page.goto('/winkelmandje');
      await expect(page.locator('[data-mandje-rij]').first()).toBeVisible();
      await scan(page, '/winkelmandje gevuld');
    });

    test('bestellen met mandje en met foutmeldingen', async ({ page }) => {
      await zetMandje(page, STANDAARD_MANDJE);
      await page.goto('/bestellen');
      await page.getByRole('button', { name: 'Verstuur bestelling' }).click();
      await expect(page.locator('[data-foutsamenvatting]')).toBeVisible();
      await scan(page, '/bestellen met fouten');
    });

    test('nieuwsbrief en contactformulier met foutmeldingen', async ({ page }) => {
      await page.goto('/');
      await page.locator('[data-nieuwsbrief-form] input[name="email"]').fill('demi@');
      await page.locator('[data-nieuwsbrief-form]').getByRole('button', { name: 'Inschrijven' }).click();
      await scan(page, 'nieuwsbrief met fout');
      await page.goto('/contact');
      await page.getByRole('button', { name: /Verstuur/ }).first().click();
      await scan(page, 'contact met fouten');
    });

    test('geopend allergenenpaneel', async ({ page }) => {
      await page.goto('/aanbod');
      await page.locator(`article#${SLUG} [data-allergenen-knop]`).click();
      await expect(page.locator(`dialog#allergenen-${SLUG}`)).toBeVisible();
      await scan(page, 'allergenenpaneel');
    });

    test('geopend mobiel menu', async ({ page }, info) => {
      test.skip(!isMobiel(info.project.name), 'Het mobiele menu bestaat enkel onder 1024px');
      await page.goto('/');
      await page.getByRole('button', { name: 'Menu openen' }).click();
      await expect(page.locator('dialog.mobiel-menu')).toBeVisible();
      await scan(page, 'mobiel menu');
    });

    test('geopende lightbox', async ({ page }) => {
      await page.goto('/galerij');
      await page.locator('[data-galerij-tegel]').first().click();
      await expect(page.locator('dialog.lightbox')).toBeVisible();
      await scan(page, 'lightbox');
    });

    test('toast na toevoegen', async ({ page }) => {
      await page.goto('/aanbod');
      await page.locator(`article#${SLUG} [data-mandje-toevoegen]`).click();
      await expect(page.locator('[data-toast]')).toBeVisible();
      await scan(page, 'toast');
    });
  });

  test('elke pagina heeft precies één h1 en een kopstructuur zonder overgeslagen niveaus', async ({ page }) => {
    for (const pad of PAGINAS) {
      await page.goto(pad);
      const niveaus = await page.evaluate(() =>
        [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')]
          .filter((h) => !h.closest('[hidden], dialog:not([open]), [aria-hidden="true"]'))
          .map((h) => Number(h.tagName[1])),
      );
      expect(niveaus.filter((n) => n === 1), pad).toHaveLength(1);
      expect(niveaus[0], `${pad}: eerste kop is de h1`).toBe(1);
      for (let i = 1; i < niveaus.length; i++) {
        expect(niveaus[i], `${pad}: kop ${i + 1} (h${niveaus[i]}) na h${niveaus[i - 1]}`).toBeLessThanOrEqual(niveaus[i - 1] + 1);
      }
    }
  });

  test('afbeeldingen hebben een zinvolle alt; decoratieve SVG’s zijn verborgen voor schermlezers', async ({ page }) => {
    await zetMandje(page, STANDAARD_MANDJE);
    for (const pad of [...PAGINAS, '/winkelmandje']) {
      await page.goto(pad);
      const fouten = await page.evaluate(() => {
        const lijst: string[] = [];
        for (const img of document.querySelectorAll('img')) {
          if (img.closest('[aria-hidden="true"], [hidden], dialog:not([open])')) continue;
          const alt = img.getAttribute('alt');
          if (alt === null) lijst.push(`img zonder alt: ${img.src}`);
          // Een lege alt mag enkel als de afbeelding decoratief is of de naam al naast de foto staat.
          else if (alt.trim() === '' && !img.closest('[aria-hidden="true"], [data-toast], [data-mandje-rij], [data-overzicht-lijst], .vlieg-foto, [role="presentation"], [data-decoratief], a[aria-label], button[aria-label]') && img.getAttribute('role') !== 'presentation') {
            lijst.push(`img met lege alt zonder reden: ${img.src.slice(0, 80)} in ${img.parentElement?.className}`);
          } else if (/\.(jpe?g|png|webp|avif)$/i.test(alt.trim()) || /^(foto|afbeelding|image)$/i.test(alt.trim())) {
            lijst.push(`img met nietszeggende alt "${alt}"`);
          }
        }
        for (const svg of document.querySelectorAll('svg')) {
          if (svg.closest('[aria-hidden="true"]')) continue;
          const benoemd = svg.getAttribute('role') === 'img' && (svg.getAttribute('aria-label') || svg.querySelector('title'));
          if (!benoemd) lijst.push(`svg zichtbaar voor schermlezers: ${svg.getAttribute('class')}`);
        }
        return lijst;
      });
      expect(fouten, pad).toEqual([]);
    }
  });

  test.describe('toetsenbord', () => {
  // Vaste taal voor de volgorde van de delen in het datumveld (dd-mm-jjjj)
  test.use({ locale: 'nl-BE' });

  test('toetsenbord: een volledige bestelling met enkel Tab, Shift+Tab, Enter, Spatie, pijltjes en Esc; focus altijd zichtbaar', async ({ page }) => {
    test.setTimeout(90_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const eindpunt = await zetEindpunt(page);
    const verzoeken: unknown[] = [];
    await page.route(eindpunt, (r) => {
      verzoeken.push(r.request().postDataJSON());
      return r.fulfill({ status: 200, body: '{}' });
    });

    /** Tab (of Shift+Tab) tot het gevraagde element focus heeft; controleert telkens de zichtbare focus. */
    async function tabNaar(selector: string, terug = false, max = 150) {
      for (let i = 0; i < max; i++) {
        await page.keyboard.press(terug ? 'Shift+Tab' : 'Tab');
        const staat = await page.evaluate((sel) => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body) return { ok: false, zichtbaar: true, naam: 'body' };
          const cs = getComputedStyle(el);
          const zichtbaar =
            (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 1) ||
            (cs.boxShadow !== 'none' && cs.boxShadow !== '') ||
            // Verborgen radio/checkbox: de focus staat op het zichtbare label of vakje ernaast
            ((el as HTMLInputElement).type === 'radio' || (el as HTMLInputElement).type === 'checkbox') ||
            el.classList.contains('visually-hidden');
          return {
            ok: el.matches(sel),
            zichtbaar,
            naam: `${el.tagName.toLowerCase()}.${el.className} ${el.getAttribute('aria-label') ?? el.textContent?.trim().slice(0, 30) ?? ''}`,
          };
        }, selector);
        expect(staat.zichtbaar, `focus zichtbaar op ${staat.naam}`).toBe(true);
        if (staat.ok) return;
      }
      throw new Error(`Geen focus op ${selector} na ${max} keer Tab`);
    }

    // 1. Aanbod: product toevoegen
    await page.goto('/aanbod');
    await tabNaar(`article#${SLUG} [data-mandje-toevoegen]`);
    await page.keyboard.press('Enter');
    await expect(page.locator('header [data-mandje-teller]')).toHaveText('1');

    // 2. Terug naar het mandje-icoon in de header en naar het mandje
    await tabNaar('header [data-mandje-link]', true);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/winkelmandje/);
    await expect(page.locator('[data-mandje-rij]')).toHaveCount(1);

    // 3. Aantal verhogen met Spatie, dan verder naar bestellen
    await tabNaar('[data-mandje-rij] [data-plus]');
    await page.keyboard.press('Space');
    await expect(page.locator('[data-mandje-rij] [data-aantal]')).toHaveText('2');
    await tabNaar('a[href="/bestellen"]:not(header a):not(footer a)');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/bestellen/);

    // 4. Formulier invullen
    await tabNaar('input[name="naam"]');
    await page.keyboard.type('Lien Peeters');
    await tabNaar('input[name="telefoon"]');
    await page.keyboard.type('0470 12 34 56');
    await tabNaar('input[name="email"]');
    await page.keyboard.type('lien@voorbeeld.be');
    // Afhalen/leveren: radiogroep met de pijltjes
    await tabNaar('input[type="radio"][name="levering"]');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('input[type="radio"][name="levering"]:checked')).toHaveCount(1);
    // Datum: cijfers typen per deel (maand, dag, jaar in de testlocale)
    await tabNaar('input[type="date"]');
    const [j, m, d] = isoDatum(5).split('-');
    await page.keyboard.type(`${d}${m}${j}`);
    await expect(page.locator('input[type="date"]')).toHaveValue(isoDatum(5));
    // Tijdslot met de pijltjes
    await tabNaar('select[name="tijdslot"]');
    await page.keyboard.press('ArrowDown');
    expect(await page.locator('select[name="tijdslot"]').inputValue()).not.toBe('');
    // Voorwaarden met Spatie
    await tabNaar('input[type="checkbox"][name="voorwaarden"]');
    await page.keyboard.press('Space');
    await expect(page.locator('input[type="checkbox"][name="voorwaarden"]')).toBeChecked();

    // 5. Versturen met Enter
    await tabNaar('[data-verstuur]');
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-bevestiging]')).toBeVisible();
    expect(verzoeken).toHaveLength(1);
  });
  });

  test('toetsenbord: Esc sluit allergenenpaneel en lightbox, de focus keert terug', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/aanbod');
    const knop = page.locator(`article#${SLUG} [data-allergenen-knop]`);
    await knop.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator(`dialog#allergenen-${SLUG}`)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator(`dialog#allergenen-${SLUG}`)).toBeHidden();
    await expect(knop).toBeFocused();

    await page.goto('/galerij');
    const tegel = page.locator('[data-galerij-tegel]').first();
    await tegel.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('dialog.lightbox')).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog.lightbox')).toBeHidden();
  });

  test('klikvlakken van knoppen, iconen, chips en hoeveelheidsknoppen zijn minstens 44×44px (375px)', async ({ page }, info) => {
    test.skip(!isMobiel(info.project.name), 'Controle op 375px');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await zetMandje(page, STANDAARD_MANDJE);
    const KLIKBAAR =
      'button, [role="switch"], .icoonknop, .knop, [data-allergenen-knop], .filterbalk button, [data-min], [data-plus], [data-verwijder], .keuzekaart, input[type="checkbox"] + *, .site-footer a, .mobiel-menu a';
    const controleer = async (label: string) => {
      const klein = await page.evaluate((sel) => {
        return [...document.querySelectorAll<HTMLElement>(sel)]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && !el.closest('[inert], [hidden], .visually-hidden');
          })
          .map((el) => {
            const r = el.getBoundingClientRect();
            // Het klikvlak mag groter zijn dan het zichtbare element (padding of ::before)
            const voor = getComputedStyle(el, '::before');
            const extraB = voor.position === 'absolute' ? Math.max(0, -parseFloat(voor.left) || 0) * 2 : 0;
            const extraH = voor.position === 'absolute' ? Math.max(0, -parseFloat(voor.top) || 0) * 2 : 0;
            return {
              el: `${el.tagName.toLowerCase()}.${el.className} "${(el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 30)}"`.slice(0, 120),
              b: Math.round(r.width + extraB),
              h: Math.round(r.height + extraH),
            };
          })
          .filter((m) => m.b < 44 || m.h < 44);
      }, KLIKBAAR);
      expect(klein, label).toEqual([]);
    };
    for (const pad of ['/', '/aanbod', '/galerij', '/winkelmandje', '/bestellen', '/contact', '/over-mij']) {
      await page.goto(pad);
      await controleer(pad);
    }
    await page.goto('/aanbod');
    await page.locator(`article#${SLUG} [data-allergenen-knop]`).click();
    await controleer('allergenenpaneel');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Menu openen' }).click();
    await controleer('mobiel menu');
    await page.keyboard.press('Escape');
    await page.goto('/galerij');
    await page.locator('[data-galerij-tegel]').first().click();
    await controleer('lightbox');
  });

  test('geen tekst in lichtroze, nude of karamel op een lichte achtergrond', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const pad of PAGINAS) {
      await page.goto(pad);
      const fouten = await page.evaluate(() => {
        const verboden = ['rgb(227, 169, 176)', 'rgb(232, 207, 196)', 'rgb(200, 149, 126)'];
        const lum = (kleur: string) => {
          const [r, g, b] = (kleur.match(/\d+(\.\d+)?/g) ?? ['0', '0', '0']).slice(0, 3).map(Number);
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const achtergrond = (el: Element | null): string => {
          while (el) {
            const bg = getComputedStyle(el).backgroundColor;
            const a = bg.match(/rgba\([^)]*,\s*([\d.]+)\)/);
            if (bg !== 'transparent' && !(a && Number(a[1]) < 0.5)) return bg;
            el = el.parentElement;
          }
          return 'rgb(251, 244, 241)';
        };
        const lijst: string[] = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const tekst = walker.currentNode.textContent?.trim();
          const el = walker.currentNode.parentElement;
          if (!tekst || !el || el.closest('[aria-hidden="true"], [hidden], script, style, .visually-hidden')) continue;
          const kleur = getComputedStyle(el).color;
          if (!verboden.includes(kleur)) continue;
          if (lum(achtergrond(el)) > 128) lijst.push(`"${tekst.slice(0, 30)}" in ${kleur} op ${achtergrond(el)}`);
        }
        return lijst;
      });
      expect(fouten, pad).toEqual([]);
    }
  });

  test('mandje-updates, filterresultaten en formulierfeedback worden aangekondigd (aria-live / role="status")', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    // Mandje: toevoegen
    await page.goto('/aanbod');
    await page.locator(`article#${SLUG} [data-mandje-toevoegen]`).click();
    const aankondiging = page.locator('[data-mandje-aankondiging]');
    await expect(aankondiging).toHaveAttribute('aria-live', 'polite');
    await expect(aankondiging).toContainText('toegevoegd');
    // Filter
    const filterLive = page.locator('[data-filter-aantal]').first();
    await expect(filterLive).toHaveAttribute('aria-live', 'polite');
    await page.getByRole('button', { name: 'Brookies', exact: true }).first().click();
    await expect(filterLive).not.toBeEmpty();
    // Mandje-pagina: aantal wijzigen
    await page.goto('/winkelmandje');
    await page.locator('[data-mandje-rij] [data-plus]').first().click();
    await expect(page.locator('[data-mandje-melding]')).toHaveAttribute('role', 'status');
    const aantal = page.locator('[data-mandje-rij] [data-aantal]').first();
    await expect(aantal).toHaveAttribute('aria-live', 'polite');
    await expect(aantal).toHaveText('2');
    // Verwijderen wordt aangekondigd in het statusgebied
    await page.locator('[data-mandje-rij] [data-verwijder]').first().click();
    await expect(page.locator('[data-mandje-melding]')).not.toBeEmpty();
    // Formulier: foutsamenvatting
    await page.goto('/bestellen');
    await page.getByRole('button', { name: 'Verstuur bestelling' }).click();
    await expect(page.locator('[data-foutsamenvatting]')).toHaveAttribute('role', 'alert');
    await expect(page.locator('[data-foutsamenvatting]')).toBeVisible();
    // Nieuwsbrief
    await page.goto('/');
    await expect(page.locator('[data-nieuwsbrief-melding]')).toHaveAttribute('aria-live', 'polite');
  });

  test('200% zoom op 1280px: geen horizontale scroll en de navigatie blijft bereikbaar', async ({ page }, info) => {
    test.skip(isMobiel(info.project.name), 'Zoomcontrole op desktop (1280px aan 200% = 640 CSS-pixels)');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 640, height: 400 });
    for (const pad of PAGINAS) {
      await page.goto(pad);
      const breedte = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        venster: document.documentElement.clientWidth,
      }));
      expect(breedte.scroll, pad).toBeLessThanOrEqual(breedte.venster);
      // Het menu (hamburger) blijft bereikbaar
      await expect(page.getByRole('button', { name: 'Menu openen' }), pad).toBeVisible();
    }
  });

  test.describe('kleine verbeteringen uit eerdere tests', () => {
    test('formuliervelden hebben een rand met minstens 3:1 contrast', async ({ page }) => {
      await page.goto('/contact');
      const contrast = await page.locator('input[name="naam"]').evaluate((el) => {
        const kanaal = (c: number) => {
          const v = c / 255;
          return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        };
        const l = (kleur: string) => {
          const [r, g, b] = (kleur.match(/\d+/g) ?? []).map(Number);
          return 0.2126 * kanaal(r) + 0.7152 * kanaal(g) + 0.0722 * kanaal(b);
        };
        const rand = l(getComputedStyle(el).borderTopColor);
        return ['rgb(255, 251, 249)', 'rgb(251, 244, 241)'].map((bg) => (l(bg) + 0.05) / (rand + 0.05));
      });
      for (const c of contrast) expect(c).toBeGreaterThanOrEqual(3);
    });

    test('Over mij: het icoon bij "Persoonlijk" is een lijnicoon', async ({ page }) => {
      await page.goto('/over-mij');
      const icoon = page.locator('h3:has-text("Persoonlijk")').locator('xpath=..').locator('svg').first();
      const kaart = page.locator(':is(article, li, div):has(> h3:text-is("Persoonlijk")) svg').first();
      const svg = (await kaart.count()) ? kaart : icoon;
      expect(await svg.getAttribute('fill')).toBe('none');
      expect(await svg.getAttribute('stroke')).toBe('currentColor');
    });

    test('Bestellen: de placeholder van het telefoonveld is duidelijk een voorbeeld', async ({ page }) => {
      await page.goto('/bestellen');
      await expect(page.locator('input[name="telefoon"]')).toHaveAttribute('placeholder', /^Bv\. /);
    });

    test('nieuwsbrief: de foutmelding staat direct onder het veld (ook mobiel, boven de knop)', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/');
      const form = page.locator('[data-nieuwsbrief-form]');
      await form.locator('input[name="email"]').fill('demi@');
      await form.getByRole('button', { name: 'Inschrijven' }).click();
      const fout = form.locator('.veld__fout');
      await expect(fout).toBeVisible();
      await wachtOpAnimaties(page);
      const veld = (await form.locator('input[name="email"]').boundingBox())!;
      const f = (await fout.boundingBox())!;
      const knop = (await form.getByRole('button', { name: 'Inschrijven' }).boundingBox())!;
      expect(f.y).toBeGreaterThanOrEqual(veld.y + veld.height - 1);
      expect(f.y - (veld.y + veld.height)).toBeLessThanOrEqual(16);
      if (knop.y > veld.y + 10) {
        // Mobiel: knop onder het veld → de melding staat tussen veld en knop
        expect(f.y + f.height).toBeLessThanOrEqual(knop.y + 1);
      }
    });
  });
});
