import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const tokensBestand = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'styles', 'tokens.css');

/** Leest alle custom properties uit src/styles/tokens.css (bronbestand, vóór minificatie). */
function leesTokens(): Record<string, string> {
  const css = readFileSync(tokensBestand, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const tokens: Record<string, string> = {};
  for (const m of css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) tokens[m[1]] = m[2].trim();
  return tokens;
}

/** Verwachte tokens, exact zoals in docs/design/design.md (§2, §3, §4, §8.1). */
const verwachteTokens: Record<string, string> = {
  // §2 kleuren
  '--c-bg': '#FBF4F1',
  '--c-surface': '#FFFBF9',
  '--c-powder': '#F3E1DA',
  '--c-nude': '#E8CFC4',
  '--c-rose-deco': '#E3A9B0',
  '--c-gold': '#C8957E',
  '--c-accent': '#9E4A5A',
  '--c-accent-hover': '#843C4B',
  '--c-green': '#1F3D36',
  '--c-green-soft': '#DCE5E0',
  '--c-text': '#3B2A25',
  '--c-text-muted': '#6E5A54',
  '--c-on-dark': '#FBF4F1',
  '--c-error': '#A3302F',
  '--c-success': '#2F6B4F',
  // §4 spacing
  '--sp-1': '4px',
  '--sp-2': '8px',
  '--sp-3': '12px',
  '--sp-4': '16px',
  '--sp-5': '24px',
  '--sp-6': '32px',
  '--sp-7': '48px',
  '--sp-8': '64px',
  '--sp-9': '96px',
  '--sp-10': '128px',
  // §4 hoeken
  '--r-sm': '8px',
  '--r-md': '16px',
  '--r-lg': '24px',
  '--r-arch': '999px 999px 24px 24px',
  '--r-pill': '999px',
  // §4 schaduwen
  '--sh-1': '0 1px 2px rgba(59,42,37,.06), 0 2px 8px rgba(59,42,37,.05)',
  '--sh-2': '0 8px 24px rgba(158,74,90,.12)',
  '--sh-3': '0 20px 48px rgba(59,42,37,.18)',
  // §8.1 beweging
  '--dur-xs': '120ms',
  '--dur-sm': '200ms',
  '--dur-md': '350ms',
  '--dur-lg': '500ms',
  '--dur-xl': '700ms',
  '--ease-out': 'cubic-bezier(0.22, 1, 0.36, 1)',
  '--ease-in-out': 'cubic-bezier(0.65, 0, 0.35, 1)',
  '--ease-spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  '--ease-in': 'cubic-bezier(0.4, 0, 1, 1)',
};

/** Typeschaal (§3): min/max in rem, moet met clamp() vloeien. */
const typeschaal: Record<string, { min: string; max: string }> = {
  '--fs-display': { min: '2.75rem', max: '4.5rem' },
  '--fs-h1': { min: '2.25rem', max: '3.25rem' },
  '--fs-h2': { min: '1.875rem', max: '2.5rem' },
  '--fs-h3': { min: '1.25rem', max: '1.5rem' },
  '--fs-lead': { min: '1.125rem', max: '1.375rem' },
  '--fs-body': { min: '1rem', max: '1.0625rem' },
  '--fs-label': { min: '0.75rem', max: '0.8125rem' },
};

const normaliseer = (w: string) => w.trim().toLowerCase().replace(/\s+/g, ' ');

async function tokenWaarde(page: Page, naam: string) {
  return page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n), naam);
}

async function stijl(page: Page, selector: string) {
  return page.locator(selector).first().evaluate((el) => {
    const s = getComputedStyle(el);
    return {
      fontFamily: s.fontFamily,
      fontSize: parseFloat(s.fontSize),
      fontWeight: s.fontWeight,
      color: s.color,
      backgroundColor: s.backgroundColor,
      textTransform: s.textTransform,
      letterSpacing: parseFloat(s.letterSpacing),
      maxWidth: s.maxWidth,
      paddingLeft: s.paddingLeft,
      paddingRight: s.paddingRight,
    };
  });
}

