// @ts-check
import { defineConfig } from 'astro/config';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // S44: nodig voor canonical-links, Open Graph en de sitemap.
  // Domeinnaam nog onbekend: VOORBEELD – vervangen door het echte domein
  // (of instellen via de omgevingsvariabele SITE_URL bij het bouwen).
  site: process.env.SITE_URL ?? 'https://www.demi-taarten.be',
  output: 'static',
});
