/**
 * Zod-schema voor de collectie `producten` (src/data/producten.yaml).
 * Los van astro:content gehouden zodat het ook in tests gebruikt kan worden.
 */
import { z } from 'astro/zod';
import { ALLERGEEN_SLEUTELS } from './allergenen';

export const CATEGORIEEN = ['cakes', 'brookies', 'cupcakes', 'taarten', 'overige'] as const;
export const LABELS = ['bestseller', 'vegan', 'glutenvrij'] as const;

/** Nederlandse weergavenaam per categorie. */
export const CATEGORIE_NAMEN: Record<(typeof CATEGORIEEN)[number], string> = {
  cakes: 'Cakes',
  brookies: 'Brookies',
  cupcakes: 'Cupcakes',
  taarten: 'Taarten',
  overige: 'Overige',
};

const categorie = z.enum(CATEGORIEEN, {
  error: (issue) =>
    `Ongeldige categorie ${JSON.stringify(issue.input)}. Kies uit: ${CATEGORIEEN.join(', ')}.`,
});

const allergeen = z.enum(ALLERGEEN_SLEUTELS, {
  error: (issue) =>
    `Onbekend allergeen ${JSON.stringify(issue.input)}. Kies uit de 14 EU-allergenen: ${ALLERGEEN_SLEUTELS.join(', ')}.`,
});

const label = z.enum(LABELS, {
  error: (issue) => `Onbekend label ${JSON.stringify(issue.input)}. Kies uit: ${LABELS.join(', ')}.`,
});

/**
 * Een ingrediënt is een gewone tekst ("suiker") of een object met de naam
 * en het allergeen dat het bevat ({ naam: "bloem (tarwe)", allergeen: gluten }).
 * Allergenen worden in de ingrediëntenlijst vet getoond (wettelijk verplicht).
 * Na validatie is elk ingrediënt een object: { naam, allergeen? }.
 */
const ingredient = z.preprocess(
  (waarde) => (typeof waarde === 'string' ? { naam: waarde } : waarde),
  z.object({
    naam: z.string().min(1),
    allergeen: allergeen.optional(),
  }),
);

/**
 * Maakt het productschema. `foto` is een afbeelding: in Astro de `image()`-helper
 * uit de content collection, in tests een eenvoudige string.
 */
export function maakProductSchema<F extends z.ZodType>(foto: F) {
  return z
    .object({
      naam: z.string().min(1),
      slug: z
        .string()
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug: enkel kleine letters, cijfers en koppeltekens'),
      categorie,
      beschrijving: z.string().min(1).max(160, 'beschrijving: maximaal 160 tekens (kort houden)'),
      prijsVanaf: z.number().positive('prijsVanaf: een positief bedrag in euro'),
      porties: z.string().min(1),
      foto,
      fotoAlt: z.string().min(5, 'fotoAlt: geef een beschrijvende alt-tekst'),
      labels: z.array(label).default([]),
      favoriet: z.boolean().default(false),
      ingredienten: z.array(ingredient).min(1),
      allergenen: z.array(allergeen).default([]),
      sporen: z.array(allergeen).default([]),
    })
    .superRefine((p, ctx) => {
      // Elk allergeen dat bij een ingrediënt staat, moet ook in `allergenen` staan.
      for (const ing of p.ingredienten) {
        if (ing.allergeen && !p.allergenen.includes(ing.allergeen)) {
          ctx.addIssue({
            code: 'custom',
            path: ['allergenen'],
            message: `Ingrediënt "${ing.naam}" bevat ${ing.allergeen}, maar dat allergeen staat niet in "allergenen".`,
          });
        }
      }
      // Labels moeten kloppen met de allergenen.
      if (p.labels.includes('vegan')) {
        for (const dierlijk of ['eieren', 'melk', 'vis', 'schaaldieren', 'weekdieren'] as const) {
          if (p.allergenen.includes(dierlijk)) {
            ctx.addIssue({
              code: 'custom',
              path: ['labels'],
              message: `Label "vegan" past niet bij allergeen "${dierlijk}".`,
            });
          }
        }
      }
      if (p.labels.includes('glutenvrij') && p.allergenen.includes('gluten')) {
        ctx.addIssue({
          code: 'custom',
          path: ['labels'],
          message: 'Label "glutenvrij" past niet bij allergeen "gluten".',
        });
      }
      // Een allergeen kan niet tegelijk "bevat" en "kan sporen bevatten" zijn.
      for (const s of p.sporen) {
        if (p.allergenen.includes(s)) {
          ctx.addIssue({
            code: 'custom',
            path: ['sporen'],
            message: `"${s}" staat zowel in "allergenen" als in "sporen".`,
          });
        }
      }
    });
}
