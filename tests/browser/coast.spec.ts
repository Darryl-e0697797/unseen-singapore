import catalogueProjects from '../../content/research/projects.json' with { type: 'json' };
import { expect, test, type Locator, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { Box3, DoubleSide, Mesh, Raycaster, Vector3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import progress from '../../content/workflow/progress.json' with { type: 'json' };

const title = 'Coastal resilience & Long Island';
const modelRoute = '**/models/world-coast.glb{,.pack.gz}';
const gallery = process.env.COAST_REVIEW_GALLERY;
const canvasFor = (page: Page) => page.locator('.world-canvas canvas');
const tourFor = (page: Page) => page.getByRole('region', { name: /coast.*guided tour/i });
const stopsFor = (tour: Locator) => tour.locator('.coast-stops').getByRole('button');
const keyFor = (tour: Locator) => tour.getByRole('region', { name: 'Coastal drawing key' });
const surfaceFor = (page: Page) => page.getByRole('region', { name: 'Singapore surface atlas' });
const mapFor = (page: Page) => page.locator('.geographic-map canvas');
const pinFor = (page: Page, n: number) =>
  page.getByRole('button', { name: new RegExp('^Inspect Coast structure ' + n + ':') });
const eraFor = (page: Page) =>
  page.getByLabel('Select historical or future era').getByRole('button');

async function activate(locator: Locator, mobile: boolean) {
  if (mobile) await locator.tap({ timeout: 6500 });
  else await locator.click();
}
async function openAtlas(page: Page) {
  await page.goto('/explore', { waitUntil: 'domcontentloaded' });
  if ((page.viewportSize()?.width ?? 1440) < 1024) {
    await page.getByText('Try the full experience on this device', { exact: true }).click();
    await page.getByRole('button', { name: 'Launch full experience' }).click();
  }
  await expect(page.locator('main[data-interactive=true]')).toBeVisible();
}
async function openFromCatalogue(page: Page) {
  await page.getByRole('button', { name: /Explore \d+ projects/ }).click();
  const projects = page.locator('.catalog-list > button');
  await expect(projects).toHaveCount(catalogueProjects.length);
  await projects.filter({ hasText: title }).click();
}
async function overview(page: Page) {
  await expect(surfaceFor(page)).toBeVisible();
  await expect(page.getByRole('button', { name: /Explore \d+ projects/ })).toBeVisible();
  await expect(page.locator('.surface-projects > button')).toHaveCount(catalogueProjects.length);
  await expect(page.locator('.map-place-card,.coast-hotspot,.coast-map-context')).toHaveCount(0);
}
async function exitToOverview(page: Page) {
  await page
    .locator('.exhibit-heading')
    .getByRole('button', { name: /Back to Singapore/ })
    .click();
  await overview(page);
}
const partNames = [
  'Outlet drain',
  'Park path',
  'Proposed reservoir',
  'Tidal gate',
  'Drainage pump',
  'Raised coastal land',
  'Park-edge wall',
  'Ground investigation rig',
  'Temporary sand bund',
  'Silt screen',
];
const drawingRoles = [
  ['outlet'],
  ['path', 'future-path'],
  ['reservoir'],
  ['gate'],
  ['pump'],
  ['raised-land'],
  ['wall'],
  ['rig'],
  ['bund'],
  ['screen'],
];
async function drawing(page: Page, required: number[] = []) {
  const rendered = new Set((await canvasFor(page).getAttribute('data-coast-roles'))!.split(' '));
  const expected = drawingRoles.flatMap((aliases, index) =>
    aliases.some((role) => rendered.has(role)) ? [index + 1] : [],
  );
  expect(expected).toEqual(expect.arrayContaining(required));
  const key = keyFor(tourFor(page));
  await expect(key.getByRole('heading', { name: 'What am I looking at?' })).toBeVisible();
  const items = key.getByRole('button');
  await expect(items).toHaveCount(expected.length);
  expect((await items.allTextContents()).map((value) => Number(value.trim().slice(0, 2)))).toEqual(
    expected,
  );
  const pins = page.locator('.coast-hotspot');
  await expect(pins).toHaveCount(expected.length);
  await expect(page.locator('.coast-hotspot[data-placed=true]')).toHaveCount(expected.length);
  const area = (await canvasFor(page).boundingBox())!;
  const boxes = [];
  for (const n of expected) {
    const pin = pinFor(page, n);
    await expect(pin).toHaveAccessibleName(new RegExp(partNames[n - 1], 'i'));
    const box = (await pin.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(area.x - 2);
    expect(box.y).toBeGreaterThanOrEqual(area.y - 2);
    expect(box.x + box.width).toBeLessThanOrEqual(area.x + area.width + 2);
    expect(box.y + box.height).toBeLessThanOrEqual(area.y + area.height + 2);
    if (page.viewportSize()!.width < 1024) {
      expect(box.height, 'Pin ' + n + ' has a 44px tap target').toBeGreaterThanOrEqual(43.9);
      expect(box.width).toBeGreaterThanOrEqual(43.9);
      const keyBox = (await items.filter({ hasText: partNames[n - 1] }).boundingBox())!;
      expect(keyBox.height).toBeGreaterThanOrEqual(43.9);
    }
    for (const prior of boxes)
      expect(
        box.x + box.width <= prior.x + 1 ||
          prior.x + prior.width <= box.x + 1 ||
          box.y + box.height <= prior.y + 1 ||
          prior.y + prior.height <= box.y + 1,
        'Pins ' + n + ' and ' + prior.n + ' overlap',
      ).toBe(true);
    boxes.push({ n, ...box });
  }
  expect(
    await page.evaluate(() => {
      const tour = document.querySelector<HTMLElement>('.coast-journey')!;
      return Math.max(
        document.documentElement.scrollWidth - innerWidth,
        tour.scrollWidth - tour.clientWidth,
      );
    }),
  ).toBeLessThanOrEqual(1);
}
async function keySelection(page: Page, n: number, purpose: RegExp, mobile: boolean) {
  const key = keyFor(tourFor(page));
  const pin = pinFor(page, n);
  if (mobile) await pin.tap();
  else {
    await page.keyboard.press('Tab');
    await pin.focus();
    expect(await pin.evaluate((el) => el.matches(':focus-visible'))).toBe(true);
    await pin.press('Enter');
  }
  await expect(key.locator('p[aria-live=polite]')).toContainText(purpose);
  const keyButton = key.getByRole('button').filter({ hasText: partNames[n - 1] });
  if (mobile) await keyButton.tap();
  else await keyButton.press('Space');
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
}
async function stateRoles(canvas: Locator, present: string[], absent: string[] = []) {
  await expect
    .poll(async () => {
      const rendered = new Set((await canvas.getAttribute('data-coast-roles'))?.split(' '));
      return {
        missing: present.filter((role) => !rendered.has(role)),
        stale: absent.filter((role) => rendered.has(role)),
      };
    })
    .toEqual({ missing: [], stale: [] });
}
async function picture(page: Page, name: string, target?: Locator) {
  if (!gallery) return;
  if (target) await target.evaluate((node) => node.scrollIntoView({ block: 'center' }));
  mkdirSync(gallery, { recursive: true });
  await page.screenshot({
    path: resolve(gallery, page.viewportSize()!.width + '-' + name + '.png'),
    animations: 'disabled',
  });
}
async function checkEvidence(tour: Locator) {
  const summary = tour.getByText('Evidence for this view', { exact: true });
  await summary.press('Enter');
  const drawer = summary.locator('..');
  await expect(drawer.getByRole('link').first()).toBeVisible();
  for (const ref of await drawer.getByRole('link').all()) {
    await expect(ref).toHaveAttribute('href', /^https:\/\//);
  }
  return drawer;
}

async function valueOf(canvas: Locator, attr: string) {
  const field = 'data-coast-' + attr;
  await expect(canvas).toHaveAttribute(field, /^-?\d+(\.\d+)?$/);
  return Number(await canvas.getAttribute(field));
}
async function mapContext(page: Page) {
  const card = page.getByRole('article', { name: 'Selected engineering project' });
  await expect(card).toContainText(/East Coast Park/);
  await expect(page.locator('.coast-map-landmark')).toContainText(/Bedok Jetty/i);
  const directions = page.locator('.coast-phase-direction');
  await expect(directions).toHaveCount(2);
  await expect(directions.filter({ hasText: /west/i })).toBeVisible();
  await expect(directions.filter({ hasText: /east/i })).toBeVisible();
  await expect(page.locator('.coast-map-context')).toContainText(/January 2027|2027/);
  await expect(page.locator('.coast-map-context')).toContainText(/2029/);
  if (page.viewportSize()!.width < 1024) {
    await expect(page.locator('.maplibregl-ctrl-scale')).toBeVisible();
    await expect(page.locator('.maplibregl-ctrl-compass')).toBeVisible();
    await expect
      .poll(
        () =>
          card.locator('.enter-engineering').evaluate((button) => {
            const b = button.getBoundingClientRect(),
              x = b.left + b.width / 2,
              y = b.top + b.height / 2;
            return (
              x >= 0 &&
              x < innerWidth &&
              y >= 0 &&
              y < innerHeight &&
              button.contains(document.elementFromPoint(x, y))
            );
          }),
        { message: 'The regional map entry is visible and directly tappable without scrolling' },
      )
      .toBe(true);
    await expect
      .poll(
        () =>
          page
            .locator('.coast-map-landmark,.coast-phase-direction,.maplibregl-ctrl-scale')
            .evaluateAll((labels) => {
              const panels = [
                ...document.querySelectorAll(
                  '.surface-sidebar,.map-bookmarks,.map-place-card,.map-view-controls,.maplibregl-ctrl-group',
                ),
              ].filter((node) => getComputedStyle(node).visibility !== 'hidden');
              return labels
                .filter((label) => {
                  const a = label.getBoundingClientRect();
                  return (
                    a.left < 0 ||
                    a.right > innerWidth ||
                    panels.some((node) => {
                      const b = node.getBoundingClientRect();
                      return (
                        b.width > 0 &&
                        b.height > 0 &&
                        a.left < b.right &&
                        a.right > b.left &&
                        a.top < b.bottom &&
                        a.bottom > b.top
                      );
                    })
                  );
                })
                .map((label) => label.textContent);
            }),
        {
          message:
            'The jetty, phase labels and scale must stay clear of the phone controls and project card',
        },
      )
      .toEqual([]);
  }
  return card;
}
async function settledMap(page: Page) {
  await expect(mapFor(page)).toHaveAttribute('data-surface-loaded', 'true', { timeout: 18000 });
  await page.waitForLoadState('networkidle', { timeout: 15000 });
  // MapLibre fades raster tiles after the network finishes. Wait for the final visual map.
  await page.waitForFunction(
    () => {
      const tiles = performance
        .getEntriesByType('resource')
        .filter((r) => r.name.includes('/maps/tiles/'));
      return (
        tiles.length > 0 &&
        performance.now() - Math.max(...tiles.map((r) => r.startTime + r.duration)) > 850
      );
    },
    undefined,
    { timeout: 12000 },
  );
}
async function choose(tour: Locator, label: string, mobile: boolean) {
  const option = tour.getByRole('button', { name: label, exact: true });
  await activate(option, mobile);
  await expect(option).toHaveAttribute('aria-pressed', 'true');
}
async function operation(tour: Locator, page: Page, mobile: boolean, capture: boolean) {
  const canvas = canvasFor(page);
  await choose(tour, 'Marina Barrage reference', mobile);
  await expect(tour).toContainText(/Marina Barrage/);
  await expect(page.locator('.exhibit-heading')).not.toContainText(/Envisioned/i);
  await choose(tour, 'Gravity discharge', mobile);
  await stateRoles(canvas, ['gate', 'pump', 'gravity-flow'], ['pump-flow', 'accumulation']);
  const openAngle = await valueOf(canvas, 'gate');
  expect(await valueOf(canvas, 'inland')).toBeGreaterThan(await valueOf(canvas, 'sea'));
  await drawing(page, [4, 5]);
  const gatePin = pinFor(page, 4);
  const anchor = () =>
    gatePin.evaluate((node) => {
      const box = node.parentElement!.parentElement!.getBoundingClientRect();
      return [box.x, box.y];
    });
  const openAnchor = await anchor();
  const result = tour.locator('.coast-reading figcaption');
  if (capture) await picture(page, '04-marina-gravity', result);
  await choose(tour, 'Hold', mobile);
  await stateRoles(
    canvas,
    ['gate', 'pump', 'accumulation', 'prior-level'],
    ['gravity-flow', 'pump-flow'],
  );
  const closedAngle = await valueOf(canvas, 'gate');
  expect(Math.abs(closedAngle - openAngle)).toBeGreaterThan(0.4);
  expect(await valueOf(canvas, 'sea')).toBeGreaterThan(await valueOf(canvas, 'inland'));
  await expect.poll(anchor).not.toEqual(openAnchor);
  await keySelection(page, 4, /open|close|block/i, mobile);
  if (capture) await picture(page, '05-marina-hold', result);
  await choose(tour, 'Pump discharge', mobile);
  await stateRoles(canvas, ['gate', 'pump', 'pump-flow'], ['gravity-flow']);
  expect(await valueOf(canvas, 'gate')).toBeCloseTo(closedAngle, 2);
  await expect(result).toContainText(/pump|lift/i);
  await drawing(page, [4, 5]);
  if (capture) await picture(page, '06-marina-pump', result);
  await choose(tour, 'Long Island concept', mobile);
  await stateRoles(canvas, ['reservoir', 'raised-land', 'gate', 'pump'], []);
  await expect(tour).toContainText(/proposed|potential|concept/i);
  await drawing(page, [3, 4, 5, 6]);
}
async function investigation(tour: Locator, page: Page, mobile: boolean, capture: boolean) {
  const canvas = canvasFor(page),
    result = tour.locator('.coast-reading figcaption');
  await choose(tour, 'Land investigation', mobile);
  await stateRoles(
    canvas,
    ['rig', 'investigation-land'],
    ['outlet', 'grab', 'bund', 'fill', 'screen', 'raised-land'],
  );
  await expect(tour).toContainText(/September 2026/);
  await expect(page.locator('.exhibit-heading')).not.toContainText(/Envisioned/i);
  await drawing(page, [8]);
  if (capture) await picture(page, '07-land-investigation', result);
  for (const [i, label] of [
    'Clear obstructions',
    'Place sand bund',
    'Infill with sand',
  ].entries()) {
    await choose(tour, label, mobile);
    const needs =
      i === 0 ? ['grab', 'screen'] : i === 1 ? ['bund', 'screen'] : ['bund', 'fill', 'screen'];
    const absent = i === 0 ? ['bund', 'fill', 'rig'] : i === 1 ? ['fill', 'rig'] : ['rig'];
    await stateRoles(canvas, needs, [...absent, 'raised-land']);
    await expect(tour).toContainText(/January 2027/);
    await expect(tour).toContainText(/2029/);
    await drawing(page, i === 0 ? [10] : [9, 10]);
    if (capture)
      await picture(
        page,
        ['08-seabed-clearance', '09-temporary-bund', '10-contained-infill'][i],
        result,
      );
  }
  await keySelection(page, 10, /sediment|suspended/i, mobile);
}
async function lenses(tour: Locator, page: Page, mobile: boolean, capture: boolean) {
  const canvas = canvasFor(page),
    result = tour.locator('.coast-reading figcaption');
  await expect(tour).toContainText(/Envisioned/i);
  await expect(eraFor(page).nth(4)).toHaveAttribute('aria-pressed', 'true');
  const access = tour.getByRole('button', { name: 'Public access', exact: true });
  const habitat = tour.getByRole('button', { name: 'Intertidal habitat', exact: true });
  for (const [walk, shore] of [
    [false, false],
    [true, false],
    [true, true],
    [false, true],
  ]) {
    for (const [item, selected] of [
      [access, walk],
      [habitat, shore],
    ] as const)
      if ((await item.getAttribute('aria-pressed')) !== String(selected))
        await activate(item, mobile);
    await expect(access).toHaveAttribute('aria-pressed', String(walk));
    await expect(habitat).toHaveAttribute('aria-pressed', String(shore));
    await stateRoles(
      canvas,
      [
        'reservoir',
        'raised-land',
        'concept-route',
        ...(walk ? ['future-path'] : []),
        ...(shore ? ['habitat'] : []),
      ],
      ['bund', 'screen', 'rig', ...(!walk ? ['future-path'] : []), ...(!shore ? ['habitat'] : [])],
    );
    expect(await valueOf(canvas, 'sea')).toBeLessThan(await valueOf(canvas, 'inland'));
    expect(Math.abs(await valueOf(canvas, 'gate'))).toBeGreaterThan(0.4);
    await expect(tour.locator('.coast-reading [data-gate="open"]')).toBeAttached();
    await drawing(page, walk ? [2, 3, 4, 6] : [3, 4, 6]);
    if (capture && walk && shore) await picture(page, '11-envisioned-access-and-habitat', result);
  }
}
for (const width of [1440, 390, 320]) {
  test.describe(width + 'px coast-r1', { tag: '@coast' }, () => {
    const mobile = width !== 1440,
      capture = width !== 320;
    test.use({
      viewport: { width, height: width === 1440 ? 1000 : width === 390 ? 844 : 720 },
      hasTouch: mobile,
      isMobile: mobile,
      reducedMotion: 'reduce',
    });
    test('follows the actual drain, control sites, gate, work phases and future edge', async ({
      page,
    }) => {
      test.setTimeout(105000);
      const errors: string[] = [],
        models: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('request', (request) => {
        if (request.url().includes('world-coast.glb')) models.push(request.url());
      });
      await openAtlas(page);
      await overview(page);
      expect(models).toEqual([]);
      if (!mobile) {
        await page.locator('.surface-projects > button').filter({ hasText: title }).click();
        const card = await mapContext(page);
        const accepted =
          progress.projects.find((p) => p.project_id === 'coast')?.stage === 'accepted';
        await expect(card).toContainText(accepted ? 'Detailed' : 'Simplified');
        // The native labels stay projected to geographic locations when zoom changes.
        const jetty = page.locator('.coast-map-landmark');
        const point = () =>
          jetty.evaluate((node) => {
            const pin = node.closest('.maplibregl-marker') ?? node;
            const r = pin.getBoundingClientRect();
            return [r.x, r.y];
          });
        await settledMap(page);
        const initial = await point();
        const zoomIn = page.getByRole('button', { name: 'Zoom in', exact: true });
        await zoomIn.click();
        await expect.poll(point).not.toEqual(initial);
        await page.getByRole('button', { name: 'Zoom out', exact: true }).click();
        const layer = page.locator('.surface-layer-button');
        const style = await layer.textContent();
        await layer.click();
        await expect(layer).not.toHaveText(style!);
        await mapContext(page);
        await settledMap(page);
        await picture(page, '00-east-coast-park-map');
        const compass = page.locator('.maplibregl-ctrl-compass .maplibregl-ctrl-icon');
        const bearing = () => compass.evaluate((el) => getComputedStyle(el).transform);
        const beforeTurn = await bearing();
        const bounds = (await mapFor(page).boundingBox())!;
        const x = bounds.x + bounds.width * 0.48,
          y = bounds.y + bounds.height * 0.43;
        await page.mouse.move(x, y);
        await page.mouse.down({ button: 'right' });
        await page.mouse.move(x + 125, y + 36, { steps: 14 });
        await page.mouse.up({ button: 'right' });
        await expect.poll(bearing).not.toEqual(beforeTurn);
        await mapContext(page);
        const [a, b] = await page.locator('.coast-phase-direction').all();
        const aa = (await a.boundingBox())!,
          bb = (await b.boundingBox())!;
        expect(
          aa.x + aa.width <= bb.x ||
            bb.x + bb.width <= aa.x ||
            aa.y + aa.height <= bb.y ||
            bb.y + bb.height <= aa.y,
        ).toBe(true);
        await page.locator('.maplibregl-ctrl-compass').click();
        expect(models).toEqual([]);
        await card.locator('.enter-engineering').click();
      } else {
        await page
          .getByRole('textbox', { name: 'Find an engineering project' })
          .fill('Coastal resilience');
        await page.locator('.surface-projects > button').filter({ hasText: title }).tap();
        const card = await mapContext(page);
        expect(models).toEqual([]);
        await card.locator('.enter-engineering').tap();
      }
      const tour = tourFor(page),
        canvas = canvasFor(page),
        stops = stopsFor(tour),
        result = tour.locator('.coast-reading figcaption');
      await expect(canvas).toHaveAttribute('data-model-loaded', 'coast', { timeout: 20000 });
      expect(models.length).toBeGreaterThan(0);
      await expect(stops).toHaveCount(5);
      await expect(canvas).toHaveAttribute('data-coast-quality', mobile ? 'low' : 'full');
      await expect(tour.getByRole('button', { name: /Trace water/ })).toBeDisabled();
      await expect(page.locator('.exhibit-heading')).not.toContainText(/Envisioned/i);
      const levels = new Map<string, number[]>();
      for (const high of [false, true])
        for (const rain of [false, true]) {
          await choose(tour, high ? 'Sea higher' : 'Sea lower', mobile);
          await choose(tour, rain ? 'Rain on' : 'Rain off', mobile);
          await stateRoles(
            canvas,
            [
              'outlet',
              'path',
              'sea-water',
              'inland-water',
              high ? 'backflow' : 'outflow',
              ...(rain ? ['rain'] : []),
              ...(high && rain ? ['accumulation'] : []),
            ],
            [
              high ? 'outflow' : 'backflow',
              ...(!rain ? ['rain'] : []),
              ...(!(high && rain) ? ['accumulation'] : []),
            ],
          );
          const inland = await valueOf(canvas, 'inland'),
            sea = await valueOf(canvas, 'sea');
          if (high) expect(sea).toBeGreaterThan(inland);
          else expect(sea).toBeLessThan(inland);
          expect(await valueOf(canvas, 'direction')).toBe(high ? -1 : 1);
          levels.set([high, rain].join('/'), [inland, sea]);
          await drawing(page, [1, 2]);
          await expect(tour.locator('.coast-section[role=img]')).toBeAttached();
          if (high && !rain && capture) await picture(page, '01-dry-high-tide-backflow', result);
        }
      expect(levels.get('false/false')![0]).toBeCloseTo(levels.get('true/false')![0], 2);
      expect(levels.get('true/false')![1]).toBeCloseTo(levels.get('true/true')![1], 2);
      await keySelection(page, 1, /water|runoff/i, mobile);
      await activate(stops.nth(1), mobile);
      await choose(tour, 'Park-edge wall', mobile);
      await stateRoles(canvas, ['path', 'wall', 'gate', 'pump'], ['reservoir', 'raised-land']);
      const parkCount = tour.locator('[data-topology="twelve-park"]');
      await expect(parkCount.locator('[data-outlet-mark]')).toHaveCount(12);
      await expect(parkCount.locator('[data-control-mark]')).toHaveCount(12);
      for (const name of ['12 outlets', '12 park sites', 'Sea'])
        await expect(parkCount).toContainText(name);
      await drawing(page, [2, 4, 5, 7]);
      if (capture) await picture(page, '02-park-edge-option', result);
      await choose(tour, 'Raised land offshore', mobile);
      await stateRoles(canvas, ['reservoir', 'raised-land', 'gate', 'concept-route'], ['wall']);
      expect(await valueOf(canvas, 'sea')).toBeLessThan(await valueOf(canvas, 'inland'));
      expect(Math.abs(await valueOf(canvas, 'gate'))).toBeGreaterThan(0.4);
      await expect(tour.locator('.coast-reading [data-gate="open"]')).toBeAttached();
      const offshoreCount = tour.locator('[data-topology="two-central"]');
      await expect(offshoreCount.locator('[data-outlet-mark]')).toHaveCount(12);
      await expect(offshoreCount.locator('[data-control-mark]')).toHaveCount(2);
      for (const name of ['12 outlets', 'Reservoir', '2 control sites', 'Sea'])
        await expect(offshoreCount).toContainText(name);
      await drawing(page, [3, 6]);
      if (capture) await picture(page, '03-offshore-option', result);
      await activate(stops.nth(2), mobile);
      await operation(tour, page, mobile, capture);
      await activate(stops.nth(3), mobile);
      await investigation(tour, page, mobile, capture);
      if (width === 320)
        await picture(
          page,
          '10-silt-screen-drawing-key',
          keyFor(tour).locator('p[aria-live=polite]'),
        );
      const refs = await checkEvidence(tour);
      await expect(refs).toContainText(/sediment|silt|preparatory/i);
      await expect(refs).toContainText(/570 hectares.*155 hectares.*725 hectares.*800 hectares/);
      await expect(refs).toContainText(/Part 1.*Part 2/);
      await refs.locator('summary').first().click();
      await activate(stops.nth(4), mobile);
      await lenses(tour, page, mobile, capture);
      for (const [index, date, caption] of [
        [0, '1958', /Master Plan/i],
        [1, '1965', /Bedok|Tanjong/i],
        [2, '2000', /1991/i],
      ] as const) {
        await activate(eraFor(page).nth(index), mobile);
        await expect(tour).toContainText(date);
        await expect(tour).toContainText(caption);
        await stateRoles(
          canvas,
          [],
          [
            'rig',
            'gate',
            'pump',
            'wall',
            'raised-land',
            'reservoir',
            'screen',
            'bund',
            'future-path',
          ],
        );
        if (index < 2) await stateRoles(canvas, [], ['path', 'outlet']);
        await drawing(page);
      }
      await activate(eraFor(page).nth(3), mobile);
      await activate(stops.nth(0), mobile);
      await tour.getByRole('button', { name: /Back to East Coast Park map/ }).click();
      await mapContext(page);
      if (mobile) {
        await settledMap(page);
        await picture(page, '00-east-coast-park-map');
      }
      await page
        .locator('.map-place-card')
        .getByRole('button', { name: /Back to Singapore/ })
        .click();
      await overview(page);
      await expect(page.locator('.coast-map-landmark,.coast-phase-direction')).toHaveCount(0);
      await openFromCatalogue(page);
      await expect(canvas).toHaveAttribute('data-coast-focus', '0');
      await stateRoles(canvas, ['outlet', 'path', 'outflow'], ['gate', 'rig', 'habitat']);
      await exitToOverview(page);
      if (!mobile) {
        await settledMap(page);
        await picture(page, '12-restored-overview');
      }
      expect(errors).toEqual([]);
    });
  });
}

async function diagramGeometry(tour: Locator) {
  const diagram = tour.locator('.coast-section[role=img]');
  await expect(diagram).toBeVisible();
  return diagram.evaluate((root) => {
    const fields = [
      'd',
      'points',
      'transform',
      'x',
      'y',
      'x1',
      'y1',
      'x2',
      'y2',
      'cx',
      'cy',
      'width',
      'height',
      'r',
      'marker-start',
      'marker-end',
    ];
    return [
      ...root.querySelectorAll('path,line,polyline,polygon,rect,circle,ellipse,use,g[transform]'),
    ]
      .map((node) =>
        [node.tagName, ...fields.map((field) => node.getAttribute(field) ?? '')].join('|'),
      )
      .join('\n');
  });
}
test('the model-free reading path redraws the outlet and pump and retries a failed transfer', async ({
  page,
}) => {
  let failures = 0;
  await page.route(modelRoute, (route) => {
    failures++;
    return route.abort();
  });
  await openAtlas(page);
  await openFromCatalogue(page);
  await expect(page.getByRole('heading', { name: 'The story is still here.' })).toBeVisible();
  expect(failures).toBeGreaterThan(0);
  const tour = tourFor(page),
    stop = stopsFor(tour),
    key = keyFor(tour);
  await choose(tour, 'Sea lower', false);
  await choose(tour, 'Rain off', false);
  const diagram = tour.locator('.coast-section[role=img]');
  const ordinate = async (name: string) =>
    Number(await diagram.locator('[data-water="' + name + '"]').getAttribute('data-level'));
  await expect(diagram.locator('[data-flow="outward"]')).toBeVisible();
  const inlandReference = await ordinate('inland');
  expect(await ordinate('sea')).toBeGreaterThan(inlandReference);
  const outward = await diagramGeometry(tour);
  expect(outward.length).toBeGreaterThan(30);
  await choose(tour, 'Sea higher', false);
  await expect.poll(() => diagramGeometry(tour)).not.toBe(outward);
  await expect(diagram.locator('[data-flow="inward"]')).toBeVisible();
  expect(await ordinate('sea')).toBeLessThan(inlandReference);
  expect(await ordinate('inland')).toBe(inlandReference);
  await stop.nth(2).click();
  await choose(tour, 'Hold', false);
  const holding = await diagramGeometry(tour);
  await expect(diagram.locator('[data-gate="closed"]')).toBeVisible();
  const earlier = diagram.locator('[data-level-line="earlier"]');
  await expect(earlier).toBeAttached();
  expect(
    await earlier.evaluate((node) => (node as unknown as SVGGeometryElement).getTotalLength()),
  ).toBeGreaterThan(0);
  await choose(tour, 'Pump discharge', false);
  await expect.poll(() => diagramGeometry(tour)).not.toBe(holding);
  await expect(diagram.locator('[data-gate="closed"]')).toBeVisible();
  const pumpArrows = diagram.locator('[data-flow="pump"]');
  await expect(pumpArrows.first()).toBeAttached();
  expect(
    await pumpArrows.evaluateAll((nodes) =>
      nodes.every((node) => (node as unknown as SVGGeometryElement).getTotalLength() > 0),
    ),
  ).toBe(true);
  await key.getByRole('button').filter({ hasText: 'Drainage pump' }).press('Enter');
  await expect(key.locator('p[aria-live=polite]')).toContainText(/lift|excess|discharge/i);
  await checkEvidence(tour);
  await page.unroute(modelRoute);
  await Promise.all([
    page.waitForEvent('framenavigated', (frame) => frame === page.mainFrame()),
    page.getByRole('button', { name: 'Retry 3D', exact: true }).click(),
  ]);
  await overview(page);
  await openFromCatalogue(page);
  await expect(canvasFor(page)).toHaveAttribute('data-model-loaded', 'coast');
  await stateRoles(canvasFor(page), ['outlet', 'outflow'], ['pump-flow']);
  await exitToOverview(page);
});
test('the same dated preparatory works and envisioned choices remain usable without WebGL', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type: string, ...args: unknown[]) {
      if (type.includes('webgl')) return null;
      return get.apply(this, [type, ...args] as Parameters<typeof get>);
    } as typeof get;
  });
  await openAtlas(page);
  await openFromCatalogue(page);
  await expect(page.getByRole('heading', { name: 'The story is still here.' })).toBeVisible();
  const tour = tourFor(page),
    stop = stopsFor(tour);
  await stop.nth(3).click();
  await choose(tour, 'Land investigation', false);
  const rig = await diagramGeometry(tour);
  await choose(tour, 'Infill with sand', false);
  await expect.poll(() => diagramGeometry(tour)).not.toBe(rig);
  await expect(tour).toContainText(/January 2027/);
  await expect(tour).toContainText(/2029/);
  const key = keyFor(tour);
  await key.getByRole('button').filter({ hasText: 'Temporary sand bund' }).press('Space');
  await expect(key.locator('p[aria-live=polite]')).toContainText(/sand|fill/i);
  await stop.nth(4).click();
  await expect(tour).toContainText(/envisioned/i);
  const initial = await diagramGeometry(tour);
  await tour.getByRole('button', { name: 'Intertidal habitat', exact: true }).click();
  await expect.poll(() => diagramGeometry(tour)).not.toBe(initial);
  await expect(page.locator('.world-canvas canvas[data-model-loaded=coast]')).toHaveCount(0);
  await exitToOverview(page);
});
test('district context and the park story survive unavailable photographic and plan tiles', async ({
  page,
}) => {
  let refused = 0;
  await page.route('https://www.onemap.gov.sg/maps/tiles/**', (route) => {
    refused++;
    return route.abort();
  });
  await openAtlas(page);
  await page.locator('.surface-projects > button').filter({ hasText: title }).click();
  const card = await mapContext(page);
  await expect.poll(() => refused).toBeGreaterThan(0);
  await expect(page.getByText('The live map is unavailable.', { exact: true })).toBeVisible({
    timeout: 23000,
  });
  await card.locator('.enter-engineering').click();
  const tour = tourFor(page);
  await expect(canvasFor(page)).toHaveAttribute('data-model-loaded', 'coast');
  await choose(tour, 'Sea higher', false);
  await stateRoles(canvasFor(page), ['backflow'], ['outflow']);
  await page.unroute('https://www.onemap.gov.sg/maps/tiles/**');
  await exitToOverview(page);
});

