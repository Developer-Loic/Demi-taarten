# S42 – Schakelaar "Beweging beperken"
Status: Testen
Prioriteit: Could

**Als** bezoeker **wil ik** op de site zelf de animaties kunnen uitzetten, ook als mijn toestel dat niet instelt **zodat** ik zelf kies hoeveel beweging ik zie.

## Acceptatiecriteria
- [ ] In de footer staat een schakelaar "Beweging beperken" (`<button role="switch" aria-checked="false|true">` of een checkbox met label).
- [ ] Gegeven ik zet de schakelaar aan, dan krijgt `<html>` een klasse (bv. `.minder-beweging`) die exact hetzelfde gedrag geeft als `prefers-reduced-motion: reduce` (S41), zonder herladen.
- [ ] De keuze wordt bewaard in `localStorage` en is na herladen en op andere pagina's nog actief; de klasse wordt al in de `<head>` gezet zodat er bij het laden geen animatie "flitst".
- [ ] Gegeven het toestel staat al op reduced motion, dan staat de schakelaar standaard aan.
- [ ] De schakelaar blijft zijn staat houden na client-side navigatie (S33).
- [ ] Werkt op mobiel (375px) en desktop (1280px): de schakelaar is bereikbaar met toetsenbord, heeft een klikvlak van minstens 44px en zichtbare focus.

## Design-notities
- design.md §8.9 (laatste punt: optionele schakelaar in de footer), §6.11 Footer.
- Wireframes: tabblad-onderkant (footer) – de schakelaar staat nog niet in de wireframes; plaats hem in de groene onderbalk.

## Buiten scope
- Andere weergave-instellingen (donkere modus, lettergrootte).

## Beslissingen
- `<button role="switch">` in de groene onderbalk van de footer, rechts naast de juridische links (mobiel eronder). Een pil-schakelaar (crème rand en bol; aan = lichtroze baan met groene bol) en de tekst "Beweging beperken" in crème. Focus: lichtroze outline (zoals de andere links op groen). Klikvlak minstens 44px hoog.
- De schakelaar zet dezelfde klasse `.minder-beweging` op `<html>` als het toestel (S41). Alle regels voor beperkte beweging hangen aan die klasse, dus het gedrag is exact gelijk.
- Opslag: `localStorage` `demi-beweging` = `beperkt` of `normaal`. Een eigen keuze gaat vóór de toestelinstelling. Wie het toestel op "beweging beperken" heeft staan, ziet de schakelaar standaard aan, maar mag hem bewust uitzetten. Zonder eigen keuze volgt de site wijzigingen van de toestelinstelling meteen. Werkt localStorage niet, dan geldt de keuze tot de pagina herladen wordt.
- Het inline script in de `<head>` zet de klasse vóór de eerste weergave. De weergave van de schakelaar volgt de klasse via CSS (geen verspringing), en `aria-checked` wordt door `src/scripts/beweging.ts` bijgewerkt, ook na een client-side navigatie (`astro:after-swap`/`astro:page-load`) en vanuit andere tabbladen (`storage`-event).
- Bij het aanzetten tijdens het bekijken gaan lopende animaties meteen naar hun eindstaat (`getAnimations().finish()`), zodat bv. een reveal die net startte niet halverwege blijft hangen.
- Zonder JavaScript werkt de schakelaar niet en is hij verborgen.
