/**
 * De 14 EU-allergenen (Verordening (EU) nr. 1169/2011, bijlage II),
 * in de vaste volgorde uit docs/design/design.md §6.6.
 *
 * - `sleutel`: gebruikt in de productdata (src/data/producten.yaml)
 * - `naam`: korte naam voor op het scherm (bv. in het allergenenpaneel)
 * - `volledigeNaam`: naam met verduidelijking
 */
export const ALLERGENEN = [
  { sleutel: 'gluten', naam: 'Gluten', volledigeNaam: 'Gluten (granen)' },
  { sleutel: 'schaaldieren', naam: 'Schaaldieren', volledigeNaam: 'Schaaldieren' },
  { sleutel: 'eieren', naam: 'Eieren', volledigeNaam: 'Eieren' },
  { sleutel: 'vis', naam: 'Vis', volledigeNaam: 'Vis' },
  { sleutel: 'pindas', naam: "Pinda's", volledigeNaam: "Pinda's" },
  { sleutel: 'soja', naam: 'Soja', volledigeNaam: 'Soja' },
  { sleutel: 'melk', naam: 'Melk', volledigeNaam: 'Melk (incl. lactose)' },
  { sleutel: 'noten', naam: 'Noten', volledigeNaam: 'Noten (schaalvruchten)' },
  { sleutel: 'selderij', naam: 'Selderij', volledigeNaam: 'Selderij' },
  { sleutel: 'mosterd', naam: 'Mosterd', volledigeNaam: 'Mosterd' },
  { sleutel: 'sesamzaad', naam: 'Sesamzaad', volledigeNaam: 'Sesamzaad' },
  { sleutel: 'sulfiet', naam: 'Sulfiet', volledigeNaam: 'Sulfiet (zwaveldioxide)' },
  { sleutel: 'lupine', naam: 'Lupine', volledigeNaam: 'Lupine' },
  { sleutel: 'weekdieren', naam: 'Weekdieren', volledigeNaam: 'Weekdieren' },
] as const;

export type Allergeen = (typeof ALLERGENEN)[number];
export type AllergeenSleutel = Allergeen['sleutel'];

/** Alle sleutels, in vaste volgorde (handig voor z.enum). */
export const ALLERGEEN_SLEUTELS = ALLERGENEN.map((a) => a.sleutel) as unknown as readonly [
  AllergeenSleutel,
  ...AllergeenSleutel[],
];

/** Zoek een allergeen op sleutel. */
export function allergeen(sleutel: AllergeenSleutel): Allergeen {
  const gevonden = ALLERGENEN.find((a) => a.sleutel === sleutel);
  if (!gevonden) throw new Error(`Onbekend allergeen: ${sleutel}`);
  return gevonden;
}

/** Sorteer een lijst allergeen-sleutels volgens de vaste EU-volgorde. */
export function sorteerAllergenen<T extends AllergeenSleutel>(lijst: readonly T[]): T[] {
  return [...lijst].sort((a, b) => ALLERGEEN_SLEUTELS.indexOf(a) - ALLERGEEN_SLEUTELS.indexOf(b));
}
