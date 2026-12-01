import Image from 'next/image';
import { sitePath } from '../site-path';
import './mbs-locator.css';

export default function MbsLocator() {
  return (
    <figure className="mbs-locator" aria-label="Present-day locator for the historical story">
      <figcaption>
        <strong>The site at Bayfront</strong>
        <span>Present-day district map · 2026</span>
      </figcaption>
      <Image
        unoptimized
        src={sitePath('/geography/mbs-district.svg')}
        alt="Marina Bay in central Singapore. A dot on its eastern side marks the site of today’s hotel."
        width={600}
        height={374}
      />
      <p>
        <span>
          The dot locates the original hotel site. The surrounding footprints show today’s district.
        </span>{' '}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
          © OpenStreetMap contributors
        </a>
      </p>
    </figure>
  );
}
