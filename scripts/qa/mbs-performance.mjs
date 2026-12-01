// Run at the repository root against the currently served production build.
import { chromium } from '@playwright/test';
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';
import { gzipSync } from 'node:zlib';
import { measureExhibit, quantile, sampleActiveFrames } from './measure-exhibit.mjs';

const project = 'mbs';
const title = 'Marina Bay Sands';
const base = process.env.UNSEEN_REVIEW_URL ?? 'http://127.0.0.1:3028';
const reportPath = 'docs/qa/mbs/performance.json';
const variants = [
  [0, 'Bay skyline', ['Bay view']],
  ...Array.from({ length: 5 }, (_, i) => [0, 'Roof portion ' + (i + 1), []]),
  [1, 'Bridge bearing at rest', ['At rest']],
  [1, 'Bridge bearing shifted', ['One tower shifts']],
  [2, 'Pool joint at rest', ['At rest']],
  [2, 'Pool joint shifted', ['One tower shifts']],
  [3, 'Steel section on the ground', ['Lift a steel section', 'Assembled near the ground']],
  [3, 'Steel section aloft', ['Lift a steel section', 'Raised to the roof']],
  [3, 'Workshop sample still', ['Test a pool joint', 'Sample at rest']],
  [3, 'Workshop sample moving', ['Test a pool joint', 'Move the sample']],
  [4, 'Pool at the overflow rim', ['At the overflow edge']],
  [4, 'Pool edge and supports', ['Look below the edge']],
  [4, 'Teach-back: the bearing', []],
  [4, 'Teach-back: the water seal', []],
];

function distribution(list) {
  if (!list.length) throw Error('No successive observations');
  const ms = (p) => Number(quantile(list, p).toFixed(2));
  return { n: list.length, medianMs: ms(0.5), p95Ms: ms(0.95) };
}

async function phoneReading(browser) {
  const phone = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  try {
    const page = await phone.newPage(),
      client = await phone.newCDPSession(page);
    await client.send('Network.enable');
    await client.send('Network.setCacheDisabled', { cacheDisabled: true });
    await client.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 150,
      downloadThroughput: 1600000 / 8,
      uploadThroughput: 750000 / 8,
    });
    const models = [],
      scripts = new Map(),
      scriptReads = [],
      failed = [];
    page.on('request', (r) => {
      if (r.url().includes('/models/')) models.push(r.url());
    });
    page.on('response', (r) => {
      if (!/\.m?js(?:$|\?)/.test(r.url()) || !r.ok()) return;
      scriptReads.push(
        r
          .body()
          .then((body) => scripts.set(r.url(), gzipSync(body).length))
          .catch(() => failed.push(r.url())),
      );
    });
    await page.goto(base + '/explore', { waitUntil: 'commit' });
    await page.getByRole('link', { name: 'Read the Marina Bay Sands story' }).waitFor();
    const gatewayToLinkMs = await page.evaluate(() => Math.round(performance.now()));
    await page.waitForLoadState('networkidle');
    await Promise.all(scriptReads);
    const began = performance.now();
    await page.getByRole('link', { name: 'Read the Marina Bay Sands story' }).tap();
    const tour = page.locator('[data-mbs-journey]');
    await tour.locator('[data-mbs-section]').first().waitFor();
    const openedStoryMs = Math.round(performance.now() - began);
    // Server-rendered stop buttons precede their React handlers on a cold navigation.
    // Measure the first delivered tap that actually changes the diagram.
    let firstStopTaps = 0;
    while ((await tour.getAttribute('data-focus')) !== '1') {
      if (performance.now() - began > 20000)
        throw Error('Phone chapter never accepted a change of stop');
      await tour.locator('.mbs-stops button').nth(1).tap();
      firstStopTaps++;
      try {
        await page.waitForFunction(
          () => document.querySelector('[data-mbs-journey]')?.getAttribute('data-focus') === '1',
          undefined,
          { timeout: 140 },
        );
      } catch {
        /* The SSR-only view is still hydrating; try another real tap. */
      }
    }
    const firstWorkingStopMs = Math.round(performance.now() - began);
    await tour.getByRole('button', { name: 'One tower shifts', exact: true }).tap();
    await tour.locator('.mbs-stops button').nth(2).tap();
    await tour.getByRole('button', { name: 'One tower shifts', exact: true }).tap();
    await page.waitForLoadState('networkidle');
    await Promise.all(scriptReads);
    if (models.length || (await page.locator('.world-canvas canvas').count()) || failed.length)
      throw Error(
        'Reading-only transfer was incomplete or requested 3D: ' + [...models, ...failed],
      );
    return {
      viewport: '390 × 844, emulated touch',
      gatewayToLinkMs,
      openedStoryMs,
      firstWorkingStopMs,
      firstStopTaps,
      requestedJsGzipBytes: [...scripts.values()].reduce((a, b) => a + b, 0),
      uniqueScriptCount: scripts.size,
      modelRequests: models.length,
      description:
        'One cold same-origin journey from the gateway link to the MBS reading chapter. Includes JavaScript for its actual two-state artwork at the bridge and pool. Each page JavaScript URL counted once and gzip recompressed. Excludes video and map.',
    };
  } finally {
    await phone.close();
  }
}

