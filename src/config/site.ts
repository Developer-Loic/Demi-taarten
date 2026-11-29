/**
 * Site-instellingen – Demi-taarten
 * Vaste gegevens op één plek. Waarden met "VOORBEELD – vervangen" zijn
 * tijdelijke placeholders tot de klant de echte gegevens bezorgt.
 */

export interface Afhaalmoment {
  dag: string;
  uren: string;
}

/** Minimaal aantal dagen op voorhand bestellen (vroegste datum = vandaag + dit aantal). */
const minBestelTermijnDagen: number = 3;

export const site = {
  naam: 'Demi-taarten',
  slagzin: 'Op bestelling, met liefde gebakken',

  /**
   * Domeinnaam: wordt ingesteld als `site` in astro.config.mjs (S44) en is in
   * pagina's beschikbaar als `Astro.site`. VOORBEELD – vervangen daar.
   */

  minBestelTermijnDagen,

  /**
   * Tekst van de aankondigingsbalk bovenaan elke pagina. Het aantal dagen komt
   * automatisch uit `minBestelTermijnDagen`; de balk toont de tekst in kapitalen.
   */
  aankondiging: `Bestel minstens ${minBestelTermijnDagen} ${minBestelTermijnDagen === 1 ? 'dag' : 'dagen'} op voorhand`,

  instagram: {
    naam: '@demi.taarten', // VOORBEELD – vervangen door het echte account
    url: 'https://www.instagram.com/demi.taarten/', // VOORBEELD – vervangen
  },

  contact: {
    email: 'voorbeeld@demi-taarten.be', // VOORBEELD – vervangen
    telefoon: '+32 470 00 00 00', // VOORBEELD – vervangen (zoals getoond)
    telefoonLink: '+32470000000', // VOORBEELD – vervangen (voor tel:-link, zonder spaties)
    regio: 'Regio Gent', // VOORBEELD – vervangen
    afhaaladres: 'Voorbeeldstraat 1, 9000 Gent', // VOORBEELD – vervangen
  },

  /** Afhaalmomenten. VOORBEELD – vervangen. */
  afhaalmomenten: [
    { dag: 'Woensdag', uren: '14:00 – 18:00' },
    { dag: 'Vrijdag', uren: '16:00 – 19:00' },
    { dag: 'Zaterdag', uren: '10:00 – 14:00' },
  ] satisfies Afhaalmoment[],

  /** Tijdsloten om af te halen of te leveren (bestelformulier, S23). VOORBEELD – vervangen. */
  tijdsloten: [
    { waarde: 'voormiddag', tekst: 'Voormiddag (10:00 – 12:00)' },
    { waarde: 'middag', tekst: 'Middag (12:00 – 14:00)' },
    { waarde: 'namiddag', tekst: 'Namiddag (14:00 – 17:00)' },
    { waarde: 'avond', tekst: 'Avond (17:00 – 19:00)' },
  ],

  /**
   * Eindpunt van de formulierdienst (bv. Formspree). Leeg = formulieren
   * openen een e-mail via `mailto:` naar `contact.email`.
   */
  formulierEindpunt: '',
} as const;

export type Site = typeof site;
