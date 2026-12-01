// Measure a warm canvas independently of the production cold-start pass.
import { chromium } from '@playwright/test';
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { quantile, sampleActiveFrames } from './measure-exhibit.mjs';

const reportPath = 'docs/qa/power/performance.json';
const duration = 2000;
const sourceHz = 120;

async function settledCamera(canvas) {
  return canvas.evaluate(async (el) => {
    let previous = '',
      stable = 0;
    const deadline = performance.now() + 10000;
    while (performance.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 120));
      const position = el.dataset.camera;
      stable = position && position === previous ? stable + 1 : 0;
      previous = position;
      if (stable >= 4) return position;
    }
    throw Error('Camera did not settle before the ordinary-motion drag');
  });
}
function summary(intervals) {
  if (!intervals.length) throw Error('No successive input or draw frames observed');
  return {
    intervals: intervals.length,
    medianMs: +quantile(intervals, 0.5).toFixed(2),
    p95Ms: +quantile(intervals, 0.95).toFixed(2),
  };
}

async function drag(page, cdp, canvas, quality) {
  const originalCamera = await settledCamera(canvas);
  const area = await canvas.boundingBox();
  const x = Math.round(area.x + area.width * 0.26);
  const y = Math.round(area.y + area.height * 0.57);
  const send = (type, coords, options = {}) =>
    cdp.send('Input.dispatchMouseEvent', { type, pointerType: 'mouse', ...coords, ...options });
  await send('mouseMoved', { x, y });
  await send('mousePressed', { x, y }, { button: 'left', buttons: 1, clickCount: 1 });
  const observed = page.evaluate(sampleActiveFrames, {
    duration,
    measureDraws: true,
    recordPointer: true,
  });
  await page.waitForFunction(
    () => document.querySelector('.world-canvas canvas')?.dataset.qaActiveDrag === 'true',
  );
  const inputCount = Math.round((duration * sourceHz) / 1000);
  const began = performance.now();
  let coords = { x, y };
  const pending = [];
  for (let i = 1; i <= inputCount; i++) {
    const wait = began + (i * duration) / inputCount - performance.now();
    if (wait > 0) await delay(wait);
    const t = i / inputCount;
    coords = { x: x + area.width * 0.29 * t, y: y + 24 * Math.sin(Math.PI * t) };
    // CDP injects trusted pointer input. The browser may coalesce rapid events at frame cadence.
    pending.push(send('mouseMoved', coords, { button: 'left', buttons: 1 }));
  }
  await Promise.all(pending);
  await send('mouseReleased', coords, { button: 'left', buttons: 0, clickCount: 1 });
  const { intervals, deliveries, coalescedPointerSamples, submissions } = await observed;
  const endCamera = await canvas.getAttribute('data-camera');
  if (originalCamera === endCamera) throw Error('The delivered drag did not turn the camera');
  const deliveryMs = deliveries.slice(1).map((t, i) => t - deliveries[i]);
  const drawMs = submissions.slice(1).map(([t], i) => t - submissions[i][0]);
  return {
    quality,
    requestedMoves: inputCount,
    deliveredPointermoves: deliveries.length,
    coalescedPointerSamples,
    observedDragMs: Math.round(deliveries.at(-1) - deliveries[0]),
    deliveredPointerIntervals: summary(deliveryMs),
    browserFrameIntervals: summary(intervals),
    webglDrawFrames: submissions.length,
    webglDrawCalls: submissions.reduce((sum, [, count]) => sum + count, 0),
    webglSubmissionIntervals: summary(drawMs),
    initialCamera: originalCamera,
    finalCamera: endCamera,
  };
}

export async function measurePowerOrbit() {
  const report = JSON.parse(readFileSync(reportPath, 'utf8'));
  const build = readFileSync('apps/web/.next/BUILD_ID', 'utf8').trim();
  if (build !== report.buildId) throw Error('Cold report and current production build differ');
  const base = process.env.UNSEEN_REVIEW_URL ?? 'http://127.0.0.1:3016';
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
      reducedMotion: 'no-preference',
    });
    const page = await context.newPage(),
      cdp = await context.newCDPSession(page);
    await page.goto(base + '/explore');
    await page
      .locator('.surface-projects > button')
      .filter({ hasText: 'Transmission cable tunnels' })
      .click();
    await page.locator('.enter-engineering').click();
    const canvas = page.locator('.world-canvas canvas');
    await page.waitForFunction(
      () => document.querySelector('.world-canvas canvas')?.dataset.modelLoaded === 'power',
    );
    const tour = page.getByRole('region', { name: 'Transmission cable tunnels guided tour' });
    const observations = [];
    for (const quality of ['full', 'low']) {
      await page.getByRole('button', { name: 'Reset view', exact: true }).click();
      await tour.getByRole('checkbox', { name: 'Low graphics' }).setChecked(quality === 'low');
      await page.waitForFunction(
        (q) => document.querySelector('.world-canvas canvas')?.dataset.powerQuality === q,
        quality,
      );
      observations.push(await drag(page, cdp, canvas, quality));
    }
    const ordinaryMotionOrbit = {
      buildId: build,
      viewport: '1440 × 1000',
      browser: browser.version(),
      reducedMotion: await page.evaluate(
        () => matchMedia('(prefers-reduced-motion: reduce)').matches,
      ),
      setup:
        'Warm production exhibit, same full street-and-tunnel view in both qualities. Camera settles before a two-second CDP left-button mouse drag targeted at 120 moves/second. No network throttle during this local steady-state run.',
      method:
        'Trusted pointermove callback arrival times on the actual exhibit canvas, browser requestAnimationFrame timestamps, and WebGL drawing calls grouped by document-timeline frame. Counts are bounded by the first and last delivered movement. GPU presentation is unmeasured.',
      observations,
    };
    if (ordinaryMotionOrbit.reducedMotion) throw Error('Unexpected reduced-motion environment');
    await page
      .locator('.exhibit-heading')
      .getByRole('button', { name: /Back to Singapore/ })
      .click();
    await page.getByRole('heading', { name: 'Singapore. Look closer.' }).waitFor();
    report.ordinaryMotionOrbit = ordinaryMotionOrbit;
    const tmp = reportPath + '.tmp';
    writeFileSync(tmp, JSON.stringify(report, null, 2) + '\n');
    renameSync(tmp, reportPath);
    console.log(JSON.stringify(ordinaryMotionOrbit, null, 2));
  } finally {
    await browser.close();
  }
}

if (import.meta.main) await measurePowerOrbit();
