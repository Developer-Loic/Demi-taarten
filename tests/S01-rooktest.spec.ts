import { test, expect } from '@playwright/test';

test.describe('S01 – Astro-project en Playwright', () => {
  test('/ laadt met status 200 en toont een pagina', async ({ page }) => {
    const response = await page.goto('/');
    expect(response, 'er komt een antwoord van de server').not.toBeNull();
    expect(response!.status()).toBe(200);
    await expect(page.locator('body')).toBeVisible();
    await expect(page.locator('h1')).toBeVisible();
  });

  test('<html> heeft lang="nl-BE"', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'nl-BE');
  });

  test('draait in het juiste project met de juiste viewport', async ({ page }, testInfo) => {
    const viewport = page.viewportSize();
    if (testInfo.project.name === 'mobiel') {
      expect(viewport).toEqual({ width: 375, height: 812 });
    } else {
      expect(testInfo.project.name).toBe('desktop');
      expect(viewport).toEqual({ width: 1280, height: 800 });
    }
  });
});
