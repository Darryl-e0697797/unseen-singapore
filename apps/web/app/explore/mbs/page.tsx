import type { Metadata } from 'next';
import { detailedProjects } from '../../catalogue.server';
import MbsReading from '../../../components/explorer/mbs-reading';

export const metadata: Metadata = {
  title: 'Marina Bay Sands · The moving SkyPark — UNSEEN Singapore',
  description:
    'Five illustrated stops show how the SkyPark bridge carries weight and the infinity pool stays watertight as the hotel towers move.',
};

export default function Page() {
  return <MbsReading accepted={detailedProjects.some((project) => project.project_id === 'mbs')} />;
}
