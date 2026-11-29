import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { site } from '../src/config/site';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// De h1 is de echte paginatitel (Home S14, Aanbod S17, Galerij S19, Winkelmandje S21 – leeg mandje,
// Over mij S26, Contact S27).
const paginas = [
  { pad: '/', naam: 'Elk feest verdient iets zoets' },
  { pad: '/aanbod', naam: 'Onze lekkernijen' },
  { pad: '/galerij', naam: 'Een greep uit mijn werk' },
  { pad: '/winkelmandje', naam: 'Je mandje is nog leeg' },
  { pad: '/bestellen', naam: 'Bestellen' },
  { pad: '/over-mij', naam: 'Hallo, ik ben Demi' },
  { pad: '/contact', naam: 'Heb je een vraag?' },
];

test.describe('S04 – basislayout, paginaroutes en aankondigingsbalk', () => {
  test('gedeelde layout: lang nl-BE, titel, viewport-meta en globale stijlen', async ({ page }) => {
    await page.goto('/aanbod');
    await expect(page.locator('html')).toHaveAttribute('lang', 'nl-BE');
    await expect(page).toHaveTitle(/Aanbod/);
    await expect(page.locator('meta[name="viewport"]')).toHaveAttribute('content', /width=device-width/);
    const achtergrond = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(achtergrond).toBe('rgb(251, 244, 241)');
  });

  for (const { pad, naam } of paginas) {
    test(`route ${pad} geeft 200, gebruikt de layout en heeft h1 "${naam}"`, async ({ page }) => {
      const res = await page.goto(pad);
      expect(res!.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveText(naam);
      await expect(page.locator('main#inhoud h1')).toHaveCount(1);
      await expect(page.getByTestId('aankondigingsbalk')).toHaveCount(1);
      await expect(page.locator('footer.site-footer')).toHaveCount(1);
    });
  }

  test('elke pagina heeft een eigen <title>', async ({ page }) => {
    const titels = new Set<string>();
    for (const { pad } of paginas) {
      await page.goto(pad);
      titels.add(await page.title());
    }
    expect(titels.size).toBe(paginas.length);
  });

  test('volgorde: skiplink → aankondigingsbalk → header → main#inhoud → footer', async ({ page }) => {
    await page.goto('/');
    const volgorde = await page.evaluate(() => {
      const els = [
        document.querySelector('a.skiplink'),
        document.querySelector('[data-testid="aankondigingsbalk"]'),
        document.querySelector('header.site-header'),
        document.querySelector('main#inhoud'),
        document.querySelector('footer.site-footer'),
      ];
      if (els.some((e) => !e)) return false;
      return els.every(
        (el, i) => i === 0 || !!(els[i - 1]!.compareDocumentPosition(el!) & Node.DOCUMENT_POSITION_FOLLOWING),
      );
    });
    expect(volgorde).toBe(true);
    // Skiplink is het eerste focusbare element in de body.
    const eerste = await page.evaluate(() => document.body.querySelector('a, button')?.className);
    expect(eerste).toContain('skiplink');
  });

  test('eerste Tab toont skiplink "Naar de inhoud"; Enter springt naar <main>', async ({ page }) => {
    await page.goto('/contact');
    const skiplink = page.getByRole('link', { name: 'Naar de inhoud' });
    // Niet zichtbaar in beeld zonder focus.
    const voor = await skiplink.boundingBox();
    expect(voor!.y + voor!.height).toBeLessThanOrEqual(0);

    await page.keyboard.press('Tab');
    await expect(skiplink).toBeFocused();
    const na = await skiplink.boundingBox();
    expect(na!.y).toBeGreaterThanOrEqual(0);
    expect(na!.height).toBeGreaterThan(20);

    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#inhoud$/);
    await expect(page.locator('main#inhoud')).toBeFocused();
  });

  test('aankondigingsbalk: volle breedte, groen, 36px, crème label-tekst, gecentreerd, hartje aria-hidden', async ({
    page,
  }, testInfo) => {
    await page.goto('/');
    const balk = page.getByTestId('aankondigingsbalk');
    const box = await balk.boundingBox();
    const breedte = page.viewportSize()!.width;
    expect(box!.x).toBe(0);
    expect(box!.width).toBe(breedte);
    if (testInfo.project.name === 'desktop') expect(box!.height).toBe(36);
    else expect(box!.height).toBeGreaterThanOrEqual(36);

    const s = await balk.evaluate((el) => {
      const b = getComputedStyle(el);
      const tekst = getComputedStyle(el.querySelector('p')!);
      return {
        bg: b.backgroundColor,
        kleur: tekst.color,
        textAlign: b.textAlign,
        justify: b.justifyContent,
        transform: tekst.textTransform,
        fontWeight: tekst.fontWeight,
        letterSpacing: parseFloat(tekst.letterSpacing) / parseFloat(tekst.fontSize),
        font: tekst.fontFamily,
      };
    });
    expect(s.bg).toBe('rgb(31, 61, 54)');
    expect(s.kleur).toBe('rgb(251, 244, 241)');
    expect(s.textAlign).toBe('center');
    expect(s.justify).toBe('center');
    expect(s.transform).toBe('uppercase');
    expect(s.fontWeight).toBe('500');
    expect(s.letterSpacing).toBeCloseTo(0.18, 2);
    expect(s.font).toMatch(/^"?Jost/);

    const hart = balk.locator('svg');
    await expect(hart).toHaveAttribute('aria-hidden', 'true');
    expect(await hart.evaluate((el) => getComputedStyle(el).color)).toBe('rgb(227, 169, 176)');

    // Gecentreerd: tekstblok staat in het midden van de balk.
    const tekstBox = await balk.locator('p').boundingBox();
    const midden = tekstBox!.x + tekstBox!.width / 2;
    expect(Math.abs(midden - breedte / 2)).toBeLessThanOrEqual(2);
  });

  test('balktekst komt uit de site-instellingen: "BESTEL MINSTENS 3 DAGEN OP VOORHAND"', async ({ page }) => {
    await page.goto('/');
    const balk = page.getByTestId('aankondigingsbalk');
    await expect(balk).toContainText(site.aankondiging);
    expect((await balk.innerText()).trim()).toBe('BESTEL MINSTENS 3 DAGEN OP VOORHAND');
  });

  test('aankondigingstekst haalt het aantal dagen uit minBestelTermijnDagen (geen vaste "3")', () => {
    expect(site.aankondiging).toBe(`Bestel minstens ${site.minBestelTermijnDagen} dagen op voorhand`);
    const bron = readFileSync(path.join(root, 'src', 'config', 'site.ts'), 'utf8');
    const regel = bron.split('\n').find((r) => /^\s*aankondiging\s*:/.test(r));
    expect(regel, 'regel met aankondiging bestaat').toBeTruthy();
    expect(regel).toContain('${minBestelTermijnDagen}');
    expect(regel).not.toMatch(/\d+\s*dag/);
  });

  test('logo-component: header-, footer- en op-groen-variant', async ({ page }) => {
    await page.goto('/stijlgids');
    for (const variant of ['header', 'footer', 'op-groen']) {
      const logo = page.locator(`[data-testid="logo-varianten"] [data-logo="${variant}"], .sg-sectie--groen [data-logo="${variant}"]`).first();
      await expect(logo, variant).toBeVisible();
      const s = await logo.evaluate((el) => {
        const naam = getComputedStyle(el.querySelector('.logo__naam')!);
        const onder = getComputedStyle(el.querySelector('.logo__onder')!);
        return {
          tekstNaam: el.querySelector('.logo__naam')!.textContent,
          naamFont: naam.fontFamily,
          naamKleur: naam.color,
          onderFont: onder.fontFamily,
          onderTransform: onder.textTransform,
          onderKleur: onder.color,
          strik: !!el.querySelector('svg.logo__strik'), // S44: het logo zelf is ook een SVG
        };
      });
      expect(s.tekstNaam).toBe('Demi');
      expect(s.naamFont).toMatch(/^"?Parisienne/);
      expect(s.onderFont).toMatch(/^"?Jost/);
      expect(s.onderTransform).toBe('uppercase');
      await expect(logo.locator('.logo__onder')).toHaveText(/taarten & desserts/i);
      if (variant === 'op-groen') {
        expect(s.naamKleur).toBe('rgb(227, 169, 176)');
        expect(s.onderKleur).toBe('rgb(251, 244, 241)');
      } else {
        expect(s.naamKleur).toBe('rgb(158, 74, 90)');
        expect(s.onderKleur).toBe('rgb(59, 42, 37)');
      }
      expect(s.strik, `${variant}: strikje enkel in footer-versie`).toBe(variant === 'footer');
    }
  });

  test('geen horizontale scroll; balktekst op één regel of netjes overlopend', async ({ page }) => {
    for (const { pad } of paginas) {
      await page.goto(pad);
      const { scrollWidth, breedte } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        breedte: window.innerWidth,
      }));
      expect(scrollWidth, pad).toBeLessThanOrEqual(breedte);
    }
    const tekst = page.getByTestId('aankondigingsbalk').locator('p');
    const box = await tekst.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  });
});
