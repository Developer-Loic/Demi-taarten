import type { Page } from '@playwright/test';

/**
 * Hulpjes voor de bewegingstests (S29–S40).
 */

export interface OpgenomenAnimatie {
  doel: string; // klasse(n) of data-attributen van het element
  keyframes: Record<string, unknown>[];
  duur: number;
  easing: string;
}

/**
 * Registreert elke oproep van Element.animate (Web Animations API) vóór de
 * pagina laadt. Lees ze daarna uit met `opgenomenAnimaties`.
 */
export async function neemAnimatiesOp(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __animaties: unknown[] };
    w.__animaties = [];
    const origineel = Element.prototype.animate;
    Element.prototype.animate = function (keyframes: any, opties?: any) {
      const el = this as Element;
      const lijst = Array.isArray(keyframes) ? keyframes : [];
      w.__animaties.push({
        doel: [
          el.tagName.toLowerCase(),
          el.getAttribute('class') ?? '',
          ...[...el.attributes].filter((a) => a.name.startsWith('data-')).map((a) => a.name),
        ].join(' '),
        keyframes: lijst.map((k: any) => ({ ...k })),
        duur: typeof opties === 'number' ? opties : (opties?.duration ?? 0),
        easing: typeof opties === 'object' ? (opties?.easing ?? 'linear') : 'linear',
      });
      return origineel.call(this, keyframes, opties);
    } as typeof Element.prototype.animate;
  });
}

export async function opgenomenAnimaties(page: Page): Promise<OpgenomenAnimatie[]> {
  return page.evaluate(() => (window as unknown as { __animaties: OpgenomenAnimatie[] }).__animaties ?? []);
}

export interface VTAnimatie {
  pseudo: string;
  naam: string;
  duur: number;
  vertraging: number;
  easing: string;
}

/**
 * Start in de pagina een "luisteraar" die de animaties van view-transition-
 * pseudo-elementen verzamelt (tot `ms` milliseconden). Geef de teruggegeven
 * promise pas na de actie (klik) af te wachten.
 */
export function verzamelVTAnimaties(page: Page, ms = 1500): Promise<VTAnimatie[]> {
  return page.evaluate((duur) => {
    return new Promise<VTAnimatie[]>((klaar) => {
      const gevonden = new Map<string, VTAnimatie>();
      const einde = performance.now() + duur;
      const tik = () => {
        for (const a of document.getAnimations()) {
          const e = a.effect as KeyframeEffect | null;
          const pseudo = e?.pseudoElement ?? '';
          if (!pseudo.includes('view-transition')) continue;
          const t = e!.getTiming();
          const naam = (a as CSSAnimation).animationName ?? '';
          gevonden.set(`${pseudo}|${naam}`, {
            pseudo,
            naam,
            duur: Number(t.duration),
            vertraging: Number(t.delay ?? 0),
            // Bij CSS-animaties staat de timing-function per keyframe.
            easing: String(t.easing !== 'linear' ? t.easing : (e!.getKeyframes()[0]?.easing ?? t.easing)),
          });
        }
        if (performance.now() < einde) requestAnimationFrame(tik);
        else klaar([...gevonden.values()]);
      };
      tik();
    });
  }, ms);
}

/** Wacht tot alle eindige animaties en overgangen op de pagina klaar zijn. */
export async function wachtOpAnimaties(page: Page) {
  await page.evaluate(async () => {
    const lopend = document
      .getAnimations()
      .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity && a.playState === 'running');
    await Promise.all(lopend.map((a) => a.finished.catch(() => {})));
  });
}

/** Scrolt in stappen tot onderaan (zodat elke IntersectionObserver afgaat). */
export async function scrolNaarOnder(page: Page) {
  await page.evaluate(async () => {
    const stap = Math.round(window.innerHeight * 0.6);
    for (let y = 0; y <= document.documentElement.scrollHeight; y += stap) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 100));
  });
}

/** Geeft de scroll-reveal (S35) even de tijd om af te gaan en wacht dan tot alle overgangen klaar zijn. */
export async function wachtOpReveal(page: Page) {
  await page.waitForTimeout(150);
  await wachtOpAnimaties(page);
}

/** Getallen in een easing (cubic-bezier(.65, 0, .35, 1) = cubic-bezier(0.65, 0, 0.35, 1)). */
export const easingGetallen = (e: string) => (e.match(/-?\d*\.?\d+/g) ?? []).map(Number);

/** Verschuiving (x, y) uit een berekende transform ("matrix(...)" of "none"). */
export function verschuiving(transform: string) {
  const m = /matrix(3d)?\(([^)]+)\)/.exec(transform);
  if (!m) return { x: 0, y: 0 };
  const v = m[2].split(',').map(Number);
  return m[1] ? { x: v[12], y: v[13] } : { x: v[4], y: v[5] };
}
