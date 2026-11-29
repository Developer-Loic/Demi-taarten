# S40 – Terug-naar-boven-knop
Status: Klaar
Prioriteit: Could

**Als** bezoeker op een lange pagina **wil ik** met één klik terug naar boven kunnen **zodat** ik niet lang hoef te scrollen.

## Acceptatiecriteria
- [ ] Gegeven ik ben op een pagina en heb meer dan 2 schermhoogtes naar beneden gescrold, dan verschijnt rechtsonder een ronde icoonknop (44×44px) met toegankelijke naam "Terug naar boven", met fade + slide-up.
- [ ] Gegeven ik scrol terug tot minder dan 2 schermhoogtes, dan verdwijnt de knop en is hij niet meer focusbaar.
- [ ] Gegeven ik klik op de knop, dan scrolt de pagina vloeiend (`scroll-behavior: smooth`) naar boven en gaat de focus naar de skiplink of de bovenkant van de pagina.
- [ ] De knop overlapt niet met de toast (S30) of de sticky totaalbalk op het mandje (S21): op `/winkelmandje` mobiel staat hij erboven of is hij verborgen.
- [ ] Gegeven `prefers-reduced-motion: reduce`, dan springt de pagina meteen naar boven en verschijnt de knop zonder slide.
- [ ] Werkt op mobiel (375px) en desktop (1280px).

## Design-notities
- design.md §8.8 Terug naar boven-knop, §6.3 Icoonknop.
- Geen apart wireframe; geldt voor lange tabbladen zoals **Home** en **Aanbod**.

## Buiten scope
- Voortgangsbalk van het scrollen.

## Beslissingen
- Knop in `BaseLayout` (`TerugNaarBoven.astro`), met chevron-omlaag 180° gedraaid. Als hij verborgen is: `inert` + `aria-hidden` (niet focusbaar).
- Focus na de klik gaat naar een onzichtbaar `span.paginatop` (`tabindex="-1"`) helemaal bovenaan, vóór de skiplink. De volgende Tab is dus de skiplink.
- Overlap: op het mandje onder 1024px (sticky totaalbalk) is de knop verborgen zolang het mandje gevuld is. Onder 768px is hij verborgen zolang de toast open is. Op desktop staat de toast rechtsboven, de knop rechtsonder.
- Beperkte beweging: meteen naar boven (`behavior: auto`) en verschijnen zonder slide.
