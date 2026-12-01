import { expect, test, type Locator, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { unpackModel } from '../../packages/shared/model-transport';
import { Box3, DoubleSide, Mesh, Raycaster, Vector3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import status from '../../content/workflow/progress.json' with { type: 'json' };
import sources from '../../content/workflow/mbs-sources.json' with { type: 'json' };

const title = 'Marina Bay Sands';
const accepted = status.projects.filter((p) => p.stage === 'accepted').length;
const mbsAccepted = status.projects.find((p) => p.project_id === 'mbs')?.stage === 'accepted';
const gallery = process.env.MBS_REVIEW_GALLERY;
const modelRoute = '**/models/world-mbs.glb{,.pack.gz}';
const canvas = (p: Page) => p.locator('.world-canvas canvas');
const tour = (p: Page) => p.locator('[data-mbs-journey]');
const stops = (p: Page) => tour(p).locator('.mbs-stops button');
const button = (p: Page, name: string) => tour(p).getByRole('button', { name, exact: true });
const chapter = (p: Page) => p.locator('.surface-projects > button').filter({ hasText: title });
const card = (p: Page) => p.getByRole('article', { name: 'Selected engineering project' });
const key = (p: Page, n: number) => tour(p).locator('[data-mbs-key="' + n + '"]');
const drawingPins = (p: Page) => tour(p).locator('[data-mbs-pin]');
const modelPins = (p: Page) => p.locator('.mbs-hotspot');
const section = (p: Page) => tour(p).locator('[data-mbs-section]');
const width = (p: Page) => p.viewportSize()!.width;
const privacy =
  /(research_approval|accepted_build_commit|approval-evidence|agent-reviews|Gate [AB](?:\b|:)|\/root\/)/i;
const partNames = [
  'Hotel tower',
  'Steel bridge between towers',
  'North observation cantilever',
  'Bridge bearing',
  'Stainless-steel pool shell',
  'Underwater movement joint',
  'Prefabricated steel section',
  'Full-size local joint mock-up',
  'Adjustable pool support',
];
const knownSources = new Set([
  ...sources.map((s) => new URL(s.url).href.split('#')[0]),
  // The public mirror of Safdie's JSTOR article is separately cited in the approved dossier.
  'https://architecture-history.org/library/AJ/Marina%20Bay%20Sands,%20Singapore.pdf',
]);

async function hit(p: Page, el: Locator) {
  if (width(p) < 1024) await el.tap();
  else await el.click();
}
async function choose(p: Page, name: string) {
  const item = button(p, name);
  await hit(p, item);
  return item;
}
async function goStop(p: Page, i: number) {
  await hit(p, stops(p).nth(i));
}
async function overview(p: Page) {
  await expect(p.getByRole('region', { name: 'Singapore surface atlas' })).toBeVisible();
  if (width(p) >= 1024)
    await expect(p.getByRole('heading', { name: 'Singapore. Look closer.' })).toBeVisible();
  await expect(p.getByRole('button', { name: /Explore 10 projects/ })).toBeVisible();
  await expect(p.locator('.surface-projects > button')).toHaveCount(10);
  await expect(p.locator('.map-place-card,.mbs-hotspot,[data-mbs-journey]')).toHaveCount(0);
  const badges = p.locator('.surface-projects .demo-level-badge');
  expect((await badges.allTextContents()).filter((t) => t === 'Detailed')).toHaveLength(accepted);
  await expect(chapter(p)).toContainText(mbsAccepted ? 'Detailed' : 'In review');
  await expect(p.locator('body')).not.toContainText(privacy);
}
async function openAtlas(p: Page) {
  await p.goto('/explore', { waitUntil: 'domcontentloaded' });
  if (width(p) < 1024) {
    await p.getByText('Try the full experience on this device', { exact: true }).tap();
    await p.getByRole('button', { name: 'Launch full experience' }).tap();
  }
  await expect(p.locator('main[data-interactive=true]')).toBeVisible();
}
async function viaCatalogue(p: Page) {
  await hit(p, p.getByRole('button', { name: /Explore 10 projects/ }));
  const rows = p.locator('.catalog-list > button');
  await expect(rows).toHaveCount(10);
  await hit(p, rows.filter({ hasText: title }));
}
async function openMap(p: Page) {
  if (width(p) < 1024)
    await p.getByRole('textbox', { name: 'Find an engineering project' }).fill(title);
  await hit(p, chapter(p));
  await expect(card(p)).toContainText(title);
  await expect(card(p)).toContainText(/Tower 2|original hotel/i);
  await expect(card(p).getByRole('link', { name: /Read the illustrated story/i })).toBeVisible();
  await expect(card(p).locator('.enter-engineering')).toHaveAccessibleName(
    mbsAccepted ? /Enter the engineering story/ : /Open the exhibit in review/,
  );
}
async function projectedHotel(p: Page) {
  // Recover pixel scale from two other MapLibre markers on the same flat map. The
  // project card can cover the map centre, and selected-map padding changes it.
  const delta = () =>
    p.evaluate(() => {
      const point = (id: string) => {
        const el = document.querySelector<HTMLElement>(
          '.geographic-surface [data-project="' + id + '"]',
        );
        const match = el?.style.transform.match(/translate\(([-\d.]+)px, ([-\d.]+)px\)/);
        if (!match) return null;
        return [Number(match[1]), Number(match[2])];
      };
      const left = point('mrt'),
        right = point('dtss'),
        hotel = point('mbs');
      if (!left || !right || !hotel || left[0] === right[0]) return Infinity;
      const merc = (lat: number) =>
        (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
      const factor = (right[0] - left[0]) / (103.993 - 103.845);
      const dx = hotel[0] - (left[0] + factor * (103.8607 - 103.845));
      const dy = hotel[1] - (left[1] - factor * (merc(1.2836) - merc(1.282)));
      return Math.hypot(dx, dy);
    });
  await expect
    .poll(delta, {
      message: 'OSM Tower 2 midpoint must project to the native marker in the 2D view',
    })
    .toBeLessThan(2);
}
async function settledMap(p: Page) {
  const native = p.locator('.geographic-map canvas');
  await expect(native).toHaveAttribute('data-surface-loaded', 'true', { timeout: 19000 });
  await p.waitForLoadState('networkidle', { timeout: 16000 });
  // OneMap may finish loading before MapLibre has faded the selected tiles in.
  await p.waitForFunction(
    () => {
      const tiles = performance
        .getEntriesByType('resource')
        .filter((r) => r.name.includes('/maps/tiles/'));
      return (
        tiles.length > 0 &&
        performance.now() - Math.max(...tiles.map((r) => r.startTime + r.duration)) > 1300
      );
    },
    undefined,
    { timeout: 12000 },
  );
}
async function explicitOverview(p: Page) {
  await p
    .locator('.exhibit-heading')
    .getByRole('button', { name: /Back to Singapore/i })
    .click();
  await overview(p);
}
async function picture(p: Page, name: string, focus?: Locator) {
  if (!gallery) return;
  if (focus)
    await focus.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'nearest' }));
  await p.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  );
  mkdirSync(gallery, { recursive: true });
  await p.screenshot({
    path: resolve(gallery, width(p) + '-' + name + '.png'),
    animations: 'disabled',
  });
}
async function frames(p: Page) {
  await p.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      ),
  );
}
function headerText(p: Page) {
  return tour(p).innerText();
}
async function dimensions(p: Page) {
  const edges = await tour(p).evaluate((node) => {
    const box = node.getBoundingClientRect(),
      styleErrors = [
        ...node.querySelectorAll(
          '.mbs-stop-intro p,.mbs-reading-note p,.mbs-key>p,.mbs-purpose p,.mbs-feedback,figcaption',
        ),
      ]
        .filter(
          (el) => el.getBoundingClientRect().height && getComputedStyle(el).visibility !== 'hidden',
        )
        .map((el) => parseFloat(getComputedStyle(el).fontSize));
    return {
      outer: Math.max(
        document.documentElement.scrollWidth - innerWidth,
        node.scrollWidth - node.clientWidth,
      ),
      width: box.width,
      smallestParagraph: Math.min(...styleErrors),
    };
  });
  expect(edges.outer).toBeLessThanOrEqual(1);
  expect(edges.width).toBeGreaterThan(200);
  if (width(p) < 1024)
    expect(edges.smallestParagraph, 'Ordinary body copy at phone widths').toBeGreaterThanOrEqual(
      16,
    );
}
async function pins(p: Page, locator: Locator, required: number[]) {
  const numbers = (await locator.allTextContents()).map((v) => Number(v.trim()));
  expect([...new Set(numbers)].sort((a, b) => a - b)).toEqual([...required].sort((a, b) => a - b));
  expect(numbers).toHaveLength(required.length);
  const boxes = [];
  const inModel = await locator.first().evaluate((el) => el.classList.contains('mbs-hotspot'));
  const area = inModel ? await canvas(p).boundingBox() : null;
  for (const el of await locator.all()) {
    const n = Number((await el.innerText()).trim()),
      label = partNames[n - 1];
    await expect(el).toHaveAccessibleName(new RegExp(label.replace('Full-size', 'Full.size'), 'i'));
    const box = (await el.boundingBox())!;
    expect(box.width, label + ' target width').toBeGreaterThanOrEqual(43.8);
    expect(box.height, label + ' target height').toBeGreaterThanOrEqual(43.8);
    expect(box.x).toBeGreaterThanOrEqual(-1);
    expect(box.x + box.width).toBeLessThanOrEqual(width(p) + 1);
    if (area) {
      expect(box.x).toBeGreaterThanOrEqual(area.x - 1);
      expect(box.y).toBeGreaterThanOrEqual(area.y - 1);
      expect(box.x + box.width).toBeLessThanOrEqual(area.x + area.width + 1);
      expect(box.y + box.height).toBeLessThanOrEqual(area.y + area.height + 1);
      const clear = await el.evaluate((node) => {
        const r = node.getBoundingClientRect();
        return node.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      });
      expect(clear, label + ' on-model control must be directly tappable').toBe(true);
    }
    for (const old of boxes)
      expect(
        box.x + box.width <= old.x + 1 ||
          old.x + old.width <= box.x + 1 ||
          box.y + box.height <= old.y + 1 ||
          old.y + old.height <= box.y + 1,
        'Targets ' + n + ' and ' + old.n + ' overlap',
      ).toBe(true);
    boxes.push({ n, ...box });
    const kt = key(p, n);
    await expect(kt).toHaveAccessibleName(new RegExp(label, 'i'));
    const k = (await kt.boundingBox())!;
    expect(Math.min(k.width, k.height)).toBeGreaterThanOrEqual(43.8);
  }
}
async function roles(p: Page, present: string[], absent: string[] = []) {
  await expect
    .poll(async () => {
      const bits = (await canvas(p).getAttribute('data-mbs-roles'))?.split(' ') ?? [];
      return [
        ...present.filter((x) => !bits.includes(x)),
        ...absent.filter((x) => bits.includes(x)),
      ];
    })
    .toEqual([]);
}
async function validateLiveKey(p: Page, n: number, answer: RegExp) {
  const el = modelPins(p).filter({ hasText: new RegExp('^0?' + n + '$') });
  if (width(p) < 1024) await el.tap();
  else {
    await el.focus();
    await el.press('Enter');
  }
  await expect(key(p, n)).toHaveAttribute('aria-pressed', 'true');
  await expect(p.locator('[data-mbs-model-purpose="' + n + '"]')).toContainText(answer);
  await expect(tour(p).locator('[data-mbs-drawing-purpose="' + n + '"]')).toContainText(answer);
  await expect(tour(p)).toContainText(answer);
}
async function compareArtwork(p: Page, type: 'bearing' | 'pool') {
  await expect(section(p).first()).toBeVisible();
  if (type === 'bearing') {
    const marks = tour(p).locator('[data-mbs-mark]');
    expect(await marks.count()).toBeGreaterThanOrEqual(4);
    const positions = await marks.evaluateAll((nodes) =>
      nodes.map((el) => {
        const s = el as SVGGraphicsElement,
          b = s.getBBox();
        const point = new DOMPoint(b.x + b.width / 2, b.y + b.height / 2).matrixTransform(
          s.getCTM()!,
        );
        return { which: el.getAttribute('data-mbs-mark'), x: point.x };
      }),
    );
    const upper = positions.filter((v) => v.which === 'upper'),
      seat = positions.filter((v) => v.which === 'seat');
    expect(upper.length).toBe(seat.length);
    expect(seat.some((v, i) => Math.abs(v.x - upper[i].x) < 0.05)).toBe(true);
    expect(seat.some((v, i) => Math.abs(v.x - upper[i].x) > 1)).toBe(true);
  } else {
    const wet = tour(p).locator('[data-mbs-waterline]'),
      seals = tour(p).locator('[data-mbs-seal]');
    expect(await wet.count()).toBeGreaterThanOrEqual(2);
    expect(await seals.count()).toBeGreaterThanOrEqual(2);
    const shapes = await seals.evaluateAll((els) =>
      els.map((e) => e.getAttribute('d') ?? e.getAttribute('points')),
    );
    expect(new Set(shapes).size, 'Seal visibly changes shape').toBeGreaterThan(1);
  }
}
async function captions(p: Page) {
  const history = await headerText(p);
  expect(history).not.toMatch(privacy);
}

