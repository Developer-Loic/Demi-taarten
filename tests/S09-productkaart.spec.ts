import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { parse } from 'yaml';
import { formatPrijs } from '../src/lib/formaat';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const producten: any[] = parse(readFileSync(path.join(root, 'src', 'data', 'producten.yaml'), 'utf8'));
const product = (slug: string) => producten.find((p) => p.slug === slug)!;

const kaart = (page: Page, slug: string) => page.locator(`article.productkaart#${slug}`);
const zonderHardeSpaties = (t: string) => t.replace(/[  ]/g, ' ').trim();

test.describe('S09 – productkaart', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/stijlgids');
  });

  test('opbouw: foto 4:5 met afgeronde hoeken, categorie, naam (h3, Cormorant 600), beschrijving (max. 2 regels), prijsregel', async ({
    page,
  }) => {
    const k = kaart(page, 'framboos-pistache-cake');
    await expect(k).toBeVisible();

    const foto = k.locator('.productkaart__foto');
    const fb = (await foto.boundingBox())!;
    expect(fb.width / fb.height).toBeCloseTo(4 / 5, 2);
    const img = foto.locator('img');
    const ib = (await img.boundingBox())!;
    expect(Math.abs(ib.height - fb.height)).toBeLessThanOrEqual(1);
    expect(await foto.evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).toBe('24px');
    // Foto staat bovenaan de kaart.
    expect(Math.abs(fb.y - (await k.boundingBox())!.y)).toBeLessThanOrEqual(1);

    const categorie = k.locator('.productkaart__categorie');
    await expect(categorie).toHaveText('Cakes');
    const c = await categorie.evaluate((el) => {
      const s = getComputedStyle(el);
      return { kleur: s.color, transform: s.textTransform, gewicht: s.fontWeight };
    });
    expect(c.kleur).toBe('rgb(110, 90, 84)');
    expect(c.transform).toBe('uppercase');
    expect(c.gewicht).toBe('500');

    const naam = k.getByRole('heading', { level: 3, name: 'Framboos-pistache cake' });
    await expect(naam).toBeVisible();
    const n = await naam.evaluate((el) => ({ font: getComputedStyle(el).fontFamily, gewicht: getComputedStyle(el).fontWeight }));
    expect(n.font).toMatch(/^"?Cormorant Garamond/);
    expect(n.gewicht).toBe('600');

    const beschrijving = k.locator('.productkaart__beschrijving');
    await expect(beschrijving).toHaveText(product('framboos-pistache-cake').beschrijving);
    const b = await beschrijving.evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        clamp: s.webkitLineClamp || s.getPropertyValue('line-clamp'),
        hoogte: el.getBoundingClientRect().height,
        regel: parseFloat(s.lineHeight),
        overflow: s.overflow,
      };
    });
    expect(b.clamp).toBe('2');
    expect(b.overflow).toBe('hidden');
    expect(b.hoogte).toBeLessThanOrEqual(b.regel * 2 + 1);

    const prijs = k.locator('.productkaart__prijs');
    expect(zonderHardeSpaties(await prijs.innerText())).toBe('vanaf € 32 · 8–10 pers.');
    expect(await prijs.evaluate((el) => getComputedStyle(el).fontWeight)).toBe('500');
    expect(await prijs.evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/^"?Jost/);
  });

  test('een te lange beschrijving wordt na 2 regels afgekapt met "…"', async ({ page }) => {
    const beschrijving = kaart(page, 'framboos-pistache-cake').locator('.productkaart__beschrijving');
    const { hoogte, regel, volle } = await beschrijving.evaluate((el) => {
      el.textContent = 'Heel lange tekst '.repeat(30);
      const s = getComputedStyle(el);
      return { hoogte: el.getBoundingClientRect().height, regel: parseFloat(s.lineHeight), volle: el.scrollHeight };
    });
    expect(hoogte).toBeLessThanOrEqual(regel * 2 + 1);
    expect(volle).toBeGreaterThan(hoogte);
    expect(await beschrijving.evaluate((el) => getComputedStyle(el).textOverflow)).toBe('ellipsis');
  });

  test('chips linksboven op de foto: Bestseller; Vegan en Glutenvrij in saliegroen', async ({ page }) => {
    const bestseller = kaart(page, 'framboos-pistache-cake').locator('.chip');
    await expect(bestseller).toHaveText(['Bestseller']);

    const vegan = kaart(page, 'vegan-chocolademousse').locator('.chip');
    await expect(vegan).toHaveText(['Vegan', 'Glutenvrij']);
    for (const chip of await vegan.all()) {
      expect(await chip.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(220, 229, 224)');
    }

    // Linksboven op de foto.
    const foto = (await kaart(page, 'framboos-pistache-cake').locator('.productkaart__foto').boundingBox())!;
    const chip = (await bestseller.boundingBox())!;
    expect(chip.x - foto.x).toBeGreaterThanOrEqual(0);
    expect(chip.x - foto.x).toBeLessThanOrEqual(24);
    expect(chip.y - foto.y).toBeGreaterThanOrEqual(0);
    expect(chip.y - foto.y).toBeLessThanOrEqual(24);

    // Zonder label: geen chip.
    await expect(kaart(page, 'citroen-yoghurtcake').locator('.chip')).toHaveCount(0);
  });

  test('twee knoppen naast elkaar: Allergenen (secundair klein) en In mijn mandje (primair) met toegankelijke naam', async ({
    page,
  }) => {
    for (const slug of ['framboos-pistache-cake', 'vegan-chocolademousse', 'citroen-yoghurtcake']) {
      const k = kaart(page, slug);
      const naam = product(slug).naam;
      const allergenen = k.getByRole('button', { name: 'Allergenen' });
      const mandje = k.getByRole('button', { name: `${naam} in mijn mandje` });
      await expect(allergenen).toBeVisible();
      await expect(mandje).toBeVisible();
      await expect(allergenen).toHaveClass(/knop--secundair/);
      await expect(allergenen).toHaveClass(/knop--klein/);
      await expect(mandje).toHaveClass(/knop--primair/);
      expect(await mandje.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(158, 74, 90)');

      const a = (await allergenen.boundingBox())!;
      const m = (await mandje.boundingBox())!;
      expect(Math.abs(a.y - m.y), 'naast elkaar').toBeLessThanOrEqual(1);
      expect(a.x + a.width).toBeLessThanOrEqual(m.x);
    }
  });

  test('de kaart is geen link; de naam linkt naar het anker op /aanbod en de kaart heeft dat id', async ({ page }) => {
    const k = kaart(page, 'framboos-pistache-cake');
    await expect(k).toHaveAttribute('id', 'framboos-pistache-cake');
    expect(await k.evaluate((el) => el.tagName === 'A' || !!el.closest('a'))).toBe(false);
    const links = k.getByRole('link');
    await expect(links).toHaveCount(1);
    await expect(links.first()).toHaveAccessibleName('Framboos-pistache cake');
    await expect(links.first()).toHaveAttribute('href', '/aanbod#framboos-pistache-cake');
  });

  test('kaartstijl: achtergrond --c-surface, hoek --r-lg, schaduw --sh-1', async ({ page }) => {
    const s = await kaart(page, 'citroen-yoghurtcake').evaluate((el) => {
      const c = getComputedStyle(el);
      return { bg: c.backgroundColor, radius: c.borderTopLeftRadius, schaduw: c.boxShadow };
    });
    expect(s.bg).toBe('rgb(255, 251, 249)');
    expect(s.radius).toBe('24px');
    expect(s.schaduw).toContain('rgba(59, 42, 37, 0.06) 0px 1px 2px');
    expect(s.schaduw).toContain('rgba(59, 42, 37, 0.05) 0px 2px 8px');
  });

  test('de foto heeft de fotoAlt uit de data en loading="lazy"', async ({ page }) => {
    for (const slug of ['framboos-pistache-cake', 'vegan-chocolademousse', 'citroen-yoghurtcake']) {
      const img = kaart(page, slug).locator('img');
      await expect(img).toHaveAttribute('alt', product(slug).fotoAlt);
      await expect(img).toHaveAttribute('loading', 'lazy');
    }
  });

  test('prijzen in Belgisch formaat: "€ 32" en "€ 32,50"', async ({ page }) => {
    expect(zonderHardeSpaties(formatPrijs(32))).toBe('€ 32');
    expect(zonderHardeSpaties(formatPrijs(32.5))).toBe('€ 32,50');
    expect(zonderHardeSpaties(formatPrijs(24.05))).toBe('€ 24,05');
    expect(zonderHardeSpaties(formatPrijs(1250))).toBe('€ 1.250');
    // Op de kaart: harde spatie tussen € en het bedrag (geen regelbreuk).
    const tekst = await kaart(page, 'vegan-chocolademousse').locator('.productkaart__prijs').innerText();
    expect(tekst).toContain('€ 16');
  });

  test('knoppen hebben data-slug (voor S10 en S29)', async ({ page }) => {
    const k = kaart(page, 'framboos-pistache-cake');
    await expect(k.locator('[data-allergenen-knop]')).toHaveAttribute('data-slug', 'framboos-pistache-cake');
    await expect(k.locator('[data-mandje-toevoegen]')).toHaveAttribute('data-slug', 'framboos-pistache-cake');
  });

  test('raster: 1 kolom (<480px), 2 kolommen (≥480px), 3 kolommen (≥1024px); knoppen blijven in de kaart', async ({
    page,
  }, testInfo) => {
    const breedtes =
      testInfo.project.name === 'mobiel'
        ? [{ b: 375, kolommen: 1 }, { b: 479, kolommen: 1 }, { b: 480, kolommen: 2 }]
        : [{ b: 768, kolommen: 2 }, { b: 1023, kolommen: 2 }, { b: 1024, kolommen: 3 }, { b: 1280, kolommen: 3 }];
    for (const { b, kolommen } of breedtes) {
      await page.setViewportSize({ width: b, height: 900 });
      const raster = page.getByTestId('productraster');
      const kaarten = raster.locator('article.productkaart');
      await expect(kaarten).toHaveCount(3);
      const xs = new Set<number>();
      for (const k of await kaarten.all()) xs.add(Math.round((await k.boundingBox())!.x));
      expect(xs.size, `${b}px`).toBe(kolommen);

      for (const k of await kaarten.all()) {
        const kb = (await k.boundingBox())!;
        for (const knop of await k.locator('.productkaart__knoppen button').all()) {
          const bb = (await knop.boundingBox())!;
          expect(bb.x, `${b}px`).toBeGreaterThanOrEqual(kb.x);
          expect(bb.x + bb.width, `${b}px`).toBeLessThanOrEqual(kb.x + kb.width);
          expect(bb.height).toBeGreaterThanOrEqual(44);
          expect(await knop.evaluate((el) => el.scrollWidth - el.clientWidth), `${b}px tekst past`).toBeLessThanOrEqual(0);
        }
      }
      const overloop = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overloop, `${b}px`).toBeLessThanOrEqual(0);
    }
  });
});
