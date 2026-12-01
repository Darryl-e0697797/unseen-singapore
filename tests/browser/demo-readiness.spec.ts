import { test, expect } from '@playwright/test';
import progress from '../../content/workflow/progress.json' with { type: 'json' };
import catalogueProjects from '../../content/research/projects.json' with { type: 'json' };

const accepted = new Set(progress.projects.filter((project) => project.stage === 'accepted').map((project) => project.project_id));
const detailed = catalogueProjects.filter((project) => accepted.has(project.project_id)).length;
const review = new Set(progress.projects.filter((project) => project.baseline_model_sha256 === null &&
  ['building','awaiting-acceptance'].includes(project.stage)).map((project) => project.project_id));
const simplified = catalogueProjects.length - detailed - review.size;

test('accepted and simplified exhibits agree across discovery, filters, catalogue and entry', async ({ page }) => {
  const clientScripts: Array<Promise<string>> = [];
  page.on('response', (response) => {
    if (response.request().resourceType() === 'script' && new URL(response.url()).pathname.startsWith('/_next/static/')) {
      clientScripts.push(response.text());
    }
  });
  await page.goto('/explore');
  const projects = page.locator('.surface-projects>button');
  const selection = page.getByRole('article', { name: 'Selected engineering project' });
  await expect(projects.filter({ hasText: 'Detailed' })).toHaveCount(detailed);
  await expect(projects.filter({ hasText: 'Simplified' })).toHaveCount(simplified);

  await expect(projects.filter({ hasText: 'In review' })).toHaveCount(review.size);
  if (review.size) {
    await page.getByRole('button', { name: 'In review', exact: true }).click();
    await expect(projects).toHaveCount(review.size);
  } else {
    await expect(page.getByRole('button', { name: 'In review', exact: true })).toHaveCount(0);
  }
  await page.getByRole('button', { name: 'Detailed', exact: true }).click();
  await expect(projects).toHaveCount(detailed);
  await projects.filter({ hasText: 'Jurong Rock Caverns' }).click();
  await expect(selection.getByRole('button', { name: /Enter the engineering story/ })).toBeVisible();
  await selection.getByRole('button', { name: 'Close selected project' }).click();

  const coastalProject = projects.filter({ hasText: 'Coastal resilience' });
  await expect(coastalProject).toContainText('Detailed');
  await coastalProject.click();
  await expect(selection.getByRole('button', { name: /Enter the engineering story/ })).toBeVisible();
  await selection.getByRole('button', { name: 'Close selected project' }).click();

  await page.getByRole('button', { name: 'Simplified', exact: true }).click();
  await expect(projects).toHaveCount(simplified);
  await expect(page.getByText(review.size ? 'All introductory exhibits have been completed.' : 'Every exhibit in this catalogue is Detailed.')).toBeVisible();
  await page.getByRole('button', { name: 'All systems', exact: true }).click();

  await page.getByRole('button', { name: `Explore ${catalogueProjects.length} projects` }).click();
  const catalogue = page.locator('.catalog-list>button');
  await expect(catalogue.filter({ hasText: 'Detailed' })).toHaveCount(detailed);
  await expect(catalogue.filter({ hasText: 'Simplified' })).toHaveCount(simplified);
  await expect(catalogue.filter({ hasText: 'Jurong Rock Caverns' })).toContainText('Detailed');
  await expect(catalogue.filter({ hasText: 'Transmission cable tunnels' })).toContainText('Detailed');
  await expect(catalogue.filter({ hasText: 'Coastal resilience' })).toContainText('Detailed');
  const newater = catalogue.filter({ hasText: 'NEWater' });
  await expect(newater).toContainText(progress.projects.find((p) => p.project_id === 'newater')?.stage === 'accepted' ? 'Detailed' : 'Simplified');
  await newater.click();
  await expect(page.locator('.world-canvas canvas')).toHaveAttribute('data-model-loaded', 'newater');
  await page.getByRole('button', { name: /Back to Singapore/ }).first().click();
  await expect(projects).toHaveCount(catalogueProjects.length);
  await expect(selection).toHaveCount(0);
  const browserCode = (await Promise.all(clientScripts)).join('\n');
  expect(browserCode.length).toBeGreaterThan(0);
  expect(browserCode).not.toContain('baseline_model_sha256');
});

test('the phone preview and portfolio show the same accepted catalogue', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/explore');
  const stories = page.locator('.gateway-stories');
  await expect(stories.locator('li')).toHaveCount(detailed);
  await expect(stories.getByRole('heading', { name: 'Jurong Rock Caverns' })).toBeVisible();
  await expect(stories.getByRole('heading', { name: 'NEWater & the water loop', exact: true })).toBeVisible();
  await expect(stories).toContainText('Trace treated water through membranes and UV');
  const power = stories.locator('li').filter({ hasText: 'Transmission cable tunnels' });
  await expect(power).toContainText('replace a cable while the street above stays open');
  const coast = stories.locator('li').filter({ hasText: 'Coastal resilience & Long Island' });
  await expect(coast).toContainText('Raise the tide at an East Coast Park drain');
  const mbs = stories.locator('li').filter({ has: page.getByRole('heading', { name: 'Marina Bay Sands', exact: true }) });
  await expect(mbs).toHaveCount(accepted.has('mbs') ? 1 : 0);
  await expect(stories).toContainText(detailed + ' DETAILED JOURNEYS');
  await page.getByRole('link', { name: 'Read the Marina Bay Sands story' }).click();
  await expect(page.locator('.mbs-reading > header')).toContainText(accepted.has('mbs') ? 'Detailed' : 'In review');
  expect(await page.evaluate(() => performance.getEntriesByType('resource').some(
    (entry) => new URL(entry.name).pathname.startsWith('/models/'),
  ))).toBe(false);
  await page.goto('/portfolio');
  await expect(page.locator('.portfolio-progress')).toContainText(detailed + ' Detailed · ' + simplified + ' Simplified');
  await page.goto('/explore');
});
