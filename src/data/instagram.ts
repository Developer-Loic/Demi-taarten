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
import postTaart from '../assets/instagram/post-taart.svg';
import postCupcakes from '../assets/instagram/post-cupcakes.svg';
import postBrookies from '../assets/instagram/post-brookies.svg';
import postMousse from '../assets/instagram/post-mousse.svg';

export type InstagramTegel =
  | { soort: 'foto'; foto: ImageMetadata; alt: string; url: string }
  | { soort: 'tekst'; tekst: string; kleur: 'poeder' | 'groen' };

export const instagramTegels: InstagramTegel[] = [
  {
    soort: 'foto',
    foto: postTaart as unknown as ImageMetadata,
    alt: 'Verjaardagstaart met een brandende kaars op een taartplateau',
    url: site.instagram.url, // VOORBEELD – vervangen door de link naar de post
  },
  { soort: 'tekst', tekst: 'Op bestelling, met liefde gebakken', kleur: 'poeder' },
  {
    soort: 'foto',
    foto: postCupcakes as unknown as ImageMetadata,
    alt: 'Cupcake met een toef roomkaas en een kers erbovenop',
    url: site.instagram.url, // VOORBEELD – vervangen
  },
  {
    soort: 'foto',
    foto: postBrookies as unknown as ImageMetadata,
    alt: 'Drie vierkante brookies met een laagje chocolade',
    url: site.instagram.url, // VOORBEELD – vervangen
  },
  { soort: 'tekst', tekst: 'Elk feest iets zoets', kleur: 'groen' },
  {
    soort: 'foto',
    foto: postMousse as unknown as ImageMetadata,
    alt: 'Chocolademousse in een glazen potje met een framboos bovenop',
    url: site.instagram.url, // VOORBEELD – vervangen
  },
];
