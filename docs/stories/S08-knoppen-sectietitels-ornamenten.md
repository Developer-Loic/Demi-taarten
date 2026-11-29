# S08 – Knoppen, sectietitels en ornamenten
Status: Klaar
Prioriteit: Must

**Als** bezoeker **wil ik** herkenbare knoppen en mooi aangeklede titels **zodat** ik meteen zie waar ik kan klikken en de site chic oogt.

## Acceptatiecriteria
- [ ] Er is een knop-component (werkt als `<a>` én als `<button>`) met de varianten **primair** (framboos, crème tekst), **secundair** (transparant, 1.5px framboos rand, framboos tekst), **donker** (groen, crème tekst) en **donker-omgekeerd** (crème, groene tekst); allemaal pilvormig, Jost 500 14px kapitalen, padding 14px 28px, min-hoogte 48px.
- [ ] Gegeven een primaire knop, wanneer ik er met de muis over ga, dan wordt de achtergrond `#843C4B`.
- [ ] Gegeven een knop met focus via het toetsenbord, dan is er een outline van 2px framboos met offset 3px; op een groene achtergrond is de outline lichtroze.
- [ ] Gegeven een uitgeschakelde knop (`disabled` of `aria-disabled="true"`), dan heeft die een nude achtergrond, cacao tekst en reageert hij niet op klikken.
- [ ] Er is een tekstlink-stijl (framboos, onderlijnd 1px, offset 4px) en een icoonknop (cirkel 44×44px, hover poederroze).
- [ ] Er is een sectietitel-component: eyebrow-label (framboos, kapitalen) → titel (Cormorant, `h2` standaard, niveau instelbaar) met optioneel één script-accentwoord → strik-ornament of karamel lijntje.
- [ ] Er is een strikje-scheider (lijn 80px nude – strik-SVG 28px lichtroze of karamel – lijn) en een karamel lijntje (48×2px); beide `aria-hidden="true"`.
- [ ] Er is een bloemtak-lijntekening (SVG, lichtroze, 40% opacity) die in hoeken van een sectie geplaatst kan worden, `aria-hidden="true"`.
- [ ] Alle componenten staan op `/stijlgids` zodat ze visueel gecontroleerd kunnen worden.
- [ ] Werkt op mobiel (375px) en desktop (1280px): op `/stijlgids` zijn alle knoppen leesbaar en minstens 48px hoog.

## Design-notities
- design.md §6.3 Knoppen, §3 (sectietitels: eyebrow → titel → ornament), §4 Ornamenten en Iconen.
- Wireframes: `.btn`, `.btn.sec`, `.eyebrow`, `.bow` (🎀) op de tabbladen **Home** en **Aanbod**.

## Buiten scope
- Hover-animaties (lift, vullen van links naar rechts, schuivend pijltje) (S37).
- Het zichzelf tekenen van ornamenten (S35).
- Ronde gegolfde badge (S14).

## Beslissingen
- Knopstijlen staan in `src/styles/global.css` (`.knop`, `.knop--primair|secundair|donker|donker-omgekeerd`, `.knop--klein`, `.knop--vol`), zodat ook markup zonder component (bv. later via JavaScript) ze kan gebruiken. `src/components/Knop.astro` maakt een `<a>` (met `href`) of een `<button>` en geeft overige attributen door.
- Letterafstand van knoppen: 0.1em (het design noemt geen waarde; de wireframe gebruikt .12em).
- Hover (zonder animatie, die volgt in S37): primair → `#843C4B`; secundair → poederroze achtergrond en diep framboos rand/tekst; donker → groen met 15% crème gemengd (`color-mix`, geen nieuwe hexwaarde); donker-omgekeerd → poederroze.
- Uitgeschakeld: `<button disabled>`, of bij een link: geen `href` + `role="link"` + `aria-disabled="true"`. Een link zonder `href` reageert niet op klikken of Enter, dus er is geen JavaScript nodig. Daarnaast `pointer-events: none` (geen hover) en nude/cacao.
- `.knop--klein` (allergenen-knop) heeft kleinere tekst (13px) en padding, maar is ook 48px hoog. Zo zijn alle knoppen op `/stijlgids` minstens 48px hoog (criterium) en is het klikvlak ruim 44px (S10). Het design noemt 36px zichtbaar; dat wijkt hier bewust af.
- Focuskleur: de globale `:focus-visible` gebruikt `var(--focus-kleur, framboos)`. De hulpklasse `.op-groen` op een groen vlak zet die op lichtroze.
- Tekstlink: klasse `.tekstlink`. Icoonknop: de bestaande `.icoonknop` uit S05.
- `SectieTitel.astro`: eyebrow (`<p class="eyebrow">`) → kop (`niveau` 1–4, standaard 2) → ornament. Het accentwoord zet je tussen sterretjes (`titel="Uit het *aanbod*"`), met de hulpfunctie `src/lib/accent.ts`. Standaard krijgt een gecentreerde titel het strikje en een links uitgelijnde titel het karamel lijntje (§4); dat is aanpasbaar met `ornament`.
- `StrikScheider.astro` (lijnen 80px nude, strikje 28px breed, `kleur="roze|karamel"`), `KaramelLijn.astro` (48×2px) en `Bloemtak.astro` (eigen SVG-rozentakje, `hoek="linksboven|rechtsboven|linksonder|rechtsonder"`, 180px standaard) zijn allemaal `aria-hidden`. De bloemtak staat absoluut in de hoek. De sectie krijgt de klasse `.bloemtak-vlak` (position relative, overflow hidden, isolation) zodat de tak achter de inhoud blijft.
- Het mobiele menu (S06) gebruikt nu ook `StrikScheider.astro` in plaats van eigen markup.
- Nieuwe iconen in `Icoon.astro`: info, plus, vinkje, fout, pijl-rechts, chevron-omlaag (Lucide).
- Tests: `tests/S08-knoppen-sectietitels-ornamenten.spec.ts`. Chromium rondt een rand van 1.5px af op 1px bij DPR 1; de test controleert daarom de waarde in de stylesheet.
