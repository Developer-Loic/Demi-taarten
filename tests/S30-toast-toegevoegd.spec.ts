import { test, expect, type Page } from '@playwright/test';
import { easingGetallen, verschuiving } from './hulp/beweging';

const toast = (page: Page) => page.locator('[data-toast]');
const knop = (page: Page, slug: string) => page.locator(`article#${slug} [data-mandje-toevoegen]`);

/** De lopende CSS-overgangen van de toast (eigenschap, duur, easing, beginwaarde). */
function toastOvergangen(page: Page) {
  return page.locator('[data-toast]').evaluate((t) => {
    // Een transform met % of calc() omrekenen naar een matrix op een vlak met de maat van de toast.
    const alsMatrix = (waarde: string, ref: Element) => {
      const r = ref.getBoundingClientRect();
      const d = document.createElement('div');
      Object.assign(d.style, { position: 'fixed', width: r.width + 'px', height: r.height + 'px', transform: waarde });
      document.body.append(d);
      const m = getComputedStyle(d).transform;
      d.remove();
      return m;
    };
    return t.getAnimations().map((a) => {
      const e = a.effect as KeyframeEffect;
      const kf = e.getKeyframes();
      const prop = (a as CSSTransition).transitionProperty;
      return {
        prop,
        duur: Number(e.getTiming().duration),
        easing: String(e.getTiming().easing),
        van: prop === 'transform' ? alsMatrix(String(kf[0]?.transform ?? 'none'), t) : String(kf[0]?.opacity ?? ''),
      };
    });
  });
}

