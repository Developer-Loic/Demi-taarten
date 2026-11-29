# S07 – Footer
Status: Klaar
Prioriteit: Must

**Als** bezoeker **wil ik** onderaan elke pagina de belangrijkste links en info **zodat** ik snel verder kan of kan nalezen hoe bestellen werkt.

## Acceptatiecriteria
- [ ] Gegeven een pagina, dan bevat de `<footer>` een poederroze bovendeel met: logo (footer-variant, met strikje) en de slagzin "Op bestelling, met liefde gebakken"; kolom NAVIGATIE (Aanbod, Galerij, Over mij); kolom INFO (Bestellen, Allergenen, Contact); kolom VOLG MIJ (Instagram-link).
- [ ] De link "Allergenen" verwijst naar `/aanbod` (anker of uitleg over het allergenenpaneel); alle andere navigatie- en infolinks verwijzen naar hun pagina en geven status 200 (de links naar Privacy en Voorwaarden worden pas 200 na S28).
- [ ] Het onderste deel is een groene balk met "© {huidig jaar} Demi-taarten" links en links naar "Privacy" (`/privacy`) en "Algemene voorwaarden" (`/voorwaarden`) rechts, in crème tekst.
- [ ] Het jaartal wordt automatisch bepaald bij het bouwen (geen hardgecodeerd jaar).
- [ ] De Instagram-link opent in een nieuw tabblad met `rel="noopener"`.
- [ ] Kolomtitels zijn in label-stijl; alle tekst voldoet aan de contrastregels uit §2 (geen lichtroze of karamel als tekst op licht).
- [ ] Werkt op mobiel (375px) en desktop (1280px): op 1280px staan logo en drie kolommen naast elkaar; op 375px staat alles gecentreerd onder elkaar als eenvoudige lijsten, zonder horizontale scroll.

## Design-notities
- design.md §6.11 Footer, §5 Logo (footer-versie), §2 Contrast.
- Wireframes: onderkant van elk tabblad (`ftr`: poederroze bovendeel + groene balk).

## Buiten scope
- Inhoud van de privacy- en voorwaardenpagina's (S28).
- Schakelaar "Beweging beperken" (S42).

## Beslissingen
- Footer in `src/components/Footer.astro`, linklijsten in `src/config/navigatie.ts` (`footerNavigatie`, `footerInfo`, `footerJuridisch`). De slagzin en de Instagram-URL komen uit `src/config/site.ts`.
- "Allergenen" verwijst naar `/aanbod#allergenen`. Op `/aanbod` staat daarvoor al een korte uitleg over de allergenenknop met dat anker; die kan in S17 of S10 vervangen worden, zolang het anker blijft bestaan.
- Kolomtitels zijn `<h2>` in label-stijl (Jost 500, kapitalen, 0.18em) in chocolade. NAVIGATIE en INFO staan elk in een `<nav>` met `aria-labelledby`. Links zijn cacao op poederroze (5,1:1) en worden framboos bij hover. In de groene balk staan crème tekst en links (focus-outline lichtroze). Geen lichtroze, nude of karamel als tekstkleur; het strikje in het logo is decoratief (SVG, `aria-hidden`).
- Logo: footer-variant (56px mobiel / 72px desktop) met dunne nude lijntjes naast "TAARTEN & DESSERTS" en een lichtroze strikje eronder. De slagzin staat in Cormorant italic tussen aanhalingstekens.
- Indeling: vanaf 768px (niet pas vanaf 1024px) staan logo en drie kolommen naast elkaar (`1.3fr 1fr 1fr 1fr`, zoals de wireframe), omdat er weinig inhoud is. Daaronder staat alles gecentreerd onder elkaar. In de groene balk staan op mobiel copyright en links gecentreerd onder elkaar.
- Klikvlakken van footerlinks zijn minstens 44px hoog op mobiel (36px op desktop, waar de links met de muis gebruikt worden).
- Het jaartal is `new Date().getFullYear()` bij het bouwen.
- De links Privacy en Algemene voorwaarden geven nog 404 tot S28; de test controleert daarom enkel hun `href`.
- Tests: `tests/S07-footer.spec.ts` (met een automatische contrastberekening voor alle tekst in de footer).

## Opmerking tester (2026-11-29)
- Goedgekeurd. De link "Allergenen" wijst correct naar `/aanbod#allergenen`. Op mobiel valt de titel na de sprong wel onder de sticky header. De oorzaak zit in de header en wordt opgevolgd als bug B1 in S05. Na de oplossing van B1 controleren we deze link opnieuw.
