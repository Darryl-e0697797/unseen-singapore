import { test, expect, type Page } from '@playwright/test';
import progress from '../../content/workflow/progress.json' with { type: 'json' };
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const gallery = process.env.NEWATER_REVIEW_GALLERY;
async function picture(page: Page, name: string) {
  if (!gallery || (name.startsWith('320-') && !/spiral|integrated/.test(name))) return;
  mkdirSync(gallery, { recursive: true });
  await page.screenshot({ path: resolve(gallery, name + '.png'), animations: 'disabled' });
}
async function openAtlas(page: Page, reducedMotion: 'reduce' | 'no-preference' = 'reduce') {
  await page.emulateMedia({ reducedMotion });
  await page.goto('/explore', { waitUntil: 'domcontentloaded' });
  if ((page.viewportSize()?.width ?? 1440) < 1024) {
    await page.getByText('Try the full experience on this device', { exact: true }).click();
    await page.getByRole('button', { name: 'Launch full experience' }).click();
  }
  await expect(page.locator('main[data-interactive=true]')).toBeVisible();
}
async function entry(page: Page) {
  await page.getByRole('button', { name: /Explore \d+ projects/ }).click();
  await page.locator('.catalog-list>button').filter({ hasText: 'NEWater' }).click();
}
for (const width of [1440, 390, 320]) {
  test(
    'NEWater from eastern districts to a complete teaching tour at ' + width + 'px',
    async ({ page }) => {
      await page.setViewportSize({
        width,
        height: width === 1440 ? 1000 : width === 390 ? 844 : 720,
      });
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await openAtlas(page);
      expect(
        await page.evaluate(() =>
          performance
            .getEntriesByType('resource')
            .some((r) => r.name.includes('world-newater.glb')),
        ),
      ).toBe(false);
      const button = (name: string) => page.getByRole('button', { name, exact: true });
      if (width === 1440) {
        await page.locator('.surface-projects>button').filter({ hasText: 'NEWater' }).click();
        const card = page.getByRole('article', { name: 'Selected engineering project' });
        await expect(card).toContainText('Eastern water loop');
        await expect(page.locator('.newater-district')).toHaveCount(2);
        await expect(card).toContainText(
          progress.projects.find((p) => p.project_id === 'newater')?.stage === 'accepted'
            ? 'Detailed'
            : 'Simplified',
        );
        await picture(page, 'eastern-water-loop');
        await card
          .getByRole('button', { name: /Open the exhibit in review|Enter the engineering story/ })
          .click();
      } else await entry(page);
      const canvas = page.locator('.world-canvas canvas'),
        tour = page.getByRole('region', { name: 'NEWater guided tour' });
      const stop = (n: number) =>
        tour.getByRole('navigation', { name: 'NEWater teaching stops' }).getByRole('button').nth(n);
      const role = (s: string) =>
        expect(canvas).toHaveAttribute('data-newater-roles', new RegExp('(?:^| )' + s + '(?: |$)'));
      const key = tour.getByRole('region', { name: 'NEWater drawing key' });
      const published = async () => {
        const items = key.locator('button');
        const names = await items.allTextContents();
        const pins = page.locator('.newater-hotspot');
        await expect(pins).toHaveCount(names.length);
        const bounds = await canvas.boundingBox();
        expect(bounds).toBeTruthy();
        const boxes = [];
        for (const name of names) {
          const id = Number(name.trim().slice(0, 2));
          const pin = page.getByRole('button', {
            name: new RegExp('^Inspect NEWater structure ' + id + ':'),
          });
          await expect(pin).toBeVisible();
          const b = (await pin.boundingBox())!;
          expect(b.x).toBeGreaterThanOrEqual(bounds!.x - 2);
          expect(b.y).toBeGreaterThanOrEqual(bounds!.y - 2);
          expect(b.x + b.width).toBeLessThanOrEqual(bounds!.x + bounds!.width + 2);
          expect(b.y + b.height).toBeLessThanOrEqual(bounds!.y + bounds!.height + 2);
          for (const other of boxes)
            expect(
              b.x + b.width <= other.x + 2 ||
                other.x + other.width <= b.x + 2 ||
                b.y + b.height <= other.y + 2 ||
                other.y + other.height <= b.y + 2,
            ).toBeTruthy();
          boxes.push(b);
        }
      };
      await expect(canvas).toHaveAttribute('data-model-loaded', 'newater');
      await expect(canvas).toHaveAttribute('data-newater-quality', width === 1440 ? 'full' : 'low');
      await published();
      await picture(page, width + '-01-train');
      await button('Home via reservoir').click();
      await button('Trace this delivery route ↗').click();
      await role('basin');
      await stop(1).click();
      for (const [name, outcome] of [
        ['Suspended particle', 'Retained.'],
        ['Water', 'Passed.'],
        ['Dissolved salt', 'Passed.'],
      ]) {
        await button(name).click();
        await button('Step through the membrane').click();
        await expect(tour.getByRole('status').first()).toContainText(outcome);
        if (name === 'Suspended particle') await picture(page, width + '-02-particle');
      }
      await stop(2).click();
      for (const [name, outcome] of [
        ['Water', 'Permeate.'],
        ['Dissolved salt', 'Concentrate.'],
      ]) {
        await button(name).click();
        await button('Follow the split').click();
        await expect(tour.getByRole('status').first()).toContainText(outcome);
      }
      await role('concentrate');
      await published();
      const area = (await canvas.boundingBox())!;
      for (const caption of await page.locator('.newater-map-caption').all()) {
        const b = (await caption.boundingBox())!;
        expect(b.x).toBeGreaterThanOrEqual(area.x - 1);
        expect(b.x + b.width).toBeLessThanOrEqual(area.x + area.width + 1);
        for (const pin of await page.locator('.newater-hotspot').all()) {
          const a = (await pin.boundingBox())!;
          expect(
            b.x + b.width <= a.x ||
              a.x + a.width <= b.x ||
              b.y + b.height <= a.y ||
              a.y + a.height <= b.y,
          ).toBeTruthy();
        }
      }
      const pin = page.getByRole('button', { name: /Inspect NEWater structure 4:/ });
      await pin.focus();
      await pin.press('Enter');
      await expect(key.locator('article')).toContainText('Concentrate outlet');
      await picture(page, width + '-03-spiral');
      await stop(3).click();
      await button('Pass through UV light').click();
      await expect(tour.getByRole('status').first()).toContainText('Inactivated.');
      await tour.getByText('How was it checked?', { exact: true }).click();
      await expect(tour.getByText(/Bedok’s 2000 demonstration/)).toBeVisible();
      await picture(page, width + '-04-uv');
      await stop(4).click();
      await button('Chipmaker').click();
      await role('industry-line');
      await published();
      await picture(page, width + '-05-industry');
      await button('Home via reservoir').click();
      await role('to-reservoir');
      await button('2 Waterworks').click();
      await role('to-works');
      await button('3 Home').click();
      await role('to-home');
      await published();
      await picture(page, width + '-06-household');
      await stop(5).click();
      const stages = tour
        .getByRole('group', { name: 'Changi construction states' })
        .getByRole('button');
      for (const [i, r] of ['host', 'fit-sample', 'roof-first', 'roof-full'].entries()) {
        await stages.nth(i).click();
        await role(r);
        await published();
        if (i === 1 || i === 3) await picture(page, width + '-07-roof-' + i);
      }
      await button('Conventional feed').click();
      await role('upper-filter');
      await role('conventional-link');
      if (width === 1440) await picture(page, '1440-08-conventional');
      await button('CNF3 design').click();
      await role('upstream-mbr');
      await role('integrated-link');
      await published();
      await picture(page, width + '-08-integrated');
      await stop(6).click();
      await tour.getByText('What happens to dissolved salt?', { exact: true }).click();
      await expect(tour.getByText(/It can pass the first membrane/)).toBeVisible();
      if (width === 390) await picture(page, '390-09-teach-back');
      await tour.getByText('Evidence for this view', { exact: true }).click();
      await expect(tour.locator('.newater-evidence a').first()).toHaveAttribute('href', /^https:/);
      const times = page.getByLabel('Select historical or future era').getByRole('button');
      for (const [i, needle] of [
        [0, 'plinth'],
        [1, 'plinth'],
        [2, 'mf-fibres'],
        [4, 'concentrate'],
      ] as const) {
        await times.nth(i).click();
        await role(needle);
        await published();
        if (i === 0) await expect(page.locator('.newater-hotspot')).toHaveCount(0);
        if (i === 2 && width === 1440) await picture(page, '1440-2000-bedok');
        if (i === 4) {
          await button('Compare recovery at the same feed').click();
          await expect(tour.getByRole('status')).toContainText('larger product stream');
          await expect(tour.locator('.newater-balance')).toHaveAttribute('data-higher', 'true');
          if (width === 1440) await picture(page, '1440-2050-recovery');
        }
      }
      await times.nth(3).click();
      await stop(0).click();
      await tour.getByRole('button', { name: /Back to Eastern water loop map/ }).click();
      await expect(page.locator('.map-place-card')).toContainText('Eastern water loop');
      await expect(page.locator('.newater-district')).toHaveCount(2);
      await page
        .locator('.map-place-card')
        .getByRole('button', { name: /Back to Singapore/ })
        .click();
      await expect(page.locator('.map-place-card')).toHaveCount(0);
      await expect(page.locator('.newater-district')).toHaveCount(0);
      await entry(page);
      await expect(canvas).toHaveAttribute('data-newater-focus', '0');
      await page
        .locator('.exhibit-heading')
        .getByRole('button', { name: /Back to Singapore/ })
        .click();
      await expect(page.locator('.map-place-card')).toHaveCount(0);
      if (width !== 320) await picture(page, width + '-overview');
      expect(errors).toEqual([]);
    },
  );
}
test('NEWater retains its drawing key, sources and retry after a failed model request', async ({
  page,
}) => {
  await page.route('**/models/world-newater.glb{,.pack.gz}', (r) => r.abort());
  await openAtlas(page);
  await entry(page);
  await expect(page.getByRole('heading', { name: 'The story is still here.' })).toBeVisible();
  await page.getByRole('button', { name: '03 Split the stream', exact: true }).click();
  await page.getByRole('button', { name: '04 Concentrate outlet', exact: true }).click();
  await expect(page.locator('.newater-key article')).toContainText('Carries some water');
  await page.getByText('Evidence for this view', { exact: true }).click();
  await expect(page.locator('.newater-evidence a').first()).toHaveAttribute('href', /^https:/);
  await page.unroute('**/models/world-newater.glb{,.pack.gz}');
  await Promise.all([
    page.waitForEvent('framenavigated', (frame) => frame === page.mainFrame()),
    page.getByRole('button', { name: 'Retry 3D', exact: true }).click(),
  ]);
  await entry(page);
  await expect(page.locator('.world-canvas canvas')).toHaveAttribute(
    'data-model-loaded',
    'newater',
  );
  await page
    .locator('.exhibit-heading')
    .getByRole('button', { name: /Back to Singapore/ })
    .click();
  await expect(page.locator('.map-place-card')).toHaveCount(0);
});

