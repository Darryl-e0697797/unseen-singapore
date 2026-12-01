'use client';
import { useRef } from 'react';
import { Html, Line } from '@react-three/drei';
import { useThree, useFrame } from '@react-three/fiber';
import type { Line2, LineSegments2 } from 'three-stdlib';
import { Vector3 } from 'three';
export default function SectionLabels({
  labels,
  exhibit,
  selected,
  onInspect,
}: {
  exhibit: string;
  labels: { id: number; title: string; position: [number, number, number] }[];
  selected: number;
  onInspect: (id: number) => void;
}) {
  const buttons = useRef(new Map<number, HTMLButtonElement>()),
    lines = useRef(new Map<number, Line2 | LineSegments2>());
  const { camera, size, invalidate } = useThree();
  const overlayLeaders = ['Caverns', 'NEWater', 'Power', 'Coast', 'MBS'].includes(exhibit);
  const largeTargets = exhibit === 'Coast' || exhibit === 'MBS';
  useFrame(() => {
    camera.updateMatrixWorld();
    const points = labels
      .map((p) => {
        const v = new Vector3(...p.position).project(camera);
        return { p, v, x: ((v.x + 1) * size.width) / 2, y: ((1 - v.y) * size.height) / 2 };
      })
      .sort((a, b) => a.x - b.x);
    const placed: { x: number; y: number }[] = [];
    points.forEach(({ p, v, x, y }, i) => {
      const button = buttons.current.get(p.id);
      if (!button) return;
      let cx = Math.max(24, Math.min(size.width - 24, x)),
        cy = Math.max(28, Math.min(size.height - 28, y - 22));
      if (size.width < 600) {
        cx = ((i + 0.5) * size.width) / points.length;
        cy = size.height - 26;
      } else {
        let tries = 0;
        while (
          placed.some((q) => Math.abs(q.x - cx) < (largeTargets ? 47 : 38) && Math.abs(q.y - cy) < (largeTargets ? 47 : 38)) &&
          tries++ < 8
        )
          cy = Math.max(25, cy - (largeTargets ? 48 : 40));
      }
      placed.push({ x: cx, y: cy });
      button.style.transform = `translate(${cx - x}px,${cy - y}px)`;
      button.setAttribute('data-placed', 'true');
      v.x = (cx / size.width) * 2 - 1;
      v.y = 1 - (cy / size.height) * 2;
      v.unproject(camera);
      lines.current.get(p.id)?.geometry.setPositions([...p.position, ...v.toArray()]);
    });
  });
  return (
    <>
      {labels.map((p) => (
        <group key={p.id}>
          <Line
            ref={(el) => {
              if (el) lines.current.set(p.id, el);
              else lines.current.delete(p.id);
            }}
            points={[p.position, [p.position[0], p.position[1] + 2, p.position[2]]]}
            depthTest={!overlayLeaders}
            depthWrite={!overlayLeaders}
            renderOrder={overlayLeaders ? 5 : 0}
            color="#e5d09c"
            lineWidth={1}
          />
          <Html position={p.position} center zIndexRange={[8, 0]}>
            <button
              ref={(el) => {
                if (el) {
                  buttons.current.set(p.id, el);
                  // Each Html portal mounts separately. Lay out the newly attached button even at rest.
                  invalidate();
                } else buttons.current.delete(p.id);
              }}
              className={`mrt-hotspot ${exhibit.toLowerCase()}-hotspot`}
              aria-label={`Inspect ${exhibit} structure ${p.id}: ${p.title}`}
              aria-pressed={selected === p.id}
              onClick={() => onInspect(p.id)}
            >
              {String(p.id).padStart(2, '0')}
            </button>
          </Html>
        </group>
      ))}
    </>
  );
}
