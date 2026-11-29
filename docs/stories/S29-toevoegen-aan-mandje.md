# S29 – Toevoegen aan mandje en teller-badge
Status: Klaar
Prioriteit: Must

**Als** klant **wil ik** een dessert met één klik in mijn mandje steken **zodat** ik meerdere dingen kan verzamelen en daarna in één keer bestellen.

## Acceptatiecriteria
- [ ] Gegeven een productkaart op `/` of `/aanbod`, wanneer ik op "In mijn mandje" klik, dan wordt het product met aantal 1 toegevoegd aan het mandje (S21); staat het er al in, dan verhoogt het aantal met 1 (tot max. 10).
- [ ] Na het klikken toont de teller-badge in de header (desktop én mobiel) meteen het nieuwe totaal aantal stuks, zonder herladen.
- [ ] De toevoeging wordt aangekondigd via `aria-live="polite"`: "Framboos-pistache cake toegevoegd. 2 items in je mandje."
- [ ] De toegankelijke naam van het mandje-icoon wordt bijgewerkt ("Winkelmandje, 2 items").
- [ ] Gegeven het mandje-aantal van een product staat al op 10, dan wordt het niet verhoogd en wordt "Maximum bereikt voor Framboos-pistache cake." aangekondigd.
- [ ] De knop geeft korte feedback: tekst wordt "✓ Toegevoegd" in pistache-groen gedurende ca. 1,5s en daarna weer "In mijn mandje".
- [ ] Gegeven ik voeg iets toe in tabblad A, wanneer ik tabblad B van de site open of herlaad, dan toont ook daar de badge het juiste aantal (`storage`-event of uitlezen bij laden).
- [ ] Werkt op mobiel (375px) en desktop (1280px): de knop blijft binnen de kaart tijdens de feedbacktekst (geen verspringende kaarthoogte).

## Design-notities
- design.md §8.6 Toevoegen aan winkelmandje (stap 1 en 5), §6.2 teller-badge, §6.4 Productkaart.
- Wireframes: tabbladen **Home** en **Aanbod** (knop "+ Mandje"), header-badge "2".

## Buiten scope
- Toast (S30).
- Vliegende thumbnail, bounce van het mandje en pop van de badge (S31).
- Toevoegen vanuit het allergenenpaneel.

## Beslissingen
- Eén gedelegeerde klik-handler (`src/scripts/toevoegen.ts`) voor elke knop met `data-mandje-toevoegen`. Zo werkt hij ook na een paginaovergang (S33) en voor kaarten in de carrousel.
- De aankondiging staat in een eigen visueel verborgen `aria-live="polite"`-gebied (`[data-mandje-aankondiging]` in `Toast.astro`). Het wordt eerst leeggemaakt en na 50ms gevuld, zodat dezelfde tekst ook een tweede keer voorgelezen wordt.
- Bij het maximum (10) verandert er niets: geen knopfeedback, geen toast, geen vlucht. Er komt enkel de melding "Maximum bereikt voor …".
- "✓" is het vinkje-icoon (`Icoon`), geen teken. "Toegevoegd" staat in zinsletters (niet in hoofdletters), met crème tekst op `--c-success` (pistache-groen, voldoende contrast).
- De drie knopstaten (normaal, bezig, toegevoegd) liggen over elkaar in hetzelfde vak (`visibility`). Daardoor verandert de knop nooit van maat en verspringt de kaart niet.
- Andere tabbladen: het bestaande `storage`-event uit `mandje.ts` (S21).
