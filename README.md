# Demi-taarten

Website voor Demi-taarten: huisgemaakte cakes, brookies en desserts op bestelling.
Gebouwd met [Astro](https://astro.build) (statische site, gewone CSS) en getest met [Playwright](https://playwright.dev).

## Vereisten
- Node.js 22 of nieuwer
- npm 10 of nieuwer

## Installeren
```bash
npm install
npx playwright install chromium   # eenmalig: browser voor de tests
```

## Lokaal starten
```bash
npm run dev
```
De site draait dan op <http://localhost:4321>. Wijzigingen zie je meteen in de browser.

## Bouwen
```bash
npm run build     # statische site in de map dist/
npm run preview   # bekijk de gebouwde site lokaal
```

## Testen
```bash
npm test
```
Playwright bouwt de site en start zelf een server (`webServer` in `playwright.config.ts`).
Elke test draait twee keer: in het project **mobiel** (375×812) en **desktop** (1280×800).
Het testrapport openen: `npx playwright show-report`.

Tests staan in `tests/`, met het story-ID in de bestandsnaam (bv. `S01-rooktest.spec.ts`).

## Projectstructuur
```
docs/            design en user stories
public/          statische bestanden (favicon, …)
src/pages/       pagina's (elke .astro = een route)
src/layouts/     paginasjablonen
tests/           Playwright-tests
```
