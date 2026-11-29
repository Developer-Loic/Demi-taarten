import { test, expect, type Page } from '@playwright/test';
import { easingGetallen, scrolNaarOnder, verschuiving, wachtOpReveal } from './hulp/beweging';

const PAGINAS = ['/', '/aanbod', '/galerij', '/over-mij', '/contact'];

/** Alle reveal-elementen (incl. kinderen van stagger-lijsten) en hun opacity. */
function revealStaat(page: Page) {
  return page.evaluate(() => {
    const els = [
      ...document.querySelectorAll('[data-reveal]'),
      ...[...document.querySelectorAll('[data-reveal-stagger]')].flatMap((o) => [...o.children]),
    ] as HTMLElement[];
    return els
      .filter((el) => !el.closest('[hidden]') && !el.closest('dialog'))
      .map((el) => ({
        el: `${el.tagName.toLowerCase()}.${el.className}`,
        zichtbaar: el.hasAttribute('data-zichtbaar'),
        opacity: getComputedStyle(el).opacity,
      }));
  });
}

/** Neemt de opties van elke IntersectionObserver op. */
async function volgObservers(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __io: { rootMargin: string; thresholds: number[] }[] };
    w.__io = [];
    const Orig = window.IntersectionObserver;
    window.IntersectionObserver = class extends Orig {
      constructor(cb: IntersectionObserverCallback, opties?: IntersectionObserverInit) {
        super(cb, opties);
        w.__io.push({ rootMargin: this.rootMargin, thresholds: [...this.thresholds] });
      }
    } as typeof IntersectionObserver;
  });
}