async function steadyOrbit(browser, mobile) {
  const viewport = mobile ? { width: 390, height: 844 } : { width: 1440, height: 1000 };
  const ctx = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'no-preference',
  });
  try {
    const page = await ctx.newPage(),
      cdp = await ctx.newCDPSession(page);
    await page.goto(base + '/explore');
    if (mobile) {
      await page.getByText('Try the full experience on this device', { exact: true }).tap();
      await page.getByRole('button', { name: 'Launch full experience' }).tap();
    }
    await page.getByRole('button', { name: /Explore \d+ projects/ }).click();
    const item = page.locator('.catalog-list > button').filter({ hasText: title });
    if (mobile) await item.tap();
    else await item.click();
    const canvas = page.locator('.world-canvas canvas'),
      quality = mobile ? 'low' : 'full';
    await page.waitForFunction((q) => {
      const d = document.querySelector('.world-canvas canvas')?.dataset;
      return d?.modelLoaded === 'mbs' && d.mbsQuality === q && d.mbsFocus === '0';
    }, quality);
    const startCamera = await canvas.evaluate(async (el) => {
      let previous = '',
        steady = 0;
      const until = performance.now() + 9500;
      while (performance.now() < until) {
        await new Promise((resolve) => setTimeout(resolve, 120));
        const v = el.dataset.camera;
        steady = v && v === previous ? steady + 1 : 0;
        previous = v;
        if (steady >= 4) return v;
      }
      throw Error('Camera did not settle');
    });
    const box = await canvas.boundingBox();
    const start = await canvas.evaluate((el) => {
      const b = el.getBoundingClientRect();
      for (const fy of [0.53, 0.65, 0.45, 0.73]) {
        for (const fx of [0.24, 0.3, 0.42]) {
          const x = b.x + b.width * fx,
            y = b.y + b.height * fy;
          if (document.elementFromPoint(x, y) === el) return { x, y };
        }
      }
      throw Error('No unobscured starting point on canvas');
    });
    const send = (phase, p) => {
      if (mobile)
        return cdp.send('Input.dispatchTouchEvent', {
          type: { start: 'touchStart', move: 'touchMove', end: 'touchEnd' }[phase],
          touchPoints: phase === 'end' ? [] : [{ ...p, id: 1 }],
        });
      const type = { start: 'mousePressed', move: 'mouseMoved', end: 'mouseReleased' }[phase];
      return cdp.send('Input.dispatchMouseEvent', {
        type,
        ...p,
        button: 'left',
        buttons: phase === 'end' ? 0 : 1,
        pointerType: 'mouse',
        ...(phase === 'move' ? {} : { clickCount: 1 }),
      });
    };
    if (!mobile) await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...start });
    await send('start', start);
    const duration = 2000,
      moves = 240;
    const sampled = page.evaluate(sampleActiveFrames, {
      duration,
      measureDraws: true,
      recordPointer: true,
    });
    await page.waitForFunction(
      () => document.querySelector('.world-canvas canvas')?.dataset.qaActiveDrag === 'true',
    );
    const began = performance.now(),
      queued = [];
    let point = start;
    for (let i = 1; i <= moves; i++) {
      const delay = began + (i * duration) / moves - performance.now();
      if (delay > 0) await wait(delay);
      point = {
        x: start.x + (box.width * 0.29 * i) / moves,
        y: start.y + box.height * 0.035 * Math.sin((Math.PI * i) / moves),
      };
      queued.push(send('move', point));
    }
    await Promise.all(queued);
    await send('end', point);
    const { intervals, deliveries, submissions, coalescedPointerSamples } = await sampled;
    const finalCamera = await canvas.getAttribute('data-camera');
    if (startCamera === finalCamera) throw Error('The drag did not change the camera');
    const steps = (arr) => arr.slice(1).map((t, i) => t - arr[i]),
      elapsed = deliveries.at(-1) - deliveries[0];
    const result = {
      viewport,
      quality,
      input: mobile ? 'emulated touch' : 'mouse',
      rendererDpr: await canvas.evaluate((el) => +(el.width / el.clientWidth).toFixed(2)),
      deliveredPointermoves: deliveries.length,
      coalescedPointerSamples,
      observedDragMs: Math.round(elapsed),
      deliveredPointerIntervals: distribution(steps(deliveries)),
      browserFrameIntervals: distribution(intervals),
      webglDrawFrames: submissions.length,
      webglDrawCalls: submissions.reduce((n, v) => n + v[1], 0),
      webglSubmissionIntervals: distribution(steps(submissions.map((v) => v[0]))),
      meanDrawFramesPerSecond: +((submissions.length * 1000) / elapsed).toFixed(1),
      initialCamera: startCamera,
      finalCamera,
    };
    await page
      .locator('.exhibit-heading')
      .getByRole('button', { name: /Back to Singapore/ })
      .click();
    await page.getByRole('region', { name: 'Singapore surface atlas' }).waitFor();
    return result;
  } finally {
    await ctx.close();
  }
}

