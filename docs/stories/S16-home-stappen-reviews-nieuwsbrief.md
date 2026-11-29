# S16 – Home: stappen, reviews, Instagram en nieuwsbrief
Status: Klaar
Prioriteit: Should

**Als** bezoeker **wil ik** zien hoe bestellen werkt en wat andere klanten vinden **zodat** ik met vertrouwen bestel.

## Acceptatiecriteria
- [ ] Gegeven ik open `/`, dan staat na de Over mij-teaser een sectie "ZO EENVOUDIG" – "Hoe werkt *bestellen*?" met 3 glas-kaarten: "1 · Kies", "2 · Bestel", "3 · Geniet", elk met een korte uitleg; stap 2 vermeldt de termijn van minstens 3 dagen (uit de site-instellingen).
- [ ] Daarna een poederroze sectie "WAT KLANTEN ZEGGEN" met 3 reviewkaarten uit een databestand (voorbeeldreviews): 5 sterren in karamel (met tekstalternatief "5 op 5 sterren"), citaat in Cormorant italic en voornaam in label-stijl; bloemtak-lijntekeningen links en rechts.
- [ ] Op mobiel is de reviewsectie een slider met 1 kaart tegelijk, swipebaar (scroll-snap) en met bolletjes-navigatie; de bolletjes zijn knoppen met toegankelijke naam ("Review 2 van 3") en `aria-current` op de actieve. Er is geen automatisch afspelen.
- [ ] Daarna volgen de Instagram-sectie (S11) en de nieuwsbrief-band (S12), daarna de footer.
- [ ] Gegeven ik vul in de nieuwsbrief-band een ongeldig e-mailadres in en klik op "Inschrijven", dan verschijnt een foutmelding onder het veld (gekoppeld via `aria-describedby`) en wordt er niets verstuurd.
- [ ] Gegeven ik vul een geldig e-mailadres in en klik op "Inschrijven", dan wordt het verstuurd via de verstuur-hulpfunctie (S13) en verschijnt "Bedankt! Je bent ingeschreven." in het `aria-live`-gebied; bij een fout van het eindpunt verschijnt "Er ging iets mis, probeer het later opnieuw." en blijft het e-mailadres ingevuld. (Test met `page.route`.)
- [ ] Secties wisselen af tussen `--c-bg` en `--c-powder`.
- [ ] Werkt op mobiel (375px) en desktop (1280px): op 1280px staan stappen en reviews in 3 kolommen; op 375px staan de stappen onder elkaar en is de reviewslider zichtbaar met 1 kaart.

## Design-notities
- design.md §7.1 Home (stappen, reviews, Instagram, nieuwsbrief), §6.5 Glas-infokaart en Reviewkaart, §6.10, §8.8 (reviews-slider zonder autoplay).
- Wireframes: tabblad **Home**, blokken "Hoe werkt bestellen?", "Wat klanten zeggen", Instagram en "ZOETE UPDATES".

## Buiten scope
- Slide-animatie van de reviews (S35/S37).
- Echte reviews (open vraag 14).

## Beslissingen
- Componenten `src/components/home/Stappen.astro` en `src/components/home/Reviews.astro`; Home gebruikt daarna `InstagramSection` (S11) en `NieuwsbriefBand` (S12), daarna volgt de footer uit de layout.
- Stappen: genummerde lijst (`<ol>`) met 3 `.glass`-kaarten (`--r-lg`, titel Cormorant 24px als `h3`, korte tekst). Omdat het glas-effect op de effen achtergrond bijna onzichtbaar is, krijgen de kaarten `--sh-1`. De termijn in stap 2 komt uit `site.minBestelTermijnDagen` ("dag" bij 1). 3 kolommen vanaf 768px.
- Reviews in `src/data/reviews.ts` (TypeScript, zoals de Instagram-tegels in S11): `naam`, `tekst`, `sterren`. VOORBEELD-inhoud.
- De kop "WAT KLANTEN ZEGGEN" is een `h2` in eyebrow-stijl met een strikje eronder, zoals de wireframe (geen extra grote titel).
- Reviewkaart: `<figure>` met de sterren (`<p role="img" aria-label="5 op 5 sterren">`, 5 gevulde Lucide-sterren in karamel, zelf `aria-hidden`), `<blockquote>` (Cormorant italic 20px) en `<figcaption>` met "— Voornaam" in label-stijl. Bloemtakken linksonder en rechtsboven.
- Slider onder 1024px: scroll-snap-rij met kaarten van 100% breed. Swipen is gewoon horizontaal scrollen. De bolletjes zijn knoppen (klikvlak 44×44, zichtbaar bolletje 10px) met naam "Review n van 3", `aria-controls` en `aria-current="true"` op de actieve. Een klik scrolt naar die kaart; bij scrollen/swipen volgt `aria-current` mee. Geen autoplay. Zonder JavaScript staan de bolletjes verborgen (`hidden`), de rij blijft scrollbaar. Vanaf 1024px 3 kolommen zonder bolletjes.
- Nieuwsbrief (wijziging in `NieuwsbriefBand.astro`): `koppelValidatie` (S13) voor de controle en `verstuurFormulier('nieuwsbrief', { email })` voor het versturen. Rond de rij met veld en knop staat een `data-veld`-kader, zodat de foutmelding onder het veld komt (gekoppeld via `aria-describedby`); bij een leeg veld: "Vul je e-mailadres in.". Op groen is de foutmelding lichtroze in plaats van kersrood (kersrood op groen is onleesbaar) en krijgt het veld een lichtroze rand/ring. Uitkomst in het bestaande `aria-live`-gebied: "Bedankt! Je bent ingeschreven." (veld wordt leeggemaakt) of "Er ging iets mis, probeer het later opnieuw." (e-mailadres blijft staan). Dubbel versturen wordt tegengehouden zolang het verzoek loopt (`aria-busy`).
- Zolang `site.formulierEindpunt` leeg is, opent de hulpfunctie een `mailto:`-link (S13) en verschijnt ook de bedankmelding.
- Testhaak: `window.demiFormulierEindpunt` overschrijft het eindpunt, zodat de test met `page.route` succes (200) en fout (500) kan nabootsen. In productie is die variabele er niet.
- Afwisseling van de achtergronden: hero + USP (`--c-bg`) → favorieten (poederroze) → Over mij-teaser → stappen (`--c-bg`) → reviews (poederroze) → Instagram (`--c-bg`) → nieuwsbrief (groen). Strikt afwisselen is onmogelijk, omdat de stories zowel de favorieten als de reviews poederroze maken en er twee secties tussen staan. Daarom is de Over mij-teaser een "fotoband": de foto loopt tot aan de schermrand en scheidt de vlakken; het tekstdeel staat op `--c-bg`. Stappen en het tekstdeel van de teaser hebben dus dezelfde kleur. **Graag bevestigen door de product owner.**
- Tests: `tests/S16-home-stappen-reviews-nieuwsbrief.spec.ts`.
