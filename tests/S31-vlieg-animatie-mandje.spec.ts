import { test, expect, type Page } from '@playwright/test';
import { easingGetallen, neemAnimatiesOp, opgenomenAnimaties } from './hulp/beweging';

const knop = (page: Page, slug = 'framboos-pistache-cake') => page.locator(`article#${slug} [data-mandje-toevoegen]`);
const vliegers = (page: Page) => page.locator('[data-vlieg-foto]');
const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)';
const EASE_SPRING = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

/** Volgt de staten van de knop met tijdstempels. */
async function volgStaten(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __staten: { staat: string; t: number }[] };
    w.__staten = [];
    const k = document.querySelector('article#framboos-pistache-cake [data-mandje-toevoegen]')!;
    new MutationObserver(() => w.__staten.push({ staat: k.getAttribute('data-staat') ?? '', t: performance.now() })).observe(k, {
      attributes: true,
      attributeFilter: ['data-staat'],
    });
  });
}

/** Middelpunt waar de vlieg-foto eindigt, uit de opgenomen keyframes. */
async function eindpunt(page: Page) {
  const anims = (await opgenomenAnimaties(page)).filter((a) => a.doel.includes('vlieg-foto'));
  const laatste = anims.at(-1)!;
  const m = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)/.exec(String(laatste.keyframes.at(-1)!.transform))!;
  return { dx: Number(m[1]), dy: Number(m[2]) };
}

