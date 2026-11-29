/**
 * Titels met één script-accentwoord (design.md §3): schrijf het accentwoord
 * tussen sterretjes, bv. "Iets speciaals in *gedachten*?".
 * Enkel het eerste paar sterretjes telt; de rest blijft gewone tekst.
 */
export interface TitelDeel {
  tekst: string;
  accent: boolean;
}

export function splitsAccent(titel: string): TitelDeel[] {
  const m = titel.match(/^([\s\S]*?)\*([^*]+)\*([\s\S]*)$/);
  if (!m) return [{ tekst: titel, accent: false }];
  return [
    { tekst: m[1], accent: false },
    { tekst: m[2], accent: true },
    { tekst: m[3].replace(/\*/g, ''), accent: false },
  ].filter((d) => d.tekst !== '');
}

/** Titel zonder sterretjes (voor bv. een aria-label of <title>). */
export function zonderAccent(titel: string): string {
  return titel.replace(/\*/g, '');
}