const questionnaire = [
  {
    question: /Which part carries the bridge/i,
    wrong: 'Find the water seal',
    right: 'Find the bearing',
    job: /weight|support|deck/i,
  },
  {
    question: /Which part keeps the pool watertight/i,
    wrong: 'Find the bearing',
    right: 'Find the water seal',
    job: /water|seal/i,
  },
];
async function answers(p: Page, record: boolean) {
  for (const [i, q] of questionnaire.entries()) {
    const group = tour(p).getByRole('group', { name: q.question });
    await hit(p, group.getByRole('button', { name: q.wrong, exact: true }));
    await expect(group).toContainText(i === 0 ? /water|seal/i : /weight|deck|support/i);
    await hit(p, group.getByRole('button', { name: q.right, exact: true }));
    await expect(group).toContainText(q.job);
    if (record)
      await picture(p, '12-answer-' + (i === 0 ? 'bridge-bearing' : 'watertight-seal'), group);
  }
}

for (const w of [1440, 390, 320]) {
  test.describe(w + 'px Marina Bay Sands', () => {
    test.use({
      viewport: { width: w, height: w === 1440 ? 1000 : w === 390 ? 844 : 720 },
      isMobile: w < 1024,
      hasTouch: w < 1024,
      reducedMotion: 'reduce',
    });
    test('reads the five architectural stops through the district map and returns to the skyline', async ({
      page,
    }) => {
      test.setTimeout(100000);
      const modelReq: string[] = [],
        errors: string[] = [];
      page.on('request', (r) => {
        if (r.url().includes('world-mbs.glb')) modelReq.push(r.url());
      });
      page.on('pageerror', (e) => errors.push(e.message));
      await openAtlas(page);
      await overview(page);
      await openMap(page);
      expect(modelReq).toEqual([]);
      const native = page.locator('.geographic-surface [data-project="mbs"]');
      await expect(native).toHaveCount(1);
      await expect(native).toBeVisible();
      await projectedHotel(page);
      const markerTip = await native.evaluate((el) => {
        const c = getComputedStyle(el, '::after'),
          n = parseFloat;
        const w =
            n(c.width) +
            (c.boxSizing === 'border-box' ? 0 : n(c.borderLeftWidth) + n(c.borderRightWidth)),
          h =
            n(c.height) +
            (c.boxSizing === 'border-box' ? 0 : n(c.borderTopWidth) + n(c.borderBottomWidth));
        const m = new DOMMatrix(c.transform === 'none' ? undefined : c.transform);
        return {
          x: n(c.left) + w / 2 + m.e - (el as HTMLElement).clientWidth / 2,
          y: n(c.bottom) + h / 2 - m.f - (Math.abs(m.b) * w + Math.abs(m.d) * h) / 2,
        };
      });
      expect(
        Math.abs(markerTip.x),
        'The visible marker tip should indicate the native Tower 2 longitude',
      ).toBeLessThanOrEqual(4);
      expect(
        Math.abs(markerTip.y),
        'The visible tip should reach the native Tower 2 latitude',
      ).toBeLessThanOrEqual(4);
      if (w < 1024) {
        await expect
          .poll(
            () =>
              native.evaluate((el) => {
                const a = el.getBoundingClientRect();
                return [
                  ...document.querySelectorAll(
                    '.map-view-controls,.maplibregl-ctrl-group,.maplibregl-ctrl-scale',
                  ),
                ]
                  .filter((node) => {
                    const b = node.getBoundingClientRect();
                    return (
                      b.width > 0 &&
                      b.height > 0 &&
                      a.left - 3 < b.right &&
                      a.right + 3 > b.left &&
                      a.top - 3 < b.bottom &&
                      a.bottom + 3 > b.top
                    );
                  })
                  .map((e) => e.className);
              }),
            { message: 'The hotel chip must not cover the phone map or zoom controls' },
          )
          .toEqual([]);

        await expect
          .poll(
            async () => {
              const mark = (await native.boundingBox())!,
                panel = (await card(page).boundingBox())!;
              return panel.y - (mark.y + mark.height);
            },
            {
              message:
                'The native Tower 2 marker and its tip must land over the map, clear of the district card',
            },
          )
          .toBeGreaterThanOrEqual(5);
        const tappable = await card(page)
          .locator('.enter-engineering')
          .evaluate((el) => {
            const r = el.getBoundingClientRect(),
              x = r.x + r.width / 2,
              y = r.y + r.height / 2;
            return y > 0 && y < innerHeight && el.contains(document.elementFromPoint(x, y));
          });
        expect(tappable).toBe(true);
      }
      const layer = page.locator('.surface-layer-button');
      if (gallery) {
        await settledMap(page);
        await picture(page, '00-bay-map');
      }
      if (w === 1440) {
        const old = await layer.innerText();
        await layer.click();
        await expect(layer).not.toHaveText(old);
        await projectedHotel(page);
        if (gallery) {
          await settledMap(page);
          await picture(page, '00-bay-map-second-layer');
        }
        const dates = page.getByLabel('Select historical or future era').getByRole('button');
        for (const i of [0, 1, 2]) {
          await dates.nth(i).click();
          await expect(native).toHaveClass(/pre-project/);
          await expect(card(page)).toContainText(/Present-day map marker.*hotel had yet to open/i);
          await expect(
            card(page).getByRole('link', { name: /OpenStreetMap contributors/ }),
          ).toHaveAttribute('href', /way\/172307472/);
        }
        await dates.nth(3).click();
        await expect(native).not.toHaveClass(/pre-project/);
      }
      await hit(page, card(page).locator('.enter-engineering'));
      await expect(canvas(page)).toHaveAttribute('data-model-loaded', 'mbs', { timeout: 20000 });
      await expect(canvas(page)).toHaveAttribute('data-mbs-quality', w === 1440 ? 'full' : 'low');
      expect(modelReq.length).toBeGreaterThan(0);
      await expect(stops(page)).toHaveCount(5);
      await expect(tour(page)).toContainText(/What am I looking at\?/);
      await pins(page, modelPins(page), [1, 2, 3]);
      await dimensions(page);
      const record = w !== 320;
      if (record) await picture(page, '01-three-tower-skyline', button(page, 'Bay view'));
      await choose(page, 'Trace the roof');
      const roof = tour(page).locator('[data-mbs-roof-part]');
      await expect(roof).toHaveCount(5);
      for (let i = 1; i <= 5; i++) {
        await hit(page, tour(page).locator('[data-mbs-roof-choice="' + i + '"]'));
        await expect(roof.nth(i - 1)).toHaveAttribute('data-active', 'true');
        if (i === 2 || i === 4) {
          const located = await roof.nth(i - 1).evaluate((el) => {
            const figure = el.closest('figure')!;
            const numbers = [...figure.querySelectorAll('[data-mbs-pin]')].map((pin) =>
              pin.getAttribute('data-mbs-pin'),
            );
            const dot = figure.querySelectorAll('svg > g[aria-hidden="true"] > circle')[
              numbers.indexOf('2')
            ];
            const x = Number(dot.getAttribute('cx')),
              y = Number(dot.getAttribute('cy'));
            return (el as unknown as SVGGeometryElement).isPointInFill(new DOMPoint(x, y));
          });
          expect(
            located,
            'The #2 drawing leader must physically terminate inside the currently traced bridge',
          ).toBe(true);
        }
      }
      await validateLiveKey(page, 3, /projects|projects beyond|beyond|last tower/i);
      const southChoice = tour(page).locator('[data-mbs-roof-choice="4"]');
      await hit(page, southChoice);
      if (record) await picture(page, '02-trace-the-roof', southChoice);
      await goStop(page, 1);
      await choose(page, 'At rest');
      await compareArtwork(page, 'bearing');
      await pins(page, modelPins(page), [2, 4]);
      await roles(
        page,
        ['bearing-seat', 'bearing-upper', 'bearing-span', 'weight-arrow'],
        ['pool-seal', 'lift-section'],
      );
      if (record) await picture(page, '03-bearing-at-rest', button(page, 'At rest'));
      await choose(page, 'One tower shifts');
      await frames(page);
      if (record) await picture(page, '04-bearing-shifted', button(page, 'One tower shifts'));
      await validateLiveKey(page, 4, /weight|bridge|support/i);
      await goStop(page, 2);
      await expect(button(page, 'One tower shifts')).toHaveAttribute('aria-pressed', 'true');
      await compareArtwork(page, 'pool');
      await pins(page, modelPins(page), [5, 6]);
      await roles(
        page,
        ['pool-left', 'pool-right', 'pool-seal', 'pool-water'],
        ['bearing-span', 'weight-arrow'],
      );
      if (record)
        await picture(page, '05-submerged-seal-shifted', button(page, 'One tower shifts'));
      await choose(page, 'At rest');
      if (record) await picture(page, '06-submerged-seal-at-rest', button(page, 'At rest'));
      await validateLiveKey(page, 6, /watertight|water|shell/i);
      await goStop(page, 3);
      await choose(page, 'Lift a steel section');
      await choose(page, 'Assembled near the ground');
      await roles(page, ['lift-section'], ['workshop-fixed', 'pool-seal']);
      await pins(page, modelPins(page), [7]);
      if (record)
        await picture(page, '07-ground-assembly', button(page, 'Assembled near the ground'));
      await choose(page, 'Raised to the roof');
      if (record) await picture(page, '08-raised-steel', button(page, 'Raised to the roof'));
      await choose(page, 'Test a pool joint');
      await choose(page, 'Sample at rest');
      await roles(page, ['workshop-fixed', 'workshop-moving', 'workshop-seal'], ['lift-section']);
      await pins(page, modelPins(page), [8]);
      if (record) await picture(page, '09-workshop-test-at-rest', button(page, 'Sample at rest'));
      await choose(page, 'Move the sample');
      if (record) await picture(page, '10-workshop-sample-moved', button(page, 'Move the sample'));
      await goStop(page, 4);
      await choose(page, 'Look below the edge');
      await roles(page, ['edge-supports'], ['workshop-fixed', 'lift-section']);
      await validateLiveKey(page, 9, /settlement|level|overflow/i);
      if (gallery) {
        await goStop(page, 4);
        await expect(canvas(page)).toHaveAttribute('data-mbs-plate', 'edge');
        await roles(page, ['edge-supports']);
        await picture(page, '11-level-overflow-edge', button(page, 'Look below the edge'));
      }
      await answers(page, record);
      await captions(page);
      await hit(page, tour(page).getByRole('button', { name: /Back to Marina Bay/ }));
      await expect(card(page)).toContainText(title);
      await hit(page, card(page).getByRole('button', { name: /Back to Singapore/ }));
      await overview(page);
      await viaCatalogue(page);
      await expect(canvas(page)).toHaveAttribute('data-mbs-focus', '0');
      await goStop(page, 1);
      await expect(button(page, 'At rest')).toHaveAttribute('aria-pressed', 'true');
      await goStop(page, 0);
      await explicitOverview(page);
      expect(errors).toEqual([]);
    });
  });
}

