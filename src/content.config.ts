import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { maakProductSchema } from './data/product-schema';
import { maakGalerijSchema } from './data/galerij-schema';

/**
 * Collectie `producten`: alle producten staan in één bestand,
 * src/data/producten.yaml. De `slug` van elk product dient als id.
 */
const producten = defineCollection({
  loader: file('src/data/producten.yaml'),
  schema: ({ image }) => maakProductSchema(image()),
});

/**
 * Collectie `galerij` (S19): foto's van eerdere creaties, in één bestand
 * src/data/galerij.yaml. De pagina wisselt de gelegenheden af.
 */
const galerij = defineCollection({
  loader: file('src/data/galerij.yaml'),
  schema: ({ image }) => maakGalerijSchema(image()),
});

export const collections = { producten, galerij };
