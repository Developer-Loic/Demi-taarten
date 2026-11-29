# Design – Demi-taarten

> Status: **voorstel – wacht op goedkeuring van de klant**
> Basis: `docs/design/wensen.md` + inspiratie `01-cake-social-homepage.webp` en `02-cakery-workshop-flyer.webp`

---

## 0. Analyse van de inspiratie

### Voorbeeld 1 – cake-in-a-jar homepage
| Aspect | Wat is er goed aan |
|---|---|
| **Kleur** | Zachtroze/crème achtergrond met **donker flessengroen** als sterk contrast (topbalk, nieuwsbrief, onderste footerbalk). Roze knoppen. Het groen geeft rust en "volwassenheid" aan een verder zoete kleurenset. |
| **Typografie** | Grote, stevige serif-titels ("Life is / with cake.") met **één woord in roze script** als accent. Kleine labels in hoofdletters met veel letterafstand ("SHOP OUR", "OUR STORY"). Kort lijntje in karamelkleur onder titels. |
| **Foto-gebruik** | Grote sfeerfoto die de hele rechterhelft van de hero vult en zacht overloopt in de achtergrond. Productfoto's op een uniforme, lichte achtergrond, allemaal dezelfde verhouding. |
| **Witruimte** | Royaal; elke sectie heeft één duidelijke taak. Gecentreerde sectietitels. |
| **Navigatie** | Logo links, menu in kleine kapitalen in het midden, iconen (zoeken, account, winkelmandje met teller-badge) rechts. Aankondigingsbalk erboven. |
| **Structuur** | Hero → USP-iconenbalk → productkaarten → "ons verhaal" (foto + tekst 50/50) → reviews → Instagram-raster + volg-knop → nieuwsbrief → uitgebreide footer. Zeer bruikbaar sjabloon. |
| **Sfeer** | Vrolijk, verzorgd, commercieel maar warm. |

### Voorbeeld 2 – Nederlandstalige workshop-flyer
| Aspect | Wat is er goed aan |
|---|---|
| **Kleur** | Monochroom **warm poederroze/nude** met chocoladebruine tekst. Zacht licht, geen harde kleuren – voelt luxueus. |
| **Typografie** | Elegante, klassieke serif in **hoofdletters** met ruime letterafstand voor merknaam/titels; **cursieve serif** voor ondertitels ("Leer stap voor stap…"). Zeer chic. |
| **Ornamenten** | **Strikje** midden tussen twee dunne lijnen als scheiding. Ronde, gegolfde **prijsbadge**. |
| **Kaarten** | Halftransparante, "glasachtige" kaarten met grote afgeronde hoeken, dunne lichte rand, vinkjes/lijn-iconen. |
| **Knop** | Pilvormige knop in een donkere rozé-bruine tint met lichte tekst. |
| **Sfeer** | Zacht, vrouwelijk, ambachtelijk, atelier-gevoel. |

### Wat we combineren
- **Uit voorbeeld 1:** paginastructuur, navigatiepatroon, productkaarten, Instagram-raster, footer en vooral het **kleurcontrast met donkergroen**.
- **Uit voorbeeld 2:** het **warme poederroze**, de **chique serif in kapitalen + cursief**, het **strik-ornament**, glasachtige kaarten, ronde badge en pilknoppen.
- Geen merknamen, logo's of teksten uit de voorbeelden overnemen.

---

## 1. Sfeer

**Zacht · chic · ambachtelijk · warm · vloeiend**

Een klein patisserie-atelier aan huis: poederroze en crème, met donkergroen als elegant contrast. Alles beweegt rustig en vloeiend, zodat de bezoeker van pagina naar pagina "glijdt".

---

## 2. Kleurenpalet

| Token (CSS-variabele) | Naam | Hex | Rol |
|---|---|---|---|
| `--c-bg` | Crème-blush | `#FBF4F1` | Hoofdachtergrond van de pagina |
| `--c-surface` | Wit-room | `#FFFBF9` | Kaarten, formulieren, panelen |
| `--c-powder` | Poederroze | `#F3E1DA` | Afwisselende secties, hero-vlak, chips |
| `--c-nude` | Nude | `#E8CFC4` | Randen, scheidingslijnen, inactieve elementen |
| `--c-nude-veld` | Nude-donker | `#A88577` | Rand van invoervelden, vinkvakjes en keuzerondjes (toegevoegd in S43: haalt 3:1 niet-tekstcontrast op crème en wit-room; nude haalt dat niet) |
| `--c-rose-deco` | Lichtroze | `#E3A9B0` | **Alleen decoratief** (strikjes, bloemlijnen, iconen) – en als tekstkleur op donkergroen |
| `--c-gold` | Karamel | `#C8957E` | Korte lijntjes onder titels, sterren in reviews (decoratief) |
| `--c-accent` | Framboosroze | `#9E4A5A` | Primaire knoppen, links, script-accentwoorden, badge-teller |
| `--c-accent-hover` | Diep framboos | `#843C4B` | Hover/active van primaire knop |
| `--c-green` | Patisseriegroen | `#1F3D36` | Aankondigingsbalk, nieuwsbrief-/CTA-band, footerbalk, secundaire knop |
| `--c-green-soft` | Saliegroen | `#DCE5E0` | Zachte achtergrond voor "veganistisch/glutenvrij"-labels |
| `--c-text` | Chocolade | `#3B2A25` | Hoofdtekst en titels |
| `--c-text-muted` | Cacao | `#6E5A54` | Secundaire tekst, bijschriften, placeholders |
| `--c-on-dark` | Crème | `#FBF4F1` | Tekst op groen |
| `--c-error` | Kersrood | `#A3302F` | Foutmeldingen formulieren |
| `--c-success` | Pistache-donker | `#2F6B4F` | Bevestigingen ("Toegevoegd aan mandje") |

