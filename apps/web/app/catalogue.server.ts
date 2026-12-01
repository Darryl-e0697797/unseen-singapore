import 'server-only';
import { projects } from '@unseen/world';
import progress from '../../../content/workflow/progress.json';

const accepted = new Set(
  progress.projects.filter((entry) => entry.stage === 'accepted').map((entry) => entry.project_id),
);

export const detailedProjects = projects.filter((project) =>
  accepted.has(project.project_id) && (project.project_id === 'dtss' || Boolean(project.detailed_exhibit)),
);

const newCandidates = new Set(progress.projects.filter((entry) =>
  entry.baseline_model_sha256 === null && (entry.stage === 'building' || entry.stage === 'awaiting-acceptance'),
).map((entry) => entry.project_id));

export const reviewIds = projects.filter((project) =>
  project.detailed_exhibit && newCandidates.has(project.project_id),
).map((project) => project.project_id);
