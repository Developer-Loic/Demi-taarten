# S27 – Contact
Status: Klaar
Prioriteit: Must

**Als** bezoeker met een vraag **wil ik** Demi makkelijk kunnen bereiken en de meest gestelde vragen nalezen **zodat** ik snel een antwoord krijg.

## Acceptatiecriteria
- [ ] Gegeven ik open `/contact`, dan zie ik een paginakop met eyebrow "CONTACT" en `h1` "Heb je een *vraag*?".
- [ ] Er is een blok Contactgegevens met e-mail (`mailto:`-link), telefoon (`tel:`-link), regio/afhaaladres en afhaalmomenten, allemaal uit de site-instellingen, elk met een icoon (`aria-hidden`); plus een secundaire knop "Stuur me een DM op Instagram" (nieuw tabblad, `rel="noopener"`).
- [ ] Er is een formulier in een glas-kaart met: Naam*, E-mail*, Onderwerp (select: Vraag over het aanbod, Allergieën, Op maat, Andere) en Bericht*, en een primaire knop "Verstuur".
- [ ] Gegeven ik open `/contact?onderwerp=allergieen` (bv. via "Stel een vraag" in het allergenenpaneel), dan is "Allergieën" voorgeselecteerd.
- [ ] Gegeven ik verstuur met lege verplichte velden of een ongeldig e-mailadres, dan verschijnen foutmeldingen (S13) en gaat de focus naar het eerste foute veld.
- [ ] Gegeven een geldig formulier en een eindpunt dat succes geeft (`page.route`), dan verschijnt een succesmelding "Bedankt voor je bericht! Ik antwoord zo snel mogelijk." (`role="status"`) en wordt het formulier leeggemaakt; bij een fout blijft alles ingevuld en verschijnt een foutmelding met `mailto:`-link. Zonder eindpunt wordt een `mailto:` geopend (S13).
- [ ] Er is een mini-FAQ "Veelgestelde vragen" met minstens 3 `<details>`: "Hoe lang op voorhand bestellen?" (min. 3 dagen), "Leveren jullie ook?" (ja, kost n.t.b.), "Kan ik allergieën doorgeven?"; elk opent en sluit met toetsenbord (Enter/Spatie).
- [ ] Werkt op mobiel (375px) en desktop (1280px): op 1280px formulier links en contactgegevens + FAQ rechts; op 375px eerst de contactgegevens (klikbare links met klikvlak ≥ 44px), dan het formulier, dan de FAQ.

## Design-notities
- design.md §7.7 Contact, §6.8 Formulieren, §6.5 Glas-infokaart.
- Wireframes: tabblad **Contact** (notitie over de mobiele volgorde).
- Aannames: contactgegevens en Instagram tijdelijk, formulierdienst of mailto.

## Buiten scope
- Kaart (Google Maps) of routebeschrijving.
- Spam-bescherming die afhangt van de gekozen formulierdienst (honeypot-veld mag wel).

## Beslissingen
- Paginakop met `Paginakop` (S17): eyebrow "Contact", titel "Heb je een *vraag*?", een korte intro (VOORBEELD) en geen strikje (zoals de wireframe en Galerij).
- Volgorde in de DOM: contactgegevens → formulier → FAQ, dus zo op mobiel. Vanaf 1024px zet een grid (`grid-template-areas`) het formulier links over twee rijen, met gegevens en FAQ rechts. Gevolg: op desktop komen de gegevens eerst in de Tab-volgorde (bewust aanvaard).
- Contactgegevens: lijst met nieuwe Lucide-iconen in `Icoon.astro` (mail, telefoon, locatie, klok; `aria-hidden`), allemaal uit `src/config/site.ts`. E-mail en telefoon zijn onderlijnde links van minstens 44px hoog. Afhaalmomenten als lijst dag/uren.
- Instagram: `Knop` secundair met icoon, `target="_blank" rel="noopener"` en een visueel verborgen "(opent in een nieuw tabblad)". Op mobiel volle breedte.
- Formulier in een `.glass`-kaart met `--sh-1` en de kop "Stuur me een bericht" (`h2`). Naam en E-mail staan vanaf 768px naast elkaar. Onderwerp-waarden: `aanbod`, `allergieen`, `op-maat`, `andere`. `?onderwerp=…` kiest een geldige waarde voor (in de browser, want de site is statisch); een onbekende waarde wordt genegeerd.
- Versturen met `koppelValidatie` + `verstuurFormulier('contact', { naam, email, onderwerp, bericht })`. Het onderwerp van de mail wordt "Vraag via de website: {onderwerp} – {naam}" als er een onderwerp gekozen is. Tijdens het versturen is de knop uitgeschakeld ("Bezig met versturen…").
- Succes: `Succesmelding` (S13, `role="status"`) onder het formulier, en het formulier wordt leeggemaakt. Fout: melding met `role="alert"` en een `mailto:`-link (zelfde tekst als bij Bestellen); alles blijft ingevuld. Geen eindpunt: mailto en de melding "Je mailprogramma werd geopend. Verstuur de mail om je bericht te versturen." (zoals S25).
- Honeypot: verborgen veld `website` (buiten beeld, `aria-hidden`, `tabindex="-1"`). Is het ingevuld, dan verschijnt de bedankmelding, maar wordt er niets verstuurd.
- FAQ: 4 `<details>` (VOORBEELD-antwoorden; de termijn komt uit `site.minBestelTermijnDagen`), samenvatting in Cormorant 20px, min. 56px hoog, met een chevron die draait.
- Testhaken zoals in S25 (`demiFormulierEindpunt`, `demiOpenMailto`).
- `tests/S04-basislayout.spec.ts`: h1 van `/contact` is nu "Heb je een vraag?".
- Tests: `tests/S27-contact.spec.ts`.