async function evidence(p: Page, sites: RegExp[]) {
  const summary = tour(p)
    .locator('summary')
    .filter({ hasText: /source|evidence/i })
    .first();
  await expect(summary).toBeVisible();
  const details = summary.locator('..');
  if (!(await details.evaluate((el) => el.hasAttribute('open')))) await summary.click();
  const refs = await details
    .getByRole('link')
    .evaluateAll((a) => a.map((el) => (el as HTMLAnchorElement).href));
  expect(refs.length).toBeGreaterThan(0);
  for (const site of sites)
    expect(
      refs.some((ref) => site.test(ref)),
      site.toString(),
    ).toBe(true);
  for (const ref of refs) {
    expect(ref).toMatch(/^https:\/\//);
    expect(
      knownSources.has(ref.split('#')[0]),
      'Link absent from the frozen dossier/source register: ' + ref,
    ).toBe(true);
  }
  await summary.click();
}
async function era(p: Page, year: number) {
  const external = p.getByLabel('Select historical or future era');
  const embedded = tour(p).getByRole('group', { name: 'Atlas year' });
  const group = (await embedded.isVisible()) ? embedded : external;
  const indexed = group.getByRole('button').nth([1958, 1965, 2000, 2026, 2050].indexOf(year));
  await hit(p, indexed);
}
async function chronology(p: Page, hasModel: boolean) {
  for (const [year, statement] of [
    [1958, /Master Plan/],
    [1965, /1971/],
    [2000, /1994/],
  ] as const) {
    await era(p, year);
    await expect(tour(p)).toContainText(statement);
    if (year === 2000) {
      await expect(tour(p)).toContainText(/2006/);
      await expect(tour(p)).toContainText(/2010/);
    }
    await expect(drawingPins(p)).toHaveCount(0);
    if (hasModel) {
      await expect(modelPins(p)).toHaveCount(0);
      await roles(
        p,
        [],
        ['bearing-seat', 'pool-water', 'edge-supports', 'lift-section', 'workshop-seal'],
      );
    }
  }
  await era(p, 2050);
  await expect(tour(p)).toContainText(/Envisioned/i);
  await choose(p, 'Inspect the adjustable supports');
  await expect(tour(p)).toContainText(/adjustable|supports/i);
  if (hasModel) {
    await roles(p, ['edge-supports'], ['lift-section', 'bearing-span']);
    await pins(p, modelPins(p), [5, 9]);
  }
  await era(p, 2026);
  await goStop(p, 0);
}

for (const w of [320, 390]) {
  test.describe('Reading at ' + w + 'px', () => {
    test.use({
      viewport: { width: w, height: w === 320 ? 720 : 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'reduce',
    });
    test('reads two actual state drawings from the phone gateway, without loading a model', async ({
      page,
    }) => {
      const models: string[] = [];
      page.on('request', (r) => {
        if (r.url().includes('/models/')) models.push(r.url());
      });
      await page.goto('/explore');
      const opener = page.getByRole('link', {
        name: 'Read the Marina Bay Sands story',
        exact: true,
      });
      await expect(opener).toHaveAttribute('href', /\/explore\/mbs\/?$/);
      await opener.tap();
      await expect(page).toHaveURL(/\/explore\/mbs\/?$/);
      await expect(stops(page)).toHaveCount(5);
      await dimensions(page);
      await goStop(page, 1);
      await compareArtwork(page, 'bearing');
      await pins(page, drawingPins(page), [2, 4]);
      await choose(page, 'One tower shifts');
      await expect(tour(page)).toContainText(/still overlap|still bears|still support/i);
      await picture(page, '14-phone-bearing-stills', section(page).first());
      await goStop(page, 2);
      await expect(button(page, 'One tower shifts')).toHaveAttribute('aria-pressed', 'true');
      await compareArtwork(page, 'pool');
      await pins(page, drawingPins(page), [5, 6]);
      await hit(page, key(page, 6));
      await expect(key(page, 6)).toHaveAttribute('aria-pressed', 'true');
      if (w === 390) await picture(page, '15-phone-pool-stills', section(page).first());
      await evidence(page, [
        /arup|safdie|architecture-history/i,
        /natare|innovez|safdie|architecture-history/i,
      ]);
      await goStop(page, 3);
      await choose(page, 'Test a pool joint');
      await choose(page, 'Move the sample');
      await expect(tour(page)).toContainText(/Safdie/i);
      await expect(tour(page)).toContainText(/Natare/i);
      await goStop(page, 4);
      await choose(page, 'Look below the edge');
      await answers(page, false);
      await chronology(page, false);
      await expect(tour(page)).toContainText(/ticketed|ticket/i);
      await expect(tour(page)).toContainText(/guests/i);
      await expect(tour(page)).not.toContainText(privacy);
      await expect(page.locator('.world-canvas canvas')).toHaveCount(0);
      expect(models).toEqual([]);
      const out = tour(page)
        .getByRole('link', { name: /Back to Singapore/ })
        .or(tour(page).getByRole('button', { name: /Back to Singapore/ }));
      await out.tap();
      await expect(page).not.toHaveURL(/\/explore\/mbs\/?$/);
    });
  });
}

test('keyboard movement preserves focus, selects the right cross-stop key and resets both details', async ({
  page,
}) => {
  await openAtlas(page);
  await viaCatalogue(page);
  await expect(canvas(page)).toHaveAttribute('data-model-loaded', 'mbs');
  const jump = key(page, 4);
  await jump.focus();
  await jump.press('Enter');
  await expect(canvas(page)).toHaveAttribute('data-mbs-focus', '1');
  const rest = button(page, 'At rest'),
    shift = button(page, 'One tower shifts');
  await rest.focus();
  await rest.press('ArrowRight');
  await expect(shift).toBeFocused();
  await expect(shift).toHaveAttribute('aria-pressed', 'true');
  expect(await shift.evaluate((el) => el.matches(':focus-visible'))).toBe(true);
  const polite = tour(page)
    .locator('[aria-live=polite]')
    .filter({ hasText: /seat has moved|marks separate|plates still overlap/i });
  await expect(polite).toHaveCount(1);
  await shift.press('Home');
  await expect(rest).toBeFocused();
  await expect(rest).toHaveAttribute('aria-pressed', 'true');
  await rest.press('End');
  await expect(shift).toBeFocused();
  const jumpSeal = key(page, 6);
  await jumpSeal.focus();
  await jumpSeal.press('Space');
  await expect(canvas(page)).toHaveAttribute('data-mbs-focus', '2');
  await expect(button(page, 'One tower shifts')).toHaveAttribute('aria-pressed', 'true');
  await button(page, 'Reset movement').focus();
  await button(page, 'Reset movement').press('Enter');
  await expect(button(page, 'At rest')).toHaveAttribute('aria-pressed', 'true');
  await goStop(page, 1);
  await expect(button(page, 'At rest')).toHaveAttribute('aria-pressed', 'true');
  await chronology(page, true);
  await explicitOverview(page);
});

test('a failed model transfer keeps the stills, state controls and project exits available, then retries 3D', async ({
  page,
}) => {
  const attempts: string[] = [];
  let rejecting = true;
  await page.route(modelRoute, (r) => {
    attempts.push(r.request().url());
    return rejecting ? r.abort() : r.continue();
  });
  await openAtlas(page);
  await viaCatalogue(page);
  await expect.poll(() => attempts.length).toBeGreaterThan(0);
  await expect(page.getByRole('button', { name: /Retry 3D(?: model)?/i })).toBeVisible();
  await goStop(page, 1);
  await compareArtwork(page, 'bearing');
  await choose(page, 'One tower shifts');
  await goStop(page, 2);
  await compareArtwork(page, 'pool');
  await expect(button(page, 'One tower shifts')).toHaveAttribute('aria-pressed', 'true');
  await expect(tour(page).getByRole('button', { name: /Back to Marina Bay/ })).toBeVisible();
  await expect(
    page.locator('.exhibit-heading').getByRole('button', { name: /Back to Singapore/ }),
  ).toBeVisible();
  const initial = attempts.length;
  rejecting = false;
  await page.getByRole('button', { name: /Retry 3D(?: model)?/i }).click();
  await expect(canvas(page)).toHaveAttribute('data-model-loaded', 'mbs', { timeout: 20000 });
  expect(attempts.length).toBeGreaterThan(initial);
  await roles(page, ['pool-left', 'pool-seal']);
  await explicitOverview(page);
});

test('without WebGL the two-state cutaways, sources, construction and calendar stay usable', async ({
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
  await viaCatalogue(page);
  await expect(page.getByRole('heading', { name: 'The story is still here.' })).toBeVisible();
  await goStop(page, 1);
  await compareArtwork(page, 'bearing');
  await goStop(page, 2);
  await compareArtwork(page, 'pool');
  await choose(page, 'One tower shifts');
  await goStop(page, 3);
  await choose(page, 'Test a pool joint');
  await choose(page, 'Move the sample');
  await evidence(page, [/arup|architecture-history|safdie/i, /natare/i]);
  await chronology(page, false);
  await expect(page.locator('.world-canvas canvas[data-model-loaded=mbs]')).toHaveCount(0);
  await explicitOverview(page);
});

test('only public project data is delivered to the atlas and dedicated reading chapter', async ({
  page,
  request,
}) => {
  const bodies: Promise<string>[] = [];
  page.on('response', (r) => {
    const u = new URL(r.url());
    if (
      r.ok() &&
      u.pathname.startsWith('/_next/static/') &&
      r.request().resourceType() === 'script'
    )
      bodies.push(r.text());
  });
  await openAtlas(page);
  await viaCatalogue(page);
  await expect(canvas(page)).toHaveAttribute('data-model-loaded', 'mbs');
  await explicitOverview(page);
  const html = await request.get('/explore/mbs/');
  expect(html.ok()).toBe(true);
  const material = [await html.text(), ...(await Promise.all(bodies))].join('\n');
  expect(bodies.length).toBeGreaterThan(1);
  expect(material).not.toMatch(
    /baseline_model_sha256|accepted_build_commit|research_approval|approval-evidence\.md|package_sha256|agent-reviews\//,
  );
});

test('the served model spans both tower gaps and retains physical bearing and wet seal contact', async ({
  request,
}) => {
  const response = await request.get('/models/world-mbs.glb');
  expect(response.ok()).toBe(true);
  const bytes = Uint8Array.from(await response.body());
  const compressed = await request.get('/models/world-mbs.glb.pack.gz');
  expect(compressed.ok()).toBe(true);
  const delivered = Buffer.from(unpackModel(gunzipSync(await compressed.body())));
  expect(
    Buffer.from(bytes).equals(delivered),
    'The model used by the normal browser path must be byte-identical to the audited GLB',
  ).toBe(true);
  expect(bytes.length).toBeLessThanOrEqual(512 * 1024);
  const model = await new GLTFLoader().parseAsync(bytes.buffer, '');
  model.scene.updateMatrixWorld(true);
  const parts = new Map<string, Mesh>();
  model.scene.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    const role = o.userData.role;
    expect(o.userData.research_revision).toBe('mbs-r1');
    expect(o.userData.accuracy_class).toBe('schematic');
    expect(o.userData.claim_ids).toContain('mbs-drawing');
    expect(parts.has(role), role + ' appears more than once').toBe(false);
    parts.set(role, o);
  });
  expect(parts.size).toBeLessThanOrEqual(35);
  const numbers = new Set([...parts.values()].map((m) => m.userData.drawing_number));
  for (let n = 1; n <= 9; n++) expect(numbers.has(n)).toBe(true);
  const get = (id: string) => {
    const obj = parts.get(id);
    expect(obj, 'Missing geometry ' + id).toBeDefined();
    return obj!;
  };
  const original = new Map([...parts].map(([k, v]) => [k, v.position.clone()]));
  function pose(t: number) {
    for (const [id, m] of parts) {
      m.position.copy(original.get(id)!);
      const delta = m.userData.motion_delta;
      if (delta) m.position.addScaledVector(new Vector3(...(delta as [number, number, number])), t);
      if (m.morphTargetInfluences?.length) m.morphTargetInfluences[0] = t;
    }
    model.scene.updateMatrixWorld(true);
  }
  function verts(role: string) {
    const m = get(role),
      array: Vector3[] = [];
    for (let i = 0; i < m.geometry.getAttribute('position').count; i++)
      array.push(m.getVertexPosition(i, new Vector3()).applyMatrix4(m.matrixWorld));
    return array;
  }
  const bounds = (id: string) => new Box3().setFromPoints(verts(id));
  const centre = (id: string) => bounds(id).getCenter(new Vector3());
  const t = [3, 2, 1].map((i) => bounds('tower-' + i));
  expect(t[0].max.x).toBeLessThan(t[1].min.x);
  expect(t[1].max.x).toBeLessThan(t[2].min.x);
  const order = [
    'north-cantilever',
    'roof-t3',
    'north-bridge',
    'roof-t2',
    'south-bridge',
    'roof-t1',
  ];
  for (let i = 1; i < order.length; i++) {
    const before = bounds(order[i - 1]),
      after = bounds(order[i]);
    expect(
      Math.abs(before.max.x - after.min.x),
      order[i] + ' meets preceding roof portion',
    ).toBeLessThan(0.45);
    expect(before.max.y).toBeCloseTo(after.max.y, 0);
  }
  expect(bounds('north-cantilever').min.x).toBeLessThan(t[0].min.x - 1);
  const pool = bounds('sky-pool');
  for (const role of ['north-bridge', 'roof-t2', 'south-bridge']) {
    const roof = bounds(role);
    expect(Math.min(roof.max.x, pool.max.x) - Math.max(roof.min.x, pool.min.x)).toBeGreaterThan(0);
  }
  for (const m of parts.values()) {
    if (m.morphTargetInfluences?.length)
      expect(
        m.morphTargetInfluences[0],
        m.userData.role + ' must open at rest in independent glTF viewers',
      ).toBe(0);
  }
  pose(0);
  const upper = centre('bearing-upper'),
    weight = centre('weight-arrow'),
    stationary = verts('edge-supports'),
    liftGround = bounds('lift-section'),
    seatStart = centre('bearing-seat'),
    poolRightStart = centre('pool-right'),
    sealStart = verts('pool-seal');
  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    pose(t);
    expect(centre('bearing-upper').distanceTo(upper)).toBeLessThan(0.0005);
    expect(centre('weight-arrow').distanceTo(weight)).toBeLessThan(0.0005);
    expect(centre('bearing-seat').x - seatStart.x).toBeCloseTo(4 * t, 3);
    const fixed = bounds('bearing-upper'),
      seat = bounds('bearing-seat');
    expect(seat.max.y).toBeCloseTo(fixed.min.y, 4);
    const frontMark = (id: string) => {
      const vertices = verts(id),
        front = Math.max(...vertices.map((v) => v.z));
      return new Box3()
        .setFromPoints(vertices.filter((v) => Math.abs(v.z - front) < 0.0008))
        .getCenter(new Vector3()).x;
    };
    expect(frontMark('bearing-seat') - frontMark('bearing-upper')).toBeCloseTo(4 * t, 3);
    const ceiling = new Box3().setFromPoints(
      verts('bearing-upper').filter((v) => Math.abs(v.y - fixed.min.y) < 0.001),
    );
    const top = new Box3().setFromPoints(
      verts('bearing-seat').filter((v) => Math.abs(v.y - seat.max.y) < 0.001),
    );
    for (const axis of ['x', 'z'] as const)
      expect(
        Math.min(ceiling.max[axis], top.max[axis]) - Math.max(ceiling.min[axis], top.min[axis]),
        'Bearing retains support at pose ' + t,
      ).toBeGreaterThan(0.4);
    const arrowVertices = verts('weight-arrow');
    const tipY = Math.min(...arrowVertices.map((v) => v.y));
    const arrowTip = new Box3()
      .setFromPoints(arrowVertices.filter((v) => Math.abs(v.y - tipY) < 0.001))
      .getCenter(new Vector3());
    expect(tipY).toBeGreaterThan(bounds('bearing-span').max.y);
    for (const axis of ['x', 'z'] as const) {
      expect(arrowTip[axis]).toBeGreaterThan(Math.max(ceiling.min[axis], top.min[axis]));
      expect(arrowTip[axis]).toBeLessThan(Math.min(ceiling.max[axis], top.max[axis]));
    }
    expect(centre('pool-right').x - poolRightStart.x).toBeCloseTo(3 * t, 3);
    for (const [left, right, seal, wet] of [
      ['pool-left', 'pool-right', 'pool-seal', 'pool-water'],
      ['workshop-fixed', 'workshop-moving', 'workshop-seal', 'workshop-water'],
    ]) {
      const fixedShell = bounds(left),
        movingShell = bounds(right),
        connection = bounds(seal),
        water = bounds(wet);
      expect(connection.min.x).toBeLessThanOrEqual(fixedShell.max.x + 0.03);
      expect(connection.max.x).toBeGreaterThanOrEqual(movingShell.min.x - 0.03);
      expect(water.min.x).toBeLessThan(connection.min.x);
      expect(water.max.x).toBeGreaterThan(connection.max.x);
      // The rear wall's upstand legitimately rises above the water. Its submerged
      // floor strip must meet both ends along the full depth of the wet floor.
      const front = verts(seal).filter((v) => v.z > 0);
      expect(water.max.y).toBeGreaterThan(Math.max(...front.map((v) => v.y)));
      for (const [shell, edge] of [
        [left, fixedShell.max.x],
        [right, movingShell.min.x],
      ] as const) {
        const atEdge = (v: Vector3) => Math.abs(v.x - edge) < 0.002;
        const submergedSeam = front.filter(atEdge);
        const shellFloor = verts(shell).filter((v) => v.z > 0 && atEdge(v));
        expect(submergedSeam.length).toBeGreaterThan(1);
        expect(shellFloor.length).toBeGreaterThan(1);
        expect(Math.max(...submergedSeam.map((v) => v.y))).toBeCloseTo(
          Math.max(...shellFloor.map((v) => v.y)),
          3,
        );
      }
      const m = get(wet),
        meshVerts = verts(wet),
        top = water.max.y;
      // Test the triangle mesh rather than its bounds. Each sample through the shell gap
      // must lie in a horizontal top triangle. A break in the water cannot pass via a wide box.
      const z =
        (Math.max(water.min.z, connection.min.z) + Math.min(water.max.z, connection.max.z)) / 2;
      const idx = m.geometry.index,
        n = idx?.count ?? meshVerts.length,
        faces = [];
      for (let i = 0; i < n; i += 3) {
        const triangle = [0, 1, 2].map((j) => meshVerts[idx ? idx.getX(i + j) : i + j]);
        if (triangle.every((v) => Math.abs(v.y - top) < 0.002)) faces.push(triangle);
      }
      const cross = (a: Vector3, b: Vector3, x: number, z: number) =>
        (b.x - a.x) * (z - a.z) - (b.z - a.z) * (x - a.x);
      for (let j = 1; j <= 9; j++) {
        const x = fixedShell.max.x + ((movingShell.min.x - fixedShell.max.x) * j) / 10;
        expect(
          faces.some(([a, b, c]) => {
            const signs = [cross(a, b, x, z), cross(b, c, x, z), cross(c, a, x, z)];
            return (
              Math.abs(cross(a, b, c.x, c.z)) > 1e-5 &&
              (Math.min(...signs) >= -0.001 || Math.max(...signs) <= 0.001)
            );
          }),
          wet + ' has no continuous water top at ' + [t, x, z].join(', '),
        ).toBe(true);
      }
    }
    const cables = bounds('lift-lines'),
      truss = bounds('lift-section'),
      gantry = bounds('lift-gantry');
    expect(cables.min.y).toBeCloseTo(truss.max.y, 2);
    expect(cables.max.y).toBeGreaterThanOrEqual(gantry.min.y);
    expect(cables.max.y).toBeLessThanOrEqual(gantry.max.y);
    const still = verts('edge-supports');
    expect(still.every((v, i) => v.distanceTo(stationary[i]) < 0.0005)).toBe(true);
  }
  const deltas = verts('pool-seal').map((v, i) => v.distanceTo(sealStart[i]));
  expect(Math.min(...deltas)).toBeLessThan(0.005);
  expect(Math.max(...deltas)).toBeGreaterThan(2.5);
  expect(
    new Set(deltas.map((v) => Math.round(v * 10))).size,
    'Seal deforms between fixed and movable ends',
  ).toBeGreaterThan(2);
  // Locate the actual front top-plate centres, then intersect the feet, caps and soffit
  // at each one. The resting lengths must differ while all the top contacts stay level.
  const support = get('edge-supports'),
    shell = get('edge-shell');
  for (const mesh of [support, shell]) {
    const material = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    material.forEach((m) => {
      m.side = DoubleSide;
    });
  }
  const ext = bounds('edge-supports'),
    vertices = verts('edge-supports'),
    caps = vertices.filter((v) => Math.abs(v.y - ext.max.y) < 0.001 && v.z > 0),
    plateEnds = [...new Set(caps.map((v) => +v.x.toFixed(3)))].sort((a, b) => a - b),
    capZ = new Box3().setFromPoints(caps).getCenter(new Vector3()).z,
    footLevels = [];
  expect(plateEnds.length).toBeGreaterThanOrEqual(4);
  for (let i = 0; i < plateEnds.length; i += 2) {
    const x = (plateEnds[i] + plateEnds[i + 1]) / 2;
    const roofContact = new Raycaster(
      new Vector3(x, ext.max.y - 0.02, capZ),
      new Vector3(0, 1, 0),
    ).intersectObject(shell, false)[0];
    expect(roofContact?.point.y, 'Each adjustable post reaches the shell above').toBeCloseTo(
      ext.max.y,
      3,
    );
    const footing = new Raycaster(
      new Vector3(x, ext.min.y + 0.015, capZ),
      new Vector3(0, 1, 0),
    ).intersectObject(support, false)[0];
    expect(footing).toBeDefined();
    footLevels.push(footing.point.y);
  }
  expect(
    Math.max(...footLevels) - Math.min(...footLevels),
    'Different stationary screw extensions compensate for the incline',
  ).toBeGreaterThan(0.3);
  const gantryBase = bounds('lift-gantry').min.y,
    gantryFeet = verts('lift-gantry').filter((v) => Math.abs(v.y - gantryBase) < 0.001);
  const footEnds = [...new Set(gantryFeet.map((v) => +v.x.toFixed(3)))].sort((a, b) => a - b);
  expect(footEnds).toHaveLength(4);
  for (const [i, expectedX, roof] of [
    [0, 5.65, 'roof-t2'],
    [2, 13.85, 'roof-t1'],
  ] as const) {
    const x = (footEnds[i] + footEnds[i + 1]) / 2;
    expect(x).toBeCloseTo(expectedX, 2);
    const roofMesh = get(roof);
    const mats = Array.isArray(roofMesh.material) ? roofMesh.material : [roofMesh.material];
    mats.forEach((m) => {
      m.side = DoubleSide;
    });
    for (const z of [-1.72, 1.72]) {
      const surface = new Raycaster(
        new Vector3(x, gantryBase + 0.08, z),
        new Vector3(0, -1, 0),
      ).intersectObject(roofMesh, false)[0];
      expect(surface?.point.y, roof + ' must physically meet the gantry foot').toBeCloseTo(
        gantryBase,
        2,
      );
    }
  }
  const liftRoof = bounds('lift-section'),
    slot = bounds('south-bridge');
  expect(liftRoof.min.y - liftGround.min.y).toBeGreaterThan(15);
  expect(liftGround.max.y).toBeLessThan(t[1].min.y + 7);
  expect(Math.abs(liftRoof.min.x - slot.min.x)).toBeLessThan(0.6);
  expect(Math.abs(liftRoof.max.x - slot.max.x)).toBeLessThan(0.6);
  expect(Math.abs(liftRoof.min.y - slot.min.y)).toBeLessThan(0.6);
});