### Contrastcontrole (WCAG 2.1)
| Combinatie | Ratio (ca.) | Resultaat |
|---|---|---|
| Chocolade `#3B2A25` op crème-blush `#FBF4F1` | 12,5 : 1 | AAA |
| Cacao `#6E5A54` op crème-blush | 5,9 : 1 | AA |
| Cacao `#6E5A54` op poederroze `#F3E1DA` | 5,1 : 1 | AA |
| Framboos `#9E4A5A` op crème-blush (links, script-woord) | 5,4 : 1 | AA |
| Framboos `#9E4A5A` op poederroze | 4,6 : 1 | AA |
| Wit/crème op framboos (knoptekst) | 5,9 : 1 | AA |
| Crème `#FBF4F1` op groen `#1F3D36` | 10,9 : 1 | AAA |
| Lichtroze `#E3A9B0` op groen | 5,9 : 1 | AA |
| Lichtroze `#E3A9B0` op crème | ca. 2 : 1 | **Niet voor tekst** – enkel decoratie |

Regel: tekst is altijd chocolade, cacao, framboos of (op groen) crème/lichtroze. Lichtroze, nude en karamel nooit als tekstkleur op lichte achtergrond.

---

## 3. Typografie (Google Fonts)

| Rol | Font | Gewichten | Gebruik |
|---|---|---|---|
| **Titels** | **Cormorant Garamond** | 500, 600, 500 italic | H1–H3; merk-/sectietitels in kapitalen met letterafstand (zoals voorbeeld 2); cursief voor ondertitels |
| **Script-accent** | **Parisienne** | 400 | Eén accentwoord per titel (bv. "Gebakken met *liefde*"), logo. Max. 1–3 woorden, nooit lopende tekst |
| **Tekst & UI** | **Jost** | 400, 500 | Lopende tekst, navigatie, knoppen, labels, formulieren |

Laden via Google Fonts met `display=swap`; enkel de genoemde gewichten.

### Typeschaal (mobiel → desktop, met `clamp()`)
| Token | Element | Mobiel | Desktop | Font / stijl |
|---|---|---|---|---|
| `--fs-display` | Hero-titel | 2.75rem (44px) | 4.5rem (72px) | Cormorant 500, line-height 1.05 |
| `--fs-h1` | Paginatitel | 2.25rem (36px) | 3.25rem (52px) | Cormorant 500, line-height 1.1 |
| `--fs-h2` | Sectietitel | 1.875rem (30px) | 2.5rem (40px) | Cormorant 500 |
| `--fs-h3` | Kaarttitel | 1.25rem (20px) | 1.5rem (24px) | Cormorant 600 |
| `--fs-script` | Accentwoord | 1.15× de omringende titel | | Parisienne, kleur framboos |
| `--fs-lead` | Intro/ondertitel | 1.125rem (18px) | 1.375rem (22px) | Cormorant 500 italic |
| `--fs-body` | Tekst | 1rem (16px) | 1.0625rem (17px) | Jost 400, line-height 1.65 |
| `--fs-small` | Bijschrift | 0.875rem (14px) | 0.875rem | Jost 400 |
| `--fs-label` | Eyebrow/labels/nav | 0.75rem (12px) | 0.8125rem (13px) | Jost 500, HOOFDLETTERS, letter-spacing 0.18em |

- Maximale regellengte lopende tekst: ~65 tekens (`max-width: 65ch`).
- Sectietitels: eyebrow-label (framboos, kapitalen) → titel (Cormorant) → strik-ornament of karamel lijntje.

---

## 4. Spacing, hoeken, schaduwen

### Spacing (basis 8px)
`--sp-1: 4px` · `--sp-2: 8px` · `--sp-3: 12px` · `--sp-4: 16px` · `--sp-5: 24px` · `--sp-6: 32px` · `--sp-7: 48px` · `--sp-8: 64px` · `--sp-9: 96px` · `--sp-10: 128px`

- Sectie-padding verticaal: mobiel `--sp-8` (64px), desktop `--sp-9`–`--sp-10` (96–128px).
- Container: max. breedte **1200px**, zijpadding 20px (mobiel) / 40px (desktop). Smalle tekstcontainer: 720px.
- Grid-gap kaarten: 16px mobiel, 24–32px desktop.

### Breakpoints
`sm 480px` · `md 768px` · `lg 1024px` · `xl 1280px` (mobiel-eerst, `min-width`).

### Afgeronde hoeken
| Token | Waarde | Gebruik |
|---|---|---|
| `--r-sm` | 8px | Invoervelden, chips, kleine tags |
| `--r-md` | 16px | Productfoto's, Instagram-tegels |
| `--r-lg` | 24px | Kaarten, glaspanelen, allergenenpaneel |
| `--r-arch` | 999px 999px 24px 24px | **Boogvorm** (geïnspireerd op de verlichte nis in voorbeeld 2) voor hero-foto en "Over mij"-portret |
| `--r-pill` | 999px | Knoppen, badges, filterchips |

### Schaduwen (warm getint, nooit grijs)
- `--sh-1`: `0 1px 2px rgba(59,42,37,.06), 0 2px 8px rgba(59,42,37,.05)` – rust (kaarten)
- `--sh-2`: `0 8px 24px rgba(158,74,90,.12)` – hover (kaarten, knoppen)
- `--sh-3`: `0 20px 48px rgba(59,42,37,.18)` – panelen, modals, mini-mandje

### Glas-effect (uit voorbeeld 2)
`background: rgba(255,251,249,.72); backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,.6);` – voor info-kaarten over foto's, sticky header na scrollen en het allergenenpaneel. Fallback zonder `backdrop-filter`: effen `--c-surface`.

### Ornamenten
- **Strikje-scheider:** dunne lijn (`--c-nude`, 1px, 80px) – klein strikje (SVG, lijnstijl, `--c-rose-deco` of `--c-gold`, 28px) – dunne lijn. Onder belangrijke titels en tussen secties.
- **Karamel lijntje:** 48×2px `--c-gold` onder titels die links uitgelijnd zijn (zoals voorbeeld 1).
- **Bloemtak-lijntekening:** subtiele SVG-lijnillustratie (rozenblaadjes/takje) in `--c-rose-deco` op 40% opacity, in hoeken van secties (reviews, "Over mij", nieuwsbrief).
- **Gegolfde ronde badge:** cirkel met geschulpte rand (SVG), poederroze met framboostekst, bv. "Op bestelling · met liefde gebakken" draaiend rond een hartje/strikje.

