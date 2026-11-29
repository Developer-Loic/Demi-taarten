/**
 * Maakt de PNG-favicons en de standaard deel-afbeelding (S44) met de
 * Playwright-browser (geen server nodig). Opnieuw draaien:
 * `node scripts/maak-afbeeldingen.mjs` (na `node scripts/maak-logo.mjs`).
 *
 * - public/favicon-32.png        32×32
 * - public/apple-touch-icon.png  180×180 (volle vlak, iOS rondt zelf af)
 * - public/og-afbeelding.jpg     1200×630 (Open Graph / Twitter)
 */
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const pad = (p) => fileURLToPath(new URL(p, import.meta.url));
const favicon = readFileSync(pad('../public/favicon.svg'), 'utf8');
const { LOGO_NAAM, LOGO_ONDER } = await import(pathToFileURL(pad('../src/data/logo-paden.ts')).href).catch(async () => {
  // .ts kan niet rechtstreeks geïmporteerd worden: lees de JSON-blokken uit het bestand
  const tekst = readFileSync(pad('../src/data/logo-paden.ts'), 'utf8');
  const blok = (naam) => JSON.parse(tekst.split(`export const ${naam} = `)[1].split(' as const')[0]);
  return { LOGO_NAAM: blok('LOGO_NAAM'), LOGO_ONDER: blok('LOGO_ONDER') };
});
const foto = readFileSync(pad('../src/assets/home/hero-sfeerfoto.jpg')).toString('base64');
const font = (bestand) =>
  `data:font/woff2;base64,${readFileSync(pad(`../node_modules/@fontsource/${bestand}`)).toString('base64')}`;

const browser = await chromium.launch();

async function png(grootte, bestand, vol) {
  const page = await browser.newPage({ viewport: { width: grootte, height: grootte } });
  const svg = vol
    ? favicon.replace('<circle cx="32" cy="32" r="32"', '<rect width="64" height="64"')
    : favicon;
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}svg{display:block;width:${grootte}px;height:${grootte}px}</style>${svg}`,
  );
  await page.screenshot({ path: pad(`../public/${bestand}`), omitBackground: !vol });
  await page.close();
}

await png(32, 'favicon-32.png', false);
await png(180, 'apple-touch-icon.png', true);

// Deel-afbeelding: links poederroze vlak met het logo en de slagzin, rechts de sfeerfoto in boogvorm.
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
const logoSvg = (data, grootte) =>
  `<svg viewBox="0 ${-data.baseline} ${data.breedte} 1" style="height:${grootte}px;width:${data.breedte * grootte}px;display:block;overflow:visible"><path d="${data.d}"/></svg>`;
await page.setContent(`<!doctype html><html><head><style>
  @font-face { font-family: Cormorant; font-style: italic; font-weight: 500;
    src: url('${font('cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2')}') format('woff2'); }
  html, body { margin: 0; width: 1200px; height: 630px; }
  body { display: grid; grid-template-columns: 600px 600px; background: #F3E1DA; overflow: hidden; }
  .tekst { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; }
  .naam { color: #9E4A5A; fill: currentColor; }
  .onder { color: #3B2A25; fill: currentColor; display: flex; align-items: center; gap: 16px; }
  .onder::before, .onder::after { content: ''; width: 48px; height: 2px; background: #C8957E; }
  .slagzin { margin: 18px 0 0; font: italic 500 40px/1.2 Cormorant, serif; color: #3B2A25; }
  .foto { position: relative; display: flex; align-items: flex-end; justify-content: center; }
  .foto img { width: 480px; height: 580px; object-fit: cover; border-radius: 999px 999px 24px 24px; }
  .band { position: absolute; left: 0; right: 0; bottom: 0; height: 26px; background: #1F3D36; }
</style></head><body>
  <div class="tekst">
    <div class="naam">${logoSvg(LOGO_NAAM, 190)}</div>
    <div class="onder">${logoSvg(LOGO_ONDER, 20)}</div>
    <p class="slagzin">Op bestelling, met liefde gebakken</p>
  </div>
  <div class="foto"><img src="data:image/jpeg;base64,${foto}" alt=""></div>
</body></html>`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: pad('../public/og-afbeelding.jpg'), type: 'jpeg', quality: 85 });
await browser.close();
console.log('klaar');
