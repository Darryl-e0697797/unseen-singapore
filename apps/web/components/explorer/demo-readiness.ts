import type { Project, ProjectId } from '@unseen/world';

export type CatalogueProps = { detailedIds: readonly ProjectId[]; reviewIds: readonly ProjectId[] };

export function demoLabel(project: Project, detailedIds: readonly ProjectId[], reviewIds: readonly ProjectId[]) {
  if (reviewIds.includes(project.project_id)) return 'In review';
  return detailedIds.includes(project.project_id) ? 'Detailed' : 'Simplified';
}