test.describe('S02 – design tokens en basisstijlen', () => {
  test('tokens.css bevat alle tokens uit design.md met exact dezelfde waarde', () => {
    const tokens = leesTokens();
    for (const [naam, verwacht] of Object.entries(verwachteTokens)) {
      expect(tokens[naam], `${naam} bestaat`).toBeDefined();
      expect(normaliseer(tokens[naam]), naam).toBe(normaliseer(verwacht));
    }
  });

  test('tokens zijn beschikbaar op de pagina (:root)', async ({ page }) => {
    await page.goto('/stijlgids');
    for (const naam of [...Object.keys(verwachteTokens), ...Object.keys(typeschaal)]) {
      expect((await tokenWaarde(page, naam)).trim(), naam).not.toBe('');
    }
  });

  test('typeschaal gebruikt clamp() met de min/max uit design.md', () => {
    const tokens = leesTokens();
    for (const [naam, { min, max }] of Object.entries(typeschaal)) {
      const waarde = tokens[naam];
      expect(waarde, `${naam} gebruikt clamp()`).toMatch(/^clamp\(/);
      expect(waarde.startsWith(`clamp(${min},`), `${naam} min = ${min}`).toBe(true);
      expect(waarde.endsWith(`, ${max})`), `${naam} max = ${max}`).toBe(true);
    }
    expect(tokens['--fs-small']).toBe('0.875rem');
    expect(tokens['--fs-script']).toBe('1.15em');
  });

  for (const pad of ['/', '/stijlgids']) {
    test(`body op ${pad}: achtergrond crème-blush, tekst chocolade, lettertype Jost`, async ({ page }) => {
      await page.goto(pad);
      const body = await stijl(page, 'body');
      expect(body.backgroundColor).toBe('rgb(251, 244, 241)');
      expect(body.color).toBe('rgb(59, 42, 37)');
      expect(body.fontFamily.split(',')[0].replace(/["']/g, '').trim()).toBe('Jost');
    });
  }

  test('h1, h2 en h3 gebruiken Cormorant Garamond', async ({ page }) => {
    await page.goto('/stijlgids');
    for (const kop of ['h1', 'h2', 'h3']) {
      const s = await stijl(page, kop);
      expect(s.fontFamily, kop).toMatch(/^"?Cormorant Garamond"?/);
    }
  });

  test('.script gebruikt Parisienne in framboos', async ({ page }) => {
    await page.goto('/stijlgids');
    const s = await stijl(page, '[data-testid="script-voorbeeld"]');
    expect(s.fontFamily).toMatch(/^"?Parisienne"?/);
    expect(s.color).toBe('rgb(158, 74, 90)');
  });

  test('label/eyebrow: hoofdletters, Jost 500, letter-spacing 0.18em', async ({ page }) => {
    await page.goto('/stijlgids');
    for (const selector of ['[data-testid="eyebrow-voorbeeld"]', 'p.label']) {
      const s = await stijl(page, selector);
      expect(s.textTransform).toBe('uppercase');
      expect(s.fontFamily.split(',')[0].replace(/["']/g, '').trim()).toBe('Jost');
      expect(s.fontWeight).toBe('500');
      expect(s.letterSpacing / s.fontSize).toBeCloseTo(0.18, 2);
    }
  });

  test('lettertypes: display=swap en enkel de gewichten uit §3', async ({ page }) => {
    await page.goto('/stijlgids');
    const hrefs = await page
      .locator('link[rel="stylesheet"][href*="fonts.googleapis.com"]')
      .evaluateAll((links) => links.map((l) => (l as HTMLLinkElement).href));
    expect(hrefs).toHaveLength(1);

    const url = new URL(hrefs[0]);
    expect(url.searchParams.get('display')).toBe('swap');
    expect(url.searchParams.getAll('family').sort()).toEqual(
      [
        'Cormorant Garamond:ital,wght@0,500;0,600;1,500',
        'Jost:wght@400;500',
        'Parisienne',
      ].sort(),
    );

    // Eigen (same-origin) @font-face-regels mogen geen andere gewichten introduceren.
    const eigenFontFaces = await page.evaluate(() => {
      const regels: { familie: string; gewicht: string; stijl: string }[] = [];
      for (const sheet of Array.from(document.styleSheets)) {
        let rules: CSSRuleList;
        try {
          rules = sheet.cssRules;
        } catch {
          continue; // cross-origin (Google Fonts) – gecontroleerd via de URL hierboven
        }
        for (const r of Array.from(rules)) {
          if (r instanceof CSSFontFaceRule) {
            regels.push({
              familie: r.style.getPropertyValue('font-family'),
              gewicht: r.style.getPropertyValue('font-weight'),
              stijl: r.style.getPropertyValue('font-style'),
            });
          }
        }
      }
      return regels;
    });
    const toegestaan = new Set([
      'cormorant garamond|500|normal',
      'cormorant garamond|600|normal',
      'cormorant garamond|500|italic',
      'parisienne|400|normal',
      'jost|400|normal',
      'jost|500|normal',
    ]);
    for (const f of eigenFontFaces) {
      const sleutel = `${f.familie.replace(/["']/g, '').toLowerCase()}|${f.gewicht || '400'}|${f.stijl || 'normal'}`;
      expect(toegestaan.has(sleutel), sleutel).toBe(true);
    }
  });

  test('container: max. 1200px, zijpadding 20px (mobiel) / 40px (vanaf 768px); smalle variant 720px', async ({
    page,
  }, testInfo) => {
    await page.goto('/stijlgids');
    const c = await stijl(page, '.container');
    expect(c.maxWidth).toBe('1200px');
    const verwachtePadding = testInfo.project.name === 'mobiel' ? '20px' : '40px';
    expect(c.paddingLeft).toBe(verwachtePadding);
    expect(c.paddingRight).toBe(verwachtePadding);

    const smal = await stijl(page, '.container--narrow');
    expect(smal.maxWidth).toBe('720px');

    // Grens van 768px expliciet controleren.
    await page.setViewportSize({ width: 767, height: 800 });
    expect((await stijl(page, '.container')).paddingLeft).toBe('20px');
    await page.setViewportSize({ width: 768, height: 800 });
    expect((await stijl(page, '.container')).paddingLeft).toBe('40px');
  });

  test('lopende tekst in een tekstcontainer heeft max-width 65ch', async ({ page }) => {
    await page.goto('/stijlgids');
    const p = page.locator('[data-testid="lopende-tekst"]');
    const { maxWidth, chInPx } = await p.evaluate((el) => {
      const meet = document.createElement('span');
      meet.style.cssText = 'position:absolute;visibility:hidden;width:65ch';
      el.appendChild(meet);
      const chInPx = meet.getBoundingClientRect().width;
      meet.remove();
      return { maxWidth: parseFloat(getComputedStyle(el).maxWidth), chInPx };
    });
    expect(maxWidth).toBeCloseTo(chInPx, 0);
  });

  test('/stijlgids toont kleuren, koppen, labels en tekstgroottes, heeft noindex en staat niet in de navigatie', async ({
    page,
  }) => {
    const res = await page.goto('/stijlgids');
    expect(res?.status()).toBe(200);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator('.sg-kleur')).toHaveCount(Object.keys(verwachteTokens).filter((t) => t.startsWith('--c-')).length);
    for (const tekst of ['Kleuren', 'Typografie', 'Spacing, hoeken en schaduwen']) {
      await expect(page.getByRole('heading', { name: tekst })).toBeVisible();
    }
    for (const token of ['--fs-display', '--fs-h1', '--fs-h2', '--fs-h3', '--fs-lead', '--fs-body', '--fs-small', '--fs-label']) {
      await expect(page.locator('code', { hasText: new RegExp(`^${token}$`) })).toHaveCount(1);
    }

    // Niet gelinkt vanaf de homepage.
    await page.goto('/');
    await expect(page.locator('a[href*="stijlgids"]')).toHaveCount(0);
  });

  test('hero-titel is ca. 44px op 375px en ca. 72px op 1280px', async ({ page }, testInfo) => {
    await page.goto('/stijlgids');
    const { fontSize } = await stijl(page, '[data-testid="hero-titel"]');
    const verwacht = testInfo.project.name === 'mobiel' ? 44 : 72;
    expect(Math.abs(fontSize - verwacht)).toBeLessThanOrEqual(1);
  });
});
