import { test, expect } from '@playwright/test';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lees = (bestand: string) => readFileSync(path.join(root, bestand), 'utf8');

test.describe('S01 – projectbestanden', () => {
  test('.gitignore sluit de build- en testmappen uit', () => {
    const regels = lees('.gitignore')
      .split(/\r?\n/)
      .map((r) => r.trim());
    for (const map of ['node_modules/', 'dist/', '.astro/', 'test-results/', 'playwright-report/']) {
      expect(regels, `${map} staat in .gitignore`).toContain(map);
    }
  });

  test('README.md beschrijft installeren, starten, bouwen en testen in het Nederlands', () => {
    const readme = lees('README.md');
    for (const kop of ['Installeren', 'starten', 'Bouwen', 'Testen']) {
      expect(readme).toContain(kop);
    }
    for (const commando of ['npm install', 'npm run dev', 'npm run build', 'npm test']) {
      expect(readme).toContain(commando);
    }
  });

  test('build staat in dist/ met een index.html', () => {
    // De webServer van Playwright draait eerst `npm run build`.
    expect(existsSync(path.join(root, 'dist', 'index.html'))).toBe(true);
  });
});
