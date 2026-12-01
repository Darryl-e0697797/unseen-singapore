// Run against the production preview from the repository root.
import { chromium } from '@playwright/test';
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { measureExhibit, quantile, sampleActiveFrames } from './measure-exhibit.mjs';

const title = 'Coastal resilience & Long Island';
const reportPath = 'docs/qa/coast/performance.json';
const variants = [
  [0, 'lower sea, dry', ['Sea lower', 'Rain off']],
  [0, 'lower sea, raining', ['Sea lower', 'Rain on']],
  [0, 'high sea, dry backflow', ['Sea higher', 'Rain off']],
  [0, 'high sea and rain', ['Sea higher', 'Rain on']],
  [1, 'park wall', ['Park-edge wall']],
  [1, 'offshore defence', ['Raised land offshore']],
  [2, 'Marina gravity discharge', ['Marina Barrage reference', 'Gravity discharge']],
  [2, 'Marina holding', ['Marina Barrage reference', 'Hold']],
  [2, 'Marina pumping', ['Marina Barrage reference', 'Pump discharge']],
  [2, 'Long Island operating concept', ['Long Island concept']],
  [3, 'land investigation', ['Land investigation']],
  [3, 'clearance and silt screen', ['Clear obstructions']],
  [3, 'temporary bund', ['Place sand bund']],
  [3, 'contained infill', ['Infill with sand']],
  [4, 'future without access or habitat', []],
  [4, 'future with access', []],
  [4, 'future with habitat', []],
  [4, 'future with access and habitat', []],
];
const future = new Map([
  ['future without access or habitat', [false, false]],
  ['future with access', [true, false]],
  ['future with habitat', [false, true]],
  ['future with access and habitat', [true, true]],
]);

function stats(intervals) {
  if (!intervals.length) throw Error('No successive observations for this interval');
  return {
    count: intervals.length,
    medianMs: +quantile(intervals, 0.5).toFixed(2),
    p95Ms: +quantile(intervals, 0.95).toFixed(2),
  };
}

async function settledCamera(canvas) {
  return canvas.evaluate(async (el) => {
    let old = '',
      quiet = 0;
    const deadline = performance.now() + 9500;
    while (performance.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 120));
      const point = el.dataset.camera;
      quiet = point && point === old ? quiet + 1 : 0;
      old = point;
      if (quiet >= 4) return point;
    }
    throw Error('Camera framing did not settle');
  });
}