test.describe('S31 – Vlieg-animatie naar het mandje', () => {
  test.beforeEach(async ({ page }) => {
    await neemAnimatiesOp(page);
  });

  test('de knop toont eerst kort (≤ 300ms) een draaiend strikje en daarna "✓ Toegevoegd"', async ({ page }) => {
    await page.goto('/aanbod');
    await volgStaten(page);
    await knop(page).click();
    await expect(knop(page)).toHaveAttribute('data-staat', 'toegevoegd');
    const staten = await page.evaluate(() => (window as unknown as { __staten: { staat: string; t: number }[] }).__staten);
    expect(staten[0].staat).toBe('bezig');
    expect(staten[1].staat).toBe('toegevoegd');
    expect(staten[1].t - staten[0].t).toBeLessThanOrEqual(300);
    // Het strikje draait (CSS-animatie).
    const spinner = await page.locator('article#framboos-pistache-cake .mandje-spinner').evaluate((el) => getComputedStyle(el).animationName);
    expect(spinner).not.toBe('none');
  });

  test('een ronde kopie (48px) vliegt in een boog (600ms, --ease-in-out, enkel transform/opacity) naar 16px en verdwijnt uit de DOM', async ({ page }) => {
    await page.goto('/aanbod');
    await knop(page).click();
    const vlieger = vliegers(page);
    await expect(vlieger).toHaveCount(1);
    const stijl = await vlieger.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { w: el.getBoundingClientRect().width, r: cs.borderRadius, pos: cs.position };
    });
    expect(stijl.pos).toBe('fixed');
    expect(stijl.r).toBe('50%');
    expect(stijl.w).toBeLessThanOrEqual(48);

    const anim = (await opgenomenAnimaties(page)).find((a) => a.doel.includes('vlieg-foto'))!;
    expect(anim.duur).toBe(600);
    expect(easingGetallen(anim.easing)).toEqual(easingGetallen(EASE_IN_OUT));
    for (const k of anim.keyframes) {
      expect(Object.keys(k).filter((s) => !['offset', 'transform', 'opacity', 'composite', 'easing'].includes(s))).toEqual([]);
    }
    // Boog: het midden ligt hoger dan de rechte lijn tussen start en eind.
    const dy = (k: Record<string, unknown>) => Number(/, (-?[\d.]+)px\)/.exec(String(k.transform))![1]);
    const midden = anim.keyframes[Math.floor(anim.keyframes.length / 2)];
    const eind = anim.keyframes.at(-1)!;
    expect(dy(midden)).toBeLessThan(dy(eind) / 2 - 20);
    expect(String(eind.transform)).toContain('scale(0.333)');
    expect(Number(eind.opacity)).toBe(0);
    await expect(vlieger).toHaveCount(0, { timeout: 1000 });
  });

  test('bij aankomst schudt het mandje-icoon (400ms) en popt de badge (scale 1.35, 350ms, --ease-spring)', async ({ page }) => {
    await page.goto('/aanbod');
    await knop(page).click();
    await expect(vliegers(page)).toHaveCount(0, { timeout: 1000 });
    const anims = await opgenomenAnimaties(page);
    const schud = anims.find((a) => a.doel.includes('icoon') && String(a.keyframes[1]?.transform).includes('rotate'))!;
    expect(schud.duur).toBe(400);
    expect(schud.keyframes.map((k) => k.transform)).toEqual(['rotate(0deg)', 'rotate(-8deg)', 'rotate(8deg)', 'rotate(0deg)']);
    const pop = anims.find((a) => a.doel.includes('mandje-badge'))!;
    expect(pop.duur).toBe(350);
    expect(easingGetallen(pop.easing)).toEqual(easingGetallen(EASE_SPRING));
    expect(pop.keyframes.map((k) => k.transform)).toEqual(['scale(1)', 'scale(1.35)', 'scale(1)']);
  });

  test('de foto vliegt naar het mandje-icoon dat op dat moment zichtbaar is (ook met compacte header)', async ({ page }) => {
    await page.goto('/aanbod');
    for (const scrol of [false, true]) {
      if (scrol) {
        await page.evaluate(() => window.scrollTo(0, 900));
        await page.waitForTimeout(500); // header wordt compact
      }
      const k = page.locator('[data-mandje-toevoegen]').filter({ visible: true }).nth(scrol ? 4 : 0);
      await k.scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      await k.click();
      await expect(vliegers(page)).toHaveCount(1);
      const start = await vliegers(page).evaluate((el: HTMLElement) => ({
        x: parseFloat(el.style.left) + 24,
        y: parseFloat(el.style.top) + 24,
      }));
      const { dx, dy } = await eindpunt(page);
      const doel = (await page.locator('header [data-mandje-link]').boundingBox())!;
      expect(Math.abs(start.x + dx - (doel.x + doel.width / 2))).toBeLessThan(3);
      expect(Math.abs(start.y + dy - (doel.y + doel.height / 2))).toBeLessThan(3);
      await expect(vliegers(page)).toHaveCount(0, { timeout: 1000 });
      await expect(k).not.toHaveAttribute('data-staat', /./, { timeout: 3000 });
    }
  });

  test('snel meerdere keren klikken laat geen hangende kopieën achter', async ({ page }) => {
    await page.goto('/aanbod');
    const k = knop(page);
    for (let i = 0; i < 5; i++) await k.click({ delay: 0 });
    expect(await vliegers(page).count()).toBeLessThanOrEqual(1);
    await page.waitForTimeout(1000);
    await expect(vliegers(page)).toHaveCount(0);
  });

  test('prefers-reduced-motion: niets vliegt, geen schudden, badge zonder pop', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/aanbod');
    await knop(page).click();
    await expect(page.locator('header [data-mandje-teller]')).toHaveText('1');
    await expect(knop(page)).toHaveAttribute('data-staat', 'toegevoegd');
    await page.waitForTimeout(700);
    await expect(vliegers(page)).toHaveCount(0);
    const anims = await opgenomenAnimaties(page);
    expect(anims.filter((a) => /vlieg-foto|icoon|mandje-badge/.test(a.doel))).toEqual([]);
  });

  test('visuele controle: de boog eindigt op het zichtbare mandje-icoon', async ({ page }, testInfo) => {
    await page.goto('/aanbod');
    await knop(page).click();
    await page.waitForTimeout(300);
    await testInfo.attach('vlucht-halverwege', { body: await page.screenshot(), contentType: 'image/png' });
    const { dx, dy } = await eindpunt(page);
    expect(Math.hypot(dx, dy)).toBeGreaterThan(50);
  });
});
