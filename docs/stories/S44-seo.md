# S44 – SEO, delen op sociale media en favicon
Status: Bezig
Prioriteit: Should

**Als** eigenaar **wil ik** dat mijn site goed vindbaar is in Google en mooi oogt als iemand een link deelt **zodat** nieuwe klanten mij vinden.

## Acceptatiecriteria
- [ ] Elke pagina heeft een unieke `<title>` in de vorm "{Pagina} – Demi-taarten" (Home: "Demi-taarten – Cakes, brookies & desserts op bestelling") en een unieke `<meta name="description">` van 120–160 tekens in het Nederlands.
- [ ] Elke pagina heeft een `<link rel="canonical">` en Open Graph-tags (`og:title`, `og:description`, `og:image`, `og:url`, `og:locale="nl_BE"`, `og:type`) en `twitter:card="summary_large_image"`; er is een standaard deel-afbeelding van 1200×630.
- [ ] Er is een `sitemap.xml` (bv. via `@astrojs/sitemap`) met alle publieke pagina's, zonder `/stijlgids` en 404; `robots.txt` verwijst naar de sitemap.
- [ ] `/stijlgids` heeft `noindex`.
- [ ] De homepage bevat gestructureerde data (JSON-LD) van het type `Bakery` met naam, URL, regio, telefoon, e-mail en Instagram (`sameAs`) uit de site-instellingen; de JSON is geldig (Playwright parset hem zonder fout).
- [ ] Het logo is als SVG beschikbaar (tekst omgezet naar paden) en wordt in header en footer gebruikt, zodat het niet afhangt van het laden van het lettertype.
- [ ] Er is een favicon: "D" in Parisienne, crème op een framboos cirkel, als SVG + PNG 32px + `apple-touch-icon` 180px.
- [ ] Werkt op mobiel (375px) en desktop (1280px): het logo ziet er op beide breedtes scherp en even groot uit als voorheen (visuele controle).

## Design-notities
- design.md §5 Logo (SVG, favicon), §9 Foto-richtlijnen (deel-afbeelding), §10 (`lang`).
- Wireframes: logo in de header en footer van elk tabblad.
- Aanname: domeinnaam nog onbekend → instelbaar in `astro.config` (`site`).

## Buiten scope
- Google Business-profiel, Search Console en analytics.
