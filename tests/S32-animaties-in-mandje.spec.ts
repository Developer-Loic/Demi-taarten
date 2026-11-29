import { test, expect, type Page } from '@playwright/test';
import { STANDAARD_MANDJE, normaal, zetMandje } from './hulp/mandje';
import { neemAnimatiesOp, opgenomenAnimaties } from './hulp/beweging';

const sectie = (page: Page) => page.locator('[data-mandje]');
const rij = (page: Page, naam: string) =>
  sectie(page).locator('[data-mandje-rij]').filter({ has: page.getByRole('heading', { level: 3, name: naam }) });
const CAKE = 'Framboos-pistache cake';
const plus = (page: Page) => rij(page, CAKE).getByRole('button', { name: `Aantal ${CAKE} verhogen` });

/** Verzamelt elke frame de zichtbare tellerwaarden (data-teller) van de bedragen. */
async function volgTellers(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __tellers: Record<string, string[]> };
    w.__tellers = {};
    const tik = () => {
      document.querySelectorAll<HTMLElement>('[data-mandje-subtotaal], [data-mandje-totaal], [data-mandje-balk-totaal]').forEach((el) => {
        const sleutel = Object.keys(el.dataset).find((k) => k.startsWith('mandje')) ?? 'x';
        const waarde = el.dataset.teller ?? el.querySelector<HTMLElement>('[data-teller]')?.dataset.teller;
        if (!waarde) return;
        (w.__tellers[sleutel] ??= []);
        if (w.__tellers[sleutel].at(-1) !== waarde) w.__tellers[sleutel].push(waarde);
      });
      requestAnimationFrame(tik);
    };
    tik();
  });
}

