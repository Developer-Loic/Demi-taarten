# S01 – Astro-project en Playwright opzetten
Status: Klaar
Prioriteit: Must

**Als** eigenaar **wil ik** een werkend Astro-project met automatische tests **zodat** elke volgende story gebouwd en gecontroleerd kan worden.

## Acceptatiecriteria
- [ ] Gegeven een verse checkout, wanneer ik `npm install` en `npm run dev` uitvoer, dan start de site lokaal zonder fouten en toont `/` een pagina.
- [ ] Gegeven het project, wanneer ik `npm run build` uitvoer, dan wordt een statische site gebouwd in `dist/` zonder fouten of waarschuwingen over ontbrekende bestanden.
- [ ] Gegeven het project, wanneer ik `npm test` uitvoer, dan start Playwright de site zelf (via `webServer`) en draait minstens één rooktest die controleert dat `/` laadt met status 200.
- [ ] Playwright heeft twee projecten: **mobiel** (viewport 375×812) en **desktop** (viewport 1280×800); elke test draait in beide.
- [ ] De map `tests/` bevat de rooktest; `README.md` in de projectroot beschrijft in het Nederlands hoe je installeert, start, bouwt en test.
- [ ] Gegeven de rooktest, wanneer die loopt, dan controleert hij ook dat `<html lang="nl-BE">` aanwezig is.
- [ ] `.gitignore` sluit `node_modules/`, `dist/`, `.astro/`, `test-results/` en `playwright-report/` uit.
- [ ] Werkt op mobiel (375px) en desktop (1280px): de rooktest is groen in beide projecten.

## Design-notities
- CLAUDE.md – Techniek: Astro + gewone CSS, Playwright via `npm test`.
- design.md §10 Toegankelijkheid: `lang="nl"` / `nl-BE`.
- Geen wireframe-tabblad (technische basis).

## Buiten scope
- Design tokens en lettertypes (S02).
- Inhoud en layout van pagina's.
- Hosting/deploy.

## Beslissingen
- Project handmatig opgezet (package.json, `astro.config.mjs`, `tsconfig.json` met `astro/tsconfigs/strict`), Astro 7 en `@playwright/test` 1.65; alleen Chromium voor beide Playwright-projecten.
- De `webServer` van Playwright draait `npm run build && npm run preview` op poort 4321, zodat de tests de echte statische build controleren. Lokaal wordt een al draaiende server hergebruikt (`reuseExistingServer`).
- Project **mobiel** gebruikt naast 375×812 ook `isMobile` en `hasTouch`, zodat latere touch-/hover-stories realistisch getest worden.
- `BaseLayout.astro` aangemaakt als minimale gedeelde layout (zet `lang="nl-BE"`, ondersteunt `noindex`); uitgebreid in S04.
- `npm run dev` handmatig gecontroleerd (status 200 op `/`); niet als geautomatiseerde test opgenomen, omdat de tests op de build draaien.
- Extra testbestand `tests/S01-projectbestanden.spec.ts` controleert `.gitignore`, `README.md` en `dist/index.html`.