async function main() {
  process.env.UNSEEN_REVIEW_URL ??= base;
  const buildId = readFileSync('apps/web/.next/BUILD_ID', 'utf8').trim();
  if (!process.argv.includes('--orbit-only')) {
    await measureExhibit({
      project,
      title,
      variants,
      measureRenderSubmissions: true,
      async prepareView(tour, name) {
        if (name.startsWith('Teach-back:')) {
          const bearing = name.endsWith('bearing');
          const question = tour.getByRole('group', {
            name: bearing
              ? /Which part carries the bridge/i
              : /Which part keeps the pool watertight/i,
          });
          await question
            .getByRole('button', {
              name: bearing ? 'Find the bearing' : 'Find the water seal',
              exact: true,
            })
            .click();
        }
        if (name.startsWith('Roof portion ')) {
          await tour.getByRole('button', { name: 'Trace the roof', exact: true }).click();
          await tour.locator('[data-mbs-roof-choice="' + name.split(' ').at(-1) + '"]').click();
        }
      },
    });
  }
  const report = JSON.parse(readFileSync(reportPath));
  if (report.buildId !== buildId)
    throw Error('Cold results do not match the local production build');
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    report.mobileReadingStory = await phoneReading(browser);
    const observations = [];
    for (const mobile of [false, true]) observations.push(await steadyOrbit(browser, mobile));
    report.ordinaryMotionOrbit = {
      buildId,
      browser: browser.version(),
      motionPreference: 'no-preference',
      setup:
        'Warm skyline after the camera settles, on the same host. A two-second CDP drag requests 240 mouse or touch moves. Full desktop at 1440 × 1000 and low 390 × 844 touch emulation.',
      method:
        'Trusted pointermove deliveries on canvas and frames issuing WebGL draw calls between first and last delivery. Hardware GPU presentation intervals and a physical phone are unmeasured.',
      observations,
    };
    const raw = readFileSync('apps/web/public/models/world-mbs.glb');
    const gltf = JSON.parse(raw.subarray(20, 20 + raw.readUInt32LE(12)).toString());
    report.assetBreakdown = {
      authoredMeshes: gltf.meshes.length,
      authoredTriangularFaces: gltf.meshes.reduce(
        (sum, m) =>
          sum +
          m.primitives.reduce(
            (n, p) =>
              n +
              (p.mode === undefined || p.mode === 4
                ? gltf.accessors[p.indices ?? p.attributes.POSITION].count / 3
                : 0),
            0,
          ),
        0,
      ),
      embeddedImages: gltf.images?.length ?? 0,
      declaredTextures: gltf.textures?.length ?? 0,
      decodedModelTextureBytes: gltf.textures?.length ? null : 0,
      description:
        'This accounting covers texture assets defined in the served MBS GLB. Browser framebuffer, atlas resources and active GPU memory require separate instrumentation.',
    };
    const temp = reportPath + '.tmp';
    writeFileSync(temp, JSON.stringify(report, null, 2) + '\n');
    renameSync(temp, reportPath);
    console.log(
      JSON.stringify(
        {
          buildId,
          states: report.variants.length,
          mobileReadingStory: report.mobileReadingStory,
          ordinaryMotionOrbit: report.ordinaryMotionOrbit,
          assetBreakdown: report.assetBreakdown,
        },
        null,
        2,
      ),
    );
  } finally {
    await browser.close();
  }
}
if (import.meta.main) await main();
