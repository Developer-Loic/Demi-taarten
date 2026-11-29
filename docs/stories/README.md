# Stories – overzicht

## Aannames (te bevestigen)
De klant heeft de open vragen uit `docs/design/design.md` §12 nog niet beantwoord. Tot dan bouwen we met deze aannames:

- **Bestellen** is een aanvraag zonder online betaling. Demi bevestigt de bestelling en de betaling volgt apart. Formulieren worden voorlopig verstuurd via een formulierdienst of `mailto:`; de keuze is nog open (één gedeelde verstuur-hulpfunctie, zie S13).
- **Termijn:** minimaal 3 dagen op voorhand bestellen (vroegste datum = vandaag + 3 dagen). Afhalen en leveren zijn beide mogelijk; de leveringskost is "n.t.b.".
- **Prijzen:** "vanaf"-prijzen; ook subtotaal en totaal in mandje en bestelling zijn "vanaf"-bedragen.
- **Categorieën:** Cakes, Brookies, Cupcakes, Taarten, Overige (plus labels Vegan en Glutenvrij).
- **Productgegevens:** komen uit een eigen databestand (Astro content collection), inclusief ingrediënten, allergenen en sporen. Tot er echte gegevens zijn, gebruiken we voorbeelddata.
- **Instagram:** 6 handmatig gekozen tegels, met `@demi.taarten` als tijdelijke naam.
- **Foto's:** tijdelijke foto's tot er echte zijn.
- **Winkelmandje:** wordt bewaard in `localStorage`.
- **Taal:** Belgisch-Nederlands, je/jij-vorm.

Bijkomende aannames van de product owner (ook te bevestigen):
- **Allergenenpaneel:** zijpaneel (desktop) / bottom sheet (mobiel), zoals voorgesteld in design.md (open vraag 11).
- **Nieuwsbrief:** de band wordt gebouwd en verstuurt via dezelfde formulierdienst/mailto; een echte nieuwsbriefdienst is nog niet gekozen (open vraag 10).
- **Reviews, contactgegevens, Over mij-tekst, privacy en voorwaarden:** voorbeeldinhoud, duidelijk gemarkeerd, tot de klant echte inhoud levert.
- **Domeinnaam:** nog onbekend, instelbaar in de configuratie.

## Bouwvolgorde
1. Fundament (S01–S03)
2. Gedeelde layout (S04–S07)
3. Basiscomponenten (S08–S13)
4. Pagina's (S14–S28) – de opslagmodule van het winkelmandje zit in S21, omdat de mandjepagina die nodig heeft
5. Winkelmandje-logica, toast en vlieg-animatie (S29–S32)
6. Paginaovergangen en scroll-animaties (S33–S40)
7. Afronding (S41–S45)

## Overzicht

