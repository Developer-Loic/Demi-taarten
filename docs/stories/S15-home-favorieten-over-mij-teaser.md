# S15 – Home: favorieten en Over mij-teaser
Status: Klaar
Prioriteit: Must

**Als** bezoeker **wil ik** op de homepage de populairste desserts en een korte kennismaking met Demi zien **zodat** ik snel iets kies en weet bij wie ik bestel.

## Acceptatiecriteria
- [ ] Gegeven ik open `/`, dan staat onder de USP-balk een poederroze sectie met strikje-scheider, eyebrow "UIT HET AANBOD", titel "Onze *favorieten*" en exact 4 productkaarten (S09) van producten met `favoriet: true`.
- [ ] Onder de kaarten staat een secundaire knop "Volledig aanbod" naar `/aanbod`.
- [ ] De allergenen-knop op deze kaarten opent het allergenenpaneel (S10) van het juiste product.
- [ ] Daaronder staat een Over mij-teaser: foto (Demi aan het werk, tijdelijk) naast tekst met eyebrow "OVER MIJ", titel "Meer dan taart, *een moment*", 2–3 zinnen voorbeeldtekst, strikje en een primaire knop "Meer over mij" naar `/over-mij`.
- [ ] Werkt op mobiel (375px) en desktop (1280px): op 1280px staan de 4 kaarten in 4 kolommen en de teaser 50/50 (foto links); op 375px zijn de kaarten een horizontale carrousel met scroll-snap waarbij elke kaart ca. 78–85% breed is (de volgende kaart is deels zichtbaar), zonder dat de pagina zelf horizontaal scrolt; de teaser toont eerst de foto en dan de tekst.
- [ ] De carrousel is met toetsenbord bereikbaar (Tab naar de knoppen in elke kaart schuift de kaart in beeld).

## Design-notities
- design.md §7.1 Home (favorieten, over mij-teaser), §6.4 (carrousel op Home, 4 kolommen desktop).
- Wireframes: tabblad **Home**, blokken "Onze favorieten" (`scroll-x desk-grid`) en "Meer dan taart, een moment".

## Buiten scope
- Gestaffeld verschijnen bij scrollen (S35).
- Morph van productfoto naar Aanbod (S34).

## Beslissingen
- Componenten `src/components/home/Favorieten.astro` en `src/components/home/OverMijTeaser.astro`.
- Favorieten: de eerste 4 producten met `favoriet: true` (volgorde van `producten.yaml`), als `ProductCard` (S09) in een `<ul>`. Het allergenenpaneel (S10) werkt zonder extra code, omdat de klikluisteraar op `document` staat.
- Volgorde bovenaan de sectie zoals wireframe en design §7.1: strikje-scheider → eyebrow → titel (de `SectieTitel` krijgt daarom `ornament="geen"`).
- Carrousel (onder 1024px): flex-rij met `overflow-x: auto` en `scroll-snap-type: x mandatory`, die tot aan de schermranden loopt (negatieve marge = containerpadding, `scroll-padding-inline` houdt de eerste kaart uitgelijnd). Kaarten zijn `82vw` breed (op 375px ca. 307px), zodat de volgende kaart deels zichtbaar is; vanaf 768px 44%. Geen zichtbare scrollbalk. Vanaf 1024px een raster van 4 kolommen. De pagina zelf scrolt niet horizontaal.
- Toetsenbord: geen extra script nodig; de browser schuift de carrousel mee wanneer een knop in een kaart focus krijgt.
- Over mij-teaser: foto loopt tot aan de linker schermrand (zoals de wireframe, zonder afgeronde hoeken), tekst rechts in max. 600px; vanaf 1024px 50/50, daaronder eerst de foto (4:3) en dan de tekst. Tijdelijke foto `src/assets/home/demi-aan-het-werk.jpg` (illustratie, VOORBEELD) met `loading="lazy"`. De tekst is voorbeeldtekst (in de code gemarkeerd).
- Achtergrond van de teaser: `--c-bg`, zoals de wireframe (design §7.1 noemt poederroze, maar dan zouden favorieten en teaser allebei poederroze zijn en naast elkaar liggen). Zie ook S16 over de afwisseling.
- Het strikje in de teaser staat links uitgelijnd tussen tekst en knop.
- Tests: `tests/S15-home-favorieten-over-mij-teaser.spec.ts`.
