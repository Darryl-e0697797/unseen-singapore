'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { sitePath } from '../site-path';
import type { Year } from '@unseen/world';
import { initialMbs, type MbsControls } from './mbs-controls';
import MbsJourney from './mbs-journey';
import './mbs-reading.css';

export default function MbsReading({ accepted }: { accepted: boolean }) {
  const router = useRouter();
  const [year, setYear] = useState<Year>(2026);
  const [value, setValue] = useState<MbsControls>(initialMbs);
  function changeYear(next: Year) {
    setYear(next);
    setValue({ ...initialMbs, low: true, focus: next === 2050 ? 4 : 0 });
  }
  return (
    <main className="mbs-reading">
      <header>
        <a href={sitePath('/explore/')}>
          UNSEEN <span>SINGAPORE</span>
        </a>
        <span>{accepted ? 'Detailed' : 'In review'}</span>
      </header>
      <article>
        <h1>Marina Bay Sands</h1>
        <p className="mbs-reading-intro">
          How does one pool stay watertight across three towers that move?
        </p>
        <MbsJourney
          value={value}
          onChange={setValue}
          year={year}
          onYear={changeYear}
          reduceMotion
          onMap={() => router.push('/explore/?mbs=district')}
          onOverview={() => router.push('/explore/?view=map')}
          onEnter3D={() => router.push('/explore/?mbs=story')}
        />
      </article>
    </main>
  );
}
