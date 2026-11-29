# S34 – Gedeelde elementen tussen pagina's (morph)
Status: Klaar
Prioriteit: Could

**Als** bezoeker **wil ik** dat een productfoto mee "verhuist" naar de volgende pagina **zodat** ik visueel volg welk dessert ik bekijk.

## Acceptatiecriteria
- [ ] Elke productfoto op Home en Aanbod heeft `view-transition-name: product-[slug]` (uniek per pagina).
- [ ] Gegeven ik klik op Home op de naam van een favoriet, dan navigeer ik naar `/aanbod#[slug]` en morpht de productfoto van zijn plek op Home naar dezelfde kaart op Aanbod; de pagina scrolt naar die kaart.
- [ ] Gegeven ik ga van `/winkelmandje` naar `/bestellen`, dan morphen de productfoto's van het mandje naar de thumbnails in het bestellingsoverzicht (desktop).
- [ ] De paginatitel (`h1`) morpht licht (fade + scale 0.98 → 1) tussen pagina's.
- [ ] Er staan nooit twee elementen met dezelfde `view-transition-name` op één pagina (Playwright-controle: alle namen op een pagina zijn uniek), anders slaat de browser de overgang over.
- [ ] Werkt op mobiel (375px) en desktop (1280px): ook vanuit de carrousel op mobiel morpht de foto naar Aanbod (visuele controle).

## Design-notities
- design.md §8.2 (gedeelde elementen/morph).
- Wireframes: tabbladen **Home** → **Aanbod** en **Winkelmandje** → **Bestellen**.

## Buiten scope
- Lightbox-groei in de galerij (S39).

## Beslissingen
- Afwijking: niet elke productfoto heeft vast een `view-transition-name`. Een naam laat een element tijdens de overgang uit zijn ouder "ontsnappen" (het mobiele carrouselvenster zou niet meer knippen). Daarom krijgen enkel de foto van het aangeklikte product (Home → Aanbod) en de mandjefoto's (Winkelmandje → Bestellen) bij `astro:before-preparation` de naam `product-[slug]` (met `view-transition-class: product`), op de oude én de nieuwe pagina. Na 900ms worden de namen weer weggehaald. Zo is elke naam altijd uniek.
- De doelkaart op Aanbod wordt meteen getoond (geen scroll-reveal), zodat de morph op een zichtbare kaart landt.
- Mandje → Bestellen: het bestellingsoverzicht wordt al vóór de snapshot gevuld (`vulBestelOverzicht`) en zichtbaar gezet (`data-mandje-staat`), anders is er niets om naartoe te morphen (enkel desktop, mobiel is het overzicht ingeklapt).
- Productfoto's zonder tegenhanger schuiven mee met de hoofdinhoud.
- Paginatitel: oud fadet uit (200ms), nieuw `fade + scale(0.98 → 1)` (500ms). Voorbeeldkoppen kunnen uitgesloten worden met `data-geen-morph` (nodig voor de tweede `h1` in de stijlgids).