test('the served model has opposing physical arrow tips, an elevated bypass and enclosed infill', async ({
  request,
}) => {
  const response = await request.get('/models/world-coast.glb');
  expect(response.ok()).toBe(true);
  const bytes = Uint8Array.from(await response.body());
  expect(bytes.length).toBeLessThan(512 * 1024);
  const model = await new GLTFLoader().parseAsync(bytes.buffer, '');
  model.scene.updateMatrixWorld(true);
  const parts = new Map<string, Mesh>();
  model.scene.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    expect(object.userData.research_revision).toBe('coast-r1');
    const role = object.userData.role;
    expect(parts.has(role), 'Each engineering role needs a distinct mesh').toBe(false);
    parts.set(role, object);
  });
  expect(parts.size).toBeLessThanOrEqual(35);
  const partsByNumber = new Set([...parts.values()].map((part) => part.userData.drawing_number));
  for (let n = 1; n <= 10; n++) expect(partsByNumber.has(n)).toBe(true);
  const bounds = (name: string) => new Box3().setFromObject(parts.get(name)!);
  const endpointHeights = (name: string) => {
    const mesh = parts.get(name)!,
      pos = mesh.geometry.getAttribute('position'),
      box = bounds(name);
    return [box.min.x, box.max.x].map((end) => {
      const heights: number[] = [];
      for (let i = 0; i < pos.count; i++) {
        const p = new Vector3().fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
        if (Math.abs(p.x - end) < 0.001) heights.push(p.y);
      }
      return Math.max(...heights) - Math.min(...heights);
    });
  };
  const [outTail, outTip] = endpointHeights('outflow'),
    [inTip, inTail] = endpointHeights('backflow');
  expect(outTail).toBeGreaterThan(outTip + 0.1);
  expect(inTail).toBeGreaterThan(inTip + 0.1);
  const fill = bounds('fill'),
    bund = bounds('bund'),
    screen = bounds('screen'),
    direct = bounds('gravity-flow'),
    bypass = bounds('pump-flow');
  for (const axis of ['x', 'z'] as const) {
    expect(fill.min[axis]).toBeGreaterThanOrEqual(bund.min[axis] - 0.01);
    expect(fill.max[axis]).toBeLessThanOrEqual(bund.max[axis] + 0.01);
  }
  expect(fill.max.y).toBeLessThan(bund.max.y);
  expect(screen.min.x).toBeGreaterThan(bund.max.x);
  expect(screen.max.y - screen.min.y).toBeGreaterThan(screen.max.x - screen.min.x);
  expect(bypass.max.y - bypass.min.y).toBeGreaterThan((direct.max.y - direct.min.y) * 2);
  expect(bounds('future-path').max.x).toBeLessThan(bounds('habitat').max.x);
  // Locate the actual low end of the rig's drill, then ray-test the ground along its penetration.
  const rig = parts.get('rig')!,
    soil = parts.get('investigation-land')!,
    ground = bounds('investigation-land');
  const drill = bounds('rig'),
    positions = rig.geometry.getAttribute('position'),
    tip = new Box3();
  for (let i = 0; i < positions.count; i++) {
    const v = new Vector3().fromBufferAttribute(positions, i).applyMatrix4(rig.matrixWorld);
    if (Math.abs(v.y - drill.min.y) < 0.01) tip.expandByPoint(v);
  }
  const centre = tip.getCenter(new Vector3());
  expect(ground.max.y - centre.y).toBeGreaterThan(2);
  const materials = Array.isArray(soil.material) ? soil.material : [soil.material];
  for (const material of materials) material.side = DoubleSide;
  for (let y = centre.y + 0.17; y < ground.max.y - 0.01; y += 0.61) {
    const ray = new Raycaster(new Vector3(centre.x, y, ground.max.z + 1), new Vector3(0, 0, -1));
    const fronts = new Set(
      ray
        .intersectObject(soil, false)
        .filter((hit) => hit.point.z > centre.z)
        .map((hit) => hit.point.z.toFixed(3)),
    );
    expect(
      fronts.size % 2,
      'The drill should penetrate continuous ground at height ' + y.toFixed(2),
    ).toBe(1);
  }
});

