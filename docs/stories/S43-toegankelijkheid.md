# S43 – Toegankelijkheidscontrole
Status: Testen
Prioriteit: Must

**Als** bezoeker met een beperking **wil ik** de hele site met toetsenbord en schermlezer kunnen gebruiken **zodat** ik net als iedereen kan bestellen.

## Acceptatiecriteria
- [ ] Een Playwright-test met `@axe-core/playwright` draait op alle pagina's (`/`, `/aanbod`, `/galerij`, `/winkelmandje` leeg en gevuld, `/bestellen`, `/over-mij`, `/contact`, `/privacy`, `/voorwaarden`, 404) én met geopend allergenenpaneel, mobiel menu en lightbox, en vindt geen overtredingen van niveau "serious" of "critical" (WCAG 2.1 AA).
- [ ] Elke pagina heeft precies één `h1` en een logische kopstructuur zonder overgeslagen niveaus.
- [ ] Alle afbeeldingen hebben een zinvolle `alt`; decoratieve SVG's (strikjes, bloemtakken, iconen naast tekst) hebben `aria-hidden="true"` of `alt=""`.
- [ ] Toetsenbordtest: een volledige bestelling (product toevoegen op Aanbod → mandje → bestellen → versturen met onderschept eindpunt) lukt enkel met Tab, Shift+Tab, Enter, Spatie, pijltjes en Esc; de focus is op elk moment zichtbaar.
- [ ] Alle klikbare elementen hebben een klikvlak van minstens 44×44px (Playwright-controle van `boundingBox()` op knoppen, iconen, chips en hoeveelheidsknoppen op 375px).
- [ ] Contrast: geen tekst in lichtroze, nude of karamel op een lichte achtergrond (axe-contrastregel + visuele controle).
- [ ] Mandje-updates, filterresultaten en formulierfeedback worden aangekondigd via `aria-live` of `role="status"`.
- [ ] De site is bruikbaar bij 200% zoom op 1280px zonder verlies van inhoud of horizontale scroll (visuele controle).
- [ ] Gevonden problemen worden opgelost in deze story; grotere problemen worden als nieuwe story genoteerd in `README.md`.
- [ ] Werkt op mobiel (375px) en desktop (1280px): de axe-test draait in beide Playwright-projecten.

## Design-notities
- design.md §10 Toegankelijkheid, §2 Contrastcontrole, §6.3 (focus-outline), §6.6 (allergenen als tekst + icoon).
- Wireframes: alle tabbladen.

## Buiten scope
- Officiële WCAG-audit door een externe partij.

## Beslissingen
- `@axe-core/playwright` (devDependency) met de tags WCAG 2.0/2.1 A en AA. De scans gebeuren met beperkte beweging: dan staat alles meteen in zijn eindstaat. Zonder beperkte beweging zou axe halfdoorzichtige reveal-elementen of een schuivend paneel meten (valse contrastfouten). Gescand: alle pagina's, het mandje leeg en gevuld, Bestellen, Contact en de nieuwsbrief met foutmeldingen, het geopende allergenenpaneel, het mobiele menu (enkel mobiel), de lightbox en de toast.
- Gevonden en opgelost:
  - **Logo-link** (`label-content-name-mismatch`): de zichtbare tekst ("Demi Taarten & desserts") stond niet in de naam "Demi-taarten, naar de startpagina". Opgelost door het SVG-logo van S44 (tekst als paden): er is geen zichtbare DOM-tekst meer. De tekst staat er voor schermlezers en zoekmachines visueel verborgen bij. De naam van de link blijft gelijk.
  - **Knop "Toegevoegd"** (zelfde regel): tijdens de staat "Toegevoegd" wordt de naam "… in mijn mandje: toegevoegd". Daarna krijgt de knop zijn oorspronkelijke naam terug.
  - **Horizontaal scrollende lijsten zonder focusbare inhoud** (reviews op Home, fotostrook op Over mij; `scrollable-region-focusable`): ze krijgen `tabindex="0"` (en een naam via `aria-labelledby`), maar enkel zolang ze echt scrollen (`data-scrolbaar`, script in `site.ts`). Op desktop komt er dus geen overbodige tabstop bij.
  - **Juridische links in de footer**: "Privacy" was 42px breed. Ze hebben nu `min-width: 44px`.
- Punten van eerdere testers:
  - **Veldrand:** nieuw token `--c-nude-veld: #A88577` (nude, donkerder richting cacao). Contrast 3,25:1 op wit-room en 3,07:1 op crème-blush. Gebruikt voor de rand van invoervelden, vinkvakjes en de keuzerondjes. De buitenrand van de keuzekaartjes en de scheidingslijnen blijven nude (dat zijn geen bedieningselementen die enkel door hun rand herkenbaar zijn). Toegevoegd aan design.md (§2 en §6.8). De S13-test verwacht nu deze kleur.
  - **Hartje bij "Persoonlijk":** nieuw lijnicoon `hartje-lijn` (hetzelfde hart, 1.5px lijn). De kleine gevulde hartjes in de aankondigingsbalk en de hero-eyebrow blijven gevuld (accent zoals "♥").
  - **Placeholder telefoon:** "Bv. 0470 12 34 56", in dezelfde stijl als de andere voorbeelden in het formulier ("Bv. Proficiat Lien!").
  - **Nieuwsbrief mobiel:** de foutmelding staat nu tussen het veld en de knop (`display: contents` + `order`, enkel onder 768px). De DOM-volgorde en de koppeling via `aria-describedby` blijven gelijk.
- Toetsenbordtest: het datumveld wordt per deel ingetypt. De test zet daarom `locale: 'nl-BE'` (volgorde dd-mm-jjjj).
- 200% zoom op 1280px = 640 CSS-pixels: de test controleert elke pagina op horizontale scroll en op een bereikbaar menu (hamburger). Visueel gecontroleerd op Bestellen.
- Er zijn geen grotere problemen gevonden die een nieuwe story nodig hebben.
