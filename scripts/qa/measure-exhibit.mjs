import { chromium } from '@playwright/test';
import { gzipSync } from 'node:zlib';
import { writeFileSync, mkdirSync, statSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { arch, cpus } from 'node:os';
async function throttle(context, page) {
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: 1600000 / 8,
    uploadThroughput: 750000 / 8,
  });
}

function collectScripts(page, phase) {
  const scripts = new Map();
  const pending = [];
  page.on('response', (response) => {
    if (!/\.m?js(?:$|\?)/.test(response.url()) || response.status() >= 400) return;
    const reading = phase();
    pending.push(
      response
        .body()
        .then((body) => scripts.set(response.url(), { reading, length: gzipSync(body).length })),
    );
  });
  return async () => {
    await Promise.all(pending);
    return [...scripts.values()];
  };
}

async function measureReadingGateway(browser, base) {
  const phone = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  try {
    const reading = await phone.newPage();
    await throttle(phone, reading);
    const scripts = collectScripts(reading, () => true);
    await reading.goto(base + '/explore', { waitUntil: 'commit' });
    await reading.locator('.gateway-intro').waitFor();
    const usefulTextMs = await reading.evaluate(() => Math.round(performance.now()));
    await reading.waitForLoadState('networkidle');
    const fetchedModels = await reading.evaluate(
      () =>
        performance.getEntriesByType('resource').filter((r) => r.name.includes('/models/')).length,
    );
    if (fetchedModels) throw Error('Gateway fetched a model before launch');
    const rows = await scripts();
    return {
      viewport: '390 × 844, emulated touch',
      usefulTextMs,
      scripts: rows.length,
      requestedJsGzipBytes: rows.reduce((sum, row) => sum + row.length, 0),
      fetchedModels,
    };
  } finally {
    await phone.close();
  }
}

// Runs inside the browser. A timed window reproduces the regular cold test. A pointer window
// spans only the delivered drag, allowing input cadence to be distinguished from renderer cadence.
export function sampleActiveFrames({ duration, measureDraws, recordPointer = false }) {
  const canvas = document.querySelector('.world-canvas canvas');
  const frames = [],
    deliveries = [],
    submissions = new Map(),
    restore = [];
  let coalescedPointerSamples = 0;
  if (measureDraws) {
    const gl = canvas.getContext('webgl2');
    if (!gl) throw Error('Cannot observe WebGL2 submissions');
    for (const name of [
      'drawArrays',
      'drawElements',
      'drawRangeElements',
      'drawArraysInstanced',
      'drawElementsInstanced',
    ]) {
      const original = gl[name];
      if (typeof original !== 'function') continue;
      gl[name] = function (...args) {
        const t = document.timeline.currentTime;
        if (t !== null) submissions.set(t, (submissions.get(t) ?? 0) + 1);
        return original.apply(this, args);
      };
      restore.push(() => {
        gl[name] = original;
      });
    }
  }
  return new Promise((resolve) => {
    const onMove = (event) => {
      if (!event.isTrusted || !(event.buttons & 1) || event.target !== canvas) return;
      deliveries.push(performance.now());
      coalescedPointerSamples += event.getCoalescedEvents?.().length || 1;
    };
    let raf;
    function finish() {
      cancelAnimationFrame(raf);
      clearTimeout(timeout);
      for (const revert of restore) revert();
      canvas.removeEventListener('pointermove', onMove, true);
      window.removeEventListener('pointerup', finish, true);
      delete canvas.dataset.qaActiveDrag;
      const underInput = (t) =>
        !recordPointer || (t >= deliveries[0] && t <= deliveries[deliveries.length - 1]);
      const ticks = frames.filter(underInput);
      resolve({
        intervals: ticks.slice(1).map((t, i) => t - ticks[i]),
        submissions: [...submissions].filter(([t]) => underInput(t)),
        deliveries,
        coalescedPointerSamples,
      });
    }
    const end = performance.now() + duration;
    function frame(t) {
      frames.push(t);
      if (recordPointer || t < end) raf = requestAnimationFrame(frame);
      else finish();
    }
    const timeout = setTimeout(finish, duration + 3000);
    if (recordPointer) {
      canvas.addEventListener('pointermove', onMove, true);
      window.addEventListener('pointerup', finish, { capture: true, once: true });
      canvas.dataset.qaActiveDrag = 'true';
    }
    raf = requestAnimationFrame(frame);
  });
}

