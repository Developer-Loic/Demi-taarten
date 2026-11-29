# S23 – Bestellen: formulier met gegevens, afhalen/leveren en datum
Status: Klaar
Prioriteit: Must

**Als** klant **wil ik** mijn gegevens, afhaal- of leverwens en datum invullen **zodat** Demi weet wat, wanneer en voor wie ze moet bakken.

## Acceptatiecriteria
- [ ] Gegeven ik open `/bestellen`, dan zie ik `h1` "Bestellen" en een voortgangsindicator ① Mandje (afgevinkt) ─ ② Gegevens (actief, `aria-current="step"`) ─ ③ Bevestiging.
- [ ] Het formulier bevat de groepen (met `<fieldset>` + `<legend>`): **JOUW GEGEVENS** – Naam*, Telefoon*, E-mail*; **AFHALEN OF LEVEREN** – keuzekaartjes Afhalen / Leveren (Afhalen standaard gekozen); **DATUM** – Gewenste datum*, Tijdslot (select met voorbeeldslots); **GELEGENHEID & WENSEN** – Gelegenheid (select: Verjaardag, Huwelijk, Babyshower/doop, Communie/lentefeest, Andere), Tekst op de taart, Allergieën/opmerkingen (textarea); een checkbox "Ik ga akkoord met de algemene voorwaarden*" met link naar `/voorwaarden`; een primaire knop "Verstuur bestelling" op volle breedte.
- [ ] Velden gebruiken de componenten uit S13 en de juiste `type`/`autocomplete` (name, tel, email; adresvelden street-address, postal-code, address-level2).
- [ ] Gegeven ik kies "Leveren", dan verschijnen de verplichte velden Straat + nummer*, Postcode*, Gemeente* en de melding "Leveringskost: n.t.b., Demi laat dit weten bij de bevestiging."; gegeven ik kies opnieuw "Afhalen", dan verdwijnen ze en zijn ze niet meer verplicht.
- [ ] Het datumveld is `type="date"` met `min` = vandaag + 3 dagen (termijn uit de site-instellingen); het label vermeldt "(min. 3 dagen op voorhand)".
- [ ] Gegeven ik klik op "Verstuur bestelling" met lege verplichte velden, een ongeldig e-mailadres, een datum vóór de minimumdatum of zonder het vinkje, dan wordt er niets verstuurd, krijgen de foute velden een foutmelding (S13), gaat de focus naar het eerste foute veld en staat bovenaan een samenvatting "Controleer de gemarkeerde velden".
- [ ] Belgische telefoonnummers worden aanvaard in de vormen `0470 12 34 56`, `+32 470 12 34 56` en `050 12 34 56`.
- [ ] Onder het formulier staat een glas-kaart "Hoe gaat het verder?" met 3 stappen: ① Bevestiging per mail · ② Betaling (na bevestiging, niet online) · ③ Afhalen of levering.
- [ ] Werkt op mobiel (375px) en desktop (1280px): op 1280px staan Naam/Telefoon en Datum/Tijdslot telkens in 2 kolommen; op 375px is alles één kolom en de knop volle breedte.

## Design-notities
- design.md §7.5 Bestellen (velden, voortgang, "Hoe gaat het verder?"), §6.8 Formulieren (keuzekaartjes, datumveld met `min`).
- Wireframes: tabblad **Bestellen** (notitie "Adresvelden schuiven open als Leveren gekozen wordt").
- Aannames: aanvraag zonder online betaling, min. 3 dagen, afhalen + leveren, leveringskost n.t.b.

## Buiten scope
- Bestellingsoverzicht naast het formulier (S24).
- Versturen en bevestiging (S25).
- Uitsluiten van specifieke dagen (open vraag 2).
- Schuifanimatie van de adresvelden (mag eenvoudig; uitgebreid in S37).

## Beslissingen
- Pagina `src/pages/bestellen.astro` (S23–S25 samen). Velden met de S13-componenten. Groepen "Jouw gegevens", "Datum" en "Gelegenheid & wensen" zijn een `<fieldset>` met `<legend>` in label-stijl (kapitalen via CSS, met een nude lijn eronder). "Afhalen of leveren" is de `<fieldset>` van `Keuzekaartjes` zelf (legend in dezelfde stijl), zodat er geen dubbele legend is. De adresvelden staan in een eigen `<fieldset>` (visueel verborgen legend "Leveradres") net eronder.
- Adresvelden: verborgen én `disabled` bij Afhalen, zodat ze niet gevalideerd en niet verstuurd worden; bij Leveren zichtbaar, `required` en ingeschakeld. Postcode: `inputmode="numeric"`, `pattern="[0-9]{4}"`. Geen schuifanimatie (mag later, S37).
- Keuzekaartjes: Afhalen toont de regio, Leveren "Leveringskost n.t.b.".
- Datum: `min` wordt bij het bouwen gezet en in de browser opnieuw berekend met `zetMinDatum` (S13). Tijdsloten staan als VOORBEELD in `site.tijdsloten` (`src/config/site.ts`).
- Telefoon: patroon `BE_TELEFOON_PATROON` in `src/lib/telefoon.ts` (0 / +32 / 0032, dan 8 of 9 cijfers, met spaties, punten of /). Het is geschreven als `String.raw` en is geldig met de `v`-vlag die browsers voor `pattern` gebruiken (een ongeldig patroon wordt anders stil genegeerd).
- `koppelValidatie` (S13) heeft een nieuwe optie `bijOngeldig`. Die toont de samenvatting "Controleer de gemarkeerde velden" (`role="alert"`) boven het formulier; de focus gaat zoals in S13 naar het eerste foute veld. De bestaande formulieren werken ongewijzigd.
- `.veld` in `formulieren.css` kreeg `align-content: start`, zodat een veld naast een hoger veld (met foutmelding) niet uitrekt.
- Voortgang: `<ol>` met bolletjes. Een afgeronde stap toont een vinkje en een visueel verborgen "(afgerond)"; de actieve stap heeft `aria-current="step"` en een framboos bolletje. Op 375px is de voortgang compacter (13px, kortere lijntjes), zodat hij op één regel past.
- De link naar de voorwaarden opent in hetzelfde tabblad. Met de knop Terug vult de browser het formulier gewoonlijk opnieuw in (bfcache).
- 2 kolommen (Naam/Telefoon, Datum/Tijdslot, Gelegenheid/Tekst op de taart) vanaf 768px, daaronder één kolom.
- "Hoe gaat het verder?": `.glass` met `--sh-1`, een `<ol>` met 3 stappen (h3), 3 kolommen vanaf 768px, onder het formulier over de volle breedte (wireframe).
- Zonder JavaScript: een `<noscript>`-melding met het e-mailadres.
- Tests: `tests/S23-bestellen-formulier.spec.ts` (hulp: `tests/hulp/bestellen.ts`).
