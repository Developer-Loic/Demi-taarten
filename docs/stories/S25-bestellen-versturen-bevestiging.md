# S25 – Bestellen: versturen en bevestiging
Status: Klaar
Prioriteit: Must

**Als** klant **wil ik** mijn bestelling kunnen versturen en een duidelijke bevestiging krijgen **zodat** ik zeker weet dat Demi mijn aanvraag ontvangen heeft.

## Acceptatiecriteria
- [ ] Gegeven een geldig ingevuld formulier (S23), wanneer ik op "Verstuur bestelling" klik, dan wordt de aanvraag verstuurd via de verstuur-hulpfunctie (S13) met: alle formuliervelden, de items uit het mandje (naam, aantal, vanaf-prijs) of de beschrijving "op maat", de opmerking en het totaal "vanaf".
- [ ] Tijdens het versturen is de knop uitgeschakeld en toont hij "Bezig met versturen…" zodat dubbel versturen niet kan.
- [ ] Gegeven het eindpunt antwoordt met succes (test met `page.route`, status 200), dan verschijnt de bevestigingsstaat: voortgangsstap ③ Bevestiging actief, een strikje-SVG dat zichzelf tekent (stroke-animatie ca. 900ms), de titel "Bedankt! Je bestelling is *goed ontvangen*", een samenvatting van de aanvraag (items, datum, afhalen/leveren), de tekst "Demi bevestigt je bestelling zo snel mogelijk per mail. De betaling volgt na die bevestiging." en een secundaire knop "Terug naar home".
- [ ] Na een geslaagde verzending is het mandje leeg (`localStorage`) en toont de teller-badge niets meer.
- [ ] De bevestiging krijgt de focus (titel met `tabindex="-1"`) en wordt aangekondigd via `role="status"`.
- [ ] Gegeven het eindpunt geeft een fout (status 500) of er is geen netwerk, dan blijft het formulier ingevuld, blijft het mandje bewaard en verschijnt "Er ging iets mis bij het versturen. Probeer opnieuw of mail naar {e-mailadres}." met een klikbare `mailto:`-link.
- [ ] Gegeven er is geen eindpunt ingesteld, dan opent een `mailto:`-link met onderwerp "Bestelling via de website – {naam}" en de aanvraag in de mailtekst, en toont de pagina een melding "Je mailprogramma werd geopend. Verstuur de mail om je bestelling te plaatsen."; het mandje wordt dan niet leeggemaakt.
- [ ] Werkt op mobiel (375px) en desktop (1280px): de bevestigingsstaat is gecentreerd en volledig leesbaar zonder horizontale scroll.

## Design-notities
- design.md §7.5 Bestellen (bevestiging), §6.8 Formulieren (succes), §8.8 (formulier verzonden: strikje tekent zichzelf).
- Wireframes: tabblad **Bestellen**, blok "Stap 3 – Bevestiging (na versturen)".
- Aanname: formulierdienst of mailto, keuze nog open.

## Buiten scope
- Online betaling.
- Automatische bevestigingsmail naar de klant (hangt af van de gekozen formulierdienst).
- Confetti-lijntjes (mogelijk later).

## Beslissingen
- `verstuurFormulier('bestelling', gegevens, { onderwerp })`: de verstuur-hulpfunctie (S13) kreeg een optie `onderwerp`, die zowel voor de mail als in de POST gebruikt wordt ("Bestelling via de website – {naam}").
- Verstuurde gegevens (leesbaar in de mail): `naam`, `telefoon`, `email`, `levering` (Afhalen/Leveren), `adres`, `datum` (dd/mm/jjjj), `tijdslot` en `gelegenheid` (de zichtbare tekst), `tekstOpTaart`, `allergieen`, `producten` (lijst "1× Naam (vanaf € 32 per stuk)"), `opMaat` (beschrijving bij een leeg mandje), `opmerking`, `totaal` ("vanaf € 56", of "n.t.b. (op maat)") en `voorwaarden: akkoord`.
- Tijdens het versturen: knop `disabled` met "Bezig met versturen…", het formulier `aria-busy`, en een vlag die een tweede verzending tegenhoudt.
- Bevestiging: het formulier en "Hoe gaat het verder?" verdwijnen. Stap 1 en 2 krijgen een vinkje en stap 3 krijgt `aria-current="step"`. Daaronder een poederroze kaart (max. 720px, gecentreerd) met `StrikTekening.astro` (strikje met `pathLength=1` en `stroke-dashoffset`, 900ms per lijn, kort na elkaar; uit bij `prefers-reduced-motion`), de titel als `h2` (de pagina houdt één `h1` "Bestellen") met `tabindex="-1"` en focus, een samenvatting (`<dl>`: Bestelling, Datum, Afhalen/Leveren), de tekst en de secundaire knop "Terug naar home". De sectie heeft `role="status"`.
- Na succes: `leegMandje()` (ook de opmerking). Het event werkt de teller-badge bij.
- Fout (status ≠ 2xx of netwerkfout): melding met `role="alert"` boven de knop, met een klikbare `mailto:`-link. Formulier en mandje blijven ongewijzigd.
- Geen eindpunt: mailto (via de hulpfunctie) en een melding met `role="status"`. Het mandje blijft, want we weten niet of de mail echt verstuurd wordt.
- Testhaken, zoals in S16: `window.demiFormulierEindpunt` (eindpunt) en `window.demiOpenMailto` (vangt de mailto-link op). In productie zijn ze er niet.
- Tests: `tests/S25-bestellen-versturen-bevestiging.spec.ts`.
