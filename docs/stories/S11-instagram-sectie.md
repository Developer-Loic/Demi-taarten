# S11 – Instagram-sectie
Status: Klaar
Prioriteit: Should

**Als** bezoeker **wil ik** een paar recente baksels van Instagram zien **zodat** ik inspiratie krijg en Demi kan volgen.

## Acceptatiecriteria
- [ ] Er is een `InstagramSection`-component met: eyebrow "VOLG MIJN BAKSELS", de accountnaam uit de site-instellingen (`@demi.taarten`) in Cormorant italic, een raster van 6 vierkante tegels en een secundaire knop "Volg mij op Instagram" met Instagram-icoon.
- [ ] De 6 tegels komen uit een databestand (handmatig gekozen); elk item is óf een foto-tegel (afbeelding, `alt`, link naar de post) óf een tekst-tegel (poederroze of groen vlak met een korte quote en strikje).
- [ ] De voorbeelddata bevat 4 foto-tegels en 2 tekst-tegels ("Op bestelling, met liefde gebakken" en "Elk feest iets zoets"), met tijdelijke foto's.
- [ ] Elke foto-tegel en de volg-knop openen in een nieuw tabblad met `target="_blank" rel="noopener"`; foto-tegels hebben een beschrijvende `alt` en een toegankelijke linknaam.
- [ ] Er worden geen externe scripts of cookies van Instagram geladen (controle: geen netwerkverzoeken naar instagram.com bij het laden van de pagina).
- [ ] De tegels hebben `--r-md` en een gap van 12px.
- [ ] Gegeven ik ga met de muis over een foto-tegel, dan zoomt de foto licht en verschijnt een framboos laag (40%) met een crème Instagram-icoon.
- [ ] Werkt op mobiel (375px) en desktop (1280px): 6 tegels op één rij op 1280px, 3×2 vanaf 768px, 2×3 op 375px.

## Design-notities
- design.md §6.7 Instagram-sectie, §8.4 (hover op tegels).
- Wireframes: template `t-instagram`, zichtbaar op de tabbladen **Home** en **Galerij**.
- Aanname: 6 handmatig gekozen tegels, `@demi.taarten` tijdelijk.

## Buiten scope
- Automatische Instagram-feed via API.
- Gestaffeld verschijnen bij scrollen (S35).

## Beslissingen
- Component `src/components/InstagramSection.astro` (props `kopNiveau`, standaard 2, en `id` van de kop). De sectie is gelabeld met de accountnaam (`aria-labelledby`). De accountnaam en de volg-URL komen uit `src/config/site.ts`.
- Tegels in `src/data/instagram.ts` (TypeScript in plaats van een content collection: het zijn er maar 6 en ze hebben twee soorten). Volgorde zoals de wireframe: foto, tekst (poederroze), foto, foto, tekst (groen), foto.
- Tijdelijke foto's: 4 eigen SVG-illustraties in `src/assets/instagram/` (taart, cupcake, brookies, mousse), gemarkeerd als VOORBEELD. Zolang er geen echte posts zijn, linken de foto-tegels naar het account (`site.instagram.url`), ook als VOORBEELD gemarkeerd.
- Linknaam van een foto-tegel = de alt-tekst + "(opent in een nieuw tabblad)" (visueel verborgen). Dat staat ook bij de volg-knop.
- Tekst-tegels: quote in Cormorant italic met een lichtroze strikje. Op poederroze in chocolade, op groen in crème.
- Hover enkel bij `(hover: hover)`: foto `scale(1.05)` en de framboos laag (40%, crème icoon) faden in 350ms (`--dur-md`, §8.4). Bij toetsenbordfocus verschijnt de laag ook (geen zoom).
- Raster: 2 kolommen (mobiel), 3 vanaf 768px, 6 vanaf 1024px. Geen horizontale scroll-rij.
- Geen scripts, iframes of cookies van Instagram: alleen gewone links.
- Tests: `tests/S11-instagram-sectie.spec.ts`.