test.describe('S30 – Toast "Toegevoegd aan je mandje"', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/aanbod');
  });

  test('toont thumbnail, tekst, productnaam en de knoppen "Bekijk mandje" en "Verder kijken"', async ({ page }) => {
    await knop(page, 'framboos-pistache-cake').click();
    const t = toast(page);
    await expect(t).toBeVisible();
    await expect(t).toHaveClass(/glass/);
    expect(await t.evaluate((el) => getComputedStyle(el).boxShadow)).not.toBe('none');
    const foto = t.locator('[data-toast-foto]');
    await expect(foto).toBeVisible();
    expect(await foto.evaluate((img: HTMLImageElement) => img.naturalWidth > 1)).toBe(true);
    await expect(t).toContainText('Toegevoegd aan je mandje');
    await expect(t.locator('[data-toast-naam]')).toHaveText('Framboos-pistache cake');
    await expect(t.getByRole('link', { name: 'Bekijk mandje' })).toHaveAttribute('href', '/winkelmandje');
    await t.getByRole('button', { name: 'Verder kijken' }).click();
    await expect(t).toBeHidden();
  });

  test('"Bekijk mandje" gaat naar het winkelmandje', async ({ page }) => {
    await knop(page, 'framboos-pistache-cake').click();
    await toast(page).getByRole('link', { name: 'Bekijk mandje' }).click();
    await expect(page).toHaveURL(/\/winkelmandje$/);
    await expect(page.locator('[data-mandje-rij]')).toHaveCount(1);
  });

  test('role="status" en de focus blijft op de knop', async ({ page }) => {
    const k = knop(page, 'framboos-pistache-cake');
    await k.focus();
    await page.keyboard.press('Enter');
    await expect(toast(page)).toBeVisible();
    await expect(toast(page)).toHaveAttribute('role', 'status');
    await expect(k).toBeFocused();
  });

  test('verdwijnt na 5s; focus in de toast pauzeert de timer', async ({ page }) => {
    test.setTimeout(40_000);
    await knop(page, 'framboos-pistache-cake').click();
    const t = toast(page);
    await expect(t).toBeVisible();
    await page.waitForTimeout(4000);
    await expect(t).toBeVisible();
    await expect(t).toBeHidden({ timeout: 2000 });

    // Focus in de toast: pauze.
    await knop(page, 'klassieke-brookies').click();
    await expect(t).toBeVisible();
    await t.getByRole('link', { name: 'Bekijk mandje' }).focus();
    await page.waitForTimeout(6000);
    await expect(t).toBeVisible();
    // Weg met de focus: de timer loopt verder.
    await page.locator('h1').first().evaluate((h: HTMLElement) => {
      h.tabIndex = -1;
      h.focus();
    });
    await expect(t).toBeHidden({ timeout: 6000 });
  });

  test('hover pauzeert de timer en loopt verder bij weggaan (desktop)', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'hover enkel met muis');
    test.setTimeout(40_000);
    await knop(page, 'framboos-pistache-cake').click();
    const t = toast(page);
    await expect(t).toBeVisible();
    await t.locator('[data-toast-naam]').hover();
    await page.waitForTimeout(6000);
    await expect(t).toBeVisible();
    await page.mouse.move(5, 700);
    await expect(t).toBeHidden({ timeout: 6000 });
  });

  test('een tweede toevoeging vervangt de toast (nooit gestapeld)', async ({ page }) => {
    await knop(page, 'framboos-pistache-cake').click();
    await expect(toast(page)).toBeVisible();
    await knop(page, 'klassieke-brookies').click();
    await expect(page.locator('[data-toast]')).toHaveCount(1);
    await expect(page.locator('[data-toast]:visible')).toHaveCount(1);
    await expect(toast(page).locator('[data-toast-naam]')).toHaveText('Klassieke brookies');
  });

  test('schuift in (mobiel van onder, desktop van rechts; 350ms --ease-out) en sluit met een fade (200ms --ease-in)', async ({ page }, testInfo) => {
    await knop(page, 'framboos-pistache-cake').click();
    const open = await toastOvergangen(page);
    const schuif = open.find((o) => o.prop === 'transform')!;
    expect(schuif, JSON.stringify(open)).toBeTruthy();
    expect(schuif.duur).toBe(350);
    expect(easingGetallen(schuif.easing)).toEqual([0.22, 1, 0.36, 1]);
    const m = verschuiving(schuif.van);
    if (testInfo.project.name === 'mobiel') {
      expect(m.y).toBeGreaterThan(50);
      expect(m.x).toBe(0);
    } else {
      expect(m.x).toBeGreaterThan(300);
      expect(m.y).toBe(0);
    }
    expect(open.find((o) => o.prop === 'opacity')?.duur).toBe(350);

    await page.waitForTimeout(450);
    await toast(page).getByRole('button', { name: 'Verder kijken' }).click();
    const dicht = await toastOvergangen(page);
    expect(dicht.map((o) => o.prop)).toEqual(['opacity']);
    expect(dicht[0].duur).toBe(200);
    expect(easingGetallen(dicht[0].easing)).toEqual([0.4, 0, 1, 1]);
    await expect(toast(page)).toBeHidden();
  });

  test('plaats: desktop rechtsboven onder de header, mobiel onderaan over de volle breedte met marge', async ({ page }, testInfo) => {
    await knop(page, 'framboos-pistache-cake').click();
    await expect(toast(page)).toHaveClass(/is-open/);
    await page.waitForTimeout(450);
    const b = (await toast(page).boundingBox())!;
    const vp = page.viewportSize()!;
    if (testInfo.project.name === 'mobiel') {
      expect(b.x).toBeCloseTo(12, 0);
      expect(b.width).toBeCloseTo(vp.width - 24, 0);
      expect(vp.height - (b.y + b.height)).toBeCloseTo(12, 0);
      // De knoppen in de toast staan naast elkaar en passen.
      const knoppen = toast(page).locator('.toast__knop');
      for (const k of await knoppen.all()) expect(await k.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    } else {
      const header = (await page.locator('header.site-header').boundingBox())!;
      expect(b.y).toBeGreaterThanOrEqual(header.y + header.height);
      expect(b.x + b.width).toBeGreaterThan(vp.width - 100);
      expect(b.width).toBeLessThanOrEqual(400);
    }
  });
});
