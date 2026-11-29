# S03 – Productdata en site-instellingen
Status: Klaar
Prioriteit: Must

**Als** eigenaar **wil ik** mijn producten en vaste gegevens in één databestand beheren **zodat** ik later echte prijzen, allergenen en foto's kan invullen zonder code aan te passen.

## Acceptatiecriteria
- [ ] Er is een Astro content collection `producten` met een schema (Zod) met minstens: `naam`, `slug`, `categorie` (enkel `cakes`, `brookies`, `cupcakes`, `taarten`, `overige`), `beschrijving` (kort), `prijsVanaf` (getal in euro), `porties` (tekst, bv. "8–10 pers."), `foto`, `fotoAlt`, `labels` (optioneel: `bestseller`, `vegan`, `glutenvrij`), `favoriet` (ja/nee, voor Home), `ingredienten` (lijst; per ingrediënt kan aangeduid worden of het een allergeen is), `allergenen` (lijst uit de 14 EU-allergenen) en `sporen` (lijst uit de 14 EU-allergenen).
- [ ] De 14 EU-allergenen staan als vaste lijst (sleutel + Nederlandse naam) in één bestand, in de volgorde uit design.md §6.6.
- [ ] Gegeven een product met een ongeldige categorie of een onbekend allergeen, wanneer ik `npm run build` uitvoer, dan faalt de build met een duidelijke foutmelding.
- [ ] Er zijn minstens 8 voorbeeldproducten: elke categorie komt minstens één keer voor, minstens 4 hebben `favoriet: true`, minstens één is vegan, minstens één is glutenvrij en minstens één heeft `sporen`.
- [ ] Elk voorbeeldproduct heeft een tijdelijke foto (poederroze vlak met strikje-icoon of rechtenvrije placeholder) in verhouding 4:5 en een beschrijvende `fotoAlt`.
- [ ] Er is één bestand met site-instellingen (bv. `src/config/site.ts`) met: minimale bestellingstermijn (`3` dagen), Instagram-naam (`@demi.taarten`) en -URL, e-mailadres, telefoon, regio/afhaaladres, afhaalmomenten (voorbeeldwaarden), tekst van de aankondigingsbalk en het formulier-eindpunt (leeg = mailto gebruiken).
- [ ] Voorbeelddata en placeholder-contactgegevens zijn herkenbaar als voorbeeld (bv. `voorbeeld@demi-taarten.be`, commentaar `// VOORBEELD – vervangen`).
- [ ] Een Playwright- of unittest controleert dat de stijlgids of een testpagina alle producten kan opvragen (aantal ≥ 8).
- [ ] Werkt op mobiel (375px) en desktop (1280px): niet van toepassing op de data zelf; de testpagina toont de lijst leesbaar op beide breedtes.

## Design-notities
- design.md §6.4 Productkaart (welke velden getoond worden), §6.6 Allergenen (14 EU-allergenen, data per product), §9 Foto-richtlijnen (4:5, placeholders in poederroze met strikje).
- Aannames in `README.md`: categorieën, "vanaf"-prijzen, termijn 3 dagen, Instagram-naam.
- Wireframe-tabblad **Aanbod** (velden op de kaart) en **Allergenen-paneel** (ingrediënten, bevat, bevat niet, sporen).

## Buiten scope
- Een beheerscherm/CMS.
- Meerdere maten of varianten per product.
- Galerij-, Instagram- en reviewdata (in hun eigen stories).

## Beslissingen
- Alle producten staan in één YAML-bestand, `src/data/producten.yaml` (met uitleg per veld bovenaan), geladen met Astro's `file()`-loader in `src/content.config.ts`. De `slug` dient als id.
- Het Zod-schema staat apart in `src/data/product-schema.ts` (`maakProductSchema`), zodat het ook in tests gebruikt kan worden. In Astro is `foto` de `image()`-helper (klaar voor `<Image>`); in de test een gewoon pad.
- `ingredienten`: per item een tekst (`suiker`) of `{ naam, allergeen }`. Na validatie is elk ingrediënt `{ naam, allergeen? }`; een ingrediënt met `allergeen` wordt vet getoond.
- Extra validaties met duidelijke Nederlandse foutmeldingen: ongeldige categorie, onbekend allergeen (in `allergenen`, `sporen` of bij een ingrediënt), onbekend label, ingrediënt-allergeen dat niet in `allergenen` staat, allergeen dat zowel in `allergenen` als in `sporen` staat, `vegan` met eieren/melk/vis/schaal-/weekdieren, `glutenvrij` met gluten. `beschrijving` is max. 160 tekens, `slug` enkel kleine letters/cijfers/koppeltekens. De build-fout is handmatig gecontroleerd met een ongeldige categorie (`koekjes`) en een onbekend allergeen (`kokos`): de build stopt met de foutmelding en de productnaam.
- 14 EU-allergenen in `src/data/allergenen.ts`: `sleutel`, korte `naam` en `volledigeNaam` (bv. "Gluten (granen)"), plus hulpfuncties `allergeen()` en `sorteerAllergenen()`. Sleutel voor pinda's = `pindas`.
- 9 voorbeeldproducten (alle categorieën, 4 favorieten, 2 vegan, 2 glutenvrij, 6 met sporen) en de prijzen zijn verzonnen.
- Tijdelijke foto's: SVG's van 800×1000 (4:5) in `src/assets/producten/`, met een poederroze vlak en een lichtroze strikje, één bestand per product (zelfde inhoud, dus ze worden in de build tot één bestand samengevoegd).
- Site-instellingen in `src/config/site.ts`, zoals in de story, plus `naam`, `slagzin`, `url` (leeg) en `telefoonLink`. Alle placeholders zijn gemarkeerd met `// VOORBEELD – vervangen`.
- Testpagina: een sectie "Productdata (voorbeeld)" op `/stijlgids` toont alle producten en de site-instellingen; er is geen aparte route.
- `yaml` toegevoegd als devDependency, zodat de test het databestand zelf kan lezen.
