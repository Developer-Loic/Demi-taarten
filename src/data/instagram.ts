/**
 * Instagram-tegels (design.md §6.7, S11): 6 handmatig gekozen tegels.
 * Geen automatische feed, geen scripts of cookies van Instagram.
 *
 * Een tegel is óf een foto (afbeelding + beschrijvende alt + link naar de post),
 * óf een tekst-tegel (korte quote op een poederroze of groen vlak).
 *
 * VOORBEELD – vervangen door echte posts. De foto's zijn tijdelijk en de links
 * wijzen voorlopig naar het account (site.instagram.url).
 */
import type { ImageMetadata } from 'astro';
import { site } from '../config/site';
import postTaart from '../assets/instagram/post-taart.jpg';
import postCupcakes from '../assets/instagram/post-cupcakes.jpg';
import postBrookies from '../assets/instagram/post-brookies.jpg';
import postMousse from '../assets/instagram/post-mousse.jpg';

export type InstagramTegel =
  | { soort: 'foto'; foto: ImageMetadata; alt: string; url: string }
  | { soort: 'tekst'; tekst: string; kleur: 'poeder' | 'groen' };

export const instagramTegels: InstagramTegel[] = [
  {
    soort: 'foto',
    foto: postTaart as unknown as ImageMetadata,
    alt: 'Door Demi gemaakte roze verjaardagstaart op een desserttafel',
    url: site.instagram.url, // VOORBEELD – vervangen door de link naar de post
  },
  { soort: 'tekst', tekst: 'Op bestelling, met liefde gebakken', kleur: 'poeder' },
  {
    soort: 'foto',
    foto: postCupcakes as unknown as ImageMetadata,
    alt: 'Assortiment van door Demi gemaakte cupcakes',
    url: site.instagram.url, // VOORBEELD – vervangen
  },
  {
    soort: 'foto',
    foto: postBrookies as unknown as ImageMetadata,
    alt: 'Door Demi gemaakte chocoladegebakjes op een serveerschaal',
    url: site.instagram.url, // VOORBEELD – vervangen
  },
  { soort: 'tekst', tekst: 'Elk feest iets zoets', kleur: 'groen' },
  {
    soort: 'foto',
    foto: postMousse as unknown as ImageMetadata,
    alt: 'Door Demi gemaakte taart met een hartvormige decoratie',
    url: site.instagram.url, // VOORBEELD – vervangen
  },
];
