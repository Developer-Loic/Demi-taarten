# S41 – Beperkte beweging (prefers-reduced-motion)
Status: Testen
Prioriteit: Must

**Als** bezoeker die gevoelig is voor beweging **wil ik** dat de site mijn instelling "beweging beperken" respecteert **zodat** ik de site kan gebruiken zonder duizelig of afgeleid te worden.

## Acceptatiecriteria
- [ ] Er is een globale vangnetregel in de CSS: bij `prefers-reduced-motion: reduce` krijgen alle `animation-duration` en `transition-duration` 0.01ms, `animation-iteration-count: 1` en `scroll-behavior: auto`, met uitzondering van bewust gekozen korte fades via `--dur-reduced: 150ms`.
- [ ] Gegeven reduced motion (Playwright `emulateMedia({ reducedMotion: 'reduce' })`), dan:
  - [ ] zijn alle `data-reveal`-elementen meteen zichtbaar (opacity 1, geen transform) bij het laden;
  - [ ] speelt de hero-intro niet en staat de ronde badge stil;
  - [ ] is er geen parallax en geen vliegende thumbnail;
  - [ ] verlopen paginaovergangen als crossfade van max. 150ms of zonder animatie;
  - [ ] verschijnen allergenenpaneel, mobiel menu, lightbox en toast met enkel een fade (max. 150ms), zonder schuiven;
  - [ ] veranderen teller-badge, aantallen en bedragen zonder bounce of rol-animatie;
  - [ ] verschijnt de toast nog steeds (informatief).
- [ ] Een Playwright-test loopt over alle pagina's met reduced motion en controleert dat geen enkel element een lopende CSS-animatie heeft die langer duurt dan 150ms (`document.getAnimations()`).
- [ ] JavaScript-animaties (Web Animations API, tellers, FLIP) lezen `matchMedia('(prefers-reduced-motion: reduce)')` en slaan de beweging over.
- [ ] Alle functionaliteit (menu, filters, mandje, formulieren) werkt identiek met en zonder reduced motion.
- [ ] Werkt op mobiel (375px) en desktop (1280px): de test draait in beide Playwright-projecten.

## Design-notities
- design.md §8.9 prefers-reduced-motion (volledige lijst + globale regel), §10.
- Wireframes: alle gele bewegingsnotities op alle tabbladen moeten in deze modus uit of tot een fade beperkt zijn.

## Buiten scope
- Schakelaar "Beweging beperken" op de site zelf (S42).

## Beslissingen
- Eén bron van waarheid: de klasse `.minder-beweging` op `<html>`. Alle CSS-regels voor beperkte beweging (vangnet, componenten, paginaovergangen, reveal, hero) gebruiken die klasse in plaats van rechtstreeks `@media (prefers-reduced-motion: reduce)`. Zo kan de schakelaar van S42 hetzelfde gedrag aan- én uitzetten. Een inline script in de `<head>` zet de klasse vóór de eerste weergave; `src/scripts/beweging.ts` houdt ze bij (wijziging van de toestelinstelling, paginawissel, schakelaar).
- Alle JavaScript-animaties lezen `bewegingBeperkt()` uit `pagina.ts`. Die kijkt nu naar de klasse (en dus ook naar het toestel).
- Vangnet in `beweging.css`: `html.minder-beweging *, ::before, ::after` krijgen 0.01ms, één herhaling en `scroll-behavior: auto`. De bewust gekozen fades van 150ms (allergenenpaneel, mobiel menu, toast, lightbox) zetten hun duur terug met `!important` en een specifiekere selector. De crossfade van de paginaovergang zit op de `::view-transition-*`-pseudo-elementen, die `*` niet raakt.
- Zonder JavaScript is er geen klasse. Dan geldt enkel het vangnet, via de media query (`html:not(.js)`).
- `StrikTekening.astro`: `stroke-dasharray`/`stroke-dashoffset` hebben nu een eenheid (`1px`, met `pathLength="1"`), zodat het strikje zichzelf tekent. Bij beperkte beweging staat het er meteen volledig (`animation: none; stroke-dasharray: none`).
- Testinfrastructuur: `playwright.config.ts` leest optioneel `PORT` (standaard 4321). Zo botst de testserver niet met een andere preview die al draait.