test.describe('S35 – Scroll-reveal', () => {
  test('één reveal-observer (rootMargin 0 0 -10% 0, drempel 0.15) zet eenmalig data-zichtbaar; terugscrollen laat het zichtbaar', async ({ page }) => {
    await volgObservers(page);
    await page.goto('/');
    const io = await page.evaluate(() => (window as unknown as { __io: { rootMargin: string; thresholds: number[] }[] }).__io);
    const reveal = io.filter((o) => o.rootMargin === '0px 0px -10% 0px');
    expect(reveal).toHaveLength(1);
    expect(reveal[0].thresholds.some((t) => Math.abs(t - 0.15) < 1e-6)).toBe(true);

    const titel = page.locator('[data-reveal="up"]').nth(1);
    await expect(titel).not.toHaveAttribute('data-zichtbaar', '');
    await titel.scrollIntoViewIfNeeded();
    await expect(titel).toHaveAttribute('data-zichtbaar', '');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await expect(titel).toHaveAttribute('data-zichtbaar', '');
    await wachtOpReveal(page);
    await expect(titel).toHaveCSS('opacity', '1');
  });

  test('varianten: up (24px, 700ms ease-out), fade (scale 1.04, 900ms), arch (clip-path van onder, 900ms ease-in-out), draw (stroke-dashoffset, 1000ms)', async ({ page }) => {
    await page.goto('/over-mij');
    const stijl = (sel: string, binnen?: string) =>
      page.locator(sel).first().evaluate((el, b) => {
        const doel = (b ? el.querySelector(b) : el) as HTMLElement;
        const cs = getComputedStyle(doel);
        return {
          opacity: cs.opacity,
          transform: cs.transform,
          clip: cs.clipPath,
          dash: cs.strokeDashoffset,
          duur: cs.transitionDuration,
          easing: cs.transitionTimingFunction,
          eigenschap: cs.transitionProperty,
        };
      }, binnen);

    // up: een alinea verderop (nog niet in beeld)
    const up = await stijl('.om-verhaal [data-reveal="up"], .om-verhaal p[data-reveal]');
    expect(up.opacity).toBe('0');
    expect(verschuiving(up.transform).y).toBe(24);
    expect(up.duur).toContain('0.7s');
    expect(easingGetallen(up.easing).slice(0, 4)).toEqual([0.22, 1, 0.36, 1]);

    // fade: de verhaalfoto; de foto erin zoomt van 1.04
    const fade = await stijl('.om-verhaal__foto[data-reveal="fade"]');
    expect(fade.opacity).toBe('0');
    expect(fade.duur).toContain('0.9s');
    const fadeImg = await stijl('.om-verhaal__foto[data-reveal="fade"]', 'img');
    expect(fadeImg.transform).toMatch(/matrix\(1\.04, 0, 0, 1\.04/);

    // arch: het portret (staat bovenaan, dus kijk naar de regel in de CSS via een kopie buiten beeld)
    const arch = await page.evaluate(() => {
      const el = document.createElement('div');
      el.setAttribute('data-reveal', 'arch');
      el.style.cssText = 'position:absolute;top:-9999px;width:10px;height:10px';
      document.body.append(el);
      const cs = getComputedStyle(el);
      const r = { clip: cs.clipPath, duur: cs.transitionDuration, easing: cs.transitionTimingFunction };
      el.remove();
      return r;
    });
    expect(arch.clip).toBe('inset(100% 0px 0px)');
    expect(arch.duur).toContain('0.9s');
    expect(easingGetallen(arch.easing).slice(0, 4)).toEqual([0.65, 0, 0.35, 1]);

    // draw: een strikje-ornament verderop
    const strik = page.locator('[data-reveal="draw"][data-ornament="strik"]').last();
    const draw = await strik.evaluate((el) => {
      const vorm = el.querySelector('[pathLength]') as SVGElement;
      const cs = getComputedStyle(vorm);
      return { dash: cs.strokeDashoffset, array: cs.strokeDasharray, duur: cs.transitionDuration, zichtbaar: el.hasAttribute('data-zichtbaar') };
    });
    expect(draw.zichtbaar).toBe(false);
    expect(draw.array).toBe('1px');
    expect(draw.dash).toBe('1px');
    expect(draw.duur).toContain('1s');
    await strik.scrollIntoViewIfNeeded();
    await expect(strik).toHaveAttribute('data-zichtbaar', '');
    await wachtOpReveal(page);
    expect(await strik.evaluate((el) => getComputedStyle(el.querySelector('[pathLength]')!).strokeDashoffset)).toBe('0px');
  });

  test('stagger: 80ms per item, maximaal 6 stappen; de rest samen met het 6e', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 3000 });
    await page.goto('/aanbod');
    const raster = page.locator('[data-aanbod-raster]');
    await expect(raster.locator(':scope > :nth-child(8)')).toHaveAttribute('data-zichtbaar', '');
    const vertragingen = await raster.evaluate((ul) =>
      [...ul.children].filter((li) => li.hasAttribute('data-zichtbaar')).map((li) => (li as HTMLElement).style.getPropertyValue('--reveal-vertraging')),
    );
    expect(vertragingen.length).toBeGreaterThan(6);
    vertragingen.forEach((v, i) => expect(v).toBe(`${Math.min(i, 5) * 80}ms`));
    // De vertraging wordt echt als transition-delay gebruikt.
    const delay = await raster.locator(':scope > :nth-child(3)').evaluate((li) => getComputedStyle(li).transitionDelay);
    expect(delay).toContain('0.16s');
  });

  test('zonder JavaScript is alle inhoud meteen zichtbaar', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    for (const pad of PAGINAS) {
      await page.goto(pad);
      expect(await page.evaluate(() => document.documentElement.classList.contains('js'))).toBe(false);
      const staat = await revealStaat(page);
      if (pad !== '/contact') expect(staat.length, pad).toBeGreaterThan(0);
      expect(staat.filter((s) => s.opacity !== '1'), pad).toEqual([]);
    }
    await context.close();
  });

  test('toegepast op sectietitels, tekst, kaarten, USP\'s, stappen, reviews, Instagram, foto\'s, boogfoto\'s en ornamenten', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-sectietitel][data-reveal="up"]').first()).toBeAttached();
    for (const sel of ['.favorieten__rij', '.usp__lijst', '.stappen__lijst', '.reviews__rij', '.instagram__raster']) {
      await expect(page.locator(sel), sel).toHaveAttribute('data-reveal-stagger', '');
    }
    await expect(page.locator('.teaser__media')).toHaveAttribute('data-reveal', 'fade');
    await expect(page.locator('[data-ornament="strik"][data-reveal="draw"]').first()).toBeAttached();
    // De boogfoto op Home komt binnen via de hero-intro (S36: hero-boog, zelfde clip-path).
    expect(await page.locator('.hero__boog').evaluate((el) => getComputedStyle(el).animationName)).not.toBe('none');

    await page.goto('/aanbod');
    await expect(page.locator('[data-aanbod-raster]')).toHaveAttribute('data-reveal-stagger', '');
    await page.goto('/galerij');
    await expect(page.locator('[data-galerij-item]').first()).toHaveAttribute('data-reveal', 'fade');
    await page.goto('/over-mij');
    await expect(page.locator('.om-hero__foto')).toHaveAttribute('data-reveal', 'arch');
    await expect(page.locator('[data-handtekening]')).toHaveAttribute('data-reveal', 'draw');
    await expect(page.locator('[data-ornament="lijn"][data-reveal="draw"]').first()).toBeAttached();
    await expect(page.locator('.om-verhaal__foto')).toHaveAttribute('data-reveal', 'fade');
  });

  test('een element dat al in beeld is bij het laden verschijnt zonder scrollen', async ({ page }, testInfo) => {
    if (testInfo.project.name === 'desktop') {
      await page.goto('/over-mij');
      const portret = page.locator('.om-hero__foto');
      await expect(portret).toHaveAttribute('data-zichtbaar', '');
      await wachtOpReveal(page);
      await expect(portret).toBeInViewport();
    }
    await page.goto('/aanbod');
    const eerste = page.locator('[data-aanbod-raster] > :first-child');
    await expect(eerste).toHaveAttribute('data-zichtbaar', '');
    await wachtOpReveal(page);
    await expect(eerste).toHaveCSS('opacity', '1');
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('na scrollen tot onderaan hebben alle reveal-elementen opacity 1', async ({ page }) => {
    test.setTimeout(60_000);
    for (const pad of PAGINAS) {
      await page.goto(pad);
      await scrolNaarOnder(page);
      await wachtOpReveal(page);
      const staat = await revealStaat(page);
      expect(staat.filter((s) => s.opacity !== '1' || !s.zichtbaar), pad).toEqual([]);
    }
  });

  test('werkt ook na client-side navigatie', async ({ page }, testInfo) => {
    await page.goto('/');
    if (testInfo.project.name === 'mobiel') {
      await page.getByRole('button', { name: 'Menu openen' }).click();
      await page.waitForTimeout(400);
      await page.locator('dialog#mobiel-menu').getByRole('link', { name: 'Over mij', exact: true }).click();
    } else {
      await page.getByRole('navigation', { name: 'Hoofdmenu' }).getByRole('link', { name: 'Over mij', exact: true }).click();
    }
    await expect(page).toHaveURL(/\/over-mij$/);
    const laatste = page.locator('.om-waarden__lijst > *').last();
    await expect(laatste).not.toHaveAttribute('data-zichtbaar', '');
    await scrolNaarOnder(page);
    await wachtOpReveal(page);
    const staat = await revealStaat(page);
    expect(staat.filter((s) => s.opacity !== '1')).toEqual([]);
  });

  test('geen horizontale scroll door de beginstaat; visuele controle', async ({ page }, testInfo) => {
    for (const pad of PAGINAS) {
      await page.goto(pad);
      await page.waitForTimeout(200);
      const breed = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(breed, pad).toBeLessThanOrEqual(0);
    }
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, window.innerHeight * 1.5));
    await page.waitForTimeout(350);
    await testInfo.attach('reveal-halverwege', { body: await page.screenshot(), contentType: 'image/png' });
  });
});
