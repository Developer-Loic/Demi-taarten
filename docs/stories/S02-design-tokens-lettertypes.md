# S02 – Design tokens, basisstijlen en lettertypes
Status: Klaar
Prioriteit: Must

**Als** bezoeker **wil ik** dat de hele site dezelfde zachte kleuren en chique lettertypes gebruikt **zodat** ze verzorgd en herkenbaar aanvoelt.

## Acceptatiecriteria
- [ ] Gegeven het bestand met globale stijlen (bv. `src/styles/tokens.css`), dan bevat het alle CSS-variabelen uit design.md: kleuren (§2), typeschaal met `clamp()` (§3), spacing `--sp-1` t/m `--sp-10`, hoeken `--r-*`, schaduwen `--sh-1..3` (§4) en motion-tokens `--dur-*` en `--ease-*` (§8.1), met exact de waarden uit design.md.
- [ ] Gegeven een willekeurige pagina, wanneer ik de berekende stijl van `<body>` opvraag, dan is de achtergrond `#FBF4F1` (rgb(251, 244, 241)), de tekstkleur `#3B2A25` en het lettertype Jost.
- [ ] Gegeven een `h1`, `h2` of `h3`, dan gebruikt die Cormorant Garamond; een element met de klasse voor script-accent (bv. `.script`) gebruikt Parisienne in framboos `#9E4A5A`.
- [ ] Gegeven een element met de label-/eyebrow-klasse, dan is de tekst in hoofdletters, Jost 500, met `letter-spacing` 0.18em.
- [ ] De lettertypes worden geladen met `display=swap` en enkel de gewichten uit §3 (Cormorant 500, 600, 500 italic; Parisienne 400; Jost 400, 500). Controle: in het netwerkverzoek of de `@font-face`-regels komen geen andere gewichten voor.
- [ ] Er is een container-klasse met max. breedte 1200px en zijpadding 20px (mobiel) / 40px (vanaf 768px), en een smalle variant van 720px.
- [ ] Lopende tekst (`p` in een tekstcontainer) heeft `max-width: 65ch`.
- [ ] Een tijdelijke stijlgids-pagina `/stijlgids` toont alle kleuren, koppen, labels en tekstgroottes, zodat de tokens visueel te controleren zijn. Deze pagina staat niet in de navigatie en heeft `noindex`.
- [ ] Werkt op mobiel (375px) en desktop (1280px): op `/stijlgids` is de hero-titel ca. 44px op 375px en ca. 72px op 1280px (visuele controle + berekende `font-size`).

## Design-notities
- design.md §2 Kleurenpalet (incl. contrastregels), §3 Typografie, §4 Spacing/hoeken/schaduwen/glas-effect, §8.1 Motion-tokens.
- Breakpoints `sm 480 · md 768 · lg 1024 · xl 1280` (mobiel-eerst, `min-width`).
- Glas-effect als hulpklasse (`.glass`) met fallback zonder `backdrop-filter`.
- Wireframes: legenda bovenaan elk tabblad (framboos = accent, groen = contrast).

## Buiten scope
- Componenten zoals knoppen en kaarten (S08 e.v.).
- Ornament-SVG's (S08).
- Reduced-motion-regels (S41).

## Beslissingen
- Tokens in `src/styles/tokens.css`, basisstijlen in `src/styles/global.css` (importeert de tokens); `BaseLayout.astro` laadt `global.css` en de Google Fonts.
- Vloeiende typeschaal: `clamp()` lineair tussen viewport 375px (mobielwaarde) en 1280px (desktopwaarde), zodat de hero-titel exact 44px resp. 72px is op de twee testbreedtes. `--fs-script` = `1.15em` (relatief t.o.v. de omringende titel).
- Extra tokens die niet letterlijk in design.md staan maar eruit volgen: `--ff-heading/--ff-script/--ff-body`, `--lh-display/--lh-h1/--lh-body`, `--ls-label`, `--container-max/--container-narrow/--container-pad`.
- Breakpoints kunnen niet als CSS-variabele in media queries; ze staan als commentaar bovenaan `tokens.css` en worden als vaste `min-width`-waarden gebruikt.
- Klassen: `.display` (hero-titel), `.script`, `.lead`, `.label` en `.eyebrow` (eyebrow = label in framboos), `.small`, `.muted`, `.container`, `.container--narrow`, `.prose`, `.glass` (met `@supports`-fallback), `.visually-hidden`. Basis-focusstijl (`:focus-visible`, framboos outline, offset 3px) volgens §6.3.
- 65ch geldt voor `p` binnen `.prose` en `.container--narrow`.
- Fonts via één Google Fonts-link (`display=swap`) met preconnect. De test controleert de URL-parameters (gewichten) en eventuele eigen `@font-face`-regels; de cross-origin CSS van Google zelf kan in de browser niet uitgelezen worden.
- De test op exacte tokenwaarden leest het bronbestand `tokens.css`, omdat de CSS-minifier in de build waarden herschrijft (bv. `rgba(...)` naar hex8).
- `/stijlgids` gebruikt `noindex, nofollow` en wordt nergens gelinkt.
