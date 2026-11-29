# Demi-taarten – website

Website voor Demi-taarten. Communiceer met de gebruiker in het **Nederlands**.

## Werkwijze (altijd in deze volgorde)

1. **Inspiratie verzamelen** – de gebruiker zet voorbeeldfoto's/screenshots van websites die hij/zij mooi vindt in `docs/design/inspiratie/` en vertelt wat hij/zij wil.
2. **Design** – agent `designer` analyseert de inspiratie + wensen en schrijft `docs/design/design.md` (kleuren, lettertypes, sfeer, layout per pagina, componenten). Gebruiker keurt goed vóór er gebouwd wordt.
3. **Stories** – agent `story-writer` schrijft user stories in `docs/stories/` (één bestand per story, `S01-korte-naam.md`) met acceptatiecriteria. Overzicht + status in `docs/stories/README.md`. Gebruiker keurt goed.
4. **Bouwen** – agent `developer` lost stories één voor één op, volgens `design.md`.
5. **Testen** – agent `tester` controleert elke story tegen de acceptatiecriteria (automatische tests + visueel in de browser, desktop én mobiel). Pas als alles groen is gaat de story op **Klaar**.

Na elke opgeloste en geteste story: kort melden aan de gebruiker wat er af is en vragen of het mag gecommit worden.

## Story-statussen
`Te doen` → `Bezig` → `Testen` → `Klaar` (of terug naar `Bezig` als een test faalt)

## Techniek (voorstel, aanpasbaar)
- Statische site met **Astro** + gewone CSS (design tokens als CSS-variabelen)
- Tests met **Playwright** (`npm test`)
- Mobiel-eerst, toegankelijk (alt-teksten, contrast, toetsenbord)
