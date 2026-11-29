# S18 – Aanbod: filteren
Status: Klaar
Prioriteit: Should

**Als** bezoeker **wil ik** het aanbod filteren op soort en op vegan/glutenvrij **zodat** ik snel vind wat bij mij past.

## Acceptatiecriteria
- [ ] Gegeven ik open `/aanbod`, dan staat boven het raster een filterbalk met categorie-chips Alles · Cakes · Brookies · Cupcakes · Taarten · Overige, een scheidingslijntje en twee schakel-chips Vegan en Glutenvrij.
- [ ] Standaard is "Alles" actief en zijn alle producten zichtbaar.
- [ ] Gegeven ik klik op "Brookies", dan zijn enkel producten met categorie brookies zichtbaar, heeft die chip `aria-pressed="true"` (of is hij de gekozen radio) en een framboos vulling, en heeft "Alles" dat niet meer.
- [ ] Gegeven ik zet "Vegan" aan, dan zijn enkel vegan producten binnen de gekozen categorie zichtbaar; "Vegan" en "Glutenvrij" samen tonen enkel producten met beide labels.
- [ ] Gegeven een combinatie zonder resultaten, dan verschijnt de melding "Geen desserts gevonden met deze filters." met een knop "Toon alles" die alle filters reset.
- [ ] Het aantal zichtbare resultaten wordt aangekondigd in een `aria-live="polite"`-gebied (bv. "3 desserts").
- [ ] De gekozen filters staan in de URL (bv. `/aanbod?categorie=brookies&vegan=1`); gegeven ik open die URL rechtstreeks, dan zijn dezelfde filters actief.
- [ ] Zonder JavaScript zijn alle producten zichtbaar (filterbalk mag dan verborgen zijn).
- [ ] De filterbalk blijft plakken onder de header tijdens het scrollen.
- [ ] Werkt op mobiel (375px) en desktop (1280px): op 375px is de chipbalk horizontaal scrollbaar zonder dat de pagina horizontaal scrolt; chips zijn minstens 44px hoog.

## Design-notities
- design.md §7.2 Aanbod (filterchips sticky), §8.4 Filterchips (hover poederroze, actieve chip framboos).
- Wireframes: tabblad **Aanbod**, filterbalk met notitie "Filterbalk blijft plakken onder de header".

## Buiten scope
- Vloeiende verschuiving van kaarten en schuivende pill-indicator (S38).

## Beslissingen
- Herbruikbaar component `src/components/Filterbalk.astro` (ook voor Galerij, S19): een groep keuze-chips (`role="group"`, knoppen met `aria-pressed`, de eerste is "Alles"), optioneel een nude scheidingslijntje en een groep schakel-chips, plus een visueel verborgen `aria-live="polite"`-gebied voor het aantal resultaten. Het filteren zelf staat in een script op de pagina (`src/pages/aanbod.astro`), omdat Aanbod en Galerij andere criteria hebben.
- Groepsnamen voor schermlezers: "Soort" (categorieën) en "Dieet" (Vegan, Glutenvrij). Vegan heeft een klein blad-icoon (de wireframe toont 🌱), Glutenvrij geen icoon.
- Chips: pil, min. 44px hoog, rand nude op wit-room, Jost 500 14px. Hover (enkel met muis) poederroze; actief framboos met crème tekst. Geen schuivende pill-indicator (S38).
- Logica: categorie (één tegelijk) EN alle aangezette schakelaars moeten passen. Niet-passende kaarten krijgen `hidden` op hun `<li>`. Aankondiging: "{n} desserts" ("1 dessert").
- Geen resultaten: blok "Geen desserts gevonden met deze filters." (Cormorant italic) met secundaire knop "Toon alles", die alles terugzet en de focus naar de chip "Alles" verplaatst (de knop zelf verdwijnt).
- URL: `?categorie=…&vegan=1&glutenvrij=1` via `history.replaceState` (geen nieuwe geschiedenisitems per klik). "Alles" en uitgezette schakelaars staan niet in de URL. Een onbekende categorie valt terug op "Alles".
- Zonder JavaScript heeft de filterbalk `hidden` en blijven alle producten zichtbaar.
- Sticky: `top: var(--header-h-compact)`. De filterbalk plakt pas nadat de paginakop voorbij is, en dan is de header altijd al compact (scroll > 80px). De headerplek (S05) is transparant en laat klikken door, dus de balk blijft bruikbaar. De balk plakt enkel binnen de productsectie; bij de allergenen-uitleg en de glas-kaart schuift hij mee weg (zo bedekt hij `#allergenen` niet).
- `--filterbalk-h: 72px` op de productsectie; de kaarten gebruiken die als `scroll-margin-top` (S17).
- Op 375px scrolt de chiprij horizontaal tot aan de schermrand (geen zichtbare scrollbalk); vanaf 1024px staan de chips gecentreerd.
- Tests: `tests/S18-aanbod-filteren.spec.ts`.