export function quantile(values, p) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length * p)];
}
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');

export async function measureExhibit({
  project,
  title,
  variants,
  prepareView,
  measureRenderSubmissions = false,
}) {
  const modelFilename = 'world-' + project + '.glb';
  const modelPath = 'apps/web/public/models/' + modelFilename;
  const outputDir = 'docs/qa/' + project;
  const stops = '.' + project + '-stops button';
  const base = process.env.UNSEEN_REVIEW_URL ?? 'http://127.0.0.1:3016';
  const browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await throttle(context, page);
  let readingPhase = true;
  const collectedScripts = collectScripts(page, () => readingPhase);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    const modelUrls = [];
    const modelBodies = [];
    if (measureRenderSubmissions) {
      page.on('request', (r) => {
        if (r.url().includes(modelFilename)) modelUrls.push(r.url());
      });
      page.on('response', (r) => {
        if (r.url().includes(modelFilename) && r.status() === 200) {
          modelBodies.push(
            r.body().then((bytes) => ({ url: r.url(), bytes: bytes.length, sha256: hash(bytes) })),
          );
        }
      });
    }
    await page.goto(base + '/explore', { waitUntil: 'commit' });
    let desktopReadingGatewayMs;
    if (measureRenderSubmissions) {
      await page.locator('.gateway-intro').waitFor({ state: 'visible' });
      desktopReadingGatewayMs = await page.evaluate(() => Math.round(performance.now()));
    }
    await page
      .getByRole('heading', { name: 'Singapore. Look closer.' })
      .waitFor({ timeout: 60000 });
    const usefulTextMs = await page.evaluate(() => Math.round(performance.now()));
    await page.locator('main[data-interactive=true]').waitFor();
    const controlsReadyMs = await page.evaluate(() => Math.round(performance.now()));
    const before = await page.evaluate(
      (name) =>
        performance.getEntriesByType('resource').filter((r) => r.name.includes(name)).length,
      modelFilename,
    );
    if (before) throw Error(title + ' model fetched before entry');
    readingPhase = false;
    const list = page.locator('.surface-projects>button').filter({ hasText: title });
    await list.click();
    if (modelUrls.length) throw Error(title + ' model fetched during map selection');
    const start = performance.now();
    await page.locator('.enter-engineering').click();
    const canvas = page.locator('.world-canvas canvas');
    await page.waitForFunction(
      (id) => document.querySelector('.world-canvas canvas')?.dataset.modelLoaded === id,
      project,
    );
    const modelReadyMs = Math.round(performance.now() - start);
    const tour = page.getByRole('region', { name: title + ' guided tour' });
    const values = [];
    for (const low of [false, true]) {
      await tour.getByRole('checkbox', { name: 'Low graphics' }).setChecked(low);
      const choose = (name) => tour.getByRole('button', { name, exact: true }).click();
      for (const [index, variant, actions] of variants) {
        await tour.locator(stops).nth(index).click();
        if (prepareView) await prepareView(tour, variant);
        for (const name of actions) await choose(name);
        await page.waitForFunction(
          ([i, l, id]) => {
            const d = document.querySelector('.world-canvas canvas')?.dataset;
            return Number(d?.[id + 'Focus']) === i && d?.[id + 'Quality'] === (l ? 'low' : 'full');
          },
          [index, low, project],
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
    await tour.locator(stops).first().click();
    const box = await canvas.boundingBox();
    const orbit = [];
    for (const low of [false, true]) {
      await tour.getByRole('checkbox', { name: 'Low graphics' }).setChecked(low);
      const x = box.x + box.width * 0.35,
        y = box.y + box.height * 0.56;
      await page.mouse.move(x, y);
      await page.mouse.down();
      const quality = low ? 'low' : 'full';
      await page.waitForFunction(
        ([id, q]) => document.querySelector('.world-canvas canvas')?.dataset[id + 'Quality'] === q,
        [project, quality],
      );
      const sampled = page.evaluate(sampleActiveFrames, {
        duration: 650,
        measureDraws: measureRenderSubmissions,
      });
      for (let j = 1; j <= 38; j++) {
        await page.mouse.move(x + 2.5 * j, y + 12 * Math.sin(j / 10));
        await page.waitForTimeout(12);
      }
      await page.mouse.up();
      const { intervals, submissions } = await sampled;
      const sample = {
        quality,
        samples: intervals.length,
        medianBrowserIntervalMs: quantile(intervals, 0.5),
        p95BrowserIntervalMs: quantile(intervals, 0.95),
      };
      if (measureRenderSubmissions) {
        const drawIntervals = submissions.slice(1).map(([time], i) => time - submissions[i][0]);
        if (!drawIntervals.length)
          throw Error('No successive WebGL submissions observed during orbit');
        sample.webglDrawFrames = submissions.length;
        sample.webglDrawCalls = submissions.reduce((sum, [, calls]) => sum + calls, 0);
        sample.medianSubmissionIntervalMs = quantile(drawIntervals, 0.5);
        sample.p95SubmissionIntervalMs = quantile(drawIntervals, 0.95);
      }
      orbit.push(sample);
    }
    const total = (rows) => rows.reduce((sum, r) => sum + r.length, 0);
    const rows = await collectedScripts();
    const peaks = (quality) => ({
      calls: Math.max(...values.filter((r) => r.quality === quality).map((r) => r.calls)),
      triangles: Math.max(...values.filter((r) => r.quality === quality).map((r) => r.triangles)),
    });
    const result = {
      modelBytes: statSync(modelPath).size,
      packedModelBytes: statSync(modelPath + '.pack.gz').size,
      modelSha256: createHash('sha256').update(readFileSync(modelPath)).digest('hex'),
      buildId: readFileSync('apps/web/.next/BUILD_ID', 'utf8').trim(),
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
        'Minimum critical JS subset of the desktop atlas',
      ],
    };
    if (measureRenderSubmissions) {
      const downloads = await Promise.all(modelBodies);
      if (!downloads.length) throw Error('No completed project asset request');
      for (const asset of downloads) {
        const disk = asset.url.includes('.pack.gz') ? modelPath + '.pack.gz' : modelPath;
        if (asset.sha256 !== hash(readFileSync(disk)))
          throw Error('Served model differs from the local build');
      }
      result.desktopReadingGatewayMs = desktopReadingGatewayMs;
      result.firstContentfulPaintMs = await page.evaluate(() =>
        Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0),
      );
      result.modelDownloads = downloads.map((a) => ({
        path: new URL(a.url).pathname,
        bytes: a.bytes,
        sha256: a.sha256,
      }));
      result.graphicsRenderer = await canvas.evaluate((el) => {
        const gl = el.getContext('webgl2');
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      });
      result.measurementNotes = {
        desktopReadingGatewayMs:
          'First visible server-rendered introduction, timed from navigation.',
        usefulTextMs: 'First visible hydrated atlas overview heading, timed from navigation.',
        controlsReadyMs: 'Atlas reports interactive controls, timed from navigation.',
        modelReadyMs: 'Entry click until the GLB is attached to the teaching scene.',
        requestedJsGzipBytes:
          'All observed page JS responses, counted once per URL and recompressed with gzip, including the reading gateway, map and exhibit. Worker sources are outside this page-response measure.',
        variants:
          'Post-render Three.js gl.info.render counts for the drawn frame, including labels and plinth. Geometry totals in a GLB are a separate measure.',
        orbit:
          '650 ms active drag sample per quality. Browser intervals are requestAnimationFrame ticks. Submission intervals are the browser frames in which actual WebGL2 drawing calls were issued to the exhibit canvas. GPU presentation time is unmeasured.',
      };
    }
    await page
      .locator('.exhibit-heading')
      .getByRole('button', { name: /Back to Singapore/ })
      .click();
    await page.getByRole('heading', { name: 'Singapore. Look closer.' }).waitFor();
    result.mobileReadingGateway = await measureReadingGateway(browser, base);
    mkdirSync(outputDir, { recursive: true });
    writeFileSync(outputDir + '/performance.json', JSON.stringify(result, null, 2) + '\n');
    console.log(JSON.stringify({ ...result, variants: values.length }, null, 2));
  } finally {
    await browser.close();
  }
}
