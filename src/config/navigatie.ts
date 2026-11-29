/**
 * Hoofdnavigatie – gedeeld door de desktopheader (S05), het mobiele menu (S06)
 * en de footer (S07).
 */

export interface NavItem {
  label: string;
  href: string;
}

/** Menu-items in de header, in deze volgorde (design.md §6.2). */
export const hoofdmenu: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Aanbod', href: '/aanbod' },
  { label: 'Galerij', href: '/galerij' },
  { label: 'Bestellen', href: '/bestellen' },
  { label: 'Over mij', href: '/over-mij' },
  { label: 'Contact', href: '/contact' },
];

/** Footerkolommen (design.md §6.11). */
export const footerNavigatie: NavItem[] = [
  { label: 'Aanbod', href: '/aanbod' },
  { label: 'Galerij', href: '/galerij' },
  { label: 'Over mij', href: '/over-mij' },
];

export const footerInfo: NavItem[] = [
  { label: 'Bestellen', href: '/bestellen' },
  { label: 'Allergenen', href: '/aanbod#allergenen' },
  { label: 'Contact', href: '/contact' },
];

export const footerJuridisch: NavItem[] = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'Algemene voorwaarden', href: '/voorwaarden' },
];

/** Pad zonder afsluitende slash (behalve de startpagina). */
export function normaliseerPad(pad: string): string {
  const zonderSlash = pad.replace(/\/+$/, '');
  return zonderSlash === '' ? '/' : zonderSlash;
}

/**
 * Is dit menu-item de huidige pagina? Home enkel op `/`; andere items ook op
 * onderliggende pagina's (bv. `/aanbod/...`).
 */
export function isActief(huidigPad: string, href: string): boolean {
  const pad = normaliseerPad(huidigPad);
  if (href === '/') return pad === '/';
  return pad === href || pad.startsWith(`${href}/`);
}
