# S30 – Toast "Toegevoegd aan je mandje"
Status: Klaar
Prioriteit: Should

**Als** klant **wil ik** na het toevoegen een korte melding met keuzes zien **zodat** ik weet dat het gelukt is en kan kiezen of ik verder kijk of naar mijn mandje ga.

## Acceptatiecriteria
- [ ] Gegeven ik voeg een product toe (S29), dan verschijnt een toast (glas-kaart, `--sh-3`) met een thumbnail van het product, de tekst "Toegevoegd aan je mandje", de productnaam en twee knoppen: "Bekijk mandje" (→ `/winkelmandje`) en "Verder kijken" (sluit de toast).
- [ ] De toast heeft `role="status"` en neemt de focus niet over.
- [ ] De toast verdwijnt automatisch na 5 seconden; gegeven ik ga er met de muis over of geef een knop erin focus, dan pauzeert de timer en loopt hij verder als ik weg ga.
- [ ] Gegeven ik voeg snel na elkaar een tweede product toe, dan vervangt de nieuwe toast de vorige (er staan nooit meerdere toasts gestapeld).
- [ ] De toast schuift in (desktop van rechts, mobiel van onder; 350ms `--ease-out`) en sluit met een fade (200ms `--ease-in`).
- [ ] Werkt op mobiel (375px) en desktop (1280px): op 1280px rechtsboven onder de header; op 375px onderaan het scherm over de volle breedte (met marge), zonder de knoppen van de pagina blijvend te bedekken.

## Design-notities
- design.md §6.9 Mini-mandje / toast, §8.6 (stap 4), §4 Glas-effect.
- Wireframes: tabblad **Aanbod** (context van de kaarten); de toast zelf staat niet in de wireframes, volg §6.9.

## Buiten scope
- Een uitklapbaar mini-mandje met alle items.

## Beslissingen
- Eén toast per pagina in `BaseLayout` (`Toast.astro`), gevuld door `src/scripts/toast.ts`. Een nieuwe toevoeging vervangt de inhoud en start de timer opnieuw. Er wordt nooit iets gestapeld.
- De toast heeft `role="status"`. De volledige zin wordt aangekondigd via het aparte live-gebied van S29, zodat de schermlezer hem niet twee keer voorleest.
- De timer pauzeert bij hover en bij focus in de toast. "Verder kijken" sluit de toast en zet de focus terug op de knop waarmee je toevoegde.
- Desktop (vanaf 768px): rechtsboven, 380px breed, 16px onder de onderkant van de header op dat moment (`--toast-top`, dus ook bij een compacte header). Mobiel: onderaan, links en rechts 12px marge, knoppen naast elkaar over de volle breedte.
- Bij een paginaovergang (S33) gaat de toast meteen dicht.
- Beperkte beweging: enkel opacity (150ms).
