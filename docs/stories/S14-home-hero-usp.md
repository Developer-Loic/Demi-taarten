# S14 – Home: hero en USP-balk
Status: Klaar
Prioriteit: Must

**Als** bezoeker **wil ik** op de homepage meteen zien wat Demi maakt en waarom het bijzonder is **zodat** ik zin krijg om verder te kijken of te bestellen.

## Acceptatiecriteria
- [ ] Gegeven ik open `/`, dan zie ik een hero met: eyebrow "MET LIEFDE GEBAKKEN ♥", `h1` "Elk feest verdient iets *zoets*" (met "zoets" in Parisienne framboos), een karamel lijntje, de tekst "Cakes, brookies & desserts op bestelling. Huisgemaakt, met verse ingrediënten." en twee knoppen: primair "Bekijk aanbod" (→ `/aanbod`) en secundair "Bestel nu" (→ `/bestellen`).
- [ ] De pagina heeft precies één `h1`.
- [ ] Naast/boven de tekst staat een grote sfeerfoto in boogvorm (`--r-arch`), tijdelijke foto met beschrijvende `alt`, geladen zonder `loading="lazy"` (hero-afbeelding) en met `fetchpriority="high"`.
- [ ] Op de foto staat een ronde gegolfde badge (SVG, poederroze, framboos tekst) met de cirkeltekst "Op bestelling · met liefde gebakken"; de badge is decoratief (`aria-hidden="true"`) of heeft een tekstalternatief.
- [ ] Onder de hero staat een USP-balk met 4 items: Huisgemaakt · Verse ingrediënten · Op maat · Afhalen/levering; elk met een framboos lijn-icoon van 40px (`aria-hidden`), een label in kapitalen en een korte tekst.
- [ ] Op desktop staan tussen de USP-items verticale nude scheidingslijnen.
- [ ] Werkt op mobiel (375px) en desktop (1280px): op 1280px staat de tekst links en de foto rechts (50/50) en de USP's op één rij van 4; op 375px staat de foto bovenaan (ca. 60vh), daarna tekst en twee knoppen onder elkaar op volle breedte, en de USP's in een 2×2-raster.

## Design-notities
- design.md §7.1 Home (hero + USP-balk, desktop en mobiel), §6.5 USP-kaart, §4 Boogvorm, Ornamenten (gegolfde badge), §5/§3 script-accent.
- Wireframes: tabblad **Home**, eerste twee blokken (hero `split imgfirst`, `.sticker`, `.usp`).

## Buiten scope
- Hero-intro-animatie, draaiende badge en parallax (S36).
- Volgende secties van Home (S15, S16).

## Beslissingen
- Home is opgebouwd uit componenten in `src/components/home/`: `Hero.astro` en `UspBalk.astro` (S14). `src/pages/index.astro` zet ze enkel na elkaar.
- Eyebrow: tekst "Met liefde gebakken" (kapitalen via de label-stijl) met het hartje als SVG-icoon (`aria-hidden`) in plaats van het teken ♥, zoals in de aankondigingsbalk (S04). Schermlezers lezen dus geen "zwart hart".
- De korte tekst onder de titel staat in de lead-stijl (Cormorant italic, cacao), zoals de cursieve ondertitels uit voorbeeld 2. De titel heeft op desktop een vaste regelbreuk na "verdient" (wireframe), op mobiel niet.
- Tijdelijke sfeerfoto: een eigen illustratie als JPG (`src/assets/home/hero-sfeerfoto.jpg`, VOORBEELD), zodat Astro er echte formaten van maakt (WebP, srcset 480–1200px). `loading="eager"` + `fetchpriority="high"`. De foto staat in een boog (`--r-arch`, `overflow: hidden`, `object-fit: cover`).
- 50/50-indeling pas vanaf 1024px; daaronder (ook op tablet) staat de foto bovenaan met een hoogte van 60svh (min. 320px, max. 640px). Vanaf 480px staan de knoppen naast elkaar, daaronder op volle breedte onder elkaar.
- Nieuw component `src/components/GegolfdeBadge.astro`: geschulpte rand (18 bogen, berekend in de frontmatter), poederroze vlak, cirkeltekst via `<textPath>` in framboos (Jost 500, kapitalen) rond een framboos hartje. Volledig `aria-hidden` (de tekst staat al op de pagina). Rechtsonder op de foto, gedraaid -12° (zoals de sticker in de wireframe); 104px mobiel, 148px desktop. Het draaien volgt in S36 (groep `.badge__tekst`).
- USP-iconen (Lucide, toegevoegd aan `Icoon.astro`): huis (Huisgemaakt), blad (Verse ingrediënten), sterretjes (Op maat), bestelwagen (Afhalen/levering). De korte teksten zijn voorbeeldtekst. De balk is een `<section aria-label>` met een lijst; de labels zijn geen koppen (anders zou de koppenstructuur een niveau overslaan).
- USP op mobiel: 2×2 met een nude lijn boven de balk; vanaf 1024px één rij van 4 met verticale nude lijnen tussen de items.
- Achtergrond van hero en USP: `--c-bg` (samen één blok, zoals de wireframe).
- `tests/S04-basislayout.spec.ts` aangepast: de h1 van `/` is nu "Elk feest verdient iets zoets" (de oude h1 "Demi-taarten" was voorlopig, zie S04).
- Tijdelijke foto's worden gemaakt met een generatorscript buiten het project (SVG-tekening → JPG via `sharp`); de JPG's zelf staan in `src/assets/`.
- Tests: `tests/S14-home-hero-usp.spec.ts`.
