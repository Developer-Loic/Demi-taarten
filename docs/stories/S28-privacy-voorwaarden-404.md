# S28 – Privacy, algemene voorwaarden en 404-pagina
Status: Klaar
Prioriteit: Should

**Als** bezoeker **wil ik** kunnen nalezen wat er met mijn gegevens gebeurt en welke voorwaarden gelden, en niet vastlopen op een foute link **zodat** ik met vertrouwen bestel.

## Acceptatiecriteria
- [ ] De pagina's `/privacy` en `/voorwaarden` bestaan (status 200), gebruiken de gedeelde layout en een smalle tekstcontainer (720px), met `h1` "Privacyverklaring" en "Algemene voorwaarden".
- [ ] Beide bevatten duidelijk gemarkeerde voorbeeldtekst (bovenaan een kader "Voorbeeldtekst – nog na te kijken door Demi") met de kopjes: voor privacy – welke gegevens, waarvoor, hoe lang, je rechten, contact; voor voorwaarden – bestellen (aanvraag + bevestiging), termijn (min. 3 dagen), betaling (na bevestiging), afhalen/levering, annuleren, allergenen.
- [ ] De footerlinks (S07) en de link bij de akkoord-checkbox op `/bestellen` (S23) werken.
- [ ] Gegeven ik open een niet-bestaande URL (bv. `/bestaat-niet`), dan krijg ik een 404-pagina in de huisstijl met de titel "Oeps, deze pagina is *opgegeten*", een korte tekst en knoppen "Naar home" en "Bekijk het aanbod".
- [ ] Werkt op mobiel (375px) en desktop (1280px): tekst is leesbaar (max. ca. 65 tekens per regel) en zonder horizontale scroll.

## Design-notities
- design.md §3 (regellengte 65ch, smalle container), §6.11 Footer (links).
- Geen apart wireframe-tabblad; volg de paginakop-stijl van de tabbladen **Contact** en **Galerij**.

## Buiten scope
- Juridisch nagekeken teksten (komen van de klant).
- Cookiebanner (er worden geen tracking-cookies gebruikt).

## Beslissingen
- Nieuw component `src/components/TekstPagina.astro`: BaseLayout + `Paginakop` (eyebrow, h1, korte intro, zonder strikje, zoals Contact en Galerij) + `.container--narrow` (720px). Bovenaan staat standaard een kader (framboos stippellijn, info-icoon, `<aside>`) met "Voorbeeldtekst – nog na te kijken door Demi.". Alinea's zijn max. 65ch (globale regel uit S02); lijsten ook.
- `/privacy` (eyebrow "Privacy"): kopjes Welke gegevens, Waarvoor, Hoe lang, Je rechten, Contact. De tekst vermeldt dat het mandje enkel in de browser staat en dat er geen tracking-cookies zijn. `/voorwaarden` (eyebrow "Voorwaarden"): Bestellen, Termijn, Betaling, Afhalen en levering, Annuleren, Allergenen. Termijn, regio en e-mailadres komen uit `src/config/site.ts`. Alle tekst is VOORBEELD.
- 404: `src/pages/404.astro` (Astro bouwt `404.html`; `astro preview` en de meeste hosts geven die met status 404). Bevat de taartdoos-illustratie (S21), eyebrow "Fout 404", h1 "Oeps, deze pagina is *opgegeten*", een lead-zin, en de knoppen "Naar home" (primair) en "Bekijk het aanbod" (secundair; onder 480px onder elkaar op volle breedte). `noindex`. Achtergrond `--c-bg`, zodat het vlak niet overloopt in de poederroze footer.
- Footerlinks (S07) en de link bij de akkoord-checkbox (S23) bestonden al; de pagina's bestaan nu.
- Gevonden en opgelost: Astro haalt de spatie weg tussen een `</a>` of tekst en een regelovergang in de bron. Waar nodig staat nu `{' '}` (privacy, noscript op `/bestellen`, totaalbalk in het mandje).
- Tests: `tests/S28-privacy-voorwaarden-404.spec.ts`.
