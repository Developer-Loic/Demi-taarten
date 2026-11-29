/**
 * Hulpfuncties voor formuliervelden (S13).
 * Elke foutmelding heeft het id "{veld-id}-fout", elke hulptekst "{veld-id}-hulp".
 */
export function veldIds(id: string, aanwezig: { hulptekst?: boolean; fout?: boolean } = {}) {
  const hulp = `${id}-hulp`;
  const fout = `${id}-fout`;
  const beschrijving = [aanwezig.hulptekst && hulp, aanwezig.fout && fout].filter(Boolean).join(' ') || undefined;
  return { hulp, fout, beschrijving };
}
