# S35 – Scroll-animaties (reveal)
Status: Klaar
Prioriteit: Should

**Als** bezoeker **wil ik** dat inhoud zacht in beeld komt terwijl ik scrol **zodat** de site levendig en vloeiend aanvoelt.

## Acceptatiecriteria
- [ ] Er is één reveal-script dat elementen met `data-reveal` observeert via `IntersectionObserver` (threshold 0.15, rootMargin `0px 0px -10% 0px`) en ze eenmalig zichtbaar maakt (klasse/attribuut "zichtbaar"); terugscrollen laat ze zichtbaar.
- [ ] Varianten: `reveal-up` (standaard: opacity 0 → 1, translateY 24px → 0, 700ms `--ease-out`), `reveal-fade` (opacity + scale 1.04 → 1, 900ms), `reveal-arch` (clip-path opent van onder naar boven, 900ms `--ease-in-out`), `reveal-draw` (SVG-lijnen tekenen zichzelf via `stroke-dashoffset`, 1000ms).
- [ ] Stagger: kinderen van een element met `data-reveal-stagger` verschijnen na elkaar met 80ms vertraging per item, voor maximaal 6 items; de rest verschijnt samen met het 6e.
- [ ] De beginstaat (onzichtbaar) geldt enkel als JavaScript actief is (klasse `.js` op `<html>`); zonder JS is alle inhoud meteen zichtbaar (Playwright met `javaScriptEnabled: false`).
- [ ] Toegepast op: sectietitels en tekstblokken (`reveal-up`), productkaarten, USP's, stappen, reviews en Instagram-tegels (met stagger), foto's (`reveal-fade`), boogfoto's op Home en Over mij (`reveal-arch`), strik-ornamenten, karamel lijntjes en de handtekening op Over mij (`reveal-draw`).
- [ ] Gegeven een element dat al in beeld is bij het laden, dan verschijnt het ook (zonder te moeten scrollen).
- [ ] Na scrollen tot onderaan een pagina hebben alle `data-reveal`-elementen opacity 1 (Playwright).
- [ ] Het script werkt ook na client-side navigatie (S33).
- [ ] Werkt op mobiel (375px) en desktop (1280px): geen horizontale scroll door de translate-beginstaat; animaties voelen vloeiend (visuele controle, geen haperingen).

## Design-notities
- design.md §8.3 Scroll-reveal (varianten, stagger, `.js`-regel), §8.1.
- Wireframes: gele notities "4 kaarten verschijnen na elkaar bij scrollen" (tabblad **Home**), "Foto's faden in met lichte zoom" (**Galerij**), "Handtekening schrijft zichzelf" (**Over mij**).

## Buiten scope
- Hero-intro en parallax (S36).
- `animation-timeline: view()`-verbetering (mag, maar is niet vereist).

## Beslissingen
- Eén observer (`src/scripts/reveal.ts`) met `rootMargin: 0px 0px -10% 0px`. In plaats van één drempel van 0.15 gebruikt hij een reeks drempels (0, 0.05 … 1): een element verschijnt bij een ratio van minstens 0.15, of als er minstens 25% van de vensterhoogte van in beeld is. Anders zouden lange elementen (hoger dan het scherm) nooit 15% halen.
- Kinderen van een stagger-lijst worden elk apart gevolgd. Wat in dezelfde ronde in beeld komt, krijgt `--reveal-vertraging` = 80ms × volgnummer (max. 5 × 80ms). Horizontaal scrollende lijsten (mobiele carrousels) worden als geheel gevolgd, anders blijven kaarten rechts buiten beeld onzichtbaar.
- Elementen die met een `clip-path` starten (arch, karamellijn, handtekening) zijn voor IntersectionObserver onzichtbaar. Voor die elementen volgt het script de ouder.
- reveal-fade: de opacity zit op het element; de zoom van 1.04 → 1 zit op de foto erin, zodat de maat van het blok niet verandert.
- reveal-draw: SVG-vormen krijgen `pathLength="1"` + `stroke-dashoffset`. De CSS kiest de vormen rechtstreeks (niet `[pathLength]`, want Chrome herberekent de stijl niet als dat attribuut later via JS gezet wordt). De lijntjes van de strik-scheider, de karamellijn en de handtekening tekenen zich via `clip-path` (zo blijven hun afmetingen gelijk).
- De boogfoto op Home is de hero-foto; die opent via de hero-intro (S36, dezelfde clip-path). De foto in de Over-mij-teaser is geen boog en gebruikt reveal-fade.
- Beperkte beweging: meteen alles zichtbaar.
- Aangepaste tests: `S11` wacht op de reveal vóór het meten.
