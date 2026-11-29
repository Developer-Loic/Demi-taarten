/**
 * Zet de tekst van het logo om naar SVG-paden (S44, design.md §5), zodat het
 * logo niet afhangt van het laden van een lettertype. Schrijft
 * src/data/logo-paden.ts en public/favicon.svg ("D" in Parisienne, crème op
 * een framboos cirkel). Opnieuw draaien: `node scripts/maak-logo.mjs`
 * (daarna `node scripts/maak-afbeeldingen.mjs` voor de PNG's).
 *
 * Per tekst: het pad (in em, baseline op y=0), de breedte in em en de
 * plaats van de baseline binnen een regel met line-height 1 (zoals in de
 * oorspronkelijke tekstversie), zodat het SVG even groot is als de tekst.
 */
import opentype from 'opentype.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const pad = (p) => fileURLToPath(new URL(p, import.meta.url));
const laad = (bestand) => {
  const buf = readFileSync(pad(`../node_modules/@fontsource/${bestand}`));
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
};

const parisienne = laad('parisienne/files/parisienne-latin-400-normal.woff');
const jost = laad('jost/files/jost-latin-500-normal.woff');

const r = (n) => Math.round(n * 10000) / 10000;

/** Tekst → pad in em-eenheden (fontgrootte 1), met optionele letter-spacing (em). */
function tekstPad(font, tekst, letterafstand = 0) {
  const upm = font.unitsPerEm;
  let x = 0;
  const delen = [];
  const glyphs = font.stringToGlyphs(tekst);
  glyphs.forEach((g, i) => {
    const p = g.getPath(x, 0, 1);
    delen.push(p.toPathData(4));
    x += g.advanceWidth / upm;
    if (i < glyphs.length - 1) {
      x += font.getKerningValue(g, glyphs[i + 1]) / upm;
      x += letterafstand;
    }
  });
  const asc = font.tables.hhea.ascender / upm;
  const desc = -font.tables.hhea.descender / upm;
  // line-height 1: de inhoud (asc + desc) staat gecentreerd in een vak van 1em
  const baseline = (1 - (asc + desc)) / 2 + asc;
  return { d: delen.join(''), breedte: r(x), baseline: r(baseline) };
}

const naam = tekstPad(parisienne, 'Demi');
const onder = tekstPad(jost, 'TAARTEN & DESSERTS', 0.3);
const favicon = tekstPad(parisienne, 'D');
const fb = parisienne.charToGlyph('D').getBoundingBox();
favicon.box = [fb.x1, fb.y1, fb.x2, fb.y2].map((v) => r(v / parisienne.unitsPerEm));

const uit = `// Gegenereerd door scripts/maak-logo.mjs – niet met de hand aanpassen.
// Paden in em (fontgrootte 1), baseline op y = 0.

/** "Demi" in Parisienne */
export const LOGO_NAAM = ${JSON.stringify(naam, null, 2)} as const;

/** "TAARTEN & DESSERTS" in Jost 500, letter-spacing 0.3em */
export const LOGO_ONDER = ${JSON.stringify(onder, null, 2)} as const;

/** "D" in Parisienne (favicon), met de omhullende [x1, y1, x2, y2] */
export const FAVICON_D = ${JSON.stringify(favicon, null, 2)} as const;
`;
writeFileSync(pad('../src/data/logo-paden.ts'), uit);

// Favicon: de "D" gecentreerd in een cirkel van 64×64
const [x1, y1, x2, y2] = favicon.box; // y omhoog (fonteenheden)
const schaal = 44;
const cx = (x1 + x2) / 2;
const cy = -(y1 + y2) / 2; // in SVG-coördinaten (y omlaag)
const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <title>Demi-taarten</title>
  <circle cx="32" cy="32" r="32" fill="#9E4A5A"/>
  <path fill="#FBF4F1" transform="translate(32 32) scale(${schaal}) translate(${r(-cx)} ${r(-cy)})" d="${favicon.d}"/>
</svg>
`;
writeFileSync(pad('../public/favicon.svg'), faviconSvg);
console.log('naam', naam.breedte, naam.baseline, '| onder', onder.breedte, onder.baseline, '| D', favicon.box);
