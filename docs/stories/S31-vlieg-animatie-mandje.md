# S31 – Vliegende thumbnail en mandje-feedback
Status: Klaar
Prioriteit: Could

**Als** bezoeker **wil ik** zien hoe mijn dessert naar het mandje "vliegt" **zodat** toevoegen speels aanvoelt en ik zie waar mijn keuze terechtkomt.

## Acceptatiecriteria
- [ ] Gegeven ik klik op "In mijn mandje", dan toont de knop eerst kort (max. 300ms) een draaiend strikje/spinner en daarna "✓ Toegevoegd" (S29).
- [ ] Tegelijk vliegt een ronde kopie (48px) van de productfoto in een boog van de kaart naar het mandje-icoon in de header (600ms, `--ease-in-out`, via de Web Animations API met enkel `transform` en `opacity`), verkleint naar 16px en verdwijnt; daarna is het element uit de DOM verwijderd.
- [ ] Bij aankomst schudt het mandje-icoon kort (`rotate -8° → 8° → 0`, 400ms) en "popt" de teller-badge (`scale 1 → 1.35 → 1`, 350ms, `--ease-spring`).
- [ ] Gegeven de header is compact (gescrold) of het mobiele mandje-icoon is zichtbaar, dan vliegt de thumbnail naar het mandje-icoon dat op dat moment zichtbaar is.
- [ ] Gegeven ik klik snel meerdere keren, dan ontstaan er geen hangende kopieën (na 1s staan er geen vlieg-elementen meer in de DOM).
- [ ] Gegeven `prefers-reduced-motion: reduce`, dan vliegt er niets, schudt het icoon niet en verandert de badge zonder pop (Playwright `emulateMedia({ reducedMotion: 'reduce' })`).
- [ ] Werkt op mobiel (375px) en desktop (1280px): de boog eindigt op het zichtbare mandje-icoon op beide breedtes (visuele controle).

## Design-notities
- design.md §8.6 Toevoegen aan winkelmandje (stappen 1–3), §8.1 Motion-tokens, §8.9.
- Wireframes: notities (geel) over beweging op tabblad **Home**/**Aanbod**; header-badge op elk tabblad.

## Buiten scope
- Toast (S30).

## Beslissingen
- De spinner is een draaiend strikje-icoon (250ms), daarna volgt "Toegevoegd". Bij beperkte beweging komt meteen "Toegevoegd".
- Vlucht: een `<img>` van 48px (rond, `position: fixed`) volgt een kwadratische Bézier-boog (12 keyframes, enkel `transform` en `opacity`, 600ms `--ease-in-out`). Hij schaalt naar 16/48 en fadet in het laatste kwart.
- Er vliegt nooit meer dan één kopie tegelijk: een nieuwe klik breekt de vorige af. Een vangnet haalt de kopie na 850ms in elk geval weg.
- Het doel is het mandje-icoon dat op dat moment zichtbaar is (`[data-mandje-link]` met een rechthoek). De header heeft één mandje-link die mobiel en desktop dient.
- Het schudden van het icoon (400ms) en de pop van de badge (350ms, `--ease-spring`) starten bij aankomst. Bij beperkte beweging vliegt er niets en verandert enkel het getal.