test.describe('S32 – Animaties in het mandje', () => {
  test.beforeEach(async ({ page }) => {
    await neemAnimatiesOp(page);
    await zetMandje(page, STANDAARD_MANDJE);
    await page.goto('/winkelmandje');
  });

  test('+ laat het cijfer verticaal rollen (oud omhoog weg, nieuw van onder, 250ms); de DOM heeft het juiste aantal', async ({ page }) => {
    await plus(page).click();
    await expect(rij(page, CAKE).locator('[data-aantal]')).toHaveText('2');
    const anims = await opgenomenAnimaties(page);
    const oud = anims.find((a) => a.doel.includes('hoeveelheid__oud'))!;
    const nieuw = anims.find((a) => a.doel.includes('data-aantal') && !a.doel.includes('oud'))!;
    expect(oud.duur).toBe(250);
    expect(nieuw.duur).toBe(250);
    expect(oud.keyframes.map((k) => k.transform)).toEqual(['translateY(0)', 'translateY(-100%)']);
    expect(nieuw.keyframes.map((k) => k.transform)).toEqual(['translateY(100%)', 'translateY(0)']);
    await page.waitForTimeout(400);
    await expect(rij(page, CAKE).locator('[data-aantal-oud]')).toHaveCount(0);
    // En − rolt ook.
    await rij(page, CAKE).getByRole('button', { name: `Aantal ${CAKE} verlagen` }).click();
    await expect(rij(page, CAKE).locator('[data-aantal]')).toHaveText('1');
  });

  test('bedragen tellen kort op (300ms) en staan daarna exact in de DOM', async ({ page }) => {
    await volgTellers(page);
    await plus(page).click();
    // De tekst in de DOM is meteen exact.
    expect(normaal(await sectie(page).locator('[data-mandje-totaal]').textContent())).toBe('vanaf € 88');
    await page.waitForTimeout(500);
    const tellers = await page.evaluate(() => (window as unknown as { __tellers: Record<string, string[]> }).__tellers);
    const reeks = Object.values(tellers).find((r) => r.length >= 3)!;
    expect(reeks, JSON.stringify(tellers)).toBeTruthy();
    expect(normaal(reeks[0])).toBe('vanaf € 56');
    await expect(sectie(page).locator('.is-tellen')).toHaveCount(0);
    await expect(sectie(page).locator('[data-teller]')).toHaveCount(0);
    expect(normaal(await sectie(page).locator('[data-mandje-subtotaal]').textContent())).toBe('vanaf € 88');
    expect(normaal(await sectie(page).locator('[data-mandje-totaal]').textContent())).toBe('vanaf € 88');
  });

  test('"Verwijderen": het item schuift links weg en fadet (300ms), de rij klapt dicht (grid-template-rows, 300ms) en verdwijnt uit de DOM', async ({ page }) => {
    const r = rij(page, CAKE);
    await r.locator('[data-verwijder]').click();
    await expect(r).toHaveAttribute('data-verdwijnt', '');
    const weg = (await opgenomenAnimaties(page)).find((a) => a.doel.includes('mandje-rij__binnen'))!;
    expect(weg.duur).toBe(300);
    expect(weg.keyframes.at(-1)).toMatchObject({ transform: 'translateX(-48px)', opacity: 0 });
    await expect(r).toHaveClass(/is-dicht/);
    const overgang = await r.evaluate((li) => [getComputedStyle(li).transitionProperty, getComputedStyle(li).transitionDuration]);
    expect(overgang).toEqual(['grid-template-rows', '0.3s']);
    await expect(sectie(page).locator('[data-mandje-rij]')).toHaveCount(1);
    await expect(rij(page, 'Klassieke brookies')).toBeVisible();
  });

  test('animaties gebruiken enkel transform, opacity en grid-template-rows', async ({ page }) => {
    await plus(page).click();
    await rij(page, 'Klassieke brookies').locator('[data-verwijder]').click();
    await expect(sectie(page).locator('[data-mandje-rij]')).toHaveCount(1);
    const anims = await opgenomenAnimaties(page);
    expect(anims.length).toBeGreaterThan(0);
    for (const a of anims) {
      for (const k of a.keyframes) {
        expect(Object.keys(k).filter((s) => !['offset', 'transform', 'opacity', 'easing', 'composite'].includes(s))).toEqual([]);
      }
    }
    const props = await page.locator('.mandje-rij').first().evaluate((li) => getComputedStyle(li).transitionProperty);
    expect(props).toBe('grid-template-rows');
  });

  test('prefers-reduced-motion: cijfers en bedragen veranderen meteen, verwijderen zonder schuiven', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await plus(page).click();
    await expect(rij(page, CAKE).locator('[data-aantal]')).toHaveText('2');
    await expect(sectie(page).locator('[data-teller], .is-tellen, [data-aantal-oud]')).toHaveCount(0);
    await rij(page, CAKE).locator('[data-verwijder]').click();
    expect(await sectie(page).locator('[data-mandje-rij]').count()).toBe(1);
    expect(await opgenomenAnimaties(page)).toEqual([]);
  });

  test('mobiel: de sticky totaalbalk toont het (getelde) bedrag correct', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobiel', 'sticky totaalbalk enkel op mobiel');
    const balk = page.locator('[data-mandje-balk]');
    await expect(balk).toBeVisible();
    await volgTellers(page);
    await plus(page).click();
    await page.waitForTimeout(150);
    await testInfo.attach('balk-tijdens-tellen', { body: await balk.screenshot(), contentType: 'image/png' });
    await page.waitForTimeout(400);
    const tellers = await page.evaluate(() => (window as unknown as { __tellers: Record<string, string[]> }).__tellers);
    expect(tellers.mandjeBalkTotaal?.length ?? 0).toBeGreaterThanOrEqual(2);
    expect(normaal(await balk.locator('[data-mandje-balk-totaal]').textContent())).toContain('€ 88');
    // Het getoonde bedrag past in de balk (geen overloop).
    const past = await balk.locator('[data-mandje-balk-totaal]').evaluate((el) => el.scrollWidth <= el.clientWidth + 1);
    expect(past).toBe(true);
  });
});
