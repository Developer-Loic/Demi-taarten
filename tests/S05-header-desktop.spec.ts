import { test, expect, type Page, type Locator } from '@playwright/test';
import { site } from '../src/config/site';

const menu = [
  { label: 'HOME', pad: '/' },
  { label: 'AANBOD', pad: '/aanbod' },
  { label: 'GALERIJ', pad: '/galerij' },
  { label: 'BESTELLEN', pad: '/bestellen' },
  { label: 'OVER MIJ', pad: '/over-mij' },
  { label: 'CONTACT', pad: '/contact' },
];

const header = (page: Page) => page.locator('header.site-header');
// CSS-selector: op mobiel is het menu verborgen en dus niet via getByRole te vinden.
const hoofdmenu = (page: Page) => page.locator('nav.hoofdnav[aria-label="Hoofdmenu"]');

/** Maakt de pagina lang genoeg om te kunnen scrollen. */
async function maakLang(page: Page) {
  await page.evaluate(() => {
    const blok = document.createElement('div');
    blok.style.height = '3000px';
    document.querySelector('main')!.append(blok);
  });
}

/** Tab tot het element focus heeft (echte toetsenbordfocus → :focus-visible). */
async function tabNaar(page: Page, doel: Locator, max = 20) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    if (await doel.evaluate((el) => el === document.activeElement)) return;
  }
  throw new Error('element kreeg geen focus via Tab');
}

