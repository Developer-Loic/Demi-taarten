# S45 – Performance
Status: Te doen
Prioriteit: Should

**Als** bezoeker op mijn gsm **wil ik** dat de site snel laadt, ook met veel foto's en animaties **zodat** ik niet afhaak.

## Acceptatiecriteria
- [ ] Alle foto's gaan via Astro `<Image>`/`<Picture>` en worden als AVIF en WebP geleverd met `width`/`height` (geen verspringing) en `srcset`/`sizes` passend bij het raster.
- [ ] Alleen de hero-foto op Home laadt zonder `loading="lazy"` en met `fetchpriority="high"`; alle andere foto's hebben `loading="lazy"` en `decoding="async"`.
- [ ] De lettertypes worden zelf gehost of met `preconnect` geladen, de belangrijkste (Cormorant 500 en Jost 400) worden ge-preload, en tekst is zichtbaar tijdens het laden (`font-display: swap`).
- [ ] Er wordt geen ongebruikte JavaScript-bibliotheek meegeleverd; de totale JS per pagina is kleiner dan 50 kB (gzip), te controleren in de build-uitvoer of via het netwerk-paneel.
- [ ] Een Lighthouse-meting (mobiel, op de productiebuild via `npm run preview`) geeft voor Home, Aanbod en Bestellen minstens 90 voor Performance, Toegankelijkheid, Best Practices en SEO; de scores worden in de story genoteerd.
- [ ] Cumulative Layout Shift < 0.1 en Largest Contentful Paint < 2,5s in die meting.
- [ ] Animaties veroorzaken geen layout-werk: enkel `transform`, `opacity` (en spaarzaam `clip-path`/`filter`) worden geanimeerd; elementen met parallax of vlieg-animatie gebruiken `will-change` enkel tijdens de animatie.
- [ ] Werkt op mobiel (375px) en desktop (1280px): de Lighthouse-meting gebeurt mobiel; op desktop een visuele controle dat scrollen met reveal en parallax vloeiend is (geen zichtbare haperingen).

## Design-notities
- design.md §8.1 (alleen `transform`/`opacity`), §9 Foto-richtlijnen (AVIF/WebP, lazy behalve hero), §3 (fonts met `display=swap`).
- Wireframes: alle tabbladen.

## Buiten scope
- CDN, hosting en caching-instellingen van de server.
