import { test, expect, type Page } from '@playwright/test';

const isDesktop = (naam: string) => naam === 'desktop';

/** Timing van de CSS-animatie op een element in de hero. */
function timing(page: Page, sel: string) {
  return page.locator(sel).first().evaluate((el) => {
    const a = el.getAnimations().find((x) => (x as CSSAnimation).animationName?.startsWith('hero-'));
    if (!a) return null;
    const t = (a.effect as KeyframeEffect).getTiming();
    return { naam: (a as CSSAnimation).animationName, vertraging: Number(t.delay), duur: Number(t.duration) };
  });
}

/** Wacht tot het scroll-event verwerkt is (requestAnimationFrame) en geeft de parallax-y terug. */
async function scrolEnLees(page: Page, sel: string, y: number) {
  await page.evaluate((top) => window.scrollTo(0, top), y);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  return page.locator(sel).evaluate((el) => ({ y: verschuivingY(getComputedStyle(el).transform), inline: el.style.transform }));
}

test.describe('S36 – Hero-intro, badge en parallax', () => {
  test.beforeEach(async ({ page }) => {
    // Hulpje in de pagina voor de parallax-lezing.
    await page.addInitScript(() => {
      (window as unknown as { verschuivingY: (t: string) => number }).verschuivingY = (t: string) => {
        const m = /matrix(3d)?\(([^)]+)\)/.exec(t);
        if (!m) return 0;
        const v = m[2].split(',').map(Number);
        return m[1] ? v[13] : v[5];
      };
    });
  });

  test('intro-volgorde: eyebrow 0ms → titelregels +120ms (700ms) → "zoets" schrijft in (600ms) → knoppen → boogfoto; ≤ 1,4s', async ({ page }) => {
    await page.goto('/');
    const eyebrow = await timing(page, '.hero__eyebrow');
    const r1 = await timing(page, '.hero__regel--1');
    const r2 = await timing(page, '.hero__regel--2');
    const script = await timing(page, '.hero__script');
    const knoppen = await timing(page, '.hero__knoppen');
    const boog = await timing(page, '.hero__boog');
    const badge = await timing(page, '.hero__badge');
    expect(eyebrow).toEqual({ naam: 'hero-op', vertraging: 0, duur: 700 });
    expect(r1).toEqual({ naam: 'hero-op', vertraging: 120, duur: 700 });
    expect(r2).toEqual({ naam: 'hero-op', vertraging: 240, duur: 700 });
    expect(script).toEqual({ naam: 'hero-schrijf', vertraging: 500, duur: 600 });
    expect(knoppen!.naam).toBe('hero-op');
    expect(knoppen!.vertraging).toBeGreaterThan(r2!.vertraging);
    expect(boog).toEqual({ naam: 'hero-boog', vertraging: 500, duur: 900 });
    // De boog opent met een clip-path van onder naar boven.
    const kf = await page.locator('.hero__boog').evaluate((el) => {
      const a = el.getAnimations()[0];
      return (a.effect as KeyframeEffect).getKeyframes().map((k) => String(k.clipPath));
    });
    expect(kf[0]).toMatch(/inset\(100% 0px 0px/);
    // Het script-woord: clip-path van links naar rechts.
    const kfScript = await page.locator('.hero__script').evaluate((el) =>
      (el.getAnimations()[0].effect as KeyframeEffect).getKeyframes().map((k) => String(k.clipPath)),
    );
    expect(kfScript[0]).toContain('100%');
    expect(kfScript.at(-1)).toMatch(/inset\(-20% 0px -20% 0px\)|inset\(-20% 0px\)/);
    // Totaal: maximaal 1,4s.
    const einde = Math.max(...[eyebrow, r1, r2, script, knoppen, boog, badge].map((t) => t!.vertraging + t!.duur));
    expect(einde).toBeLessThanOrEqual(1400);
  });

  test('de knoppen zijn klikbaar tijdens de intro (geen blokkade)', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    const knop = page.locator('.hero__knoppen').getByRole('link', { name: 'Bekijk aanbod' });
    expect(await knop.evaluate((el) => getComputedStyle(el).pointerEvents)).not.toBe('none');
    await knop.click();
    await expect(page).toHaveURL(/\/aanbod$/);
  });

  test('de ronde badge draait traag rond (20s, lineair, oneindig) en pauzeert bij hover', async ({ page }, testInfo) => {
    await page.goto('/');
    const tekst = page.locator('.hero__badge .badge__tekst');
    const draai = await tekst.evaluate((el) => {
      const cs = getComputedStyle(el);
      return [cs.animationName, cs.animationDuration, cs.animationTimingFunction, cs.animationIterationCount];
    });
    expect(draai).toEqual(['hero-badge-draai', '20s', 'linear', 'infinite']);
    if (isDesktop(testInfo.project.name)) {
      await page.waitForTimeout(1500);
      await page.locator('.hero__badge').hover();
      await expect(tekst).toHaveCSS('animation-play-state', 'paused');
      await page.mouse.move(5, 5);
      await expect(tekst).toHaveCSS('animation-play-state', 'running');
    }
  });

  test('parallax: hero-foto en fotostrook bewegen ±10% trager dan de scroll, max. 40px, enkel via transform', async ({ page }, testInfo) => {
    test.skip(!isDesktop(testInfo.project.name), 'parallax enkel vanaf 768px');
    await page.goto('/');
    const a = await scrolEnLees(page, '.hero__media', 0);
    const b = await scrolEnLees(page, '.hero__media', 100);
    const verschil = b.y - a.y;
    expect(verschil / 100).toBeGreaterThanOrEqual(0.08);
    expect(verschil / 100).toBeLessThanOrEqual(0.12);
    expect(b.inline).toMatch(/^translate3d\(0(px)?, -?[\d.]+px, 0(px)?\)$/);
    const ver = await scrolEnLees(page, '.hero__media', 2000);
    expect(Math.abs(ver.y)).toBeLessThanOrEqual(40);
    expect(Math.abs(ver.y)).toBe(40);
    // Enkel transform: geen top/margin-wijziging.
    expect(await page.locator('.hero__media').evaluate((el) => [el.style.top, el.style.marginTop].join(''))).toBe('');

    await page.goto('/over-mij');
    const strook = page.locator('.om-strook__lijst');
    await strook.scrollIntoViewIfNeeded();
    const top = await page.evaluate(() => window.scrollY);
    const s1 = await scrolEnLees(page, '.om-strook__lijst', top);
    const s2 = await scrolEnLees(page, '.om-strook__lijst', top + 100);
    expect((s2.y - s1.y) / 100).toBeGreaterThanOrEqual(0.08);
    expect((s2.y - s1.y) / 100).toBeLessThanOrEqual(0.12);
  });

  test('onder 768px staat de parallax uit', async ({ page }) => {
    await page.setViewportSize({ width: 767, height: 900 });
    await page.goto('/');
    const a = await scrolEnLees(page, '.hero__media', 300);
    expect(a.y).toBe(0);
    expect(a.inline).toBe('');
  });

  test('prefers-reduced-motion: hero meteen zichtbaar, badge stil, geen parallax', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    for (const sel of ['.hero__eyebrow', '.hero__regel--1', '.hero__regel--2', '.hero__knoppen', '.hero__boog']) {
      const s = await page.locator(sel).evaluate((el) => [getComputedStyle(el).animationName, getComputedStyle(el).opacity]);
      expect(s, sel).toEqual(['none', '1']);
    }
    expect(await page.locator('.hero__badge .badge__tekst').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    const p = await scrolEnLees(page, '.hero__media', 300);
    expect(p.y).toBe(0);
  });

  test('375px: intro zonder parallax en zonder horizontale scroll; visuele controle', async ({ page }, testInfo) => {
    await page.goto('/');
    await page.waitForTimeout(300);
    const overloop = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overloop).toBeLessThanOrEqual(0);
    await testInfo.attach('intro-halverwege', { body: await page.screenshot(), contentType: 'image/png' });
    await page.waitForTimeout(1200);
    await testInfo.attach('intro-klaar', { body: await page.screenshot(), contentType: 'image/png' });
    if (!isDesktop(testInfo.project.name)) {
      const p = await scrolEnLees(page, '.hero__media', 300);
      expect(p.y).toBe(0);
    }
  });
});

declare function verschuivingY(t: string): number;
