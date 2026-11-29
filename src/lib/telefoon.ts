/**
 * Belgische telefoonnummers (S23), voor het `pattern`-attribuut van een
 * telefoonveld. Aanvaardt o.a. "0470 12 34 56", "+32 470 12 34 56",
 * "0032 470 12 34 56", "050 12 34 56" en "050/12.34.56":
 * 0 / +32 / 0032, dan een cijfer 1–9 en nog 7 of 8 cijfers, met naar keuze
 * spaties, punten of een schuine streep ertussen.
 * (Geschreven zodat het ook geldig is met de `v`-vlag die browsers voor `pattern` gebruiken.)
 */
export const BE_TELEFOON_PATROON = String.raw`(\+32|0032|0)[ .\/]?[1-9]([ .\/]?[0-9]){7,8}`;
