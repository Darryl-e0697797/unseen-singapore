import Experience from '../../components/experience';
import { detailedProjects, reviewIds } from '../catalogue.server';
import { projects } from '@unseen/world';

export default function Page() {
  return <Experience detailedCount={detailedProjects.length} simplifiedCount={projects.length - detailedProjects.length - reviewIds.length} reviewCount={reviewIds.length} />;
}
