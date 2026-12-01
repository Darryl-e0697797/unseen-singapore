import { chromium } from '@playwright/test';
import { gzipSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { arch, cpus } from 'node:os';
const base = process.env.UNSEEN_REVIEW_URL ?? 'http://127.0.0.1:3016';
const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  reducedMotion: 'reduce',
});
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await cdp.send('Network.enable');
await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
await cdp.send('Network.emulateNetworkConditions', {
  offline: false,
  latency: 150,
  downloadThroughput: 1600000 / 8,
  uploadThroughput: 750000 / 8,
});
const scripts = new Map(),
  pending = [],
  errors = [];
let readingPhase = true;
page.on('pageerror', (e) => errors.push(e.message));
page.on('response', (response) => {
  if (!/\.m?js(?:$|\?)/.test(response.url())) return;
  const reading = readingPhase;
  pending.push(
    response
      .body()
      .then((b) => scripts.set(response.url(), { reading, length: gzipSync(b).length }))
      .catch(() => {}),
  );
});
try {
  await page.goto(base + '/explore', { waitUntil: 'commit' });
  await page.getByRole('heading', { name: 'Singapore. Look closer.' }).waitFor({ timeout: 60000 });
  const usefulTextMs = await page.evaluate(() => Math.round(performance.now()));
  await page.locator('main[data-interactive=true]').waitFor();
  const controlsReadyMs = await page.evaluate(() => Math.round(performance.now()));
  const before = await page.evaluate(
    () =>
      performance.getEntriesByType('resource').filter((r) => r.name.includes('world-caverns.glb'))
        .length,
  );
  if (before) throw Error('Cavern GLB fetched before entry');
  readingPhase = false;
  const list = page.locator('.surface-projects>button').filter({ hasText: 'Jurong Rock Caverns' });
  await list.click();
  const start = performance.now();
  await page.locator('.enter-engineering').click();
  const canvas = page.locator('.world-canvas canvas');
  await page.waitForFunction(
    () => document.querySelector('.world-canvas canvas')?.dataset.modelLoaded === 'caverns',
  );
  const modelReadyMs = Math.round(performance.now() - start);
  const tour = page.getByRole('region', { name: 'Jurong Rock Caverns guided tour' });
  const values = [];
  for (const low of [false, true]) {
    await tour.getByRole('checkbox', { name: 'Low graphics' }).setChecked(low);
    for (const [index, variant] of [
      [0, 'operating'],
      [0, 'surface'],
      [1, 'sample'],
      [2, 'excavation'],
      [3, 'support'],
      [3, 'groundwater'],
      [4, 'handover'],
      [5, 'material'],
      [6, 'teach-back'],
    ]) {
      await tour.locator('.cavern-stops button').nth(index).click();
      if (variant === 'surface')
        await tour.getByRole('button', { name: 'Surface storage', exact: true }).click();
      if (variant === 'sample')
        await tour.getByRole('button', { name: 'Match a bed to the face' }).click();
      if (variant === 'excavation')
        await tour
          .getByRole('group', { name: 'Cavern construction sequence' })
          .getByRole('button')
          .nth(2)
          .click();
      if (variant === 'groundwater')
        await tour.getByRole('button', { name: 'Groundwater', exact: true }).click();
      await page.waitForFunction(
        ([i, l]) => {
          const d = document.querySelector('.world-canvas canvas')?.dataset;
          return Number(d?.cavernsFocus) === i && d?.cavernsQuality === (l ? 'low' : 'full');
        },
        [index, low],
      );
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
          ),
      );
      const record = await canvas.evaluate((e) => ({
        calls: Number(e.dataset.renderCalls),
        triangles: Number(e.dataset.triangles),
      }));
      if (!record.calls || !record.triangles) throw Error('Missing renderer counters');
      values.push({ quality: low ? 'low' : 'full', view: variant, ...record });
    }
  }
  await tour.locator('.cavern-stops button').first().click();
  const box = await canvas.boundingBox();
  const orbit = [];
  for (const low of [false, true]) {
    await tour.getByRole('checkbox', { name: 'Low graphics' }).setChecked(low);
    const x = box.x + box.width * 0.35,
      y = box.y + box.height * 0.56;
    await page.mouse.move(x, y);
    await page.mouse.down();
    const sampled = page.evaluate(
      () =>
        new Promise((resolve) => {
          const times = [];
          const end = performance.now() + 650;
          let prev;
          function frame(t) {
            if (prev !== undefined) times.push(t - prev);
            prev = t;
            if (t < end) requestAnimationFrame(frame);
            else resolve(times);
          }
          requestAnimationFrame(frame);
        }),
    );
    for (let j = 1; j <= 38; j++) {
      await page.mouse.move(x + 2.5 * j, y + 12 * Math.sin(j / 10));
      await page.waitForTimeout(12);
    }
    await page.mouse.up();
    const times = (await sampled).sort((a, b) => a - b);
    orbit.push({
      quality: low ? 'low' : 'full',
      samples: times.length,
      medianBrowserIntervalMs: times[Math.floor(times.length * 0.5)],
      p95BrowserIntervalMs: times[Math.floor(times.length * 0.95)],
    });
  }
  await Promise.all(pending);
  const total = (rows) => rows.reduce((sum, r) => sum + r.length, 0);
  const rows = [...scripts.values()];
  const peaks = (quality) => ({
    calls: Math.max(...values.filter((r) => r.quality === quality).map((r) => r.calls)),
    triangles: Math.max(...values.filter((r) => r.quality === quality).map((r) => r.triangles)),
  });
  const result = {
    machine: cpus()[0].model + ' / ' + arch(),
    browser: browser.version(),
    conditions:
      'One cold desktop Chromium CDP sample on localhost. Cache disabled, 1.6 Mbps down, 750 Kbps up, 150 ms latency. Dedicated-worker throttling not independently verified. JS bytes recompressed with gzip. Pre-entry script bytes include the map.',
    viewport: '1440 × 1000',
    usefulTextMs,
    controlsReadyMs,
    modelReadyMs,
    modelRequestsBeforeEntry: before,
    preEntryJsGzipBytes: total(rows.filter((r) => r.reading)),
    requestedJsGzipBytes: total(rows),
    highPeaks: peaks('full'),
    lowPeaks: peaks('low'),
    variants: values,
    orbit,
    errors,
    unmeasured: [
      'Physical phone',
      'Ordinary integrated-GPU laptop',
      'Active GPU memory',
      'Isolated text-only critical JS',
    ],
  };
  await page
    .getByRole('button', { name: /Back to Singapore/ })
    .last()
    .click();
  await page.getByRole('heading', { name: 'Singapore. Look closer.' }).waitFor();
  mkdirSync('docs/qa/caverns', { recursive: true });
  writeFileSync('docs/qa/caverns/performance.json', JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify({ ...result, variants: values.length }, null, 2));
} finally {
  await browser.close();
}
