/**
 * Zod-schema voor de collectie `galerij` (src/data/galerij.yaml, S19).
 * Los van astro:content gehouden zodat het ook in tests gebruikt kan worden.
 */
import { z } from 'astro/zod';

export const GELEGENHEDEN = ['verjaardag', 'huwelijk', 'babyshower', 'brookies', 'seizoen'] as const;

/** Nederlandse weergavenaam per gelegenheid (filterchips). */
export const GELEGENHEID_NAMEN: Record<(typeof GELEGENHEDEN)[number], string> = {
  verjaardag: 'Verjaardag',
  huwelijk: 'Huwelijk',
  babyshower: 'Babyshower',
  brookies: 'Brookies',
  seizoen: 'Seizoen',
};

export function maakGalerijSchema<F extends z.ZodType>(afbeelding: F) {
  return z.object({
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'id: enkel kleine letters, cijfers en koppeltekens'),
    afbeelding,
    alt: z.string().min(5, 'alt: geef een beschrijvende alt-tekst'),
    bijschrift: z.string().min(1),
    gelegenheid: z.enum(GELEGENHEDEN, {
      error: (issue) =>
        `Ongeldige gelegenheid ${JSON.stringify(issue.input)}. Kies uit: ${GELEGENHEDEN.join(', ')}.`,
    }),
  });
}
