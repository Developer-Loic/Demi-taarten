# S36 – Hero-intro, draaiende badge en parallax
Status: Klaar
Prioriteit: Could

**Als** bezoeker **wil ik** een verzorgde, rustige intro-animatie op de homepage **zodat** mijn eerste indruk meteen "chic en met liefde gemaakt" is.

## Acceptatiecriteria
- [ ] Gegeven ik open `/`, dan speelt de hero-intro in deze volgorde: eyebrow (0ms) → titelregels één voor één (+120ms per regel, 700ms) → het script-woord "zoets" schrijft zich in via een clip-path van links naar rechts (600ms) → knoppen (+100ms) → foto via `reveal-arch`. De volledige intro duurt maximaal 1,4s.
- [ ] De knoppen in de hero zijn klikbaar zodra ze zichtbaar zijn; de intro blokkeert geen interactie.
- [ ] De ronde badge op de hero-foto draait traag rond (cirkeltekst, 20s lineair, oneindig) en pauzeert bij hover.
- [ ] De hero-foto op Home en de fotostrook op Over mij bewegen 8–12% trager dan de scroll, met een maximale verschuiving van 40px; enkel via `transform`.
- [ ] Parallax staat uit onder 768px schermbreedte.
- [ ] Gegeven `prefers-reduced-motion: reduce`, dan is de hero meteen volledig zichtbaar, staat de badge stil en is er geen parallax.
- [ ] Werkt op mobiel (375px) en desktop (1280px): op 375px speelt de intro zonder parallax en zonder horizontale scroll; op 1280px is de parallax subtiel (visuele controle).

## Design-notities
- design.md §8.3 Hero-intro en Subtiele parallax, §8.8 Ronde badge, §8.9.
- Wireframes: tabblad **Home** (notitie "Titel verschijnt woord per woord, accentwoord 'zoets' schrijft zich in"), tabblad **Over mij** (notitie "Fotostrook schuift licht mee met scrollen").

## Buiten scope
- Andere pagina's dan Home en Over mij.

## Beslissingen
- De titel is opgesplitst in twee regels ("Elk feest verdient" / "iets zoets"). Timing: eyebrow 0ms, regel 1 120ms, regel 2 240ms (700ms elk), "zoets" schrijft in van 500 tot 1100ms, lijn + intro 340ms, knoppen 440ms, boogfoto 500 tot 1400ms, badge-fade 900 tot 1400ms. Alles samen ≤ 1,4s.
- De knoppen zijn tijdens de intro klikbaar (`pointer-events` blijft aan).
- Parallax (`data-parallax`) op `.hero__media` en de fotostrooklijst op Over mij: factor 0,1 (10% trager), maximaal ±40px, via `translate3d`. Uit onder 768px en bij beperkte beweging.
- De badge draait (20s, lineair, oneindig) en pauzeert bij hover.