test('the three teach-back answers reveal the appropriate diagram and the engineering reason', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openAtlas(page);
  await openFromCatalogue(page);
  const tour = tourFor(page);
  await expect(canvasFor(page)).toHaveAttribute('data-model-loaded', 'coast');
  await stopsFor(tour).nth(4).click();
  const quiz = tour.getByRole('region', { name: 'Check your understanding' });
  for (const [i, wrong, answer, geometry, basis] of [
    [0, 'Open outlet', 'Pump route', '[data-flow="pump"]', /pump lifts inland water.*closed/i],
    [
      1,
      '2 offshore sites',
      '12 park sites',
      '[data-topology="twelve-park"]',
      /gate and pumping provision.*12 outlets/i,
    ],
    [
      2,
      'Permanent shoreline',
      'Temporary works',
      '[data-part="bund"]',
      /sand during preparation.*shoreline/i,
    ],
  ] as const) {
    const question = quiz.getByRole('group').nth(i),
      feedback = question.getByRole('status');
    await question.getByRole('button', { name: wrong, exact: true }).click();
    await expect(feedback).toBeVisible();
    const remedial = await feedback.locator('p').textContent();
    await question.getByRole('button', { name: answer, exact: true }).click();
    await expect(feedback.locator('p')).toContainText(basis);
    await expect(feedback.locator('p')).not.toHaveText(remedial!);
    const teachingDiagram = feedback.getByRole('img');
    await expect(teachingDiagram).toBeVisible();
    await expect(teachingDiagram.locator(geometry).first()).toBeAttached();
  }
  await exitToOverview(page);
});
test('ordinary motion traces real travel and explicit pause and reset return control to the visitor', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openAtlas(page);
  await openFromCatalogue(page);
  const tour = tourFor(page),
    canvas = canvasFor(page);
  await expect(canvas).toHaveAttribute('data-model-loaded', 'coast');
  await choose(tour, 'Sea higher', false);
  await tour.getByRole('button', { name: 'Trace water', exact: true }).click();
  const attr = 'data-coast-tracer-position';
  await expect(canvas).toHaveAttribute(attr, /^-?[\d.]+,-?[\d.]+,-?[\d.]+$/);
  const xs = await canvas.evaluate(async (el) => {
    const points: number[] = [];
    const end = performance.now() + 360;
    return new Promise<number[]>((resolve) => {
      function frame(now: number) {
        const x = Number(el.dataset.coastTracerPosition?.split(',')[0]);
        if (Number.isFinite(x) && x !== points.at(-1)) points.push(x);
        if (now < end) requestAnimationFrame(frame);
        else resolve(points);
      }
      requestAnimationFrame(frame);
    });
  });
  expect(xs.length).toBeGreaterThan(2);
  // Wrapping to the inlet restarts a loop. Most successive samples must travel inland.
  expect(xs.slice(1).filter((x, index) => x < xs[index]).length).toBeGreaterThan(xs.length / 2 - 1);
  await tour.getByRole('button', { name: 'Pause trace', exact: true }).click();
  await expect(canvas).not.toHaveAttribute(attr, /\d/);
  await page.getByRole('button', { name: 'Reset view', exact: true }).click();
  await expect(canvas).toHaveAttribute('data-coast-focus', '0');
  await stateRoles(canvas, ['outflow'], ['rain', 'backflow']);
  await exitToOverview(page);
});