test('NEWater moves the salt tracer to the concentrate branch and keeps the exploded key aligned', async ({
  page,
}) => {
  await openAtlas(page, 'no-preference');
  await entry(page);
  const tour = page.getByRole('region', { name: 'NEWater guided tour' });
  const canvas = page.locator('.world-canvas canvas');
  await expect(canvas).toHaveAttribute('data-model-loaded', 'newater');
  await tour.getByRole('button', { name: '03 Split the stream' }).click();
  await tour.getByRole('button', { name: 'Dissolved salt', exact: true }).click();
  const animate = tour.getByRole('checkbox', { name: 'Animate the tracer' });
  await expect(animate).toBeChecked();
  const follow = tour.getByRole('button', { name: 'Follow the split' });
  await follow.click();
  await expect
    .poll(
      async () => {
        const position = (await canvas.getAttribute('data-newater-marker'))?.split(',').map(Number);
        return position && position[2] > 4 && position[2] < 12.7;
      },
      { intervals: [20, 40] },
    )
    .toBe(true);
  await expect(canvas).toHaveAttribute('data-newater-marker', '-2.80,1.80,12.70');
  await tour.getByRole('button', { name: 'Return to the inlet' }).click();
  await animate.uncheck();
  await follow.click();
  await expect(canvas).toHaveAttribute('data-newater-marker', '-2.8,1.8,12.7');
  await tour.getByRole('button', { name: /^06 / }).click();
  await tour.getByRole('button', { name: 'CNF3 design', exact: true }).click();
  await page.getByRole('button', { name: 'Explode layers' }).click();
  await expect(canvas).not.toHaveAttribute('data-newater-roles', /integrated-link/);
  const membrane = page.getByRole('button', { name: /^Inspect NEWater structure 2:/ });
  await membrane.focus();
  await membrane.press('Space');
  await expect(tour.locator('.newater-key article')).toContainText('First membrane');
  await page.getByRole('button', { name: 'Assemble', exact: true }).click();
  await expect(canvas).toHaveAttribute('data-newater-roles', /integrated-link/);
  await page
    .locator('.exhibit-heading')
    .getByRole('button', { name: /Back to Singapore/ })
    .click();
  await expect(page.locator('.map-place-card')).toHaveCount(0);
});
