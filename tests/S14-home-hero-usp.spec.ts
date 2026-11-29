import { test, expect, type Locator } from '@playwright/test';

const FRAMBOOS = 'rgb(158, 74, 90)';
const POEDER = 'rgb(243, 225, 218)';
const NUDE = 'rgb(232, 207, 196)';
const KARAMEL = 'rgb(200, 149, 126)';

const box = async (l: Locator) => (await l.boundingBox())!;

test.describe('S14 – Home: hero en USP-balk', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('hero: eyebrow met hartje, h1 met script-accent "zoets", karamel lijntje, tekst en twee knoppen', async ({ page }) => {
    const hero = page.locator('[data-hero]');
    const eyebrow = hero.locator('[data-hero-eyebrow]');
    expect((await eyebrow.innerText()).trim()).toBe('MET LIEFDE GEBAKKEN');
    await expect(eyebrow).toHaveCSS('color', FRAMBOOS);
    await expect(eyebrow.locator('svg.icoon--hartje')).toHaveAttribute('aria-hidden', 'true');

    const h1 = hero.getByRole('heading', { level: 1 });
    await expect(h1).toHaveText(/^Elk feest verdient\s*iets zoets$/);
    const accent = h1.locator('.script');
    await expect(accent).toHaveText('zoets');
    await expect(accent).toHaveCSS('color', FRAMBOOS);
    expect(await accent.evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/^"?Parisienne/);

    const lijn = hero.locator('[data-ornament="lijn"]');
    await expect(lijn).toHaveCSS('background-color', KARAMEL);
    await expect(lijn).toHaveAttribute('aria-hidden', 'true');

    await expect(hero).toContainText('Cakes, brookies & desserts op bestelling. Huisgemaakt, met verse ingrediënten.');

    const aanbod = hero.getByRole('link', { name: 'Bekijk aanbod' });
    await expect(aanbod).toHaveAttribute('href', '/aanbod');
    await expect(aanbod).toHaveClass(/knop--primair/);
    const bestel = hero.getByRole('link', { name: 'Bestel nu' });
    await expect(bestel).toHaveAttribute('href', '/bestellen');
    await expect(bestel).toHaveClass(/knop--secundair/);
  });

  test('de pagina heeft precies één h1', async ({ page }) => {
    await expect(page.locator('h1')).toHaveCount(1);
  });

  test('sfeerfoto in boogvorm, beschrijvende alt, niet lazy en fetchpriority="high"', async ({ page }) => {
    const foto = page.locator('[data-hero-foto]');
    await expect(foto).toBeVisible();
    expect((await foto.getAttribute('alt'))!.length).toBeGreaterThan(20);
    expect(await foto.getAttribute('loading')).not.toBe('lazy');
    await expect(foto).toHaveAttribute('fetchpriority', 'high');
    const boog = page.locator('.hero__boog');
    await expect(boog).toHaveCSS('overflow', 'hidden');
    const radius = await boog.evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
    const breedte = (await box(boog)).width;
    // 999px wordt geplafonneerd tot de halve breedte: een volle boog bovenaan
    expect(parseFloat(radius)).toBeGreaterThanOrEqual(breedte / 2 - 1);
    expect(await boog.evaluate((el) => getComputedStyle(el).borderBottomLeftRadius)).toBe('24px');
    expect(await foto.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  });

  test('gegolfde badge op de foto: poederroze, framboos cirkeltekst, decoratief', async ({ page }) => {
    const badge = page.locator('[data-hero] svg[data-badge]');
    await expect(badge).toHaveAttribute('aria-hidden', 'true');
    await expect(badge.locator('textPath')).toHaveText(/OP BESTELLING · MET LIEFDE GEBAKKEN/);
    await expect(badge.locator('.badge__rand')).toHaveCSS('fill', POEDER);
    await expect(badge.locator('text')).toHaveCSS('fill', FRAMBOOS);
    // De badge ligt over de foto
    const b = await box(badge);
    const f = await box(page.locator('.hero__boog'));
    const midX = b.x + b.width / 2;
    const midY = b.y + b.height / 2;
    expect(midX).toBeGreaterThan(f.x);
    expect(midX).toBeLessThan(f.x + f.width);
    expect(midY).toBeGreaterThan(f.y);
    expect(midY).toBeLessThan(f.y + f.height);
  });

  test('USP-balk: 4 items met framboos icoon 40px (aria-hidden), label in kapitalen en korte tekst', async ({ page }) => {
    const items = page.locator('[data-usp-balk] [data-usp]');
    await expect(items).toHaveCount(4);
    const labels = ['Huisgemaakt', 'Verse ingrediënten', 'Op maat', 'Afhalen/levering'];
    for (let i = 0; i < 4; i++) {
      const item = items.nth(i);
      const icoon = item.locator('svg.usp__icoon');
      await expect(icoon).toHaveAttribute('aria-hidden', 'true');
      await expect(icoon).toHaveCSS('color', FRAMBOOS);
      const ib = await box(icoon);
      expect(ib.width).toBe(40);
      expect(ib.height).toBe(40);
      const label = item.locator('.usp__label');
      await expect(label).toHaveText(labels[i]);
      await expect(label).toHaveCSS('text-transform', 'uppercase');
      expect((await item.locator('.usp__tekst').innerText()).length).toBeGreaterThan(10);
    }
  });

  test('desktop: verticale nude scheidingslijnen tussen de USP-items', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'desktopweergave');
    const items = page.locator('[data-usp-balk] [data-usp]');
    await expect(items.nth(0)).toHaveCSS('border-left-width', '0px');
    for (let i = 1; i < 4; i++) {
      await expect(items.nth(i)).toHaveCSS('border-left-style', 'solid');
      await expect(items.nth(i)).toHaveCSS('border-left-color', NUDE);
    }
  });

  test('1280px: tekst links, foto rechts (50/50), USP op één rij van 4', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'desktopweergave');
    const tekst = await box(page.locator('.hero__tekst'));
    const media = await box(page.locator('.hero__media'));
    expect(tekst.x + tekst.width).toBeLessThanOrEqual(media.x);
    expect(Math.abs(tekst.width - media.width)).toBeLessThanOrEqual(2);
    const ys = await page.locator('[data-usp]').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));
    expect(new Set(ys.map(Math.round)).size).toBe(1);
  });

  test('375px: foto bovenaan (ca. 60vh), tekst en knoppen onder elkaar op volle breedte, USP 2×2', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobiel', 'mobiele weergave');
    const media = await box(page.locator('.hero__boog'));
    const h1 = await box(page.locator('h1'));
    expect(media.y + media.height).toBeLessThan(h1.y);
    const vh = page.viewportSize()!.height;
    expect(media.height).toBeGreaterThan(vh * 0.5);
    expect(media.height).toBeLessThan(vh * 0.7);

    const k1 = await box(page.getByRole('link', { name: 'Bekijk aanbod' }));
    const k2 = await box(page.getByRole('link', { name: 'Bestel nu' }));
    expect(k2.y).toBeGreaterThanOrEqual(k1.y + k1.height);
    expect(k1.width).toBe(335);
    expect(k2.width).toBe(335);

    const posities = await page
      .locator('[data-usp]')
      .evaluateAll((els) => els.map((e) => ({ x: Math.round(e.getBoundingClientRect().left), y: Math.round(e.getBoundingClientRect().top) })));
    expect(new Set(posities.map((p) => p.x)).size).toBe(2);
    expect(new Set(posities.map((p) => p.y)).size).toBe(2);

    const overloop = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overloop).toBeLessThanOrEqual(0);
  });
});
