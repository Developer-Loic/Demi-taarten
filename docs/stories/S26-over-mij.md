# S26 – Over mij
Status: Klaar
Prioriteit: Should

**Als** bezoeker **wil ik** Demi en haar manier van werken leren kennen **zodat** ik weet dat mijn bestelling met zorg gemaakt wordt.

## Acceptatiecriteria
- [ ] Gegeven ik open `/over-mij`, dan zie ik een hero met een portret in boogvorm (`--r-arch`, tijdelijke foto met `alt`) en ernaast eyebrow "OVER MIJ", `h1` "Hallo, ik ben *Demi*", een cursieve lead-zin (Cormorant italic), 2–3 alinea's voorbeeldtekst en een handtekening "Demi" in Parisienne framboos.
- [ ] Daaronder een strikje-scheider en de sectie "Mijn *verhaal*" met tekst en een foto van de keuken/werkplek.
- [ ] Daarna een poederroze sectie met 3 glas-kaarten: Huisgemaakt · Verse ingrediënten · Persoonlijk, elk met korte tekst.
- [ ] Daarna een fotostrook met 4 foto's van het bakproces (tijdelijk, elk met `alt`, `loading="lazy"`).
- [ ] Daarna de CTA-band (S12) met "Zin in iets *zoets*?" en knop "Bekijk het aanbod" naar `/aanbod`, en de footer.
- [ ] Alle voorbeeldtekst is in Belgisch-Nederlands, in de ik-vorm, en staat in één bewerkbaar bestand of component zodat Demi ze later kan vervangen.
- [ ] Werkt op mobiel (375px) en desktop (1280px): op 1280px portret links / tekst rechts, verhaal in 2 kolommen, waarden in 3 kolommen, fotostrook in 4 kolommen; op 375px portret bovenaan (ca. 80% breed, gecentreerd), waarden onder elkaar en de fotostrook als horizontale scroll-snap zonder horizontale paginascroll.

## Design-notities
- design.md §7.6 Over mij, §4 Boogvorm, §6.5 Glas-infokaart, §6.10 CTA-band.
- Wireframes: tabblad **Over mij**.

## Buiten scope
- Handtekening die zichzelf schrijft en parallax van de fotostrook (S35, S36).
- Echte tekst en foto's (komen van de klant).

## Beslissingen
- Alle tekst (VOORBEELD, ik-vorm, Belgisch-Nederlands), de alt-teksten en de fotoverwijzingen staan in één bestand: `src/data/over-mij.ts`. De pagina `src/pages/over-mij.astro` leest enkel dat bestand.
- Tijdelijke foto's (VOORBEELD): 6 eigen illustraties als JPG in `src/assets/over-mij/` (portret 4:5, werkplek 4:3, 4 × bakproces 4:5), gemaakt met een generatorscript buiten het project (SVG naar JPG via `sharp`, zoals in S14). Astro maakt er WebP met srcset van.
- Hero: portret in `--r-arch`, 4:5, `loading="eager"` + `fetchpriority="high"` (het staat bovenaan). De titel via `SectieTitel` (eyebrow, `h1`, links uitgelijnd met karamel lijntje). Lead in de lead-stijl (Cormorant italic, cacao). De handtekening "Demi" is gewone tekst in Parisienne framboos (48/56px), zodat S35 ze later kan laten "schrijven".
- Na de hero: de `StrikScheider` (S08), daarna "Mijn *verhaal*" (links uitgelijnde titel, 3 alinea's) met de werkplekfoto rechts.
- Waarden: poederroze sectie met een visueel verborgen `h2` ("Waar ik voor sta", voor de koppenstructuur), 3 `.glass`-kaarten met een icoon van 40px (huis, blad, hartje) en een `h3`.
- Fotostrook: een lijst met een visueel verborgen `h2` "Achter de schermen: zo bak ik". Onder 768px een scroll-snap-rij tot aan de schermranden (foto's 72% breed, geen zichtbare scrollbalk), vanaf 768px 4 kolommen. Geen parallax (S36).
- Achtergronden: hero en verhaal `--c-bg`, waarden poederroze, fotostrook `--c-bg`, daarna de groene CTA-band (`CtaBand` met "Zin in iets *zoets*?" → `/aanbod`).
- Indeling: 2 kolommen (portret/tekst en verhaal/foto) vanaf 1024px, daaronder gestapeld. Het portret is op mobiel `min(80vw, 440px)` breed en gecentreerd.
- `tests/S04-basislayout.spec.ts`: h1 van `/over-mij` is nu "Hallo, ik ben Demi".
- Tests: `tests/S26-over-mij.spec.ts`.