test.describe('S05 – header met desktopnavigatie', () => {
  test('≥1024px: logo links, menu in het midden, Instagram en mandje rechts', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'desktopweergave');
    await page.goto('/galerij');

    const logo = header(page).getByRole('link', { name: /Demi-taarten, naar de startpagina/ });
    await expect(logo).toBeVisible();
    await expect(logo).toHaveAttribute('href', '/');

    const links = hoofdmenu(page).getByRole('link');
    expect(await links.evaluateAll((els) => els.map((el) => (el as HTMLElement).innerText.trim()))).toEqual(menu.map((m) => m.label));
    for (let i = 0; i < menu.length; i++) {
      await expect(links.nth(i)).toHaveAttribute('href', menu[i].pad);
    }

    const s = await links.first().evaluate((el) => {
      const c = getComputedStyle(el);
      return {
        font: c.fontFamily,
        weight: c.fontWeight,
        size: c.fontSize,
        transform: c.textTransform,
        spacing: parseFloat(c.letterSpacing) / parseFloat(c.fontSize),
      };
    });
    expect(s.font).toMatch(/^"?Jost/);
    expect(s.weight).toBe('500');
    expect(s.size).toBe('13px');
    expect(s.transform).toBe('uppercase');
    expect(s.spacing).toBeCloseTo(0.18, 2);

    const ig = header(page).getByRole('link', { name: /Instagram/ });
    const mandje = header(page).getByRole('link', { name: /Winkelmandje/ });
    await expect(ig).toBeVisible();
    await expect(mandje).toBeVisible();

    const bLogo = (await logo.boundingBox())!;
    const bNav = (await hoofdmenu(page).boundingBox())!;
    const bIg = (await ig.boundingBox())!;
    const bMandje = (await mandje.boundingBox())!;
    // Eén rij, zonder overlapping, in de volgorde logo → menu → iconen.
    expect(bLogo.x + bLogo.width).toBeLessThan(bNav.x);
    expect(bNav.x + bNav.width).toBeLessThan(bIg.x);
    expect(bIg.x + bIg.width).toBeLessThanOrEqual(bMandje.x);
    const midden = (b: { y: number; height: number }) => b.y + b.height / 2;
    for (const b of [bNav, bIg, bMandje]) {
      expect(Math.abs(midden(b) - midden(bLogo))).toBeLessThanOrEqual(4);
    }
    // Menu staat (ongeveer) in het midden van de pagina.
    const breedte = page.viewportSize()!.width;
    expect(Math.abs(bNav.x + bNav.width / 2 - breedte / 2)).toBeLessThanOrEqual(60);
    // Hamburger niet zichtbaar.
    await expect(page.getByRole('button', { name: 'Menu openen' })).toBeHidden();
  });

  for (const { label, pad } of menu) {
    test(`op ${pad} is enkel ${label} actief (aria-current + framboos lijntje)`, async ({ page }, testInfo) => {
      await page.goto(pad);
      const actief = hoofdmenu(page).locator('[aria-current="page"]');
      await expect(actief).toHaveCount(1);
      await expect(actief).toHaveText(label, { ignoreCase: true });

      if (testInfo.project.name === 'desktop') {
        const lijntjes = await hoofdmenu(page)
          .getByRole('link')
          .evaluateAll((els) =>
            els.map((el) => {
              const na = getComputedStyle(el, '::after');
              return {
                actief: el.getAttribute('aria-current') === 'page',
                hoogte: na.height,
                kleur: na.backgroundColor,
                transform: na.transform,
              };
            }),
          );
        for (const l of lijntjes) {
          if (l.actief) {
            expect(l.hoogte).toBe('2px');
            expect(l.kleur).toBe('rgb(158, 74, 90)');
            expect(l.transform === 'none' || l.transform.startsWith('matrix(1,')).toBe(true);
          } else {
            expect(l.transform.startsWith('matrix(0,')).toBe(true);
          }
        }
      }
    });
  }

  test('op /winkelmandje is geen menu-item actief', async ({ page }) => {
    await page.goto('/winkelmandje');
    await expect(hoofdmenu(page).locator('[aria-current]')).toHaveCount(0);
  });

  test('mandje-icoon: link naar /winkelmandje met naam en badge (verborgen bij 0)', async ({ page }) => {
    await page.goto('/');
    const mandje = header(page).getByRole('link', { name: 'Winkelmandje, 0 items' });
    await expect(mandje).toBeVisible();
    await expect(mandje).toHaveAttribute('href', '/winkelmandje');

    const badge = mandje.locator('[data-mandje-teller]');
    await expect(badge).toBeHidden();

    // De badge kan een getal tonen: rond, framboos, crème cijfer.
    await badge.evaluate((el) => {
      el.textContent = '2';
      el.removeAttribute('hidden');
    });
    await expect(badge).toBeVisible();
    await expect(badge).toHaveText('2');
    const s = await badge.evaluate((el) => {
      const c = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return { bg: c.backgroundColor, kleur: c.color, radius: parseFloat(c.borderRadius), b: r.width, h: r.height };
    });
    expect(s.bg).toBe('rgb(158, 74, 90)');
    expect(s.kleur).toBe('rgb(251, 244, 241)');
    expect(s.radius).toBeGreaterThanOrEqual(s.h / 2);
    expect(Math.abs(s.b - s.h)).toBeLessThanOrEqual(1);
  });

  test('Instagram-link: URL uit instellingen, nieuw tabblad, rel=noopener, toegankelijke naam', async ({
    page,
  }, testInfo) => {
    await page.goto('/');
    const ig = header(page).locator('a.site-header__instagram');
    await expect(ig).toHaveAttribute('href', site.instagram.url);
    await expect(ig).toHaveAttribute('target', '_blank');
    await expect(ig).toHaveAttribute('rel', /\bnoopener\b/);
    if (testInfo.project.name === 'desktop') {
      await expect(ig).toBeVisible();
      await expect(ig).toHaveAccessibleName(/Instagram/);
    } else {
      // Op mobiel is dit icoon verborgen (Instagram staat in het mobiele menu, S06).
      await expect(ig).toHaveAttribute('aria-label', /Instagram/);
    }
  });

  test('na > 80px scrollen wordt de header compact (96 → 68px, glas, schaduw) en terug', async ({
    page,
  }, testInfo) => {
    await page.goto('/aanbod');
    await maakLang(page);
    const h = header(page);
    const desktop = testInfo.project.name === 'desktop';
    const hoogte = () => h.evaluate((el) => el.getBoundingClientRect().height);

    await expect(h).not.toHaveClass(/is-compact/);
    if (desktop) expect(await hoogte()).toBeCloseTo(96, 0);

    await page.evaluate(() => window.scrollTo(0, 60));
    await page.waitForTimeout(100);
    await expect(h, 'nog niet compact bij 60px').not.toHaveClass(/is-compact/);

    await page.evaluate(() => window.scrollTo(0, 200));
    await expect(h).toHaveClass(/is-compact/);
    if (desktop) await expect.poll(hoogte).toBeCloseTo(68, 0);
    else await expect.poll(hoogte).toBeLessThan(64);

    const s = await h.evaluate((el) => {
      const c = getComputedStyle(el);
      return { filter: c.backdropFilter || (c as any).webkitBackdropFilter, schaduw: c.boxShadow };
    });
    expect(s.filter).toContain('blur(12px)');
    expect(s.schaduw).not.toBe('none');
    // Na de overgang van 300ms is de schaduw exact --sh-1.
    await expect
      .poll(() => h.evaluate((el) => getComputedStyle(el).boxShadow))
      .toContain('rgba(59, 42, 37, 0.06)');

    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(h).not.toHaveClass(/is-compact/);
    if (desktop) await expect.poll(hoogte).toBeCloseTo(96, 0);
  });

  test('de header blijft bovenaan plakken (position: sticky)', async ({ page }) => {
    await page.goto('/contact');
    await maakLang(page);
    const plek = page.locator('[data-header-plek]');
    expect(await plek.evaluate((el) => getComputedStyle(el).position)).toBe('sticky');
    await page.evaluate(() => window.scrollTo(0, 1200));
    await expect.poll(() => header(page).evaluate((el) => el.getBoundingClientRect().top)).toBe(0);
    await expect(header(page)).toBeInViewport();
  });

  test('iconknoppen: klikvlak ≥ 44×44 en zichtbare focus-outline (2px framboos, offset 3px)', async ({
    page,
  }, testInfo) => {
    await page.goto('/');
    const knoppen =
      testInfo.project.name === 'desktop'
        ? [header(page).locator('a.site-header__instagram'), header(page).locator('a.mandje-knop')]
        : [page.getByRole('button', { name: 'Menu openen' }), header(page).locator('a.mandje-knop')];

    for (const knop of knoppen) {
      const box = (await knop.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }

    const mandje = header(page).locator('a.mandje-knop');
    await tabNaar(page, mandje);
    const s = await mandje.evaluate((el) => {
      const c = getComputedStyle(el);
      return { stijl: c.outlineStyle, breedte: c.outlineWidth, kleur: c.outlineColor, offset: c.outlineOffset };
    });
    expect(s.stijl).toBe('solid');
    expect(s.breedte).toBe('2px');
    expect(s.kleur).toBe('rgb(158, 74, 90)');
    expect(s.offset).toBe('3px');
  });

  test('op 375px is het desktopmenu verborgen; op 1280px staat alles op één rij', async ({ page }, testInfo) => {
    await page.goto('/');
    if (testInfo.project.name === 'mobiel') {
      await expect(hoofdmenu(page)).toBeHidden();
      await expect(header(page).locator('a.site-header__instagram')).toBeHidden();
    } else {
      await expect(hoofdmenu(page)).toBeVisible();
      const hoogte = await header(page).evaluate((el) => el.getBoundingClientRect().height);
      expect(hoogte).toBeCloseTo(96, 0);
    }
    const overloop = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overloop).toBeLessThanOrEqual(0);
  });
});
