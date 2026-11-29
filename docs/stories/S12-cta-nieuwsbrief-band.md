# S12 – CTA- en nieuwsbrief-band
Status: Klaar
Prioriteit: Should

**Als** bezoeker **wil ik** onderaan een duidelijke uitnodiging om te bestellen of me in te schrijven **zodat** ik weet wat mijn volgende stap is.

## Acceptatiecriteria
- [ ] Er is een `CtaBand`-component: groen vlak volle breedte, titel "Iets speciaals in *gedachten*?" (accentwoord in lichtroze) en een donker-omgekeerde knop (crème, groene tekst) "Bestel op maat" naar `/bestellen`. Titel en knoptekst/-link zijn instelbaar (bv. "Zin in iets zoets?" + "Bekijk het aanbod" op Over mij).
- [ ] Er is een `NieuwsbriefBand`-component: groen vlak, titel "ZOETE UPDATES" in crème Cormorant kapitalen, korte tekst "Nieuwe smaken · seizoensspecials · acties", een e-mailveld met zichtbaar label (mag visueel verborgen zijn maar wel aanwezig voor schermlezers) en een framboos knop "Inschrijven".
- [ ] Het e-mailveld is van het type `email`, heeft `autocomplete="email"` en een crème achtergrond; de knop is van het type `submit` binnen een `<form>`.
- [ ] De band heeft een leeg `aria-live="polite"`-gebied waarin later (S16) de bevestiging of foutmelding komt.
- [ ] Beide banden hebben bloemtak-lijntekeningen in lichtroze (lage opacity) in de hoeken, `aria-hidden="true"`.
- [ ] Alle tekst op groen is crème of lichtroze (contrast volgens §2).
- [ ] Werkt op mobiel (375px) en desktop (1280px): op 1280px titel links en knop/veld rechts; op 375px onder elkaar, knop en veld volle breedte.

## Design-notities
- design.md §6.10 Nieuwsbrief / CTA-band, §6.3 Knop donker (omgekeerd), §6.8 Formulieren (fout).
- Wireframes: templates `t-newsletter` (tabblad **Home**) en `t-cta` (tabbladen **Aanbod** en **Over mij**).
- Aanname: nieuwsbriefdienst nog niet gekozen (open vraag 10).

## Buiten scope
- Validatie en versturen van de inschrijving (S16, met de verstuur-hulpfunctie uit S13).
- Koppeling met Mailchimp/Brevo of dubbele opt-in.

## Beslissingen
- `src/components/CtaBand.astro`: props `titel` (accentwoord tussen sterretjes, standaard "Iets speciaals in \*gedachten\*?"), `knopTekst`, `knopHref`, `kopNiveau` en `id`. Het accentwoord gebruikt de script-stijl (Parisienne), zoals elk accentwoord in een titel (§3), maar in lichtroze in plaats van framboos, voor het contrast op groen (5,9:1). De wireframe toont het cursief; we volgen hier de algemene regel uit §3.
- `src/components/NieuwsbriefBand.astro`: titel "Zoete updates" met `text-transform: uppercase` (dus "ZOETE UPDATES" op het scherm, rustiger voor schermlezers), korte tekst, `<form>` met een visueel verborgen `<label>` "E-mailadres", `input type="email" autocomplete="email" required` (crème, 16px) en een primaire knop `type="submit"`. Onder het formulier staat een leeg `aria-live="polite"`-gebied (`data-nieuwsbrief-melding`) voor S16.
- Tot S16 houdt een klein script het versturen tegen (`preventDefault`). Zo komt het e-mailadres niet als `?email=…` in de URL.
- Beide banden hebben de klassen `op-groen` (lichtroze focus-outline) en `bloemtak-vlak`, met een bloemtak linksboven en rechtsonder. Op de banden zijn de takken kleiner (88px mobiel, 120px desktop) en zachter (opacity 0,3), zodat ze de titel niet storen.
- Indeling vanaf 768px: titel links, knop of formulier rechts. Op desktop vormen veld en knop samen één pil, zoals de wireframe. Daaronder staat alles onder elkaar, met knop en veld over de volle breedte.
- Tests: `tests/S12-cta-nieuwsbrief-band.spec.ts` (met een controle van de tekstkleur van elk tekstknooppunt op groen).
