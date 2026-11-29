# S24 – Bestellen: bestellingsoverzicht en bestellen zonder mandje
Status: Klaar
Prioriteit: Must

**Als** klant **wil ik** tijdens het invullen zien wat ik bestel, of een taart op maat kunnen beschrijven als mijn mandje leeg is **zodat** ik altijd een volledige aanvraag kan doen.

## Acceptatiecriteria
- [ ] Gegeven het mandje bevat items (via `localStorage`), wanneer ik `/bestellen` open, dan staat naast het formulier een sticky glas-kaart "JE BESTELLING" met per item een thumbnail (56px), naam, aantal en prijs, en onderaan "Totaal vanaf € …" en "Levering n.t.b.".
- [ ] Het overzicht bevat een link "Mandje aanpassen" naar `/winkelmandje`.
- [ ] De opmerking uit het mandje (S22) wordt getoond in het overzicht en mee opgenomen in de aanvraag.
- [ ] Gegeven het mandje is leeg, wanneer ik `/bestellen` open, dan vervangt een blok "Wat wil je bestellen?" het overzicht, met een verplichte textarea "Beschrijf je wens (soort dessert, smaak, aantal personen)*" en een link "Of kies uit het aanbod" naar `/aanbod`; de voortgangsstap "Mandje" wordt dan niet als afgevinkt getoond.
- [ ] Gegeven het mandje is leeg en ik verstuur zonder beschrijving, dan krijgt die textarea een foutmelding zoals de andere verplichte velden (S23).
- [ ] Werkt op mobiel (375px) en desktop (1280px): op 1280px staat het overzicht rechts naast het formulier en blijft het in beeld bij scrollen; op 375px staat het overzicht bovenaan als ingeklapte `<details>` met samenvatting "Toon je bestelling – vanaf € 56", die openklapt bij tikken.

## Design-notities
- design.md §7.5 Bestellen (sticky overzicht, bestellen zonder mandje, mobiel `<details>`).
- Wireframes: tabblad **Bestellen** (glas-kaart "Je bestelling", `details` "Toon je bestelling – € 56").

## Buiten scope
- Versturen (S25).
- Morph van productfoto's van mandje naar overzicht (S34).

## Beslissingen
- Het overzicht en het blok "Wat wil je bestellen?" staan in het `<form>` en vóór de velden in de DOM. Op mobiel staan ze daardoor bovenaan; vanaf 1024px zet het grid ze rechts (360px, plakkend onder de compacte header). Gevolg: op desktop komt de rechterkolom eerst in de Tab-volgorde. Dat is bewust zo, want de beschrijving bij een leeg mandje moet in het formulier zitten om gevalideerd te worden.
- Twee weergaven van hetzelfde overzicht: een glas-kaart "JE BESTELLING" (vanaf 1024px) en een ingeklapte `<details>` "Toon je bestelling – vanaf € 56" (onder 1024px). Het script vult beide in; CSS toont er één.
- Per item: thumbnail 56×56 (`object-fit: cover`, uit de productcatalogus van S21), naam en "{aantal} × vanaf € {prijs}". Onderaan Levering n.t.b. en Totaal (vanaf-bedrag), en de tekstlink "Mandje aanpassen" (44px hoog).
- De opmerking uit het mandje staat cursief in het overzicht ("Opmerking: …") en gaat als `opmerking` mee in de aanvraag.
- Leeg mandje: de textarea `wens` is enkel dan ingeschakeld en verplicht (foutmelding "Beschrijf wat je wilt bestellen."). Stap "Mandje" krijgt dan geen vinkje.
- Een wijziging van het mandje in een ander tabblad werkt het overzicht bij (`bijWijziging`), behalve na de bevestiging.
- Tests: `tests/S24-bestellen-overzicht-zonder-mandje.spec.ts`.