test('real rendered parts translate and deform at separate scales while the comparison camera stays fixed', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openAtlas(page);
  await viaCatalogue(page);
  await expect(canvas(page)).toHaveAttribute('data-model-loaded', 'mbs');
  const fromCanvas = async (field: string) =>
    JSON.parse((await canvas(page).getAttribute('data-mbs-' + field))!) as Record<string, number[]>;
  const anchor = async (n: number) => (await fromCanvas('anchors'))[n];
  const pose = async (name: string) => (await fromCanvas('pose'))[name];
  await goStop(page, 1);
  await choose(page, 'At rest');
  await frames(page);
  const bearingCamera = await canvas(page).getAttribute('data-camera'),
    bearingAnchor = await anchor(4);
  expect(await pose('bearing-seat')).toEqual([0, 0, 0]);
  await choose(page, 'One tower shifts');
  await frames(page);
  expect(await pose('bearing-seat')).toEqual([4, 0, 0]);
  expect((await anchor(4))[0] - bearingAnchor[0]).toBeCloseTo(2, 2);
  expect(await canvas(page).getAttribute('data-camera')).toEqual(bearingCamera);
  await goStop(page, 2);
  await frames(page);
  const poolCamera = await canvas(page).getAttribute('data-camera'),
    wetAnchor = await anchor(6),
    shellAnchor = await anchor(5);
  expect(await pose('pool-right')).toEqual([3, 0, 0]);
  expect(await pose('pool-seal')).toEqual([1]);
  expect(await pose('pool-water')).toEqual([1]);
  await choose(page, 'At rest');
  await frames(page);
  expect(await pose('pool-right')).toEqual([0, 0, 0]);
  expect(await pose('pool-seal')).toEqual([0]);
  expect(await pose('pool-water')).toEqual([0]);
  expect(wetAnchor[0] - (await anchor(6))[0]).toBeCloseTo(1.5, 2);
  expect(shellAnchor[0] - (await anchor(5))[0]).toBeCloseTo(3, 2);
  expect(await canvas(page).getAttribute('data-camera')).toEqual(poolCamera);
  await goStop(page, 3);
  await choose(page, 'Assembled near the ground');
  await frames(page);
  const lift = await anchor(7);
  await choose(page, 'Raised to the roof');
  await frames(page);
  expect(await pose('lift-section')).toEqual([0, 29.62, 0]);
  expect(await pose('lift-lines')).toEqual([1]);
  expect((await anchor(7))[1] - lift[1]).toBeCloseTo(29.62, 2);
  await choose(page, 'Test a pool joint');
  await choose(page, 'Move the sample');
  await frames(page);
  expect(await pose('workshop-moving')).toEqual([1.65, 0, 0]);
  expect(await pose('workshop-seal')).toEqual([1]);
  expect(await pose('workshop-water')).toEqual([1]);
  await goStop(page, 4);
  await choose(page, 'Look below the edge');
  await frames(page);
  const stationary = await anchor(9);
  await choose(page, 'Reset movement');
  await frames(page);
  expect(await anchor(9)).toEqual(stationary);
  const question = tour(page).getByRole('group', { name: questionnaire[0].question });
  await question.getByRole('button', { name: questionnaire[0].wrong }).click();
  await expect(question.locator('[data-correct]')).toHaveAttribute('data-correct', 'false');
  await expect(canvas(page)).toHaveAttribute('data-mbs-plate', 'pool');
  await question.getByRole('button', { name: questionnaire[0].right }).click();
  await expect(question.locator('[data-correct]')).toHaveAttribute('data-correct', 'true');
  await expect(canvas(page)).toHaveAttribute('data-mbs-plate', 'bearing');
  await button(page, 'Return to the skyline').click();
  await expect(canvas(page)).toHaveAttribute('data-mbs-plate', 'skyline');
  await explicitOverview(page);
});

