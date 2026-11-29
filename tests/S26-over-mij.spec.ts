import { test, expect, type Locator } from '@playwright/test';
import { readFileSync } from 'node:fs';

const box = async (l: Locator) => (await l.boundingBox())!;
const geenHorizontaleScroll = (page: import('@playwright/test').Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

test.describe('S26 – Over mij', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/over-mij');
  });

  test('hero: portret in boogvorm, eyebrow, h1 met accent, cursieve lead, alinea\'s en handtekening', async ({ page }) => {
    const hero = page.locator('[data-om-hero]');
    const kader = hero.locator('.om-hero__foto');
    expect(await kader.evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).toBe('999px');
    expect(await kader.evaluate((el) => getComputedStyle(el).borderBottomLeftRadius)).toBe('24px');
    const foto = kader.locator('img');
    expect((await foto.getAttribute('alt'))!.length).toBeGreaterThan(10);
    await expect(foto).toBeVisible();

    await expect(hero.locator('.eyebrow')).toHaveText('Over mij');
    expect(await hero.locator('.eyebrow').innerText()).toBe('OVER MIJ');
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toHaveText('Hallo, ik ben Demi');
    await expect(h1.locator('.script')).toHaveText('Demi');

    const lead = hero.locator('.lead');
    const s = await lead.evaluate((el) => getComputedStyle(el));
    expect(s.fontStyle).toBe('italic');
    expect(s.fontFamily).toContain('Cormorant');

    const alineas = hero.locator('.om-hero__tekst > p:not(.lead):not(.om-hero__handtekening):not(.eyebrow)');
    expect(await alineas.count()).toBeGreaterThanOrEqual(2);
    expect(await alineas.count()).toBeLessThanOrEqual(3);

    const hand = hero.locator('[data-handtekening]');
    await expect(hand).toHaveText('Demi');
    const h = await hand.evaluate((el) => getComputedStyle(el));
    expect(h.fontFamily).toContain('Parisienne');
    expect(h.color).toBe('rgb(158, 74, 90)');
  });

  test('strikje-scheider en daarna "Mijn verhaal" met tekst en foto van de werkplek', async ({ page }) => {
    const volgorde = await page.locator('main > *').evaluateAll((els) =>
      els.map((e) => (e.matches('[data-ornament="strik"]') ? 'strik' : [...e.attributes].find((a) => a.name.startsWith('data-om'))?.name ?? e.tagName)),
    );
    expect(volgorde.slice(0, 3)).toEqual(['data-om-hero', 'strik', 'data-om-verhaal']);
    const verhaal = page.locator('[data-om-verhaal]');
    const titel = verhaal.getByRole('heading', { level: 2 });
    await expect(titel).toHaveText('Mijn verhaal');
    await expect(titel.locator('.script')).toHaveText('verhaal');
    expect(await verhaal.locator('p').count()).toBeGreaterThanOrEqual(2);
    await expect(verhaal.locator('img')).toHaveAttribute('alt', /werkplek/i);
  });

  test('poederroze sectie met 3 glas-kaarten: Huisgemaakt, Verse ingrediënten, Persoonlijk', async ({ page }) => {
    const s = page.locator('[data-om-waarden]');
    await expect(s).toHaveCSS('background-color', 'rgb(243, 225, 218)');
    const kaarten = s.locator('[data-waarde]');
    await expect(kaarten).toHaveCount(3);
    await expect(kaarten.getByRole('heading', { level: 3 })).toHaveText(['Huisgemaakt', 'Verse ingrediënten', 'Persoonlijk']);
    for (const k of await kaarten.all()) {
      await expect(k).toHaveClass(/glass/);
      expect((await k.locator('p').innerText()).length).toBeGreaterThan(20);
    }
  });

  test('fotostrook met 4 foto\'s, elk met alt en loading="lazy"', async ({ page }) => {
    const fotos = page.locator('[data-om-fotostrook] img');
    await expect(fotos).toHaveCount(4);
    for (const f of await fotos.all()) {
      await expect(f).toHaveAttribute('loading', 'lazy');
      expect((await f.getAttribute('alt'))!.length).toBeGreaterThan(10);
    }
  });

  test('CTA-band "Zin in iets zoets?" met knop naar /aanbod, daarna de footer', async ({ page }) => {
    const band = page.locator('main [data-cta-band]');
    await expect(band.getByRole('heading', { level: 2 })).toHaveText('Zin in iets zoets?');
    await expect(band.locator('.band__accent')).toHaveText('zoets');
    await expect(band.getByRole('link', { name: 'Bekijk het aanbod' })).toHaveAttribute('href', '/aanbod');
    const laatste = await page.locator('main > *').last().getAttribute('data-cta-band');
    expect(laatste).not.toBeNull();
    await expect(page.locator('footer.site-footer')).toBeVisible();
  });

  test('alle tekst staat in één bewerkbaar bestand, als VOORBEELD gemarkeerd, in de ik-vorm', async ({ page }) => {
    const bron = readFileSync('src/data/over-mij.ts', 'utf-8');
    expect(bron).toContain('VOORBEELD');
    const pagina = readFileSync('src/pages/over-mij.astro', 'utf-8');
    expect(pagina).toContain("from '../data/over-mij'");
    // Elke alinea op de pagina komt uit dat bestand.
    const alineas = await page
      .locator('[data-om-hero] .om-hero__tekst > p, [data-om-verhaal] p, [data-waarde] p')
      .allInnerTexts();
    expect(alineas.length).toBeGreaterThanOrEqual(8);
    for (const a of alineas) expect(bron, a).toContain(a.trim());
    expect(alineas.join(' ')).toMatch(/\b(ik|mijn|me)\b/i);
  });

  test('indeling: desktop portret links/tekst rechts, verhaal 2, waarden 3, strook 4 kolommen; mobiel gestapeld en scroll-snap', async ({ page }, info) => {
    const foto = await box(page.locator('.om-hero__foto'));
    const tekst = await box(page.locator('.om-hero__tekst'));
    const waarden = page.locator('[data-waarde]');
    const strook = page.locator('[data-om-fotostrook] li');
    const w = await Promise.all((await waarden.all()).map(box));
    const st = await Promise.all((await strook.all()).map(box));
    const breedte = page.viewportSize()!.width;

    if (info.project.name === 'desktop') {
      expect(tekst.x).toBeGreaterThan(foto.x + foto.width);
      const vt = await box(page.locator('.om-verhaal__tekst'));
      const vf = await box(page.locator('.om-verhaal__foto'));
      expect(vf.x).toBeGreaterThan(vt.x + vt.width);
      expect(new Set(w.map((b) => Math.round(b.y))).size).toBe(1);
      expect(new Set(st.map((b) => Math.round(b.y))).size).toBe(1);
      for (const b of st) expect(b.x + b.width).toBeLessThanOrEqual(breedte);
    } else {
      expect(tekst.y).toBeGreaterThan(foto.y + foto.height - 1);
      expect(foto.width / breedte).toBeGreaterThan(0.75);
      expect(foto.width / breedte).toBeLessThan(0.85);
      expect(Math.abs(foto.x + foto.width / 2 - breedte / 2)).toBeLessThan(2);
      expect(w[1].y).toBeGreaterThan(w[0].y + w[0].height - 1);
      const lijst = page.locator('.om-strook__lijst');
      expect(await lijst.evaluate((el) => getComputedStyle(el).scrollSnapType)).toContain('x');
      expect(await lijst.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
      expect(new Set(st.map((b) => Math.round(b.y))).size).toBe(1);
    }
    expect(await geenHorizontaleScroll(page)).toBeLessThanOrEqual(0);
  });
});
