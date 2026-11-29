/**
 * Teksten en foto's van de pagina Over mij (S26).
 * VOORBEELD – alle tekst en foto's hieronder zijn tijdelijk en worden
 * vervangen door de echte tekst van Demi. Accentwoorden in titels staan
 * tussen sterretjes (bv. "Mijn *verhaal*").
 */
import portret from '../assets/over-mij/portret.jpg';
import werkplek from '../assets/over-mij/werkplek.jpg';
import bakproces1 from '../assets/over-mij/bakproces-1.jpg';
import bakproces2 from '../assets/over-mij/bakproces-2.jpg';
import bakproces3 from '../assets/over-mij/bakproces-3.jpg';
import bakproces4 from '../assets/over-mij/bakproces-4.jpg';

export const overMij = {
  hero: {
    eyebrow: 'Over mij',
    titel: 'Hallo, ik ben *Demi*',
    lead: 'Ik bak met hart en ziel, voor elk feest dat wat extra zoetheid verdient.',
    alineas: [
      'Al van kleins af aan sta ik graag in de keuken. Wat begon met verjaardagstaarten voor familie en vrienden, groeide uit tot mijn eigen kleine bakatelier aan huis.',
      'Elke taart, elke doos brookies en elke cupcake maak ik zelf, op bestelling en met verse ingrediënten. Zo is alles vers wanneer jij het komt halen.',
      'Ik vind het heerlijk om mee te denken over jouw feest: een smaak die je verrast, een versiering die past bij de gelegenheid, of een dessert zonder noten of gluten.',
    ],
    handtekening: 'Demi',
    foto: portret,
    fotoAlt: 'Portret van Demi in haar keuken, met een strikje in het haar (tijdelijke illustratie)',
  },

  verhaal: {
    titel: 'Mijn *verhaal*',
    alineas: [
      'Mijn liefde voor bakken komt van mijn grootmoeder. Op zondag bakten we samen cake, en die geur van boter en vanille is me altijd bijgebleven.',
      'Na jaren bakken voor vrienden durfde ik de stap te zetten: Demi-taarten was geboren. Vandaag bak ik in mijn eigen keuken voor verjaardagen, huwelijken, babyborrels en gewoon voor een zondag met iets lekkers.',
      'Ik werk graag kleinschalig. Zo kan ik elke bestelling de aandacht geven die ze verdient, en blijft het persoonlijk.',
    ],
    foto: werkplek,
    fotoAlt: 'Mijn werkplek: een lichte keuken met een keukenrobot en een taart met strik op het aanrecht (tijdelijke illustratie)',
  },

  waarden: [
    {
      titel: 'Huisgemaakt',
      icoon: 'huis',
      tekst: 'Alles wordt van begin tot eind in mijn eigen keuken gemaakt, zonder kant-en-klare mixen.',
    },
    {
      titel: 'Verse ingrediënten',
      icoon: 'blad',
      tekst: 'Echte boter, verse eieren en seizoensfruit, waar het kan van bij ons in de buurt.',
    },
    {
      titel: 'Persoonlijk',
      icoon: 'hartje-lijn',
      tekst: 'Je bestelt rechtstreeks bij mij. Ik denk graag mee over smaak, versiering en allergieën.',
    },
  ] as const,

  fotostrook: [
    { foto: bakproces1, alt: 'Beslag wordt opgeklopt in een grote kom met een garde' },
    { foto: bakproces2, alt: 'Twee cakevormen bakken goudbruin in de oven' },
    { foto: bakproces3, alt: 'Een taart wordt afgewerkt met toefjes roze botercrème uit een spuitzak' },
    { foto: bakproces4, alt: 'De afgewerkte taart met frambozen en een strik, klaar om af te halen' },
  ],

  cta: {
    titel: 'Zin in iets *zoets*?',
    knopTekst: 'Bekijk het aanbod',
    knopHref: '/aanbod',
  },
};
