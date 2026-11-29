import { test, expect, type Page } from '@playwright/test';
import { easingGetallen, verzamelVTAnimaties, wachtOpAnimaties, type VTAnimatie } from './hulp/beweging';
import { zetMandje } from './hulp/mandje';

const isMobiel = (naam: string) => naam === 'mobiel';
const vind = (lijst: VTAnimatie[], pseudo: string) => lijst.filter((a) => a.pseudo === pseudo);

/** Navigeert via het menu (desktop: hoofdmenu, mobiel: hamburger + mobiel menu). */
async function viaMenu(page: Page, mobiel: boolean, naam: string) {
  if (mobiel) {
    await page.getByRole('button', { name: 'Menu openen' }).click();
    const menu = page.locator('dialog#mobiel-menu');
    await expect(menu).toBeVisible();
    await page.waitForTimeout(400);
    await menu.getByRole('link', { name: naam, exact: true }).click();
  } else {
    await page.getByRole('navigation', { name: 'Hoofdmenu' }).getByRole('link', { name: naam, exact: true }).click();
  }
}

test.describe('S33 – Paginaovergangen', () => {
  test('de layout gebruikt Astro\'s ClientRouter', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('meta[name="astro-view-transitions-enabled"]')).toHaveAttribute('content', 'true');
    await expect(page.locator('meta[name="astro-view-transitions-fallback"]')).toHaveAttribute('content', 'swap');
  });

  test('menu-item: oude inhoud fadet uit + 12px omhoog (200ms ease-in), nieuwe in vanaf 16px (500ms ease-out); URL en titel kloppen', async ({ page }, testInfo) => {
    await page.goto('/');
    const animaties = verzamelVTAnimaties(page, 2500);
    await viaMenu(page, isMobiel(testInfo.project.name), 'Aanbod');
    const lijst = await animaties;
    const uit = vind(lijst, '::view-transition-old(inhoud)')[0];
    const inn = vind(lijst, '::view-transition-new(inhoud)')[0];
    expect(uit, JSON.stringify(lijst)).toMatchObject({ naam: 'inhoud-uit', duur: 200 });
    expect(easingGetallen(uit.easing)).toEqual([0.4, 0, 1, 1]);
    expect(inn).toMatchObject({ naam: 'inhoud-in', duur: 500 });
    expect(easingGetallen(inn.easing)).toEqual([0.22, 1, 0.36, 1]);
    // De keyframes zelf: -12px en +16px.
    const kf = await page.evaluate(() => {
      const zoek = (naam: string) => {
        for (const sheet of [...document.styleSheets]) {
          let regels: CSSRule[] = [];
          try {
            regels = [...sheet.cssRules];
          } catch {
            continue; // externe stylesheet (lettertypes)
          }
          for (const r of regels) if (r instanceof CSSKeyframesRule && r.name === naam) return r.cssText;
        }
        return '';
      };
      return { uit: zoek('inhoud-uit'), in: zoek('inhoud-in') };
    });
    expect(kf.uit).toContain('translateY(-12px)');
    expect(kf.in).toContain('translateY(16px)');
    await expect(page).toHaveURL(/\/aanbod$/);
    await expect(page).toHaveTitle(/Aanbod/);
  });

  test('aankondiging, header en footer bewegen niet mee; de mandje-teller klopt na navigatie', async ({ page }, testInfo) => {
    await zetMandje(page, [{ slug: 'klassieke-brookies', aantal: 3 }]);
    await page.goto('/');
    const headerVoor = (await page.locator('header.site-header').boundingBox())!;
    const animaties = verzamelVTAnimaties(page, 2500);
    await viaMenu(page, isMobiel(testInfo.project.name), 'Galerij');
    const lijst = await animaties;
    for (const naam of ['aankondiging', 'site-footer']) {
      expect(lijst.filter((a) => a.pseudo.includes(`(${naam})`))).toEqual([]);
    }
    // De header heeft een eigen naam: hij schuift/fadet niet mee met de inhoud (enkel een
    // onzichtbare crossfade van het actieve menu-item) en blijft sticky op zijn plek.
    expect(lijst.filter((a) => a.pseudo.includes('(site-header)') && a.naam.startsWith('inhoud'))).toEqual([]);
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.site-header')!).viewTransitionName)).toBe('none');
    const headerNa = (await page.locator('header.site-header').boundingBox())!;
    expect(Math.abs(headerNa.y - headerVoor.y)).toBeLessThan(1);
    expect(Math.abs(headerNa.height - headerVoor.height)).toBeLessThan(1);
    await expect(page).toHaveURL(/\/galerij$/);
    await expect(page.locator('header [data-mandje-teller]')).toHaveText('3');
    await expect(page.locator('header [data-mandje-link]')).toHaveAttribute('aria-label', 'Winkelmandje, 3 items');
  });

  test('het actieve menulijntje (nav-indicator) schuift naar het nieuwe item (400ms ease-in-out); aria-current verhuist', async ({ page }, testInfo) => {
    test.skip(isMobiel(testInfo.project.name), 'het hoofdmenu met lijntje is er enkel op desktop');
    await page.goto('/aanbod');
    const nav = page.getByRole('navigation', { name: 'Hoofdmenu' });
    const indicator = nav.locator('.hoofdnav__indicator');
    await expect(indicator).toHaveCount(1);
    expect(await indicator.evaluate((el) => getComputedStyle(el).viewTransitionName)).toBe('nav-indicator');
    const animaties = verzamelVTAnimaties(page, 2500);
    await nav.getByRole('link', { name: 'Contact', exact: true }).click();
    const groep = vind(await animaties, '::view-transition-group(nav-indicator)')[0];
    expect(groep).toBeTruthy();
    expect(groep.duur).toBe(400);
    expect(easingGetallen(groep.easing)).toEqual([0.65, 0, 0.35, 1]);
    await expect(nav.getByRole('link', { name: 'Contact', exact: true })).toHaveAttribute('aria-current', 'page');
    await expect(nav.getByRole('link', { name: 'Aanbod', exact: true })).not.toHaveAttribute('aria-current', /./);
    await expect(nav.getByRole('link', { name: 'Contact', exact: true }).locator('.hoofdnav__indicator')).toHaveCount(1);
  });

  test('scripts werken na client-side navigatie: Home → Aanbod, allergenenpaneel openen en product toevoegen', async ({ page }, testInfo) => {
    await page.goto('/');
    const geladen = await page.evaluate(() => performance.getEntriesByType('navigation').length);
    await viaMenu(page, isMobiel(testInfo.project.name), 'Aanbod');
    await expect(page).toHaveURL(/\/aanbod$/);
    // Geen volledige herlaad: dezelfde documentnavigatie.
    expect(await page.evaluate(() => performance.getEntriesByType('navigation').length)).toBe(geladen);
    await page.evaluate(() => ((window as unknown as { __zelfde: boolean }).__zelfde = true));

    const kaart = page.locator('article#framboos-pistache-cake');
    await kaart.locator('[data-allergenen-knop]').click();
    const paneel = page.locator('dialog#allergenen-framboos-pistache-cake');
    await expect(paneel).toBeVisible();
    await expect(paneel.getByRole('heading', { level: 2 })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(paneel).toBeHidden();

    await kaart.locator('[data-mandje-toevoegen]').click();
    await expect(page.locator('header [data-mandje-teller]')).toHaveText('1');
    await expect(page.locator('[data-toast]')).toBeVisible();

    // Filters
    await page.locator('[data-filterbalk]').getByRole('button', { name: 'Brookies', exact: true }).click();
    await expect(page.locator('[data-aanbod-item]:not([hidden])').first()).toBeVisible();
    await expect(kaart).toBeHidden();
    expect(await page.evaluate(() => (window as unknown as { __zelfde?: boolean }).__zelfde)).toBe(true);
  });

  test('ook na navigatie: lightbox, mobiel menu, sticky header en formulieren werken', async ({ page }, testInfo) => {
    const mobiel = isMobiel(testInfo.project.name);
    await page.goto('/');
    await viaMenu(page, mobiel, 'Galerij');
    await expect(page).toHaveURL(/\/galerij$/);
    await page.locator('[data-galerij-tegel]').first().click();
    const lb = page.locator('dialog[data-lightbox]');
    await expect(lb).toBeVisible();
    await lb.getByRole('button', { name: 'Sluiten' }).click();
    await expect(lb).toBeHidden();

    await viaMenu(page, mobiel, 'Contact');
    await expect(page).toHaveURL(/\/contact$/);
    if (mobiel) {
      await page.getByRole('button', { name: 'Menu openen' }).click();
      await expect(page.locator('dialog#mobiel-menu')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('dialog#mobiel-menu')).toBeHidden();
    }
    // Sticky header: compact na scrollen.
    const header = page.locator('[data-site-header]');
    await page.evaluate(() => window.scrollTo(0, 600));
    await expect(header).toHaveClass(/is-compact|compact/);
    // Formulier: versturen zonder invullen toont de foutmeldingen.
    const form = page.locator('main form').first();
    await form.locator('button[type="submit"]').click();
    await expect(form.locator('[aria-invalid="true"]').first()).toBeVisible();
  });

  test('na navigatie krijgt <main> de focus en wordt de paginatitel aangekondigd', async ({ page }, testInfo) => {
    await page.goto('/');
    await viaMenu(page, isMobiel(testInfo.project.name), 'Over mij');
    await expect(page).toHaveURL(/\/over-mij$/);
    await expect(page.locator('main')).toBeFocused();
    const titel = await page.title();
    await expect(page.locator('.astro-route-announcer')).toHaveAttribute('aria-live', 'assertive');
    await expect(page.locator('.astro-route-announcer')).toHaveText(titel);
  });

  test('terug en vooruit in de browser tonen de juiste pagina met overgang', async ({ page }, testInfo) => {
    await page.goto('/');
    await viaMenu(page, isMobiel(testInfo.project.name), 'Aanbod');
    await expect(page).toHaveURL(/\/aanbod$/);
    await wachtOpAnimaties(page);
    let animaties = verzamelVTAnimaties(page, 1200);
    await page.goBack();
    expect(vind(await animaties, '::view-transition-new(inhoud)').length).toBe(1);
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('[data-hero-intro]')).toBeVisible();
    animaties = verzamelVTAnimaties(page, 1200);
    await page.goForward();
    expect(vind(await animaties, '::view-transition-new(inhoud)').length).toBe(1);
    await expect(page).toHaveURL(/\/aanbod$/);
    await expect(page.locator('[data-filterbalk]')).toBeVisible();
  });

  test('zonder View Transitions-ondersteuning werkt navigatie gewoon', async ({ page }, testInfo) => {
    await page.addInitScript(() => {
      // @ts-expect-error: ondersteuning wegnemen
      delete Document.prototype.startViewTransition;
    });
    await page.goto('/');
    expect(await page.evaluate(() => 'startViewTransition' in document)).toBe(false);
    await viaMenu(page, isMobiel(testInfo.project.name), 'Aanbod');
    await expect(page).toHaveURL(/\/aanbod$/);
    await expect(page).toHaveTitle(/Aanbod/);
    await page.locator('article#framboos-pistache-cake [data-mandje-toevoegen]').click();
    await expect(page.locator('header [data-mandje-teller]')).toHaveText('1');
  });

  test('mobiel: navigeren via het mobiele menu sluit het menu en speelt dezelfde overgang', async ({ page }, testInfo) => {
    test.skip(!isMobiel(testInfo.project.name), 'mobiel menu');
    await page.goto('/');
    const animaties = verzamelVTAnimaties(page, 2500);
    await viaMenu(page, true, 'Contact');
    const lijst = await animaties;
    expect(vind(lijst, '::view-transition-old(inhoud)')[0]?.naam).toBe('inhoud-uit');
    expect(vind(lijst, '::view-transition-new(inhoud)')[0]?.naam).toBe('inhoud-in');
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.locator('dialog#mobiel-menu')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Menu openen' })).toHaveAttribute('aria-expanded', 'false');
  });
});