### Iconen
Lijn-iconen (1.5px stroke, afgeronde uiteinden), kleur framboos of chocolade, 24px (UI) / 40px (USP's). Voorstel: **Lucide** + eigen SVG's voor strik en de 14 allergenen.

---

## 5. Logo (tijdelijk tekstlogo)

```
            Demi            ← Parisienne, framboos #9E4A5A, ±44px (header) / 72px (footer)
   ───── TAARTEN & DESSERTS ─────   ← Jost 500, 10–11px, kapitalen, letter-spacing .3em, chocolade
                 ⌘ (strikje)        ← klein strik-icoon, lichtroze, alleen in footer-versie
```

- **Header-versie:** "Demi" in script + kleine regel "TAARTEN & DESSERTS" eronder. Compact: hoogte max. 56px desktop, 44px mobiel.
- **Footer-versie:** groter, met strikje eronder en de slagzin.
- **Op groen:** "Demi" in lichtroze `#E3A9B0`, onderregel in crème.
- **Favicon:** een "D" in Parisienne, crème op framboos, in een cirkel.
- Als SVG aanleveren (tekst omgezet naar paden) zodat het logo niet afhangt van het laden van het font.

---

## 6. Componenten

### 6.1 Aankondigingsbalk
- Volle breedte, groen `#1F3D36`, hoogte 36px, crème tekst in `--fs-label` kapitalen, gecentreerd, met klein hartje/strikje in lichtroze.
- Voorbeeldtekst: "BESTEL MINSTENS 3 DAGEN OP VOORHAND ♥" (aanpasbaar).

### 6.2 Header / navigatie
**Desktop (≥1024px)**
```
[ Demi            ]   HOME  AANBOD  GALERIJ  BESTELLEN  OVER MIJ  CONTACT   [IG] [🛒 2]
[ TAARTEN & DESS. ]
```
- Logo links, menu in het midden (Jost 500, 13px, kapitalen, letter-spacing .18em), rechts Instagram-icoon en winkelmandje-icoon met **ronde teller-badge** (framboos, crème cijfer).
- Actieve pagina: dun framboos lijntje (2px) onder het menu-item + `aria-current="page"`.
- Hover op menu-item: lijntje groeit van het midden naar buiten (zie §8).
- **Sticky:** bij scrollen > 80px krimpt de header (96px → 68px) en krijgt hij het glas-effect + `--sh-1`.

**Mobiel (<1024px)**
```
[☰]        Demi        [🛒 2]
```
- Hamburger links, logo gecentreerd, mandje rechts.
- Menu opent als **volledig scherm-overlay** in poederroze; links groot in Cormorant 32px, onder elkaar, met strikje-scheider en Instagram-link onderaan. Sluitknop (×) rechtsboven. Focus wordt in het menu gehouden; `Esc` sluit.

### 6.3 Knoppen
| Variant | Stijl | Gebruik |
|---|---|---|
| **Primair** | Pil, framboos `#9E4A5A`, crème tekst, Jost 500 14px kapitalen, padding 14px 28px, min-hoogte 48px | "Bestel nu", "In mijn mandje", "Verstuur" |
| **Secundair** | Pil, transparant, 1.5px rand framboos, framboos tekst | "Bekijk het aanbod", "Meer over mij" |
| **Donker** | Pil, groen `#1F3D36`, crème tekst | Op poederroze vlakken; nieuwsbrief/CTA-band (dan omgekeerd: crème knop, groene tekst) |
| **Tekstlink** | Framboos, onderlijnd met 1px, offset 4px | In lopende tekst |
| **Icoonknop** | Cirkel 44×44px, transparant, hover poederroze | Mandje, sluiten, hoeveelheid +/− |
| **Allergenen-knop** | zie §6.6 | |

- Focus: `outline: 2px solid #9E4A5A; outline-offset: 3px` (op groen: lichtroze outline).
- Disabled: nude achtergrond, cacao tekst, geen hover.

### 6.4 Productkaart (taart/dessert)
```
┌──────────────────────────┐
│  [ foto 4:5, r-md ]      │  ← label linksboven: "Bestseller" / "Vegan" (chip)
│                          │
├──────────────────────────┤
│ CAKES                    │  ← categorie, label-stijl, cacao
│ Framboos-pistache cake   │  ← Cormorant 600, 22px
│ Luchtige biscuit met …   │  ← 2 regels, cacao, 15px
│ vanaf € 32 · 8–10 pers.  │  ← Jost 500, chocolade
│ [ⓘ Allergenen] [+ Mandje]│  ← allergenen-knop + primaire knop (of icoonknop)
└──────────────────────────┘
```
- Achtergrond `--c-surface`, `--r-lg`, `--sh-1`, padding 16px (tekstdeel 20px).
- Foto vult de bovenkant, hoeken mee afgerond; altijd zelfde verhouding (4:5) en lichte, consistente achtergrond (zoals voorbeeld 1).
- Hele kaart is géén link (wegens 2 knoppen); de titel is de link naar het detailpaneel/anker.
- Grid: 1 kolom (<480), 2 kolommen (≥480), 3 kolommen (≥1024). Op Home: horizontale "carrousel" op mobiel (scroll-snap) en 4 kolommen op desktop.

### 6.5 Overige kaarten
- **USP-kaart:** icoon 40px (framboos lijn), label in kapitalen, korte tekst. Zonder achtergrond, verticale nude scheidingslijn tussen items (desktop), zoals voorbeeld 1.
- **Glas-infokaart:** glas-effect, `--r-lg`, titel Cormorant 24px, lijst met framboos vinkjes (zoals voorbeeld 2). Gebruikt voor "Hoe werkt bestellen?" en "Wat moet je weten?".
- **Reviewkaart:** `--c-surface`, dunne nude rand, 5 sterren in karamel, citaat in Cormorant italic 20px, naam in label-stijl.

### 6.6 Allergenen-knop + paneel (per product)
**Knop**
- Kleine secundaire pil: icoon "i" in cirkel of tarweaar + tekst "Allergenen", 36px hoog (klikvlak min. 44px via padding), framboos rand.
- `aria-expanded="false|true"`, `aria-controls="allergenen-[slug]"`.

**Paneel**
- **Desktop:** schuift als **zijpaneel van rechts** in (breedte 420px), glas-effect + `--sh-3`, achter het paneel een zachte overlay (chocolade 30% opacity). Alternatief binnen de kaart: zie open vraag.
- **Mobiel:** **bottom sheet** van onderen, max. 85% schermhoogte, afgeronde bovenhoeken `--r-lg`, sleepgreepje bovenaan.
- Implementatie: `<dialog>` element (native focus-trap, `Esc` sluit), sluitknop (×) rechtsboven, klik op overlay sluit.

**Inhoud**
```
┌───────────────────────────────────────┐
│ Framboos-pistache cake           [×]  │  Cormorant 26px
│ ─────── 🎀 ───────                    │
│ INGREDIËNTEN                          │  label-stijl
│ Bloem (tarwe), boter, suiker, eieren, │  Jost 15px; allergenen
│ pistache, frambozen, room, vanille.   │  in de tekst VET (wettelijk)
│                                       │
│ BEVAT                                 │
│ (🌾) Gluten  (🥚) Eieren  (🥛) Melk   │  actieve allergenen: icoon in
│ (🌰) Noten                            │  framboos cirkel + naam, chocolade
│                                       │
│ BEVAT NIET                            │  ingeklapt <details>, of
│ Schaaldieren · Vis · Pinda's · Soja · │  grijs-nude iconen op 50%
│ Selderij · Mosterd · Sesamzaad ·      │
│ Sulfiet · Lupine · Weekdieren         │
│                                       │
│ ⓘ Kan sporen bevatten van: …          │  cacao, 14px
│ Alles wordt gemaakt in een keuken     │
│ waar ook noten en gluten gebruikt     │
│ worden. Vraag gerust bij twijfel.     │
│              [Stel een vraag]         │  tekstlink → Contact
└───────────────────────────────────────┘
```
- **De 14 EU-allergenen** (vaste volgorde, elk met eigen lijn-icoon 28px):
  1. Gluten (granen) 2. Schaaldieren 3. Eieren 4. Vis 5. Pinda's 6. Soja 7. Melk (incl. lactose) 8. Noten (schaalvruchten) 9. Selderij 10. Mosterd 11. Sesamzaad 12. Sulfiet (zwaveldioxide) 13. Lupine 14. Weekdieren
- Iconen zijn altijd vergezeld van tekst (nooit enkel icoon); `aria-hidden` op het icoon.
- Raster iconen: 3 kolommen mobiel, 4 kolommen desktop; elk item = icoon in cirkel 44px + naam eronder (12px).
- Data per product in de content (bv. `allergenen: [gluten, eieren, melk, noten]`, `ingredienten: "..."`, `sporen: [...]`).

### 6.7 Instagram-sectie
```
              VOLG MIJN BAKSELS          ← eyebrow, framboos
            @demi.taarten (placeholder)   ← Cormorant italic
  ┌───┐┌───┐┌───┐┌───┐┌───┐┌───┐
  │ 1 ││ 2 ││ 3 ││ 4 ││ 5 ││ 6 │          ← vierkante tegels, r-md, gap 12px
  └───┘└───┘└───┘└───┘└───┘└───┘
         [ (IG) Volg mij op Instagram ]   ← secundaire knop, opent in nieuw tabblad
```
- **Desktop:** 6 tegels op één rij (of 4×2). **Tablet:** 3×2. **Mobiel:** 2×3 of horizontale scroll-snap rij.
- Zoals voorbeeld 1 mogen 1–2 tegels een **tekst-tegel** zijn (poederroze of groen vlak met Cormorant-quote, bv. "Op bestelling, met liefde gebakken" en een strikje) – zo blijft het raster rustig, ook als er weinig posts zijn.
- **Hover op tegel:** foto zoomt licht (scale 1.05), framboos overlay 40% met Instagram-icoon in crème verschijnt.
- Elke tegel linkt naar de post (`target="_blank" rel="noopener"`), `alt` = korte beschrijving van de post.
- Bron: zie open vragen (statische selectie vs. automatische feed). Voorstel: start met **6 handmatig gekozen foto's** in de content (snel, geen tracking, geen cookies), later eventueel automatisch.

### 6.8 Formulieren
- Label boven het veld (Jost 500, 14px, chocolade); verplicht met "*" + tekst "(verplicht)" voor schermlezers.
- Veld: `--c-surface`, 1.5px rand `--c-nude-veld` (S43, was `--c-nude`), `--r-sm`, hoogte 48px, padding 12px 16px, tekst 16px (voorkomt zoom op iOS).
- Focus: rand framboos + zachte ring `0 0 0 4px rgba(158,74,90,.15)`.
- Fout: rand kersrood, melding eronder in kersrood 14px met icoon, gekoppeld via `aria-describedby`.
- Succes: groene pistache-melding in een glas-kaart met strikje-animatie.
- Radioknoppen/keuzes (bv. afhalen/leveren, maat): als **keuzekaartjes** (pil of kaart), geselecteerd = framboos rand + poederroze achtergrond + vinkje.
- Datumveld: native `<input type="date">` met `min` = vandaag + minimale bestellingstermijn.

### 6.9 Mini-mandje / toast
- Na "In mijn mandje": toast rechtsboven (desktop) / onderaan (mobiel), glas-kaart met thumbnail, "Toegevoegd aan je mandje", knoppen "Bekijk mandje" en "Verder kijken". Verdwijnt na 5s, pauzeert bij hover/focus. `role="status"`.

### 6.10 Nieuwsbrief / CTA-band
- Groen vlak, volle breedte. Links titel in crème Cormorant kapitalen ("ZOETE UPDATES") + korte tekst; rechts e-mailveld (crème) met knop (framboos). Bloemtak-lijntekening in lichtroze, laag opacity, in de hoeken.
- Op pagina's zonder nieuwsbrief: zelfde band als CTA "Iets speciaals in gedachten? → Bestel op maat".

### 6.11 Footer
```
┌──────────────────────── poederroze ────────────────────────┐
│  Demi                 NAVIGATIE     INFO          VOLG MIJ  │
│  TAARTEN & DESSERTS   Aanbod        Bestellen     (IG)      │
│  🎀                   Galerij       Allergenen              │
│  "Op bestelling,      Over mij      Contact                 │
│   met liefde gebakken"                                       │
├──────────────────────── groen ─────────────────────────────┤
│  © 2026 Demi-taarten          Privacy · Algemene voorwaarden│
└─────────────────────────────────────────────────────────────┘
```
- Mobiel: alles onder elkaar gecentreerd, kolommen als eenvoudige lijsten (geen accordeons nodig, het zijn weinig links).

---

## 7. Layout per pagina

Algemeen: aankondigingsbalk → header → inhoud → (Instagram/CTA-band waar vermeld) → footer. Secties wisselen af tussen `--c-bg` en `--c-powder` voor ritme.

### 7.1 Home
**Desktop**
```
[ aankondigingsbalk – groen ]
[ header ]
┌─────────────────────────────┬───────────────────────────────┐
│ MET LIEFDE GEBAKKEN ♥       │                               │
│ Elk feest verdient          │   [ grote sfeerfoto in        │
│ iets *zoets*   (script)     │     boogvorm, loopt zacht     │
│ ─── (karamel)               │     over in de achtergrond ]  │
│ Cakes, brookies & desserts  │              ( ronde badge:   │
│ op bestelling.              │               "Op bestelling")│
│ [Bekijk aanbod] [Bestel nu] │                               │
└─────────────────────────────┴───────────────────────────────┘
[ USP-balk: 4 items – Huisgemaakt · Verse ingrediënten · Op maat · Afhalen/levering ]
[ ─── 🎀 ───  ONZE FAVORIETEN  "Uit het aanbod"   4 productkaarten  [Volledig aanbod] ]
[ Over mij-teaser: foto links (50%) | tekst rechts + strikje + [Meer over mij]  – poederroze ]
[ Hoe werkt bestellen? 3 stappen in glas-kaarten: 1 Kies  2 Bestel  3 Geniet ]
[ Reviews: 3 kaarten, bloemtakken links/rechts, dots ]
[ Instagram-sectie ]
[ Nieuwsbrief-/CTA-band – groen ]
[ footer ]
```
**Mobiel**
```
[ balk ] [ ☰  Demi  🛒 ]
[ hero-foto in boog (bovenaan, 60vh) ]
[ eyebrow + titel + tekst + 2 knoppen onder elkaar, volle breedte ]
[ USP's: 2×2 raster ]
[ favorieten: horizontale scroll-snap kaarten (85% breed) ]
[ over mij: foto, dan tekst ]
[ 3 stappen onder elkaar ]
[ reviews: swipebaar, 1 kaart ]
[ Instagram 2×3 ] [ CTA-band ] [ footer ]
```

### 7.2 Aanbod
**Desktop**
```
[ paginakop: poederroze, eyebrow "AANBOD", titel "Onze *lekkernijen*", intro + strikje ]
[ filterchips (sticky onder header): Alles · Cakes · Brookies · Cupcakes · Taarten · Overige
                                     + toggles: Vegan · Glutenvrij ]
[ grid 3 kolommen productkaarten (met allergenen-knop) ]
[ glas-kaart "Iets anders in gedachten? Ik maak ook op maat." [Contacteer me] ]
[ CTA-band ] [ footer ]
```
**Mobiel**
- Kop compacter; filterchips horizontaal scrollbaar (sticky); kaarten 1 kolom (2 vanaf 480px).
- Filteren animeert kaarten (zie §8).

### 7.3 Galerij
**Desktop**
```
[ paginakop: "GALERIJ" – "Een *greep* uit mijn werk" ]
[ filterchips: Alles · Verjaardag · Huwelijk · Doopsuiker/Babyshower · Brookies · … ]
[ masonry-raster 3 kolommen, foto's met r-md, wisselende hoogtes ]
[ Instagram-sectie (verkort: enkel knop + 6 tegels) ]
[ footer ]
```
- Klik op foto → **lightbox** (`<dialog>`): foto groot, bijschrift in Cormorant italic, pijlen + swipe, `Esc` sluit, teller "3 / 24".
**Mobiel**
- 2 kolommen masonry, lightbox volledig scherm met swipe.

### 7.4 Winkelmandje
**Desktop**
```
[ titel "Je *mandje*" ]
┌──────────────────────────────────────┬──────────────────────┐
│ [foto] Framboos-pistache cake        │ OVERZICHT (glas-kaart│
│        8–10 pers. · € 32             │  sticky)             │
│        [ − 1 + ]   Verwijderen       │ Subtotaal   € 56     │
│ ──────────────────────────────────── │ Levering    n.t.b.   │
│ [foto] Brookies (doos van 6) · € 24  │ ───────────          │
│        [ − 1 + ]   Verwijderen       │ Totaal      € 56     │
│                                      │ [ Verder naar        │
│ Opmerking bij je bestelling (textarea)│   bestellen → ]     │
│                                      │ ⓘ Betalen gebeurt na │
│                                      │   bevestiging (TBD)  │
└──────────────────────────────────────┴──────────────────────┘
```
- **Leeg mandje:** illustratie strikje/taartdoos, "Je mandje is nog leeg", knop "Bekijk het aanbod".
**Mobiel**
- Items onder elkaar (foto 80px links), overzicht onderaan; **sticky balk** onderaan met totaal + knop "Bestellen".

### 7.5 Bestellen (afrekenen / aanvraag)
**Desktop**
```
[ titel "Bestellen" + voortgang: ① Mandje ─ ② Gegevens ─ ③ Bevestiging ]
┌──────────────────────────────────────┬──────────────────────┐
│ JOUW GEGEVENS                        │ JE BESTELLING        │
│ Naam* · E-mail* · Telefoon*          │ (compact overzicht,  │
│ AFHALEN OF LEVEREN                   │  sticky, glas-kaart) │
│ ( Afhalen ) ( Leveren )  keuzekaarten│                      │
│ Adres (enkel bij leveren)            │                      │
│ Gewenste datum* (min. X dagen)       │                      │
│ Tijdslot                             │                      │
│ GELEGENHEID & WENSEN                 │                      │
│ Gelegenheid (select) · Tekst op taart│                      │
│ Allergieën/opmerkingen (textarea)    │                      │
│ ☐ Ik ga akkoord met de voorwaarden*  │                      │
│ [ Verstuur bestelling ]              │                      │
└──────────────────────────────────────┴──────────────────────┘
[ glas-kaart "Hoe gaat het verder?" 1 bevestiging per mail · 2 betaling · 3 afhalen ]
```
- **Bevestiging:** volledige-pagina-staat met geanimeerd strikje, "Bedankt! Je bestelling is goed ontvangen", samenvatting, knop "Terug naar home".
- Bezoeker kan ook bestellen **zonder** mandje (taart op maat): dan vervangt een "Wat wil je bestellen?"-blok het overzicht.
**Mobiel**
- Eén kolom; bestellingsoverzicht als inklapbare `<details>` bovenaan ("Toon je bestelling – € 56"); knop volle breedte.

### 7.6 Over mij
**Desktop**
```
[ hero: portret in boogvorm links | rechts: eyebrow "OVER MIJ", "Hallo, ik ben *Demi*",
  cursieve lead, tekst, handtekening in Parisienne ]
[ ─── 🎀 ─── ]
[ "Mijn verhaal": 2 kolommen tekst + foto van de keuken/werkplek ]
[ 3 waarden in glas-kaarten: Huisgemaakt · Met verse ingrediënten · Persoonlijk ]
[ fotostrook: 3–4 foto's van het bakproces, schuiven licht bij scroll (parallax) ]
[ CTA-band "Zin in iets zoets? [Bekijk het aanbod]" ] [ footer ]
```
**Mobiel**
- Portret bovenaan (boog, 80% breed, gecentreerd), daarna tekst; waarden onder elkaar; fotostrook als scroll-snap.

### 7.7 Contact
**Desktop**
```
[ paginakop "Contact" – "Heb je een *vraag*?" ]
┌───────────────────────────────┬─────────────────────────────┐
│ Formulier (glas-kaart)        │ Contactgegevens             │
│ Naam* · E-mail* · Onderwerp   │ ✉ e-mail · ☎ telefoon        │
│ (select: Vraag over aanbod,   │ 📍 regio / afhaaladres       │
│  Allergieën, Op maat, Andere) │ 🕒 afhaalmomenten            │
│ Bericht*                      │ [IG] Stuur me ook een DM    │
│ [ Verstuur ]                  │ Mini-FAQ (3–5 <details>)    │
└───────────────────────────────┴─────────────────────────────┘
[ footer ]
```
**Mobiel**
- Contactgegevens eerst (snel bellen/mailen, klikbare links), daarna formulier, dan FAQ.

---

## 8. Beweging & overgangen

Doel: de bezoeker zit "in een flow" – alles glijdt, niets springt. Beweging is **zacht en kort**, nooit storend, en ondersteunt de inhoud.

### 8.1 Motion-tokens
| Token | Waarde | Gebruik |
|---|---|---|
| `--dur-xs` | 120ms | Kleur/rand-wissels, focus |
| `--dur-sm` | 200ms | Hover op knoppen, chips |
| `--dur-md` | 350ms | Kaart-hover, toast, menu-items |
| `--dur-lg` | 500ms | Paneel/sheet openen, paginaovergang |
| `--dur-xl` | 700ms | Scroll-reveal, hero-intro |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Standaard: binnenkomen (zacht uitlopend) |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Paginaovergangen, schuivende panelen |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Kleine "pop" (mandje-badge, strikje) |
| `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | Verdwijnen/sluiten |

Alleen `transform` en `opacity` animeren (plus `clip-path`/`filter` spaarzaam) – nooit `width/height/top/left` – voor 60fps op mobiel.

### 8.2 Paginaovergangen (View Transitions)
- Gebruik Astro's **`<ClientRouter />`** (`astro:transitions`) zodat overgangen in alle browsers werken (fallback = gewone navigatie) en de header/mandje-teller blijft staan.
- **Standaardovergang hoofdinhoud:** oude pagina fade-out + 12px omhoog (`--dur-sm` 200ms, `--ease-in`), nieuwe pagina fade-in vanaf 16px lager (`--dur-lg` 500ms, `--ease-out`), lichte overlap.
- **Persistente elementen:** header, aankondigingsbalk en footer krijgen `transition:persist` / eigen `view-transition-name` → bewegen niet.
- **Actief menulijntje** heeft `view-transition-name: nav-indicator` en **schuift** vloeiend naar het nieuwe menu-item (400ms, `--ease-in-out`).
- **Gedeelde elementen (morph):**
  - Productfoto op Home → dezelfde kaart op Aanbod (`view-transition-name: product-[slug]`).
  - Productfoto in mandje → overzicht op Bestellen.
  - Paginatitel morpht licht (fade + scale 0.98→1).
- **Galerij-lightbox:** de aangeklikte foto groeit vanuit zijn tegel naar groot (same-document `document.startViewTransition`, 450ms, `--ease-out`).

### 8.3 Scroll-reveal
- Elementen met `data-reveal` starten op `opacity: 0; transform: translateY(24px)` en komen in beeld op `opacity:1; translateY(0)` – **700ms, `--ease-out`**.
- Trigger via `IntersectionObserver` (threshold 0.15, rootMargin `0px 0px -10% 0px`), eenmalig (niet opnieuw bij terugscrollen). Optioneel progressief verbeterd met CSS `animation-timeline: view()` waar ondersteund.
- **Stagger:** kaarten in een raster/USP's/Instagram-tegels verschijnen na elkaar met **80ms** vertraging per item (max. 6 items, daarna samen).
- **Varianten:**
  - `reveal-up` (standaard) – tekstblokken, kaarten.
  - `reveal-fade` – foto's (opacity + scale 1.04→1, 900ms).
  - `reveal-arch` – boogfoto's: `clip-path` opent van onder naar boven (900ms, `--ease-in-out`).
  - `reveal-draw` – strik-ornament en karamel lijntjes **tekenen zichzelf** (SVG `stroke-dashoffset`, 1000ms) wanneer ze in beeld komen.
- **Hero-intro (bij laden Home):** eyebrow (0ms) → titelregels één voor één (+120ms elk, 700ms) → script-woord "schrijft" met een clip-path van links naar rechts (600ms) → knoppen (+100ms) → foto `reveal-arch`. Totale intro ≤ 1,4s.
- **Subtiele parallax:** hero-foto en fotostrook op Over mij bewegen 8–12% trager dan de scroll (max. 40px verschuiving). Uit op mobiel < 768px indien schokkerig.
- Belangrijk: inhoud is zonder JS gewoon zichtbaar (klasse `.js` op `<html>` activeert de beginstaat).

### 8.4 Hover-effecten
**Productkaart**
- Kaart stijgt `translateY(-6px)`, schaduw `--sh-1` → `--sh-2` (350ms, `--ease-out`).
- Foto zoomt binnen de kaart `scale(1.06)` (600ms, `--ease-out`).
- Een klein strikje-icoon fadet in rechtsboven op de foto.
- Op touch-toestellen (`@media (hover: none)`): geen hover-lift; in plaats daarvan een korte `scale(0.98)` bij tik (`:active`, 120ms).

**Knoppen**
- Primair: achtergrond → `--c-accent-hover`, lift `translateY(-2px)`, schaduw `--sh-2` (200ms). `:active`: `scale(0.97)` (120ms).
- Secundair: achtergrond **vult zich van links naar rechts** met framboos (pseudo-element `scaleX(0→1)`, 300ms, `--ease-out`), tekst wordt crème.
- Pijltjes in knoppen ("Bestel nu →") schuiven 4px naar rechts.

**Navigatie & links**
- Menu-item: onderlijn groeit vanuit het midden (`scaleX`, 250ms).
- Tekstlink: onderlijn wordt dikker/kleurt naar framboos (200ms).

**Instagram-tegels / galerij-foto's:** zoom 1.05 + overlay fade (350ms).

**Filterchips:** achtergrond poederroze bij hover (200ms); actieve chip krijgt framboos vulling met een vloeiende "pill"-indicator die naar de gekozen chip schuift (350ms, `--ease-in-out`).

### 8.5 Filteren (Aanbod & Galerij)
- Kaarten die verdwijnen: fade + `scale(0.95)` (200ms, `--ease-in`); de overblijvende kaarten **schuiven naar hun nieuwe plek** (FLIP-techniek of `document.startViewTransition` met `view-transition-name` per kaart, 400ms, `--ease-in-out`).

### 8.6 Toevoegen aan winkelmandje
1. **Knop:** tekst wisselt naar een draaiend strikje/spinner (max. 300ms), daarna naar "✓ Toegevoegd" in pistache (1,5s), daarna terug.
2. **Vliegende thumbnail:** een kleine ronde kopie van de productfoto (48px) vliegt in een **boog** van de kaart naar het mandje-icoon in de header (600ms, `--ease-in-out`; via `transform` met Web Animations API), verkleint naar 16px en fadet weg.
3. **Mandje-icoon:** kleine schud/bounce (`rotate -8° → 8° → 0`, 400ms) en de **teller-badge "popt"** (`scale 1 → 1.35 → 1`, 350ms, `--ease-spring`) met het nieuwe aantal.
4. **Toast** schuift in (desktop van rechts, mobiel van onder: 350ms, `--ease-out`), sluit met fade (200ms, `--ease-in`).
5. Teller-update wordt aangekondigd via `aria-live="polite"` ("Framboos-pistache cake toegevoegd. 2 items in je mandje.").

**In het mandje:**
- Aantal wijzigen: cijfer rolt verticaal (oud omhoog weg, nieuw van onder, 250ms); totaalbedrag telt kort op/af (300ms).
- Verwijderen: item schuift naar links + fade (300ms), de rest sluit vloeiend aan (hoogte-animatie via `grid-template-rows: 1fr → 0fr`, 300ms).

### 8.7 Allergenen-paneel openen
- **Overlay:** fade 0 → 30% (300ms, `--ease-out`).
- **Desktop-zijpaneel:** `translateX(100%) → 0` (450ms, `--ease-out`). Sluiten: terug naar rechts (300ms, `--ease-in`).
- **Mobiel bottom sheet:** `translateY(100%) → 0` (450ms, `--ease-out`); naar beneden vegen sluit het paneel.
- **Inhoud:** titel en strikje-ornament fade-in (+100ms), daarna de allergenen-iconen **één voor één** (stagger 40ms, `scale 0.8 → 1` + fade, 250ms, `--ease-spring`). Iconen van "Bevat" komen eerst.
- **Knop-feedback:** het "i"-icoon in de allergenen-knop draait 180° bij openen (300ms).
- Focus gaat naar de titel van het paneel bij openen; bij sluiten terug naar de knop.
- Gebruik `@starting-style` + `transition-behavior: allow-discrete` voor `<dialog>` waar ondersteund; anders een klasse-gebaseerde fallback.

### 8.8 Overige micro-interacties
- **Sticky header** krimpt/glas-effect: 300ms, `--ease-out`.
- **Mobiel menu:** overlay fade + `clip-path: circle()` die opent vanuit het hamburger-icoon (500ms, `--ease-in-out`); links komen gestaffeld binnen (60ms per item, `reveal-up`). Hamburger morpht naar ×.
- **Ronde badge** in hero draait traag rond (tekst-cirkel, 20s lineair, oneindig) – pauzeert bij hover en staat stil bij reduced motion.
- **Formulier verzonden:** strikje tekent zichzelf (SVG stroke, 900ms) + bevestigingstekst fadet in.
- **Reviews-slider:** slide + fade (500ms, `--ease-in-out`); geen automatisch afspelen (of pauzeerbaar).
- **Terug naar boven-knop** (lange pagina's): verschijnt na 2 schermhoogtes met fade + slide-up; scrollt met `scroll-behavior: smooth`.

### 8.9 prefers-reduced-motion
Bij `@media (prefers-reduced-motion: reduce)`:
- Alle `translate`, `scale`, `rotate`, parallax, vliegende thumbnail, draaiende badge en clip-path-onthullingen **uit**.
- Scroll-reveal: elementen zijn meteen zichtbaar (of enkel een korte opacity-fade van 150ms).
- Paginaovergangen: enkel een **crossfade van 150ms** (of geen overgang: `::view-transition-group(*) { animation: none; }`).
- Panelen/sheets: verschijnen met opacity-fade 150ms in plaats van te schuiven.
- `scroll-behavior: auto`.
- Teller-badge en "Toegevoegd"-tekst wijzigen zonder bounce; de toast blijft (is informatief).
- Globale regel als vangnet:
  ```css
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: .01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: .01ms !important;
      scroll-behavior: auto !important;
    }
  }
  ```
  (met uitzondering van de bewust gekozen korte fades via een aparte `--dur-reduced: 150ms`).
- Optioneel: kleine schakelaar "Beweging beperken" in de footer die dezelfde klasse zet (opgeslagen in `localStorage`).

---

## 9. Foto-richtlijnen
- Lichte, warme achtergrond (crème/marmer/roze linnen), daglicht, zachte schaduwen – consistent over alle producten (voorbeeld 1).
- Productfoto's: 4:5, product gecentreerd, zelfde hoek. Sfeerfoto's: met bloemen, strik, linten, taartschep (voorbeeld 2).
- Formaten: AVIF/WebP via Astro `<Image>`, `loading="lazy"` behalve hero; altijd een beschrijvende `alt`.
- Tot er echte foto's zijn: placeholders in poederroze met strikje-icoon.

---

## 10. Toegankelijkheid (samenvatting)
- Contrast volgens §2; tekst nooit in lichtroze/karamel op licht.
- Alle interactie met toetsenbord; zichtbare focus; klikvlakken min. 44×44px.
- `<dialog>` voor allergenenpaneel, lightbox en mobiel menu; focus terugzetten bij sluiten.
- Allergenen altijd als tekst + icoon; in ingrediëntenlijst vet gemarkeerd.
- `aria-live` voor mandje-updates en formulierfeedback.
- `prefers-reduced-motion` volledig gerespecteerd (§8.9).
- `lang="nl"` (of `nl-BE`).

---

## 11. Welke inspiratie waarvoor

| Element | Voorbeeld 1 | Voorbeeld 2 |
|---|---|---|
| Paginastructuur Home (hero → USP → producten → verhaal → reviews → Instagram → nieuwsbrief → footer) | ✔ | |
| Donkergroen contrast (aankondigingsbalk, CTA-band, footerbalk) | ✔ | |
| Header-patroon (logo / kapitalen-menu / mandje-teller) | ✔ | |
| Productkaarten met uniforme foto's | ✔ | |
| Script-accentwoord in titels, karamel lijntje | ✔ | |
| Instagram-raster met tekst-tegels + volg-knop | ✔ | |
| Bloemtak-lijntekeningen | ✔ | |
| Warm poederroze/nude palet, chocoladebruine tekst | | ✔ |
| Chique serif in kapitalen + cursieve ondertitels | | ✔ |
| Strik-ornament tussen lijnen | | ✔ |
| Glasachtige, afgeronde info-kaarten met vinkjes | | ✔ |
| Ronde gegolfde badge | ✔ (ronde sticker) | ✔ (prijsbadge) |
| Pilknoppen | | ✔ |
| Boogvorm (nis) voor foto's | | ✔ |
| Nederlandstalige, persoonlijke toon ("Plan jouw…", "Stuur een DM") | | ✔ |

---

## 12. Open vragen voor de klant
1. **Betalen:** online betalen bij bestellen (bv. Bancontact via Mollie/Stripe), of is het een **aanvraag** die Demi bevestigt en daarna betaling regelt (overschrijving/bij afhalen)?
2. **Bestellingstermijn:** hoeveel dagen op voorhand moet er minimaal besteld worden? Zijn er dagen waarop niet geleverd/afgehaald kan worden?
3. **Afhalen en/of leveren?** Zo ja: in welke regio en tegen welke kost?
4. **Prijzen:** vaste prijzen per product/formaat, of "vanaf"-prijzen en offerte voor taarten op maat?
5. **Categorieën** in het aanbod: klopt Cakes · Brookies · Cupcakes · Taarten · Overige? Zijn er vegan/glutenvrije opties?
6. **Allergenen-info:** kan Demi per product de ingrediënten en allergenen aanleveren, incl. "kan sporen bevatten van"?
7. **Instagram:** wat is het account? Liever **6 handgekozen posts** (eenvoudig, geen cookies) of een **automatische feed** (vereist een externe dienst/API-token)?
8. **Logo:** is het tekstlogo "Demi" in script met "TAARTEN & DESSERTS" goed als tijdelijke oplossing? Mag de onderregel zo, of liever iets anders?
9. **Foto's:** zijn er al professionele productfoto's en een portretfoto voor "Over mij"?
10. **Nieuwsbrief:** gewenst? Zo ja, via welke dienst (Mailchimp, Brevo…)?
11. **Allergenenpaneel:** als zijpaneel/bottom sheet (voorstel) of liever openklappend binnen de kaart zelf?
12. **Beweging:** is het voorgestelde niveau goed (rustig maar overal aanwezig), of mag het nog speelser (bv. meer parallax)?
13. **Groen accent:** akkoord met donkergroen als contrastkleur, of liever een donker chocoladebruin voor een nog warmer geheel?
14. **Reviews:** zijn er al klantenreviews die we mogen tonen (met voornaam)?
15. **Contactgegevens & taal:** welk e-mailadres/telefoonnummer/regio tonen, en schrijven we in Belgisch-Nederlands ("je/jij", "afhalen")?
