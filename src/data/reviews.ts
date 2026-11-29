/**
 * Klantenreviews voor Home (design.md §6.5 Reviewkaart, S16).
 * VOORBEELD – vervangen door echte reviews (met toestemming, enkel voornaam).
 */
export interface Review {
  /** Voornaam van de klant. */
  naam: string;
  /** Het citaat, zonder aanhalingstekens. */
  tekst: string;
  /** Aantal sterren (1–5). */
  sterren: 1 | 2 | 3 | 4 | 5;
}

export const reviews: Review[] = [
  {
    naam: 'Sofie',
    tekst: 'De verjaardagstaart was het hoogtepunt van het feest. Prachtig om te zien en nog lekkerder dan verwacht!',
    sterren: 5,
  },
  {
    naam: 'Pieter',
    tekst: 'Brookies besteld voor op het werk: binnen vijf minuten was de doos leeg. Superlieve service ook.',
    sterren: 5,
  },
  {
    naam: 'Lien',
    tekst: 'Demi dacht echt mee over onze babyshowertaart. Alles tot in de puntjes verzorgd, met zoveel liefde gemaakt.',
    sterren: 5,
  },
];
