import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { parse } from 'yaml';
import { ALLERGENEN } from '../src/data/allergenen';
import { wachtOpAnimaties } from './hulp/beweging';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const producten: any[] = parse(readFileSync(path.join(root, 'src', 'data', 'producten.yaml'), 'utf8'));
const product = (slug: string) => producten.find((p) => p.slug === slug)!;

const KEUKENZIN =
  'Alles wordt gemaakt in een keuken waar ook noten en gluten gebruikt worden. Vraag gerust bij twijfel.';

const knop = (page: Page, slug: string) => page.locator(`article#${slug} [data-allergenen-knop]`);
const paneel = (page: Page, slug: string) => page.locator(`dialog#allergenen-${slug}`);

async function open(page: Page, slug: string) {
  await knop(page, slug).click();
  await expect(paneel(page, slug)).toBeVisible();
  // S39: het paneel schuift in en de overlay fadet; meet de eindstaat.
  await wachtOpAnimaties(page);
}

test.describe('S10 – allergenenpaneel', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/stijlgids');
  });

  test('allergenen-knop: aria-expanded="false", aria-controls="allergenen-[slug]", klikvlak ≥ 44px hoog', async ({
    page,
  }) => {
    for (const slug of ['framboos-pistache-cake', 'vegan-chocolademousse', 'citroen-yoghurtcake']) {
      const k = knop(page, slug);
      await expect(k).toHaveAttribute('aria-expanded', 'false');
      await expect(k).toHaveAttribute('aria-controls', `allergenen-${slug}`);
      await expect(paneel(page, slug)).toHaveCount(1);
      expect((await k.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
  });

  test('klik opent een modale <dialog> met titel, strikje, Ingrediënten, Bevat, Bevat niet, sporen-melding en "Stel een vraag"', async ({
    page,
  }) => {
    const slug = 'framboos-pistache-cake';
    await open(page, slug);
    const p = paneel(page, slug);
    expect(await p.evaluate((el) => el.matches(':modal'))).toBe(true);
    await expect(knop(page, slug)).toHaveAttribute('aria-expanded', 'true');

    await expect(p.getByRole('heading', { name: 'Framboos-pistache cake' })).toBeVisible();
    await expect(p).toHaveAccessibleName('Framboos-pistache cake');
    const strik = p.locator('[data-ornament="strik"]');
    await expect(strik).toBeVisible();
    await expect(strik).toHaveAttribute('aria-hidden', 'true');

    const kopjes = p.locator('h3');
    await expect(kopjes).toHaveText(['Ingrediënten', 'Bevat', 'Bevat niet'], { ignoreCase: true });
    for (const kopje of await kopjes.all()) {
      expect(await kopje.evaluate((el) => getComputedStyle(el).textTransform)).toBe('uppercase');
    }
    await expect(p.locator('[data-sporen]')).toContainText(KEUKENZIN);

    const vraag = p.getByRole('link', { name: 'Stel een vraag' });
    await expect(vraag).toBeVisible();
    await expect(vraag).toHaveAttribute('href', '/contact?onderwerp=allergieen');

    // Volgorde: titel → strikje → ingrediënten → bevat → bevat niet → sporen → link.
    const volgorde = await p.evaluate((d) => {
      const els = [
        d.querySelector('[data-paneel-titel]'),
        d.querySelector('[data-ornament="strik"]'),
        d.querySelector('[data-ingredienten]'),
        d.querySelector('[data-bevat]'),
        d.querySelector('[data-bevat-niet]'),
        d.querySelector('[data-sporen]'),
        d.querySelector('a[href^="/contact"]'),
      ];
      return els.every((el, i) => el && (i === 0 || els[i - 1]!.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING));
    });
    expect(volgorde).toBe(true);
  });

  test('ingrediënten die een allergeen zijn staan vet', async ({ page }) => {
    for (const slug of ['framboos-pistache-cake', 'citroen-yoghurtcake']) {
      await open(page, slug);
      const ingredienten = paneel(page, slug).locator('[data-ingredienten]');
      const verwacht = product(slug)
        .ingredienten.map((ing: any, i: number) => ({ ...(typeof ing === 'string' ? { naam: ing } : ing), i }))
        .filter((ing: any) => ing.allergeen)
        .map((ing: any) => (ing.i === 0 ? ing.naam.charAt(0).toUpperCase() + ing.naam.slice(1) : ing.naam));
      const vet = ingredienten.locator('strong, b');
      await expect(vet).toHaveText(verwacht);
      for (const el of await vet.all()) {
        expect(Number(await el.evaluate((n) => getComputedStyle(n).fontWeight))).toBeGreaterThanOrEqual(600);
      }
      // Niet-allergenen zijn niet vet.
      const tekst = await ingredienten.innerText();
      expect(tekst).toContain('suiker');
      await page.keyboard.press('Escape');
    }
  });

  test('Bevat: allergenen van het product (framboos cirkel); Bevat niet: de rest, gedempt; samen 14 in vaste volgorde', async ({
    page,
  }) => {
    for (const slug of ['framboos-pistache-cake', 'vegan-chocolademousse']) {
      await open(page, slug);
      const p = paneel(page, slug);
      const data = product(slug);
      const bevat = p.locator('[data-bevat] > li');
      const bevatNiet = p.locator('[data-bevat-niet] > li');

      const verwachtBevat = ALLERGENEN.filter((a) => data.allergenen.includes(a.sleutel));
      const verwachtNiet = ALLERGENEN.filter((a) => !data.allergenen.includes(a.sleutel));
      await expect(bevat).toHaveText(verwachtBevat.map((a) => a.naam));
      await expect(bevatNiet).toHaveText(verwachtNiet.map((a) => a.naam));
      expect((await bevat.count()) + (await bevatNiet.count())).toBe(14);
      expect(await bevat.evaluateAll((els) => els.map((e) => e.getAttribute('data-allergeen')))).toEqual(
        verwachtBevat.map((a) => a.sleutel),
      );

      for (const item of await bevat.all()) {
        const s = await item.locator('.allergeen__cirkel').evaluate((el) => {
          const c = getComputedStyle(el);
          return { rand: c.borderTopColor, radius: c.borderTopLeftRadius, opacity: c.opacity };
        });
        expect(s.rand).toBe('rgb(158, 74, 90)');
        expect(s.radius).toBe('50%');
        expect(s.opacity).toBe('1');
        await expect(item.locator('svg')).toHaveAttribute('aria-hidden', 'true');
        await expect(item.locator('.allergeen__naam')).toBeVisible();
      }
      for (const item of await bevatNiet.all()) {
        const s = await item.locator('.allergeen__cirkel').evaluate((el) => {
          const c = getComputedStyle(el);
          return { rand: c.borderTopColor, opacity: c.opacity };
        });
        expect(s.rand).toBe('rgb(232, 207, 196)');
        expect(s.opacity).toBe('0.5');
        await expect(item.locator('svg')).toHaveAttribute('aria-hidden', 'true');
        // Naam blijft leesbaar (cacao).
        expect(await item.locator('.allergeen__naam').evaluate((el) => getComputedStyle(el).color)).toBe('rgb(110, 90, 84)');
      }
      await page.keyboard.press('Escape');
    }
  });

  test('sporen: "Kan sporen bevatten van: …" enkel bij producten met sporen; de keukenzin staat er altijd', async ({
    page,
  }) => {
    await open(page, 'citroen-yoghurtcake');
    const metSporen = paneel(page, 'citroen-yoghurtcake').locator('[data-sporen]');
    await expect(metSporen).toContainText('Kan sporen bevatten van: noten.');
    await expect(metSporen).toContainText(KEUKENZIN);
    await page.keyboard.press('Escape');

    await open(page, 'framboos-pistache-cake');
    const zonder = paneel(page, 'framboos-pistache-cake').locator('[data-sporen]');
    await expect(zonder).not.toContainText('Kan sporen bevatten');
    await expect(zonder).toContainText(KEUKENZIN);
  });

  for (const manier of ['Esc', '×', 'overlay'] as const) {
    test(`sluiten met ${manier}: paneel dicht, focus terug op de knop, aria-expanded="false"`, async ({ page }) => {
      const slug = 'framboos-pistache-cake';
      await open(page, slug);
      const p = paneel(page, slug);
      if (manier === 'Esc') {
        await page.keyboard.press('Escape');
      } else if (manier === '×') {
        await p.getByRole('button', { name: 'Sluiten' }).click();
      } else {
        // Klik naast het paneel, op de overlay.
        const vb = page.viewportSize()!;
        const box = (await p.boundingBox())!;
        if (box.x > 40) await page.mouse.click(box.x / 2, vb.height / 2);
        else await page.mouse.click(vb.width / 2, box.y / 2);
      }
      await expect(p).toBeHidden();
      await expect(knop(page, slug)).toBeFocused();
      await expect(knop(page, slug)).toHaveAttribute('aria-expanded', 'false');
    });
  }

  test('een klik in het paneel sluit het niet', async ({ page }) => {
    await open(page, 'framboos-pistache-cake');
    const p = paneel(page, 'framboos-pistache-cake');
    await p.locator('[data-ingredienten]').click();
    await expect(p).toBeVisible();
  });

  test('bij openen krijgt de titel van het paneel de focus', async ({ page }) => {
    await open(page, 'vegan-chocolademousse');
    await expect(paneel(page, 'vegan-chocolademousse').getByRole('heading', { name: 'Vegan chocolademousse' })).toBeFocused();
  });

  test('overlay chocolade 30%; paneel met glas-effect, --r-lg en --sh-3', async ({ page }) => {
    await open(page, 'framboos-pistache-cake');
    const s = await paneel(page, 'framboos-pistache-cake').evaluate((el) => {
      const c = getComputedStyle(el);
      return {
        overlay: getComputedStyle(el, '::backdrop').backgroundColor,
        filter: c.backdropFilter || (c as any).webkitBackdropFilter,
        bg: c.backgroundColor,
        schaduw: c.boxShadow,
        radius: c.borderTopLeftRadius,
      };
    });
    expect(s.overlay).toBe('rgba(59, 42, 37, 0.3)');
    expect(s.filter).toContain('blur(12px)');
    expect(s.bg).toBe('rgba(255, 251, 249, 0.72)');
    expect(s.schaduw).toContain('rgba(59, 42, 37, 0.18) 0px 20px 48px');
    expect(s.radius).toBe('24px');
  });

  test('1280px: zijpaneel rechts, 420px breed, volle hoogte, 4 kolommen; 375px: bottom sheet ≤ 85%, greepje, 3 kolommen, scrolt', async ({
    page,
  }, testInfo) => {
    await open(page, 'framboos-pistache-cake');
    const p = paneel(page, 'framboos-pistache-cake');
    const vb = page.viewportSize()!;
    const box = (await p.boundingBox())!;
    const kolommen = await p
      .locator('[data-bevat-niet]')
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    const greep = p.locator('.allergenenpaneel__greep');

    if (testInfo.project.name === 'desktop') {
      expect(box.width).toBe(420);
      expect(Math.round(box.x + box.width)).toBe(vb.width);
      expect(box.y).toBe(0);
      expect(Math.round(box.height)).toBe(vb.height);
      expect(kolommen).toBe(4);
      await expect(greep).toBeHidden();
    } else {
      expect(Math.round(box.width)).toBe(vb.width);
      expect(Math.round(box.y + box.height)).toBe(vb.height);
      expect(box.height).toBeLessThanOrEqual(vb.height * 0.85 + 1);
      expect(kolommen).toBe(3);
      await expect(greep).toBeVisible();
      const r = await p.evaluate((el) => {
        const c = getComputedStyle(el);
        return { lb: c.borderTopLeftRadius, rb: c.borderTopRightRadius, lo: c.borderBottomLeftRadius, overflow: c.overflowY };
      });
      expect(r.lb).toBe('24px');
      expect(r.rb).toBe('24px');
      expect(r.lo).toBe('0px');
      expect(r.overflow).toBe('auto');
      // De inhoud scrolt binnen het paneel, niet de pagina.
      const scroll = await p.evaluate((el) => ({ hoog: el.scrollHeight, zicht: el.clientHeight }));
      expect(scroll.hoog).toBeGreaterThan(scroll.zicht);
      const paginaVoor = await page.evaluate(() => window.scrollY);
      await p.hover();
      await page.mouse.wheel(0, 400);
      await expect.poll(() => p.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
      expect(await page.evaluate(() => window.scrollY)).toBe(paginaVoor);
      await p.getByRole('link', { name: 'Stel een vraag' }).scrollIntoViewIfNeeded();
      await expect(p.getByRole('link', { name: 'Stel een vraag' })).toBeInViewport();
    }
  });
});
