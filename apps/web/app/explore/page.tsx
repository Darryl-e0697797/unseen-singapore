import MobileGateway from '../../components/mobile-gateway';
import { detailedProjects, reviewIds } from '../catalogue.server';
import type { ProjectId } from '@unseen/world';
import type { Metadata } from 'next';
export const metadata: Metadata = {
  title: 'Enter the engineering world — UNSEEN Singapore',
  description:
    'Singapore’s engineering stories across five eras. Explore the structures, construction sequences and decisions that shaped Singapore.',
};
export default function Page() {
  const descriptions: Partial<Record<ProjectId, string>> = {
    dtss: 'Follow used water beneath the city, from collection to treatment.',
    mrt: 'Look inside tunnel boring and the construction of underground stations.',
    tuas: 'Explore caisson placement, reclamation and a working waterfront.',
    barrage: 'Discover how gates and pumps respond to rain and tide.',
    reclamation: 'Understand the dike, drainage and pumping behind a polder.',
    caverns: 'See how engineers made storage space inside the rock beneath Jurong Island.',
    newater: 'Trace treated water through membranes and UV, then follow its route to a chipmaker or a home.',
    power: 'Fit a concrete tunnel segment and see how crews can replace a cable while the street above stays open.',
    mbs: 'Move a tower and see how the SkyPark bridge stays supported and the infinity pool stays watertight.',
    coast: 'Raise the tide at an East Coast Park drain, then see how a gate and pump could carry rainwater out to sea.',
  };
  const stories = detailedProjects.map((project) => ({
    title: project.project_id === 'reclamation' ? 'Pulau Tekong reclamation' : project.title,
    description: descriptions[project.project_id] ?? project.short_title,
  }));
  return <MobileGateway stories={stories} reviewIds={reviewIds} detailedIds={detailedProjects.map((project) => project.project_id)} />;
}
