# S19 – Galerij: fotoraster en filters
Status: Klaar
Prioriteit: Should

**Als** bezoeker **wil ik** foto's van eerdere creaties bekijken per gelegenheid **zodat** ik inspiratie opdoe voor mijn eigen bestelling.

## Acceptatiecriteria
- [ ] Er is een content collection `galerij` met per foto: afbeelding, `alt`, bijschrift en gelegenheid (`verjaardag`, `huwelijk`, `babyshower`, `brookies`, `seizoen`); minstens 12 voorbeeldfoto's met wisselende hoogtes, verdeeld over alle gelegenheden.
- [ ] Gegeven ik open `/galerij`, dan zie ik een paginakop met eyebrow "GALERIJ" en `h1` "Een *greep* uit mijn werk".
- [ ] Daaronder een filterbalk met chips Alles · Verjaardag · Huwelijk · Babyshower · Brookies · Seizoen; "Alles" is standaard actief.
- [ ] Gegeven ik klik op "Huwelijk", dan zijn enkel foto's met gelegenheid huwelijk zichtbaar en heeft die chip `aria-pressed="true"`; het aantal wordt aangekondigd via `aria-live`.
- [ ] De foto's staan in een masonry-raster (wisselende hoogtes) met `--r-md`; elke foto is een knop of link met een toegankelijke naam (het bijschrift) en `loading="lazy"`.
- [ ] Na het raster volgen de Instagram-sectie (S11) en de footer.
- [ ] Gegeven ik ga met de muis over een foto, dan zoomt die licht (1.05) met een zachte overlay.
- [ ] Werkt op mobiel (375px) en desktop (1280px): 3 kolommen op 1280px, 2 kolommen op 375px; chipbalk horizontaal scrollbaar op 375px zonder horizontale paginascroll.

## Design-notities
- design.md §7.3 Galerij, §8.4 (galerij-foto's hover), §8.5 Filteren.
- Wireframes: tabblad **Galerij** (masonry + chips).

## Buiten scope
- Lightbox (S20).
- Filteranimatie (S38).

## Beslissingen
- Collectie `galerij` in `src/content.config.ts` met de `file()`-loader op `src/data/galerij.yaml` (zoals de producten, met uitleg per veld bovenaan). Velden: `id`, `afbeelding` (`image()`), `alt`, `bijschrift`, `gelegenheid`. Het schema staat apart in `src/data/galerij-schema.ts` (`maakGalerijSchema`, `GELEGENHEDEN`, `GELEGENHEID_NAMEN`), zodat de test het kan gebruiken. Een onbekende gelegenheid geeft een duidelijke Nederlandse foutmelding.
- 12 tijdelijke foto's (VOORBEELD): eigen illustraties als JPG (1600px breed, hoogte 700–1200px) in `src/assets/galerij/`, verdeeld over alle 5 gelegenheden.
- Volgorde: `getCollection` sorteert op id. De pagina wisselt daarom de gelegenheden om de beurt af (één per gelegenheid, binnen een gelegenheid alfabetisch), zodat "Alles" een gemengd raster toont.
- Filterbalk: het component `Filterbalk` uit S18 (groep "Gelegenheid", geen schakelaars), hier niet plakkend (de story vraagt het niet). Aankondiging "{n} foto's" ("1 foto"). Geen filters in de URL (niet gevraagd). Zonder JavaScript is de balk verborgen en zijn alle foto's zichtbaar.
- Masonry met CSS-kolommen (2 kolommen, 3 vanaf 768px; gap 12/16px). Het nadeel van kolommen (leesvolgorde per kolom) is bewust aanvaard: de Tab-volgorde en de volgorde in de lightbox volgen de DOM en dus de kolommen.
- Elke foto is een link (`aria-label` = bijschrift) naar de grote versie (1600px WebP via `getImage`). Zonder JavaScript opent die gewoon de grote foto; met JavaScript de lightbox (S20). De tegel gebruikt `<Image>` met srcset (400/600/800px) en `loading="lazy"`; de `alt` blijft de beschrijving van de foto.
- Hover (enkel met muis): foto `scale(1.05)` en een zachte verloop-overlay (chocolade onderaan, framboos licht) met het bijschrift in Cormorant italic, 350ms. Bij toetsenbordfocus verschijnt de overlay ook (zonder zoom).
- Na het raster: strikje-scheider en de `InstagramSection` (S11), daarna de footer. De paginakop heeft hier geen strikje (wireframe).
- `tests/S04-basislayout.spec.ts`: h1 van `/galerij` is nu "Een greep uit mijn werk".
- Tests: `tests/S19-galerij-raster-filters.spec.ts`.
