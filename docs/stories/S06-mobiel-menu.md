# S06 – Mobiel menu
Status: Klaar
Prioriteit: Must

**Als** bezoeker op mijn gsm **wil ik** een overzichtelijk menu dat het hele scherm vult **zodat** ik met mijn duim makkelijk naar elke pagina kan.

## Acceptatiecriteria
- [ ] Gegeven een scherm < 1024px, dan toont de header een hamburgerknop links, het logo gecentreerd en het mandje-icoon (met badge) rechts; het desktopmenu is niet zichtbaar.
- [ ] De hamburgerknop heeft een toegankelijke naam ("Menu openen"), `aria-expanded="false"` en `aria-controls` naar het menu.
- [ ] Gegeven ik tik op de hamburger, dan opent een volledig-scherm-overlay in poederroze met de 6 links onder elkaar in Cormorant 32px, een strikje-scheider en een Instagram-link onderaan, en een sluitknop (×) rechtsboven; `aria-expanded` wordt `true`.
- [ ] Gegeven het menu is open, wanneer ik op Esc druk of op × tik, dan sluit het menu en krijgt de hamburgerknop opnieuw focus.
- [ ] Gegeven het menu is open, wanneer ik met Tab door het menu ga, dan blijft de focus in het menu (focus-trap) en scrolt de pagina eronder niet mee.
- [ ] Gegeven het menu is open, wanneer ik op een link tik, dan navigeer ik naar die pagina en is het menu gesloten.
- [ ] De actieve pagina is ook in het mobiele menu gemarkeerd met `aria-current="page"`.
- [ ] Werkt op mobiel (375px) en desktop (1280px): op 375px volledig bruikbaar; op 1280px is de hamburgerknop niet zichtbaar.

## Design-notities
- design.md §6.2 Header/navigatie (mobiel), §10 (`<dialog>` voor mobiel menu, focus terugzetten).
- Wireframes: header in de modus **Mobiel** (knop "Mobiel" in de werkbalk), elk tabblad.

## Buiten scope
- Openingsanimatie met `clip-path: circle()` en gestaffelde links, hamburger die naar × morpht (S39).

## Beslissingen
- Het mobiele menu is een `<dialog id="mobiel-menu">` in `src/components/Header.astro`, geopend met `showModal()` (de rest van de pagina wordt dan inert). Het menu vult het hele scherm (`position: fixed; inset: 0`) in poederroze.
- Bij openen krijgt de sluitknop (×) de focus. Bij sluiten (Esc via het native `cancel`, ×, een link of een venster dat breder wordt dan 1024px) zet het `close`-event `aria-expanded="false"`, haalt de scroll-lock weg en geeft de hamburger opnieuw focus.
- Focus-trap: de modale dialog houdt de focus al grotendeels vast. Een eigen Tab/Shift+Tab-afhandeling laat de focus binnen het menu rondgaan, zodat hij niet naar de adresbalk ontsnapt.
- Scroll-lock: de klasse `menu-open` op `<html>` zet `overflow: hidden`; de dialog heeft daarnaast `overscroll-behavior: contain`.
- Bovenaan staat het logo (zonder link, gecentreerd) met de sluitknop rechtsboven, zodat de bovenkant overeenkomt met de header. Daaronder volgen de 6 links (Cormorant 32px, min. 48px hoog), de strikje-scheider (lijn – strikje – lijn, `aria-hidden`) en de Instagram-link met de accountnaam, die onderaan het scherm staat (`margin-top: auto`). De actieve pagina is framboos en onderlijnd, met `aria-current="page"`.
- De strikje-scheider is hier rechtstreeks in de header opgebouwd (`.strik-scheider`). In S08 kan die worden vervangen door het herbruikbare ornament-component.
- Een tik op de Instagram-link (nieuw tabblad) laat het menu open; andere links sluiten het menu en navigeren.
- Geen animaties (die volgen in S39). Het menu verschijnt en verdwijnt meteen.
- Tests: `tests/S06-mobiel-menu.spec.ts`. De meeste tests draaien enkel in het project mobiel; de test "geen hamburger op 1280px" enkel in desktop.