export async function steadyOrbit(browser, mobile) {
  const viewport = mobile ? { width: 390, height: 844 } : { width: 1440, height: 1000 };
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'no-preference',
  });
  const page = await context.newPage();
  const session = await context.newCDPSession(page);
  try {
    await page.goto((process.env.UNSEEN_REVIEW_URL ?? 'http://127.0.0.1:3016') + '/explore');
    if (mobile) {
      await page.getByText('Try the full experience on this device', { exact: true }).click();
      await page.getByRole('button', { name: 'Launch full experience' }).tap();
    }
    await page.getByRole('button', { name: /Explore \d+ projects/ }).click();
    const item = page.locator('.catalog-list > button').filter({ hasText: title });
    if (mobile) await item.tap();
    else await item.click();
    const canvas = page.locator('.world-canvas canvas');
    const quality = mobile ? 'low' : 'full';
    await page.waitForFunction((q) => {
      const d = document.querySelector('.world-canvas canvas')?.dataset;
      return d?.modelLoaded === 'coast' && d.coastQuality === q;
    }, quality);
    const tour = page.getByRole('region', { name: title + ' guided tour' });
    // Measure the same active high-water scene on both device configurations.
    await tour.getByRole('button', { name: 'Sea higher', exact: true }).click();
    await tour.getByRole('button', { name: 'Rain on', exact: true }).click();
    await page.waitForFunction(() =>
      document
        .querySelector('.world-canvas canvas')
        ?.dataset.coastRoles?.split(' ')
        .includes('accumulation'),
    );
    const startCamera = await settledCamera(canvas);
    const box = await canvas.boundingBox();
    const x = box.x + box.width * 0.26,
      y = box.y + box.height * 0.54;
    const point = { x, y };
    const move = (input) =>
      mobile
        ? session.send('Input.dispatchTouchEvent', {
            type: 'touchMove',
            touchPoints: [{ ...input, id: 1 }],
          })
        : session.send('Input.dispatchMouseEvent', {
            type: 'mouseMoved',
            ...input,
            button: 'left',
            buttons: 1,
            pointerType: 'mouse',
          });
    if (mobile)
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ ...point, id: 1 }],
      });
    else {
      await session.send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point });
      await session.send('Input.dispatchMouseEvent', {
        type: 'mousePressed',
        ...point,
        button: 'left',
        buttons: 1,
        clickCount: 1,
      });
    }
    const duration = 2000,
      rate = 120,
      requested = (duration * rate) / 1000;
    const sampled = page.evaluate(sampleActiveFrames, {
      duration,
      measureDraws: true,
      recordPointer: true,
    });
    await page.waitForFunction(
      () => document.querySelector('.world-canvas canvas')?.dataset.qaActiveDrag === 'true',
    );
    const pending = [],
      began = performance.now();
    let position = point;
    for (let i = 1; i <= requested; i++) {
      const wait = began + (i * 1000) / rate - performance.now();
      if (wait > 0) await delay(wait);
      const phase = i / requested;
      position = {
        x: x + box.width * 0.29 * phase,
        y: y + box.height * 0.035 * Math.sin(Math.PI * phase),
      };
      pending.push(move(position));
    }
    await Promise.all(pending);
    if (mobile)
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    else
      await session.send('Input.dispatchMouseEvent', {
        type: 'mouseReleased',
        ...position,
        button: 'left',
        buttons: 0,
        clickCount: 1,
      });
    const { intervals, deliveries, submissions, coalescedPointerSamples } = await sampled;
    const endCamera = await canvas.getAttribute('data-camera');
    if (startCamera === endCamera) throw Error('Measured drag did not move the camera');
    const drawIntervals = submissions.slice(1).map(([time], i) => time - submissions[i][0]);
    const moveIntervals = deliveries.slice(1).map((time, i) => time - deliveries[i]);
    const seconds = (deliveries.at(-1) - deliveries[0]) / 1000;
    const record = {
      viewport,
      quality,
      input: mobile ? 'emulated touch' : 'mouse',
      rendererDpr: await canvas.evaluate((el) => +(el.width / el.clientWidth).toFixed(2)),
      requestedMoves: requested,
      deliveredPointermoves: deliveries.length,
      coalescedPointerSamples,
      observedDragMs: Math.round(seconds * 1000),
      deliveredPointerIntervals: stats(moveIntervals),
      browserFrameIntervals: stats(intervals),
      webglDrawFrames: submissions.length,
      webglDrawCalls: submissions.reduce((n, [, count]) => n + count, 0),
      webglSubmissionIntervals: stats(drawIntervals),
      meanDrawFramesPerSecond: +(submissions.length / seconds).toFixed(1),
      initialCamera: startCamera,
      finalCamera: endCamera,
    };
    await page
      .locator('.exhibit-heading')
      .getByRole('button', { name: /Back to Singapore/ })
      .click();
    await page.getByRole('region', { name: 'Singapore surface atlas' }).waitFor();
    return record;
  } finally {
    await context.close();
  }
}

async function main() {
  if (!process.argv.includes('--orbit-only')) {
    await measureExhibit({
      project: 'coast',
      title,
      variants,
      measureRenderSubmissions: true,
      async prepareView(tour, name) {
        const pair = future.get(name);
        if (!pair) return;
        for (const [index, label] of ['Public access', 'Intertidal habitat'].entries()) {
          const toggle = tour.getByRole('button', { name: label, exact: true });
          if ((await toggle.getAttribute('aria-pressed')) !== String(pair[index]))
            await toggle.click();
        }
      },
    });
  }

  const cold = JSON.parse(readFileSync(reportPath, 'utf8')),
    buildId = readFileSync('apps/web/.next/BUILD_ID', 'utf8').trim();
  if (cold.buildId !== buildId)
    throw Error('Desktop cold report and active production build differ');
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const observations = [];
    for (const mobile of [false, true]) observations.push(await steadyOrbit(browser, mobile));
    cold.ordinaryMotionOrbit = {
      buildId,
      browser: browser.version(),
      motionPreference: 'no-preference',
      setup:
        'Warm production park section, high tide and rain, after the camera settles. A two-second CDP drag targets 120 touch or mouse moves per second on the same host. Mobile uses a 390 × 844 emulated touch viewport and low graphics; desktop uses 1440 × 1000, mouse and full graphics.',
      method:
        'Trusted pointermove deliveries on the exhibit canvas and direct WebGL draw-call submissions between first and last delivery. The reported rate counts browser frames that issued draw calls over the measured drag duration. Phone hardware and GPU presentation times are unmeasured.',
      observations,
    };
    const temp = reportPath + '.tmp';
    writeFileSync(temp, JSON.stringify(cold, null, 2) + '\n');
    renameSync(temp, reportPath);
    console.log(JSON.stringify(cold.ordinaryMotionOrbit, null, 2));
  } finally {
    await browser.close();
  }
}
if (import.meta.main) await main();
