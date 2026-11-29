import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { site } from '../src/config/site';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const footer = (page: Page) => page.locator('footer.site-footer');
const kolom = (page: Page, titel: string) =>
  footer(page).locator('.site-footer__kolom').filter({ has: page.getByRole('heading', { name: titel }) });

test.describe('S07 – footer', () => {
  test('poederroze bovendeel met logo (met strikje), slagzin en drie kolommen', async ({ page }) => {
    await page.goto('/');
    const boven = footer(page).locator('.site-footer__boven');
    expect(await boven.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(243, 225, 218)');

    const logo = boven.locator('[data-logo="footer"]');
    await expect(logo).toBeVisible();
    // S44: het logo zelf is nu ook SVG (tekst als paden); er is precies één strikje
    await expect(logo.locator('svg.logo__strik')).toHaveCount(1); // strikje
    await expect(boven).toContainText('Op bestelling, met liefde gebakken');

    await expect(kolom(page, 'Navigatie').getByRole('link')).toHaveText(['Aanbod', 'Galerij', 'Over mij']);
    await expect(kolom(page, 'Info').getByRole('link')).toHaveText(['Bestellen', 'Allergenen', 'Contact']);
    await expect(kolom(page, 'Volg mij').getByRole('link')).toHaveText(/Instagram/);
  });

  test('links verwijzen naar hun pagina en geven status 200; Allergenen → /aanbod', async ({ page, request }) => {
    await page.goto('/');
    const allergenen = kolom(page, 'Info').getByRole('link', { name: 'Allergenen' });
    const href = await allergenen.getAttribute('href');
    expect(href).toMatch(/^\/aanbod(#[\w-]+)?$/);

    const verwacht: Record<string, string> = {
      Aanbod: '/aanbod',
      Galerij: '/galerij',
      'Over mij': '/over-mij',
      Bestellen: '/bestellen',
      Contact: '/contact',
    };
    for (const [naam, pad] of Object.entries(verwacht)) {
      const link = footer(page).locator('.site-footer__kolom').getByRole('link', { name: naam, exact: true });
      await expect(link).toHaveAttribute('href', pad);
      const res = await request.get(pad);
      expect(res.status(), pad).toBe(200);
    }
    expect((await request.get(href!.split('#')[0])).status()).toBe(200);

    // Het anker bestaat op /aanbod.
    if (href!.includes('#')) {
      await allergenen.click();
      await expect(page).toHaveURL(/\/aanbod\/?#allergenen$/);
      await expect(page.locator(href!.slice(href!.indexOf('#')))).toHaveCount(1);
    }
  });

  test('groene onderbalk: © jaar links, Privacy en Algemene voorwaarden rechts, crème tekst', async ({
    page,
  }, testInfo) => {
    await page.goto('/');
    const onder = footer(page).locator('.site-footer__onder');
    expect(await onder.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(31, 61, 54)');

    const jaar = new Date().getFullYear();
    const copy = onder.getByText(`© ${jaar} Demi-taarten`);
    await expect(copy).toBeVisible();

    const privacy = onder.getByRole('link', { name: 'Privacy' });
    const voorwaarden = onder.getByRole('link', { name: 'Algemene voorwaarden' });
    await expect(privacy).toHaveAttribute('href', '/privacy');
    await expect(voorwaarden).toHaveAttribute('href', '/voorwaarden');

    for (const el of [copy, privacy, voorwaarden]) {
      expect(await el.evaluate((e) => getComputedStyle(e).color)).toBe('rgb(251, 244, 241)');
    }

    if (testInfo.project.name === 'desktop') {
      const bCopy = (await copy.boundingBox())!;
      const bPrivacy = (await privacy.boundingBox())!;
      const breedte = page.viewportSize()!.width;
      expect(bCopy.x + bCopy.width / 2).toBeLessThan(breedte / 2);
      expect(bPrivacy.x).toBeGreaterThan(breedte / 2);
    }
  });

  test('het jaartal wordt bij het bouwen bepaald (niet hardgecodeerd)', () => {
    const bron = readFileSync(path.join(root, 'src', 'components', 'Footer.astro'), 'utf8');
    expect(bron).toContain('new Date().getFullYear()');
    expect(bron).not.toMatch(/©\s*20\d\d/);
    expect(bron).not.toMatch(/\b20\d\d\b/);
  });

  test('Instagram-link opent in een nieuw tabblad met rel="noopener"', async ({ page }) => {
    await page.goto('/');
    const ig = kolom(page, 'Volg mij').getByRole('link', { name: /Instagram/ });
    await expect(ig).toHaveAttribute('href', site.instagram.url);
    await expect(ig).toHaveAttribute('target', '_blank');
    await expect(ig).toHaveAttribute('rel', /\bnoopener\b/);
  });

  test('kolomtitels in label-stijl; alle tekst haalt het contrast uit §2 (≥ 4.5:1)', async ({ page }) => {
    await page.goto('/');
    const titels = footer(page).locator('.site-footer__titel');
    await expect(titels).toHaveText([/navigatie/i, /info/i, /volg mij/i]);
    for (const s of await titels.evaluateAll((els) =>
      els.map((el) => {
        const c = getComputedStyle(el);
        return {
          transform: c.textTransform,
          weight: c.fontWeight,
          font: c.fontFamily,
          spacing: parseFloat(c.letterSpacing) / parseFloat(c.fontSize),
        };
      }),
    )) {
      expect(s.transform).toBe('uppercase');
      expect(s.weight).toBe('500');
      expect(s.font).toMatch(/^"?Jost/);
      expect(s.spacing).toBeCloseTo(0.18, 2);
    }

    const resultaten = await footer(page).evaluate((root) => {
      const kanaal = (c: number) => {
        const v = c / 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      };
      const rgb = (s: string) => s.match(/[\d.]+/g)!.slice(0, 3).map(Number);
      const lum = (s: string) => {
        const [r, g, b] = rgb(s).map(kanaal);
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const achtergrond = (el: Element | null): string => {
        while (el) {
          const bg = getComputedStyle(el).backgroundColor;
          if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return bg;
          el = el.parentElement;
        }
        return 'rgb(251, 244, 241)';
      };
      const uit: { tekst: string; kleur: string; ratio: number }[] = [];
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const el = node.parentElement!;
        if (!node.textContent!.trim() || el.closest('.visually-hidden')) continue;
        const kleur = getComputedStyle(el).color;
        const [l1, l2] = [lum(kleur), lum(achtergrond(el))].sort((a, b) => b - a);
        uit.push({ tekst: node.textContent!.trim(), kleur, ratio: (l1 + 0.05) / (l2 + 0.05) });
      }
      return uit;
    });
    expect(resultaten.length).toBeGreaterThan(10);
    const verboden = ['rgb(227, 169, 176)', 'rgb(200, 149, 126)', 'rgb(232, 207, 196)']; // lichtroze, karamel, nude
    for (const r of resultaten) {
      expect(r.ratio, `contrast van "${r.tekst}"`).toBeGreaterThanOrEqual(4.5);
      expect(verboden, `kleur van "${r.tekst}"`).not.toContain(r.kleur);
    }
  });

  test('1280px: logo en drie kolommen naast elkaar; 375px: gecentreerd onder elkaar, geen horizontale scroll', async ({
    page,
  }, testInfo) => {
    await page.goto('/');
    const blokken = footer(page).locator('.site-footer__raster > *');
    await expect(blokken).toHaveCount(4);
    const boxes = await blokken.evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.x, y: r.y, w: r.width, h: r.height, align: getComputedStyle(el).textAlign };
      }),
    );

    if (testInfo.project.name === 'desktop') {
      for (let i = 1; i < boxes.length; i++) {
        expect(Math.abs(boxes[i].y - boxes[0].y), `blok ${i} op dezelfde rij`).toBeLessThanOrEqual(2);
        expect(boxes[i].x).toBeGreaterThanOrEqual(boxes[i - 1].x + boxes[i - 1].w);
      }
    } else {
      const breedte = page.viewportSize()!.width;
      for (let i = 1; i < boxes.length; i++) {
        expect(boxes[i].y, `blok ${i} onder het vorige`).toBeGreaterThanOrEqual(boxes[i - 1].y + boxes[i - 1].h);
      }
      for (const b of boxes) expect(b.align).toBe('center');
      // Elke link staat gecentreerd.
      const linkMiddens = await footer(page)
        .locator('.site-footer__raster a')
        .evaluateAll((els) => els.map((el) => {
          const r = el.getBoundingClientRect();
          return r.x + r.width / 2;
        }));
      for (const m of linkMiddens) expect(Math.abs(m - breedte / 2)).toBeLessThanOrEqual(2);
    }
    const overloop = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overloop).toBeLessThanOrEqual(0);
  });
});
