import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { progressSchema } from '../packages/workflow';
import { workflowErrors } from '../packages/workflow/check-files';
const progress = progressSchema.parse(
  JSON.parse(readFileSync('content/workflow/progress.json', 'utf8')),
);
const { errors, upgrades } = workflowErrors(process.cwd(), progress, process.argv[2]);
assert.deepEqual(errors, [], 'Marvel approval/evidence checks failed');
const active = [
  ...progress.projects
    .filter((p) => !['queued', 'accepted'].includes(p.stage))
    .map((p) => p.project_id + ' ' + p.stage),
  ...upgrades.upgrades.filter((u) => u.stage !== 'accepted').map((u) => u.revision + ' ' + u.stage),
];
console.log(
  `Workflow valid: ${active.join(', ') || 'no active exhibit'}. Approval authenticity and engineering truth require human/source review.`,
);
