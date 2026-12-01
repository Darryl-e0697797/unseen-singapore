import { test, expect, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import progress from '../../content/workflow/progress.json' with { type: 'json' };
const gallery = process.env.CAVERNS_REVIEW_GALLERY;
const picture = async (page: Page, name: string) => {
  if (!gallery) return;
  mkdirSync(gallery, { recursive: true });
  await page.screenshot({ path: resolve(gallery, name + '.png'), animations: 'disabled' });
};
async function openAtlas(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/explore', { waitUntil: 'domcontentloaded' });
  if ((page.viewportSize()?.width ?? 1440) < 1024) {
    await page.getByText('Try the full experience on this device', { exact: true }).click();
    await page.getByRole('button', { name: 'Launch full experience', exact: true }).click();
  }
  await expect(page.locator('main[data-interactive=true]')).toBeVisible();
}
async function catalogEntry(page: Page) {
  await page.getByRole('button', { name: /Explore \d+ projects/ }).click();
  await page.locator('.catalog-list>button').filter({ hasText: 'Jurong Rock Caverns' }).click();
}
for (const width of [1440, 390, 320]) {
  test('Caverns complete map and teaching journey at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({
      width,
      height: width === 1440 ? 1000 : width === 390 ? 844 : 720,
    });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await openAtlas(page);
    const canvas = page.locator('.world-canvas canvas'),
      tour = page.getByRole('region', { name: 'Jurong Rock Caverns guided tour' });
    const stop = (n: number) =>
      tour.getByRole('navigation', { name: 'Caverns teaching stops' }).getByRole('button').nth(n);
    const roles = () => canvas.getAttribute('data-caverns-roles');
    await expect(page.locator('.map-place-card')).toHaveCount(0);
    expect(
      await page.evaluate(() =>
        performance.getEntriesByType('resource').some((r) => r.name.includes('world-caverns.glb')),
      ),
    ).toBe(false);
    if (width === 1440) await picture(page, 'overview');
    if (width === 1440) {
      await page
        .locator('.surface-projects>button')
        .filter({ hasText: 'Jurong Rock Caverns' })
        .click();
      const card = page.getByRole('article', { name: 'Selected engineering project' });
      await expect(card).toContainText('Jurong Island');
      await expect(card).toContainText(
        progress.projects.find((row) => row.project_id === 'caverns')!.stage === 'accepted'
          ? 'Detailed'
          : 'Simplified',
      );
      await expect(page.locator('.geo-marker.chosen[data-project="caverns"]')).toBeVisible();
      await picture(page, 'jurong-island');
      await card
        .getByRole('button', { name: /Open the exhibit in review|Enter the engineering story/ })
        .click();
    } else await catalogEntry(page);
    await expect(canvas).toHaveAttribute('data-model-loaded', 'caverns');
    await expect(canvas).toHaveAttribute('data-caverns-quality', width === 1440 ? 'full' : 'low');
    await expect(tour.getByRole('heading', { name: 'What am I looking at?' })).toBeAttached();
    const compare = async () => {
      const key = tour.getByRole('region', { name: 'Caverns drawing key' }).locator('button');
      const names = await key.allTextContents();
      const numbered = page.locator('.caverns-hotspot');
      await expect(numbered).toHaveCount(names.length);
      for (const entry of names) {
        const id = Number(entry.trim().slice(0, 2));
        await expect(
          page.getByRole('button', { name: new RegExp('^Inspect Caverns structure ' + id + ':') }),
        ).toBeVisible();
      }
      const boxes = await numbered.evaluateAll((els) =>
        els.map((e) => {
          const r = e.getBoundingClientRect();
          return { x: r.x, y: r.y, w: r.width, h: r.height };
        }),
      );
      const frame = await canvas.boundingBox();
      expect(frame).toBeTruthy();
      for (const [i, b] of boxes.entries()) {
        expect(b.x).toBeGreaterThanOrEqual(frame!.x - 1);
        expect(b.x + b.w).toBeLessThanOrEqual(frame!.x + frame!.width + 1);
        expect(b.y).toBeGreaterThanOrEqual(frame!.y - 1);
        expect(b.y + b.h).toBeLessThanOrEqual(frame!.y + frame!.height + 1);
        for (const a of boxes.slice(i + 1))
          expect(
            Math.min(b.x + b.w, a.x + a.w) - Math.max(b.x, a.x) > 1 &&
              Math.min(b.y + b.h, a.y + a.h) - Math.max(b.y, a.y) > 1,
          ).toBe(false);
      }
    };
    const capture = async (name: string) => {
      await tour.getByRole('heading').first().scrollIntoViewIfNeeded();
      await compare();
      if (width !== 320 || name === '06-groundwater') await picture(page, width + '-' + name);
    };
    await expect(canvas).toHaveAttribute('data-caverns-roles', /workshop/);
    await capture('01-land');
    await tour.getByRole('button', { name: 'Surface storage', exact: true }).click();
    await expect(canvas).toHaveAttribute('data-caverns-roles', /plug/);
    expect(await roles()).not.toContain('product');
    await capture('02-surface');
    await stop(1).click();
    await tour.getByRole('button', { name: 'Match a bed to the face' }).click();
    await expect(canvas).toHaveAttribute('data-caverns-roles', /face-match/);
    await capture('03-sample');
    await stop(2).click();
    const steps = tour
      .getByRole('group', { name: 'Cavern construction sequence' })
      .getByRole('button');
    for (let i = 0; i < 6; i++) {
      await steps.nth(i).click();
      await expect(canvas).toHaveAttribute('data-stage', String(i));
      expect((await roles())!.split(' ').includes('access')).toBe(i >= 1 && i <= 3);
      expect((await roles())!.split(' ').includes('product')).toBe(i === 5);
      if (i === 2) await capture('04-excavation');
    }
    await stop(3).click();
    await expect(canvas).toHaveAttribute('data-caverns-roles', /support/);
    await capture('05-support');
    await tour.getByRole('button', { name: 'Groundwater', exact: true }).click();
    await expect(canvas).toHaveAttribute('data-caverns-roles', /seepage/);
    await tour.getByRole('checkbox', { name: 'Show inward arrows' }).uncheck();
    await expect(canvas).not.toHaveAttribute('data-caverns-roles', /direction/);
    await tour.getByRole('checkbox', { name: 'Show inward arrows' }).check();
    const selected = page.getByRole('button', { name: /Inspect Caverns structure 7:/ });
    await selected.focus();
    await page.keyboard.press('Enter');
    await expect(tour.locator('.tuas-drawing-key article')).toContainText(
      'Surrounding groundwater',
    );
    await capture('06-groundwater');
    await stop(4).click();
    await expect(tour.getByRole('status')).toContainText('2 of 5');
    await capture('07-opening');
    await tour.getByRole('button', { name: '2017', exact: true }).click();
    await expect(tour.getByRole('status')).toContainText('5 of 5');
    await capture('08-completion');
    await stop(5).click();
    await tour.getByRole('button', { name: 'Structural concrete', exact: true }).click();
    await expect(tour.getByRole('status')).toContainText('Samwoh Smart Hub');
    await capture('09-reuse');
    await tour.getByText('Evidence for this view', { exact: true }).click();
    await expect(
      tour
        .locator('details a')
        .filter({ hasText: /Smart Hub/i })
        .first(),
    ).toHaveAttribute('href', /^https:\/\//);
    await stop(6).click();
    await tour.getByRole('button', { name: 'Compare your explanation' }).click();
    await capture('10-explain');
    await page.getByRole('button', { name: /2000 HISTORY/ }).click();
    await expect(page.locator('.caverns-hotspot')).toHaveCount(0);
    await expect(canvas).toHaveAttribute('data-caverns-roles', 'plinth beds plug');
    await page.getByRole('button', { name: /2050.*SCENARIOS/ }).click();
    await expect(tour.getByRole('heading', { name: 'Looking towards 2050' })).toBeVisible();
    await tour.getByRole('button', { name: 'Explore the 2026 section' }).click();
    await page.getByRole('button', { name: 'Reset view', exact: true }).click();
    await expect(canvas).toHaveAttribute('data-caverns-focus', '0');
    await tour.getByRole('button', { name: /Back to Jurong Island map/ }).click();
    await expect(page.locator('.map-place-card')).toContainText('Jurong Island');
    if (width === 390) await picture(page, '390-jurong-island');
    await page
      .locator('.map-place-card')
      .getByRole('button', { name: /Open the exhibit in review|Enter the engineering story/ })
      .click();
    await expect(canvas).toHaveAttribute('data-model-loaded', 'caverns');
    await page
      .getByRole('button', { name: /Back to Singapore/ })
      .last()
      .click();
    await expect(tour).toHaveCount(0);
    await expect(page.locator('.map-place-card')).toHaveCount(0);
    if (width === 390) await picture(page, '390-overview');
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(
      false,
    );
    expect(errors).toEqual([]);
  });
}
test('a failed cavern download leaves the numbered text and evidence usable', async ({ page }) => {
  await page.route('**/models/world-caverns.glb{,.pack.gz}', (r) => r.abort());
  await openAtlas(page);
  await catalogEntry(page);
  await expect(page.getByRole('heading', { name: 'The story is still here.' })).toBeVisible();
  await page.getByRole('button', { name: '04 Read the wall' }).click();
  await page.getByRole('button', { name: 'Groundwater', exact: true }).click();
  await page.getByRole('button', { name: '09 Seepage-water collection' }).click();
  await expect(page.locator('.tuas-drawing-key article')).toContainText('collected separately');
  await page
    .getByRole('button', { name: /Back to Singapore/ })
    .last()
    .click();
  await expect(page.locator('.map-place-card')).toHaveCount(0);
  await page.unroute('**/models/world-caverns.glb{,.pack.gz}');
  await page.reload();
  await catalogEntry(page);
  await expect(page.locator('.world-canvas canvas')).toHaveAttribute(
    'data-model-loaded',
    'caverns',
  );
  await page
    .getByRole('button', { name: /Back to Singapore/ })
    .last()
    .click();
  await expect(page.locator('.map-place-card')).toHaveCount(0);
});
