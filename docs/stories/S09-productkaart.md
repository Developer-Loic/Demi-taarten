# S09 – Productkaart
Status: Klaar
Prioriteit: Must

**Als** bezoeker **wil ik** elk dessert in een overzichtelijke kaart zien met foto, prijs en knoppen **zodat** ik snel kan kiezen en meer info kan opvragen.

## Acceptatiecriteria
- [ ] Er is een `ProductCard`-component die een product uit de collectie (S03) toont: foto 4:5 bovenaan met afgeronde hoeken, categorie (label-stijl, cacao), naam (Cormorant 600, `h3`), korte beschrijving (max. 2 regels, afgekapt met "…"), prijsregel "vanaf € 32 · 8–10 pers." (Jost 500).
- [ ] Gegeven een product met label `bestseller`, `vegan` of `glutenvrij`, dan toont de kaart linksboven op de foto een chip ("Bestseller", "Vegan", "Glutenvrij"); vegan/glutenvrij gebruiken saliegroen `#DCE5E0` als achtergrond.
- [ ] Onderaan staan twee knoppen naast elkaar: een allergenen-knop ("Allergenen", secundair klein) en een primaire knop "In mijn mandje" (mag op smalle kaarten als icoonknop met toegankelijke naam "Framboos-pistache cake in mijn mandje").
- [ ] De hele kaart is géén link; de productnaam is wel een link naar het anker van het product op `/aanbod` (bv. `/aanbod#framboos-pistache-cake`), en de kaart heeft dat `id`.
- [ ] De kaart heeft achtergrond `--c-surface`, hoek `--r-lg`, schaduw `--sh-1`.
- [ ] De foto heeft de `fotoAlt` uit de data en `loading="lazy"`.
- [ ] De prijs wordt in Belgisch formaat getoond ("€ 32" of "€ 32,50").
- [ ] De knoppen hebben een data-attribuut met de product-slug zodat latere stories (S10, S29) ze kunnen koppelen; klikken doet in deze story nog niets of opent enkel het paneel als S10 al klaar is.
- [ ] Werkt op mobiel (375px) en desktop (1280px): op `/stijlgids` staan 3 kaarten in een raster van 1 kolom (<480px), 2 kolommen (≥480px) en 3 kolommen (≥1024px); knoppen lopen niet buiten de kaart.

## Design-notities
- design.md §6.4 Productkaart (opbouw, grid), §9 Foto-richtlijnen, §2 (saliegroen voor labels).
- Wireframes: tabblad **Aanbod** (template `t-product`, chip "Bestseller").

## Buiten scope
- Allergenenpaneel zelf (S10).
- Toevoegen aan mandje (S29).
- Hover-lift en foto-zoom (S37).
- Carrousel op Home (S15).

## Beslissingen
- `src/components/ProductCard.astro` krijgt een product uit de collectie (`product`) en optioneel `kopNiveau` (standaard `h3`). De kaart is een `<article id="{slug}">` met `aria-labelledby` naar de naam. Enkel de naam is een link (`/aanbod#{slug}`).
- Foto: vult de bovenkant van de kaart, met de bovenhoeken mee afgerond (`--r-lg`), zoals "hoeken mee afgerond" in §6.4 en de wireframe. Het tekstdeel heeft 20px padding. Astro `<Image>` met `loading="lazy"`; het formaat (AVIF/WebP, srcset) wordt in S45 verfijnd.
- Chips: één per label, linksboven op de foto, `--r-sm` (§4: chips). "Bestseller" in wit-room, "Vegan" en "Glutenvrij" in saliegroen; tekst in chocolade (contrast > 9:1). Niet in kapitalen, zodat ze rustig blijven naast het categorielabel.
- Prijsregel via `src/lib/formaat.ts` → `formatPrijs()`: "€ 32" bij hele bedragen, anders "€ 32,50" (`Intl.NumberFormat('nl-BE')`), met een harde spatie na €.
- Knoppen: Allergenen (`.knop--secundair.knop--klein` met i-icoon, `aria-controls`/`aria-expanded` voor S10) en mandje (`.knop--primair`, `aria-label` "{naam} in mijn mandje"). Beide hebben `data-slug`; de mandje-knop ook `data-mandje-toevoegen` (S29).
- De mandje-knop past zich aan de breedte van de kaart aan (container query op het tekstdeel): "+ In mijn mandje" als er plaats is (≥ 360px tekstbreedte), "+ Mandje" zoals in de wireframe (280–359px), en enkel het plus-icoon (48×48) op smallere kaarten. Onder 215px verliest de allergenen-knop zijn i-icoon. De toegankelijke naam blijft altijd "{naam} in mijn mandje".
- Raster: globale klasse `.productraster` in `global.css` (1 kolom, 2 vanaf 480px, 3 vanaf 1024px; gap 16/24/32px), zodat Home en Aanbod hem kunnen hergebruiken.
- Tests: `tests/S09-productkaart.spec.ts` (de rastertest zet de vensterbreedte op 375, 479, 480, 768, 1023, 1024 en 1280px).
