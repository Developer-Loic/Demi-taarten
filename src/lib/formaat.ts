/**
 * Prijzen in Belgisch formaat: "€ 32" voor hele bedragen, anders "€ 32,50".
 * Tussen € en het bedrag staat een harde spatie (geen regelbreuk).
 */
const heel = new Intl.NumberFormat('nl-BE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const metCenten = new Intl.NumberFormat('nl-BE', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatPrijs(bedrag: number): string {
  const tekst = Number.isInteger(bedrag) ? heel.format(bedrag) : metCenten.format(bedrag);
  // Intl geeft "€ 32" met een (smalle) harde spatie; maak dat overal dezelfde U+00A0.
  return tekst.replace(/[\s\u202f]/g, '\u00a0');
}
