# S33 – Paginaovergangen
Status: Klaar
Prioriteit: Should

**Als** bezoeker **wil ik** dat ik vloeiend van pagina naar pagina glijd **zodat** ik "in een flow" blijf en de site als één geheel aanvoelt.

## Acceptatiecriteria
- [ ] De gedeelde layout gebruikt Astro's `<ClientRouter />` (`astro:transitions`).
- [ ] Gegeven ik klik op een menu-item, dan fadet de oude hoofdinhoud uit en 12px omhoog (200ms, `--ease-in`) en fadet de nieuwe in vanaf 16px lager (500ms, `--ease-out`); de URL en `<title>` zijn daarna die van de nieuwe pagina.
- [ ] Aankondigingsbalk, header en footer bewegen niet mee (`transition:persist` of eigen `view-transition-name`); de mandje-teller blijft het juiste aantal tonen na navigatie.
- [ ] Het actieve menulijntje heeft `view-transition-name: nav-indicator` en schuift vloeiend naar het nieuwe menu-item (400ms, `--ease-in-out`); `aria-current="page"` staat daarna op het nieuwe item.
- [ ] Alle scripts die eerder gebouwd zijn blijven werken na een client-side navigatie (initialisatie op `astro:page-load`): mobiel menu, sticky header, allergenenpaneel, filters, lightbox, mandje-knoppen, formulieren en toast. Een Playwright-test navigeert Home → Aanbod via het menu en opent daar een allergenenpaneel en voegt een product toe.
- [ ] Na navigatie krijgt de nieuwe pagina de focus op een logisch punt (bv. `<main>` of `h1`) en wordt de paginatitel aangekondigd voor schermlezers.
- [ ] Terug/vooruit in de browser werkt en toont de juiste pagina met overgang.
- [ ] Gegeven een browser zonder View Transitions-ondersteuning, dan werkt navigatie gewoon (fallback).
- [ ] Werkt op mobiel (375px) en desktop (1280px): navigeren via het mobiele menu sluit het menu en speelt dezelfde overgang.

## Design-notities
- design.md §8.2 Paginaovergangen (View Transitions), §8.1 Motion-tokens.
- Wireframes: gedrag niet zichtbaar in een tabblad; de header van elk tabblad blijft staan.

## Buiten scope
- Gedeelde-element-morphs (S34).
- Reduced-motion-variant (S41).

## Beslissingen
- `<ClientRouter fallback="swap" />` in `BaseLayout`. Zonder View Transitions wisselt Astro de pagina gewoon.
- Alle scripts gebruiken `opElkePagina()` (`src/scripts/pagina.ts`). Die start bij elke nieuwe pagina opnieuw op (`astro:page-load`) en ruimt bij `astro:before-swap` de listeners op via een `AbortSignal`. Module-scripts draaien maar één keer; de `.js`-klasse op `<html>` wordt na de wissel opnieuw gezet.
- De namen (`site-header`, `site-footer`, `aankondiging`, `inhoud` = `<main>`, `paginatitel`) gelden enkel tijdens een paginaovergang (`html[data-astro-transition]`). Zo hebben ze geen invloed op andere overgangen.
- Aankondigingsbalk en footer springen zonder animatie; de header blijft staan (enkel een onzichtbare crossfade van het actieve menu-item). De overige root-inhoud wisselt zonder eigen animatie.
- Na een navigatie gaat de focus naar `<main>` (of naar het doel van een `#anker`, met `tabindex="-1"`). De paginatitel wordt aangekondigd door Astro's eigen route-announcer.
- Galerijtegels hebben `data-astro-reload`, zodat de ClientRouter een klik op een tegel (link naar de grote foto) niet als navigatie behandelt; de lightbox (S20) opent.
- Beperkte beweging: enkel een crossfade van 150ms (nieuw token `--dur-reduced` in `tokens.css`).