test('ordinary motion interpolates the actual bearing and seal and can be reversed without a jump', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openAtlas(page);
  await viaCatalogue(page);
  await expect(canvas(page)).toHaveAttribute('data-model-loaded', 'mbs');
  await goStop(page, 1);
  for (const [index, role] of [
    [1, 'bearing-seat'],
    [2, 'pool-seal'],
  ] as const) {
    await goStop(page, index);
    await choose(page, 'At rest');
    await expect(canvas(page)).toHaveAttribute('data-mbs-fraction', '0.000');
    const grid = await canvas(page).evaluateHandle((el) => {
      const log: { fraction: number; pose: number[] }[] = [];
      const observer = new MutationObserver(() => {
        const fraction = +(el.getAttribute('data-mbs-fraction') ?? '-1');
        const poses = JSON.parse(el.getAttribute('data-mbs-pose') ?? '{}');
        log.push({ fraction, pose: poses['bearing-seat'] ?? poses['pool-seal'] ?? [] });
      });
      observer.observe(el, { attributes: true, attributeFilter: ['data-mbs-fraction'] });
      return { log, observer };
    });
    await choose(page, 'One tower shifts');
    // Require an actual intermediate pose before measuring the end; a first-frame
    // flash to 1.000 must not masquerade as a completed motion.
    await page.waitForFunction(() => {
      const n = Number(
        document.querySelector('.world-canvas canvas')?.getAttribute('data-mbs-fraction'),
      );
      return n > 0.03 && n < 0.97;
    });
    await expect(canvas(page)).toHaveAttribute('data-mbs-fraction', '1.000');
    const forward = await grid.evaluate(({ log }) => log.map((v) => v.fraction));
    expect(
      forward.every((fraction, i) => i === 0 || fraction >= forward[i - 1] - 0.002),
      role + ' jumps back during the forward movement',
    ).toBe(true);
    await choose(page, 'Reset movement');
    await page.waitForFunction(() => {
      const n = Number(
        document.querySelector('.world-canvas canvas')?.getAttribute('data-mbs-fraction'),
      );
      return n > 0.4 && n < 0.85;
    });
    await choose(page, 'One tower shifts');
    await expect(canvas(page)).toHaveAttribute('data-mbs-fraction', '1.000');
    await choose(page, 'Reset movement');
    await expect(canvas(page)).toHaveAttribute('data-mbs-fraction', '0.000');
    const log = await grid.evaluate(({ log, observer }) => {
      observer.disconnect();
      return log;
    });
    const mid = log.filter((v) => v.fraction > 0.03 && v.fraction < 0.97);
    expect(mid.length, role + ' presents real intermediate frames').toBeGreaterThan(3);
    expect(new Set(mid.map((v) => v.pose[0].toFixed(2))).size).toBeGreaterThan(3);
    await grid.dispose();
  }
  await explicitOverview(page);
});

test('the district entry and illustrated chapter remain available while the live map tiles fail', async ({
  page,
}) => {
  let blocked = 0;
  await page.route('https://www.onemap.gov.sg/maps/tiles/**', (r) => {
    blocked++;
    return r.abort();
  });
  await openAtlas(page);
  await openMap(page);
  await expect.poll(() => blocked).toBeGreaterThan(0);
  await expect(page.getByText('The live map is unavailable.', { exact: true })).toBeVisible({
    timeout: 22000,
  });
  await expect(card(page)).toContainText(/Tower 2/);
  await card(page).getByRole('link', { name: 'Read the illustrated story' }).click();
  await expect(page).toHaveURL(/\/explore\/mbs\/?$/);
  await goStop(page, 2);
  await compareArtwork(page, 'pool');
  await page.unroute('https://www.onemap.gov.sg/maps/tiles/**');
  await tour(page).getByRole('button', { name: 'Back to Marina Bay' }).click();
  await expect(card(page)).toContainText(title);
  await card(page)
    .getByRole('button', { name: /Back to Singapore/ })
    .click();
  await overview(page);
});
