import { expect, test } from '@playwright/test';

test.describe('MaddeRadar E2E', () => {
  test('alıntı kanıtlı rapor, prompt injection engelleme, belirsizlik ve 5 ToS eval', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByTestId('legal-disclaimer')).toContainText('hukuki tavsiye vermez');
    expect(Number(await page.getByTestId('risk-score').textContent())).toBeGreaterThan(50);

    await page.getByTestId('sample-injection-trap').click();
    await expect(page.getByTestId('injection-alert')).toBeVisible();
    expect(Number(await page.getByTestId('risk-score').textContent())).toBeGreaterThan(30);

    await page.getByTestId('sample-ambiguous').click();
    await expect(page.getByTestId('uncertainty-box')).toBeVisible();

    await page.getByTestId('tab-eval').click();
    await expect(page.getByTestId('eval-view')).toContainText('Spotify');
    await expect(page.getByTestId('eval-view')).toContainText('TikTok');
  });
});
