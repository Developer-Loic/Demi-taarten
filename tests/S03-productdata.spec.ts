import { test, expect } from '@playwright/test';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';
import { z } from 'astro/zod';
import { ALLERGENEN, ALLERGEEN_SLEUTELS } from '../src/data/allergenen';
import { CATEGORIEEN, maakProductSchema } from '../src/data/product-schema';
import { site } from '../src/config/site';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataBestand = path.join(root, 'src', 'data', 'producten.yaml');
const ruweProducten = parseYaml(readFileSync(dataBestand, 'utf8')) as Record<string, unknown>[];

// In tests is `foto` een gewoon pad (in Astro de image()-helper).
const schema = maakProductSchema(z.string());
const producten = ruweProducten.map((p) => schema.parse(p));

const geldigProduct = () => structuredClone(ruweProducten[0]);

test.describe('S03 – productdata en site-instellingen', () => {
  test('de 14 EU-allergenen staan in vaste volgorde met Nederlandse naam', () => {
    expect(ALLERGENEN.map((a) => a.sleutel)).toEqual([
      'gluten',
      'schaaldieren',
      'eieren',
      'vis',
      'pindas',
      'soja',
      'melk',
      'noten',
      'selderij',
      'mosterd',
      'sesamzaad',
      'sulfiet',
      'lupine',
      'weekdieren',
    ]);
    expect(ALLERGENEN.map((a) => a.naam)).toEqual([
      'Gluten',
      'Schaaldieren',
      'Eieren',
      'Vis',
      "Pinda's",
      'Soja',
      'Melk',
      'Noten',
      'Selderij',
      'Mosterd',
      'Sesamzaad',
      'Sulfiet',
      'Lupine',
      'Weekdieren',
    ]);
  });

  test('het schema bevat alle verplichte velden en categorieën', () => {
    expect([...CATEGORIEEN]).toEqual(['cakes', 'brookies', 'cupcakes', 'taarten', 'overige']);
    const velden = Object.keys(schema.parse(geldigProduct()));
    for (const veld of [
      'naam',
      'slug',
      'categorie',
      'beschrijving',
      'prijsVanaf',
      'porties',
      'foto',
      'fotoAlt',
      'labels',
      'favoriet',
      'ingredienten',
      'allergenen',
      'sporen',
    ]) {
      expect(velden, veld).toContain(veld);
    }
  });

  test('ingrediënten kunnen als allergeen aangeduid worden', () => {
    const p = schema.parse({
      ...geldigProduct(),
      ingredienten: ['suiker', { naam: 'bloem (tarwe)', allergeen: 'gluten' }],
      allergenen: ['gluten'],
      sporen: [],
    });
    expect(p.ingredienten[0]).toEqual({ naam: 'suiker' });
    expect(p.ingredienten[1]).toEqual({ naam: 'bloem (tarwe)', allergeen: 'gluten' });
  });

  test('ongeldige categorie geeft een duidelijke foutmelding', () => {
    const res = schema.safeParse({ ...geldigProduct(), categorie: 'koekjes' });
    expect(res.success).toBe(false);
    const melding = res.error!.issues.map((i) => i.message).join('\n');
    expect(melding).toContain('Ongeldige categorie "koekjes"');
    expect(melding).toContain('cakes, brookies, cupcakes, taarten, overige');
  });

  test('onbekend allergeen (in allergenen, sporen of ingrediënt) geeft een duidelijke foutmelding', () => {
    for (const fout of [
      { allergenen: ['gluten', 'kokos'] },
      { sporen: ['kokos'] },
      { ingredienten: [{ naam: 'kokos', allergeen: 'kokos' }] },
    ]) {
      const res = schema.safeParse({ ...geldigProduct(), ...fout });
      expect(res.success, JSON.stringify(fout)).toBe(false);
      const melding = res.error!.issues.map((i) => i.message).join('\n');
      expect(melding).toContain('Onbekend allergeen "kokos"');
      expect(melding).toContain(ALLERGEEN_SLEUTELS.join(', '));
    }
  });

  test('minstens 8 voorbeeldproducten met alle categorieën, ≥4 favorieten, vegan, glutenvrij en sporen', () => {
    expect(producten.length).toBeGreaterThanOrEqual(8);
    for (const c of CATEGORIEEN) {
      expect(producten.some((p) => p.categorie === c), `categorie ${c}`).toBe(true);
    }
    expect(producten.filter((p) => p.favoriet).length).toBeGreaterThanOrEqual(4);
    expect(producten.some((p) => p.labels.includes('vegan'))).toBe(true);
    expect(producten.some((p) => p.labels.includes('glutenvrij'))).toBe(true);
    expect(producten.some((p) => p.sporen.length > 0)).toBe(true);
    // slugs uniek
    expect(new Set(producten.map((p) => p.slug)).size).toBe(producten.length);
  });

  test('elk product heeft een tijdelijke foto in 4:5 en een beschrijvende fotoAlt', () => {
    for (const p of producten) {
      const fotoPad = path.resolve(path.dirname(dataBestand), p.foto as string);
      expect(existsSync(fotoPad), `${p.slug}: foto bestaat`).toBe(true);
      const svg = readFileSync(fotoPad, 'utf8');
      const breedte = Number(svg.match(/\bwidth="(\d+)"/)?.[1]);
      const hoogte = Number(svg.match(/\bheight="(\d+)"/)?.[1]);
      expect(breedte / hoogte, `${p.slug}: verhouding 4:5`).toBeCloseTo(4 / 5, 3);
      expect(p.fotoAlt.split(/\s+/).length, `${p.slug}: fotoAlt is beschrijvend`).toBeGreaterThanOrEqual(4);
    }
  });

  test('site-instellingen bevatten alle vaste gegevens', () => {
    expect(site.minBestelTermijnDagen).toBe(3);
    expect(site.instagram.naam).toBe('@demi.taarten');
    expect(site.instagram.url).toMatch(/^https:\/\/(www\.)?instagram\.com\//);
    expect(site.contact.email).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]+$/);
    expect(site.contact.telefoon).toBeTruthy();
    expect(site.contact.regio).toBeTruthy();
    expect(site.contact.afhaaladres).toBeTruthy();
    expect(site.afhaalmomenten.length).toBeGreaterThan(0);
    expect(site.aankondiging).toBeTruthy();
    expect(site.formulierEindpunt).toBe(''); // leeg = mailto
  });

  test('voorbeelddata en placeholder-contactgegevens zijn herkenbaar als voorbeeld', () => {
    expect(site.contact.email).toBe('voorbeeld@demi-taarten.be');
    const siteBron = readFileSync(path.join(root, 'src', 'config', 'site.ts'), 'utf8');
    expect(siteBron).toContain('// VOORBEELD – vervangen');
    expect(readFileSync(dataBestand, 'utf8')).toContain('VOORBEELD – vervangen');
  });

  test('de stijlgids vraagt alle producten op (≥ 8) en toont ze leesbaar', async ({ page }) => {
    await page.goto('/stijlgids');
    const lijst = page.getByTestId('product-lijst');
    const items = lijst.locator('> li');
    await expect(items).toHaveCount(producten.length);
    expect(await items.count()).toBeGreaterThanOrEqual(8);

    // Elk product toont naam en een foto met alt-tekst.
    for (const p of producten) {
      const item = lijst.locator(`li[data-slug="${p.slug}"]`);
      await expect(item.getByRole('heading', { name: p.naam })).toBeVisible();
      await expect(item.locator('img')).toHaveAttribute('alt', p.fotoAlt);
    }

    // Site-instellingen staan erbij.
    await expect(page.getByTestId('site-instellingen')).toContainText('@demi.taarten');

    // Leesbaar: geen horizontale scroll en items passen in de viewport.
    const overloop = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overloop).toBeLessThanOrEqual(0);
    const breedte = page.viewportSize()!.width;
    const box = await items.first().boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(breedte);
  });
});
