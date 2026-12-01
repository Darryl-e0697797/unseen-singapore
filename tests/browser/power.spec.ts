import catalogueProjects from '../../content/research/projects.json' with { type: 'json' };
import { expect, test, type Locator, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import progress from '../../content/workflow/progress.json' with { type: 'json' };

const project = 'Transmission cable tunnels';
const gallery = process.env.POWER_REVIEW_GALLERY;
const modelRequests = '**/models/world-power.glb{,.pack.gz}';
const pinName = (n: number) => new RegExp('^Inspect Power structure ' + n + ':');
const tourFor = (page: Page) => page.getByRole('region', { name: project + ' guided tour' });
const modelFor = (page: Page) => page.locator('.world-canvas canvas');
const stopsFor = (tour: Locator) =>
  tour.getByRole('navigation', { name: 'Transmission teaching stops' }).getByRole('button');
const groupButton = (tour: Locator, group: string, name: string) =>
  tour.getByRole('group', { name: group }).getByRole('button', { name, exact: true });

async function picture(page: Page, name: string) {
  if (!gallery) return;
  if (name.includes('island-context') || name.includes('overview')) {
    await expect(page.locator('.geographic-map canvas')).toHaveAttribute(
      'data-surface-loaded',
      'true',
      { timeout: 18000 },
    );
    await page.waitForLoadState('networkidle', { timeout: 15000 });
  } else if (page.viewportSize()?.width === 1440) {
    const target = name.includes('quiz') ? '.power-dates' : '.power-heading';
    await tourFor(page)
      .locator(target)
      .evaluate((el) => el.scrollIntoView({ block: 'start' }));
  }
  mkdirSync(gallery, { recursive: true });
  await page.screenshot({ path: resolve(gallery, name + '.png'), animations: 'disabled' });
}
async function openAtlas(page: Page) {
  await page.goto('/explore', { waitUntil: 'domcontentloaded' });
  if ((page.viewportSize()?.width ?? 1440) < 1024) {
    await page.getByText('Try the full experience on this device', { exact: true }).click();
    await page.getByRole('button', { name: 'Launch full experience' }).click();
  }
  await expect(page.locator('main[data-interactive=true]')).toBeVisible();
}
async function enterFromCatalogue(page: Page) {
  await page.getByRole('button', { name: /Explore \d+ projects/ }).click();
  const entries = page.locator('.catalog-list > button');
  await expect(entries).toHaveCount(catalogueProjects.length);
  await entries.filter({ hasText: project }).click();
}
async function overview(page: Page) {
  await expect(page.getByRole('region', { name: 'Singapore surface atlas' })).toBeVisible();
  if ((page.viewportSize()?.width ?? 1440) >= 1024)
    await expect(page.getByRole('heading', { name: 'Singapore. Look closer.' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Explore \d+ projects/ })).toBeVisible();
  await expect(page.locator('.surface-projects > button')).toHaveCount(catalogueProjects.length);
  await expect(page.locator('.power-map-context,.map-place-card,.power-hotspot')).toHaveCount(0);
  await expect(page.locator('.geographic-map canvas[data-power-island-features]')).toHaveCount(0);
}
async function exitToOverview(page: Page) {
  await page
    .locator('.exhibit-heading')
    .getByRole('button', { name: /Back to Singapore/ })
    .click();
  await overview(page);
}
async function islandContext(page: Page) {
  const map = page.locator('.geographic-map canvas');
  const context = page.locator('.power-map-context');
  await expect(context).toContainText('Singapore’s transmission network');
  await expect(context).toContainText(
    /stations.*transmission.*distribution.*homes and businesses/i,
  );
  await expect(context).toContainText(/generalised mainland outline/i);
  await expect(map).toHaveAttribute('data-map-pitch', '0.0');
  await expect.poll(async () => Number(await map.getAttribute('data-map-zoom'))).toBeGreaterThan(8);
  await expect
    .poll(async () => Number(await map.getAttribute('data-map-zoom')))
    .toBeLessThanOrEqual(10.5);
  // This value comes from MapLibre.queryRenderedFeatures on the island polygon layer.
  await expect
    .poll(async () => Number(await map.getAttribute('data-power-island-features')), {
      timeout: 15000,
    })
    .toBeGreaterThan(0);
}
async function roles(canvas: Locator, present: string[], absent: string[] = []) {
  await expect
    .poll(async () => {
      const visible = new Set((await canvas.getAttribute('data-power-roles'))?.split(' '));
      return {
        missing: present.filter((role) => !visible.has(role)),
        unexpected: absent.filter((role) => visible.has(role)),
      };
    })
    .toEqual({ missing: [], unexpected: [] });
}
async function meshPosition(canvas: Locator, mesh: string) {
  const attribute = 'data-power-' + mesh + '-position';
  await expect(canvas).toHaveAttribute(attribute, /^-?[\d.]+,-?[\d.]+,-?[\d.]+$/);
  return (await canvas.getAttribute(attribute))!.split(',').map(Number);
}
async function numberedDrawing(page: Page, ids: number[]) {
  const key = tourFor(page).getByRole('region', { name: 'Transmission drawing key' });
  await expect(key.getByRole('heading', { name: 'What am I looking at?' })).toBeVisible();
  await expect(key.getByRole('button')).toHaveCount(ids.length);
  expect(
    (await key.getByRole('button').allTextContents()).map((label) =>
      Number(label.trim().slice(0, 2)),
    ),
  ).toEqual(ids);
  const pins = page.locator('.power-hotspot');
  await expect(pins).toHaveCount(ids.length);
  await expect(page.locator('.power-hotspot[data-placed=true]')).toHaveCount(ids.length);
  const boxes = [];
  const area = (await modelFor(page).boundingBox())!;
  for (const id of ids) {
    const pin = page.getByRole('button', { name: pinName(id) });
    await expect(pin).toBeVisible();
    const b = (await pin.boundingBox())!;
    expect(b.x).toBeGreaterThanOrEqual(area.x - 2);
    expect(b.y).toBeGreaterThanOrEqual(area.y - 2);
    expect(b.x + b.width).toBeLessThanOrEqual(area.x + area.width + 2);
    expect(b.y + b.height).toBeLessThanOrEqual(area.y + area.height + 2);
    for (const a of boxes) {
      expect(
        b.x + b.width <= a.x + 1 ||
          a.x + a.width <= b.x + 1 ||
          b.y + b.height <= a.y + 1 ||
          a.y + a.height <= b.y + 1,
        'Drawing labels ' + id + ' and ' + a.id + ' overlap',
      ).toBe(true);
    }
    boxes.push({ id, ...b });
  }
  expect(
    await page.evaluate(() => {
      const side = document.querySelector<HTMLElement>('.power-journey')!;
      return Math.max(
        document.documentElement.scrollWidth - innerWidth,
        side.scrollWidth - side.clientWidth,
      );
    }),
  ).toBeLessThanOrEqual(1);
}
async function evidence(tour: Locator) {
  await tour.getByText('Evidence for this view', { exact: true }).click();
  const drawer = tour.locator('.power-evidence');
  const links = drawer.getByRole('link');
  await expect(links.first()).toBeVisible();
  const citations = await links.evaluateAll((items) =>
    items.map((item) => ({
      url: (item as HTMLAnchorElement).href,
      locator: item.closest('li')?.querySelector('small')?.textContent?.trim(),
    })),
  );
  for (const citation of citations) {
    expect(citation.url).toMatch(/^https:\/\//);
    expect(citation.locator?.length).toBeGreaterThan(5);
  }
  return drawer;
}

for (const width of [1440, 390, 320]) {
  test.describe(width + 'px production tour', () => {
    const mobile = width !== 1440;
    test.use({
      viewport: { width, height: width === 1440 ? 1000 : width === 390 ? 844 : 720 },
      reducedMotion: 'reduce',
      isMobile: mobile,
      hasTouch: mobile,
    });
    test('tracks physical parts, dated evidence, map context and both return routes', async ({
      page,
    }) => {
      test.setTimeout(95000);
      const errors: string[] = [];
      const requests: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('request', (request) => {
        if (/world-power\.glb/.test(request.url())) requests.push(request.url());
      });
      await openAtlas(page);
      await overview(page);
      expect(requests).toEqual([]);
      if (!mobile) {
        await page.locator('.surface-projects > button').filter({ hasText: project }).click();
        await islandContext(page);
        const card = page.getByRole('article', { name: 'Selected engineering project' });
        const reviewed =
          progress.projects.find((p) => p.project_id === 'power')?.stage === 'accepted';
        await expect(card).toContainText(reviewed ? 'Detailed' : 'Simplified');
        const layer = page.locator('.surface-layer-button');
        await expect(layer).toHaveText(/Street map/);
        await layer.click();
        await expect(layer).toHaveText(/Photo map/);
        await islandContext(page);
        expect(requests).toEqual([]);
        await picture(page, '01-island-context');
        await card.locator('.enter-engineering').click();
      } else {
        expect(await page.evaluate(() => navigator.maxTouchPoints)).toBeGreaterThan(0);
        await enterFromCatalogue(page);
      }
      const tour = tourFor(page),
        canvas = modelFor(page),
        stop = stopsFor(tour);
      const result = tour.locator('.power-result'),
        key = tour.locator('.power-key');
      await expect(canvas).toHaveAttribute('data-model-loaded', 'power', { timeout: 15000 });
      expect(requests.length).toBeGreaterThan(0);
      await expect(canvas).toHaveAttribute('data-power-quality', mobile ? 'low' : 'full');
      await expect(stop).toHaveCount(5);
      const choose = async (group: string, name: string) => {
        const button = groupButton(tour, group, name);
        if (mobile) await button.tap();
        else await button.click();
        await expect(button).toHaveAttribute('aria-pressed', 'true');
      };
      await roles(
        canvas,
        ['street-common', 'street-infill', 'ring', 'brackets', 'cable-installed'],
        ['trench'],
      );
      await numberedDrawing(page, [1, 4, 5]);
      await expect(canvas).toHaveAttribute('data-camera', /,/);
      const streetCamera = await canvas.getAttribute('data-camera');
      await choose('Street comparison', 'Open trench');
      await roles(
        canvas,
        ['street-common', 'trench', 'barriers'],
        ['street-infill', 'ring', 'brackets'],
      );
      await expect(result).toContainText('barriers');
      await numberedDrawing(page, [1]);
      await expect(canvas).toHaveAttribute('data-camera', streetCamera!);
      if (!mobile) await picture(page, '02-open-trench');
      await choose('Street comparison', 'Reuse the tunnel');
      await roles(
        canvas,
        ['street-common', 'street-infill', 'ring', 'brackets', 'cable-installed'],
        ['trench'],
      );
      await expect(result).toContainText('reduce road openings');
      if (!mobile) await picture(page, '03-street-above-lined-bay');

      await stop.nth(1).click();
      const construction = 'Tunnel construction states';
      await choose(construction, 'Undisturbed ground');
      await roles(canvas, ['uncut-ground'], ['ring', 'shield', 'segment']);
      await numberedDrawing(page, []);
      await choose(construction, 'Excavate');
      await roles(canvas, ['ground-face', 'cutter', 'shield'], ['ring', 'segment', 'brackets']);
      await numberedDrawing(page, [2]);
      await choose(construction, 'Assemble a ring');
      await roles(canvas, ['ring', 'ring-open', 'segment', 'cutter'], ['brackets']);
      await numberedDrawing(page, [2, 3, 4]);
      const motion = tour.getByRole('checkbox', { name: /Motion off/ });
      await expect(motion).toBeDisabled();
      await expect(motion).not.toBeChecked();
      await expect(canvas).toHaveAttribute('data-power-seat', '0.000');
      const loose = await meshPosition(canvas, 'segment');
      const previousRing = await meshPosition(canvas, 'ring');
      const segmentPin = page.getByRole('button', { name: pinName(3) });
      const anchor = () =>
        segmentPin.evaluate((node) => {
          const r = node.parentElement!.parentElement!.getBoundingClientRect();
          return [r.left, r.top];
        });
      const looseAnchor = await anchor();
      if (!mobile) await picture(page, '04-fitting-a-segment');
      await tour.getByRole('button', { name: 'Seat the segment' }).click();
      await expect(canvas).toHaveAttribute('data-power-seat', '1.000');
      await expect(canvas).toHaveAttribute('data-power-segment-offset', '0.00,0.00,0.00');
      const seated = await meshPosition(canvas, 'segment');
      expect(loose[0] - seated[0]).toBeCloseTo(0, 1);
      expect(loose[1] - seated[1]).toBeCloseTo(3.3, 1);
      expect(loose[2] - seated[2]).toBeCloseTo(3.3, 1);
      expect(await meshPosition(canvas, 'ring')).toEqual(previousRing);
      await expect.poll(anchor).not.toEqual(looseAnchor);
      if (!mobile) await picture(page, '05-seated-segment');
      await tour.getByRole('button', { name: 'Lift the segment' }).click();
      await expect(canvas).toHaveAttribute('data-power-seat', '0.000');
      expect(await meshPosition(canvas, 'segment')).toEqual(loose);
      await choose(construction, 'Fit out the tunnel');
      await roles(canvas, ['ring', 'brackets', 'cable-installed'], ['cutter', 'shield', 'segment']);
      await numberedDrawing(page, [4, 5]);

      await stop.nth(2).click();
      await roles(
        canvas,
        ['spec-core', 'spec-insulation', 'spec-jacket'],
        ['ring', 'cable-installed'],
      );
      await numberedDrawing(page, [6, 7, 8]);
      await expect(tour).toContainText('omits intermediate layers');
      for (const [index, [name, purpose]] of [
        ['Conductor', 'electric current'],
        ['Electrical insulation', 'electrically'],
        ['Outer jacket', 'physically protects'],
      ].entries()) {
        await choose('Cable layers', name);
        await expect(canvas).toHaveAttribute('data-power-selected', String(index + 6));
        await expect(result).toContainText(purpose);
        await expect(key.locator('article')).toContainText(purpose);
        await expect(page.getByRole('button', { name: pinName(index + 6) })).toHaveAttribute(
          'aria-pressed',
          'true',
        );
      }
      const core = await meshPosition(canvas, 'core');
      await page.getByRole('button', { name: 'Explode layers' }).click();
      await expect
        .poll(async () => (await meshPosition(canvas, 'core'))[0] - core[0])
        .toBeCloseTo(5, 1);
      await numberedDrawing(page, [6, 7, 8]);
      const pin = page.getByRole('button', { name: pinName(7) });
      if (mobile) await pin.tap();
      else {
        await page.keyboard.press('Tab');
        await pin.focus();
        await expect(pin).toBeFocused();
        expect(await pin.evaluate((element) => element.matches(':focus-visible'))).toBe(true);
        await pin.press('Enter');
      }
      await expect(key.locator('article')).toContainText('electrically');
      const keyButton = key.getByRole('button', { name: /06 Conductor/ });
      if (mobile) await keyButton.tap();
      else await keyButton.press('Space');
      await expect(page.getByRole('button', { name: pinName(6) })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      if (width === 1440 || width === 390) await picture(page, width + '-cable-specimen');
      if (width === 320) {
        await key.getByRole('button', { name: /07 Electrical insulation/ }).tap();
        await expect(key.locator('article')).toContainText('electrically');
        await key.locator('article').evaluate((el) => el.scrollIntoView({ block: 'end' }));
        await picture(page, '320-drawing-key');
      }
      await page.getByRole('button', { name: 'Assemble', exact: true }).click();
      await expect.poll(() => meshPosition(canvas, 'core')).toEqual(core);

      await stop.nth(3).click();
      await choose('Cable renewal', 'Installed cable');
      await roles(
        canvas,
        ['street-infill', 'ring', 'brackets', 'cable-installed'],
        ['cable-replacement'],
      );
      await expect(result).toContainText('Installed cable.');
      await expect(tour).toContainText('120-year design life');
      await numberedDrawing(page, [1, 4, 5]);
      const ring = await meshPosition(canvas, 'ring');
      const bracket = await meshPosition(canvas, 'bracket');
      const fixedCamera = await canvas.getAttribute('data-camera');
      await choose('Cable renewal', 'Replacement cable');
      await roles(
        canvas,
        ['street-infill', 'ring', 'brackets', 'cable-replacement'],
        ['cable-installed'],
      );
      await expect(result).toContainText(/Replacement cable.*same bracket.*lining stay/i);
      expect(await meshPosition(canvas, 'ring')).toEqual(ring);
      expect(await meshPosition(canvas, 'bracket')).toEqual(bracket);
      await expect(canvas).toHaveAttribute('data-camera', fixedCamera!);
      if (!mobile) await picture(page, '07-cable-renewal');

      await stop.nth(4).click();
      const milestones = 'Transmission milestones';
      await choose(milestones, '2019 · Tunnel completion');
      await roles(canvas, ['ring'], ['brackets', 'cable-installed', 'cable-replacement']);
      await expect(result).toContainText(/40 km.*civil tunnels.*2019/);
      await numberedDrawing(page, [4]);
      const drawer = await evidence(tour);
      await expect(drawer).toContainText(/2019.*2018/);
      await drawer.locator('summary').click();
      await choose(milestones, 'FY2019/20 · Circuit commissioning');
      await roles(canvas, ['ring', 'brackets', 'cable-installed']);
      await expect(result).toContainText(/FY2019\/20.*seven transmission circuits.*commissioned/);
      await numberedDrawing(page, [4, 5]);
      await choose(milestones, 'October 2026 · National planning');
      await roles(canvas, ['ring'], ['brackets', 'cable-installed', 'cable-replacement']);
      await expect(result).toContainText(/about 50 km.*October 2026.*feasibility.*tripling/);
      await numberedDrawing(page, [4]);
      for (const [question, answer] of [
        ['Which length does 40 km measure?', /civil tunnels.*electrical cable.*separate/],
        ['Which expansion was still under study?', /tripling.*2026.*feasibility study/],
      ] as const) {
        const summary = tour.getByText(question, { exact: true });
        await summary.press('Enter');
        await expect(summary.locator('..').locator('p')).toBeVisible();
        await expect(summary.locator('..')).toContainText(answer);
      }
      if (!mobile) await picture(page, '08-national-planning-and-quiz');

      const eras = page.getByLabel('Select historical or future era').getByRole('button');
      for (const [index, year, clue] of [
        [0, '1958', '1953'],
        [1, '1965', '1963'],
        [2, '2000', '2012'],
      ] as const) {
        if (mobile) await eras.nth(index).tap({ timeout: 6000 });
        else await eras.nth(index).click();
        await expect(tour.getByRole('heading', { name: 'Electricity in ' + year })).toBeVisible();
        await expect(tour).toContainText(clue);
        await roles(
          canvas,
          ['street-common', 'uncut-ground'],
          ['ring', 'cutter', 'brackets', 'cable-installed', 'cable-replacement'],
        );
        await numberedDrawing(page, [1]);
      }
      await eras.nth(4).click();
      await expect(tour).toContainText('Envisioned');
      await expect(
        tour.getByRole('heading', { name: 'Which part could a future team replace?' }),
      ).toBeVisible();
      await roles(canvas, ['cable-installed'], ['cable-replacement']);
      await choose('Cable renewal', 'Replacement cable');
      await roles(canvas, ['ring', 'brackets', 'cable-replacement'], ['cable-installed']);
      await expect(result).toContainText('Replacement cable.');
      await numberedDrawing(page, [1, 4, 5]);
      await tour.getByRole('button', { name: 'Explore the 2026 section' }).click();
      await expect(stop).toHaveCount(5);

      await tour
        .getByRole('button', { name: /Back to Singapore’s transmission network map/ })
        .click();
      await islandContext(page);
      await page
        .locator('.power-map-context')
        .getByRole('button', { name: /Back to Singapore/ })
        .click();
      await overview(page);
      await enterFromCatalogue(page);
      await expect(canvas).toHaveAttribute('data-power-focus', '0');
      await roles(canvas, ['street-infill', 'cable-installed'], ['trench', 'cable-replacement']);
      await exitToOverview(page);
      if (!mobile) await picture(page, '09-restored-singapore-overview');
      expect(errors).toEqual([]);
    });
  });
}

test('animates actual segment travel and honors an explicitly paused end state', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openAtlas(page);
  await enterFromCatalogue(page);
  const canvas = modelFor(page),
    tour = tourFor(page);
  await expect(canvas).toHaveAttribute('data-model-loaded', 'power');
  await stopsFor(tour).nth(1).click();
  await groupButton(tour, 'Tunnel construction states', 'Assemble a ring').click();
  const animate = tour.getByRole('checkbox', { name: 'Animate segment seating' });
  await expect(animate).toBeChecked();
  const loose = await meshPosition(canvas, 'segment');
  const trace = await canvas.evaluateHandle((element) => {
    const recorded: number[] = [];
    const observer = new MutationObserver(() =>
      recorded.push(Number(element.dataset.powerSegmentPosition?.split(',')[1])),
    );
    observer.observe(element, {
      attributes: true,
      attributeFilter: ['data-power-segment-position'],
    });
    return { recorded, observer };
  });
  await tour.getByRole('button', { name: 'Seat the segment' }).click();
  await expect(canvas).toHaveAttribute('data-power-seat', '1.000');
  const seated = await meshPosition(canvas, 'segment');
  const intermediate = await trace.evaluate(({ recorded, observer }) => {
    observer.disconnect();
    return recorded;
  });
  expect(intermediate.some((y) => y < loose[1] - 0.02 && y > seated[1] + 0.02)).toBe(true);
  await animate.uncheck();
  await tour.getByRole('button', { name: 'Lift the segment' }).click();
  await expect(canvas).toHaveAttribute('data-power-seat', '0.000');
  expect(await meshPosition(canvas, 'segment')).toEqual(loose);
  await exitToOverview(page);
});

test('keeps evidence and the drawing key usable on a failed transfer, then retries the real model', async ({
  page,
}) => {
  let failed = 0;
  await page.route(modelRequests, (route) => {
    failed++;
    return route.abort();
  });
  await openAtlas(page);
  await enterFromCatalogue(page);
  const tour = tourFor(page);
  await expect(page.getByRole('heading', { name: 'The story is still here.' })).toBeVisible();
  expect(failed).toBeGreaterThan(0);
  await stopsFor(tour).nth(2).click();
  await tour
    .locator('.power-key')
    .getByRole('button', { name: /06 Conductor/ })
    .press('Enter');
  await expect(tour.locator('.power-key article')).toContainText('electric current');
  await evidence(tour);
  await page.unroute(modelRequests);
  await Promise.all([
    page.waitForEvent('framenavigated', (frame) => frame === page.mainFrame()),
    page.getByRole('button', { name: 'Retry 3D', exact: true }).click(),
  ]);
  await overview(page);
  await enterFromCatalogue(page);
  await expect(modelFor(page)).toHaveAttribute('data-model-loaded', 'power');
  await exitToOverview(page);
});

test('keeps the dated story, key and return navigation usable without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type: string, ...args: unknown[]) {
      if (type.includes('webgl')) return null;
      return get.apply(this, [type, ...args] as Parameters<typeof get>);
    } as typeof get;
  });
  await openAtlas(page);
  await enterFromCatalogue(page);
  await expect(page.getByRole('heading', { name: 'The story is still here.' })).toBeVisible();
  const tour = tourFor(page);
  await stopsFor(tour).nth(4).click();
  await groupButton(tour, 'Transmission milestones', 'FY2019/20 · Circuit commissioning').click();
  await expect(tour.locator('.power-result')).toContainText('seven transmission circuits');
  await tour
    .locator('.power-key')
    .getByRole('button', { name: /05 Cable support bracket/ })
    .click();
  await expect(tour.locator('.power-key article')).toContainText('transfers its weight');
  await evidence(tour);
  await expect(page.locator('.world-canvas canvas[data-model-loaded=power]')).toHaveCount(0);
  await exitToOverview(page);
});