| ID | Titel | Prioriteit | Status |
|----|-------|------------|--------|
| [S01](S01-astro-project-playwright.md) | Astro-project en Playwright opzetten | Must | Klaar |
| [S02](S02-design-tokens-lettertypes.md) | Design tokens, basisstijlen en lettertypes | Must | Klaar |
| [S03](S03-productdata-site-instellingen.md) | Productdata en site-instellingen | Must | Klaar |
| [S04](S04-basislayout-aankondigingsbalk.md) | Basislayout, paginaroutes en aankondigingsbalk | Must | Klaar |
| [S05](S05-header-desktop.md) | Header met desktopnavigatie | Must | Klaar |
| [S06](S06-mobiel-menu.md) | Mobiel menu | Must | Klaar |
| [S07](S07-footer.md) | Footer | Must | Klaar |
| [S08](S08-knoppen-sectietitels-ornamenten.md) | Knoppen, sectietitels en ornamenten | Must | Klaar |
| [S09](S09-productkaart.md) | Productkaart | Must | Klaar |
| [S10](S10-allergenenpaneel.md) | Allergenenpaneel | Must | Klaar |
| [S11](S11-instagram-sectie.md) | Instagram-sectie | Should | Klaar |
| [S12](S12-cta-nieuwsbrief-band.md) | CTA- en nieuwsbrief-band | Should | Klaar |
| [S13](S13-formulierelementen.md) | Formulierelementen | Must | Klaar |
| [S14](S14-home-hero-usp.md) | Home: hero en USP-balk | Must | Klaar |
| [S15](S15-home-favorieten-over-mij-teaser.md) | Home: favorieten en Over mij-teaser | Must | Klaar |
| [S16](S16-home-stappen-reviews-nieuwsbrief.md) | Home: stappen, reviews, Instagram en nieuwsbrief | Should | Klaar |
| [S17](S17-aanbod-overzicht.md) | Aanbod: productoverzicht | Must | Klaar |
| [S18](S18-aanbod-filteren.md) | Aanbod: filteren | Should | Klaar |
| [S19](S19-galerij-raster-filters.md) | Galerij: fotoraster en filters | Should | Klaar |
| [S20](S20-galerij-lightbox.md) | Galerij: lightbox | Should | Klaar |
| [S21](S21-winkelmandje-overzicht-lege-staat.md) | Winkelmandje: opslag, overzicht en lege staat | Must | Klaar |
| [S22](S22-winkelmandje-aantallen-verwijderen.md) | Winkelmandje: aantallen, verwijderen en opmerking | Must | Klaar |
| [S23](S23-bestellen-formulier.md) | Bestellen: formulier met gegevens, afhalen/leveren en datum | Must | Klaar |
| [S24](S24-bestellen-overzicht-zonder-mandje.md) | Bestellen: bestellingsoverzicht en bestellen zonder mandje | Must | Klaar |
| [S25](S25-bestellen-versturen-bevestiging.md) | Bestellen: versturen en bevestiging | Must | Klaar |
| [S26](S26-over-mij.md) | Over mij | Should | Klaar |
| [S27](S27-contact.md) | Contact | Must | Klaar |
| [S28](S28-privacy-voorwaarden-404.md) | Privacy, algemene voorwaarden en 404-pagina | Should | Klaar |
| [S29](S29-toevoegen-aan-mandje.md) | Toevoegen aan mandje en teller-badge | Must | Klaar |
| [S30](S30-toast-toegevoegd.md) | Toast "Toegevoegd aan je mandje" | Should | Klaar |
| [S31](S31-vlieg-animatie-mandje.md) | Vliegende thumbnail en mandje-feedback | Could | Klaar |
| [S32](S32-animaties-in-mandje.md) | Animaties in het winkelmandje | Could | Klaar |
| [S33](S33-paginaovergangen.md) | Paginaovergangen | Should | Klaar |
| [S34](S34-gedeelde-elementen-morph.md) | Gedeelde elementen tussen pagina's (morph) | Could | Klaar |
| [S35](S35-scroll-reveal.md) | Scroll-animaties (reveal) | Should | Klaar |
| [S36](S36-hero-intro-badge-parallax.md) | Hero-intro, draaiende badge en parallax | Could | Klaar |
| [S37](S37-hover-effecten.md) | Hover- en tik-effecten | Should | Klaar |
| [S38](S38-filteranimatie.md) | Filteranimatie op Aanbod en Galerij | Could | Klaar |
| [S39](S39-animaties-panelen-menu-lightbox.md) | Animaties voor allergenenpaneel, mobiel menu en lightbox | Could | Klaar |
| [S40](S40-terug-naar-boven.md) | Terug-naar-boven-knop | Could | Klaar |
| [S41](S41-prefers-reduced-motion.md) | Beperkte beweging (prefers-reduced-motion) | Must | Testen |
| [S42](S42-schakelaar-beweging-beperken.md) | Schakelaar "Beweging beperken" | Could | Testen |
| [S43](S43-toegankelijkheid.md) | Toegankelijkheidscontrole | Must | Testen |
| [S44](S44-seo.md) | SEO, delen op sociale media en favicon | Should | Bezig |
| [S45](S45-performance.md) | Performance | Should | Te doen |

## Openstaande bugs
| Story | Bug | Status |
|-------|-----|--------|
| [S05](S05-header-desktop.md) | B1 – Sticky header bedekt ankerdoelen: na `/aanbod#allergenen` (footerlink) zit de titel op mobiel volledig onder de header; na de skiplink raakt de `h1` op desktop de compacte header. Geen `scroll-padding-top`. | Opgelost, hertest geslaagd |
