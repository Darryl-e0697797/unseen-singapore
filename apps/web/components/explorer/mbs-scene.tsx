'use client';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { EdgesGeometry, LineBasicMaterial, LineSegments, Mesh, MeshStandardMaterial } from 'three';
import { mbsPlate, type MbsPlate, type MbsPoint } from './mbs-camera';
import { mbsParts, mbsStop, mbsVisibleParts, type MbsControls } from './mbs-controls';
import SectionLabels from './section-labels';
import { useModel } from './use-model';

type Props = {
  value: MbsControls;
  onInspect: (n: number) => void;
  year: number;
  reduceMotion: boolean;
};
type Part = Mesh<import('three').BufferGeometry, MeshStandardMaterial>;
type Outline = {
  line: LineSegments<EdgesGeometry, LineBasicMaterial>;
  original: Float32Array;
  delta?: Float32Array;
};

const liftContext = new Set([
  'waterfront',
  'tower-1',
  'tower-2',
  'tower-3',
  'atrium',
  'roof-t1',
  'roof-t2',
  'roof-t3',
  'north-bridge',
  'north-cantilever',
]);
function visibleRole(part: Part, plate: MbsPlate, below: boolean) {
  const { role, stage } = part.userData;
  switch (plate) {
    case 'skyline':
      return stage === 0;
    case 'bearing':
      return stage === 1;
    case 'pool':
      return stage === 2 || role === 'sample-base';
    case 'lift':
      return liftContext.has(role) || role.startsWith('lift-');
    case 'workshop':
      return role.startsWith('workshop-');
    case 'edge':
      return (
        role === 'sample-base' || (stage === 4 && role !== (below ? 'edge-apron' : 'edge-supports'))
      );
    default:
      return false;
  }
}

// The cutaway models have one independently authored morph for each flexible piece.
// Relative shapes, support travel and the cut water boundary therefore interpolate together.
function useMovement(plate: MbsPlate, target: number, reduced: boolean) {
  const [state, setState] = useState({ plate, fraction: target });
  const current = useRef({ plate, fraction: target });
  // React resets this hook's local sample before committing the children of a new plate.
  // A first toggle can therefore never borrow the final frame of the previous specimen.
  if (state.plate !== plate) setState({ plate, fraction: target });
  useLayoutEffect(() => {
    const start = current.current.plate === plate ? current.current.fraction : target;
    if (reduced || start === target) {
      current.current = { plate, fraction: target };
      const handle = requestAnimationFrame(() => setState({ plate, fraction: target }));
      return () => cancelAnimationFrame(handle);
    }
    const then = performance.now();
    const duration = (plate === 'lift' ? 690 : 390) * Math.abs(target - start);
    let handle: number;
    const advance = (now: number) => {
      const t = Math.min(1, (now - then) / duration);
      const fraction = start + (target - start) * (t * t * (3 - 2 * t));
      current.current = { plate, fraction };
      setState(current.current);
      if (t < 1) handle = requestAnimationFrame(advance);
    };
    handle = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(handle);
  }, [plate, target, reduced]);
  if (reduced || state.plate !== plate) return target;
  return state.fraction;
}

function makeOutline(part: Part): Outline {
  const edges = new EdgesGeometry(part.geometry, 54);
  const material = new LineBasicMaterial({
    color: '#ffda88',
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
  });
  const line = new LineSegments(edges, material);
  line.renderOrder = 3;
  part.add(line);
  const original = Float32Array.from(edges.getAttribute('position').array);
  const shape = part.geometry.morphAttributes.position?.[0];
  if (!shape) return { line, original };
  const source = part.geometry.getAttribute('position');
  const key = (x: number, y: number, z: number) =>
    x.toFixed(5) + ',' + y.toFixed(5) + ',' + z.toFixed(5);
  const indices = new Map<string, number>();
  for (let i = 0; i < source.count; i++)
    indices.set(key(source.getX(i), source.getY(i), source.getZ(i)), i);
  const delta = new Float32Array(original.length);
  for (let i = 0; i < original.length; i += 3) {
    const ix = indices.get(key(original[i], original[i + 1], original[i + 2]));
    if (ix === undefined) continue;
    delta[i] = shape.getX(ix);
    delta[i + 1] = shape.getY(ix);
    delta[i + 2] = shape.getZ(ix);
  }
  return { line, original, delta };
}

function labelRole(id: number, plate: MbsPlate, roof: number) {
  switch (id) {
    case 1:
      return roof === 1 ? 'tower-3' : roof === 5 ? 'tower-1' : 'tower-2';
    case 2:
      return plate === 'bearing' ? 'bearing-span' : roof === 4 ? 'south-bridge' : 'north-bridge';
    case 3:
      return 'north-cantilever';
    case 4:
      return 'bearing-seat';
    case 5:
      return plate === 'edge' ? 'edge-shell' : 'pool-right';
    case 6:
      return 'pool-seal';
    case 7:
      return 'lift-section';
    case 8:
      return 'workshop-seal';
    case 9:
      return 'edge-supports';
    default:
      return '';
  }
}

function anchorAt(part: Part, fraction: number): MbsPoint {
  const [x, y, z] = part.userData.drawing_anchor as MbsPoint;
  // Anchor on the overlap/end of the actual mechanism, including a deforming surface.
  if (part.userData.role === 'bearing-seat') return [x + 2 * fraction, y, z];
  if (part.userData.role === 'pool-seal') return [x + 1.5 * fraction, y + 0.48 * fraction, z];
  if (part.userData.role === 'workshop-seal') return [x + 0.825 * fraction, y + 0.3 * fraction, z];
  const move = part.userData.motion_delta as MbsPoint | undefined;
  return move
    ? [x + move[0] * fraction, y + move[1] * fraction, z + move[2] * fraction]
    : [x, y, z];
}

export default function MbsScene({ value, onInspect, year, reduceMotion }: Props) {
  const { scene } = useModel('/models/world-mbs.glb');
  const { gl, invalidate } = useThree();
  const plate = mbsPlate(value, year);
  const target = Number(
    plate === 'lift'
      ? value.raised
      : plate === 'workshop'
        ? value.tested
        : (plate === 'bearing' || plate === 'pool') && value.shifted,
  );
  const fraction = useMovement(plate, target, reduceMotion);
  const { root, parts, outlines } = useMemo(() => {
    const root = scene.clone(true);
    const parts = new Map<string, Part>();
    root.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      const mesh = object as Part;
      mesh.material = mesh.material.clone();
      mesh.material.polygonOffset = true;
      mesh.material.polygonOffsetFactor = 1;
      mesh.material.polygonOffsetUnits = 1;
      parts.set(mesh.userData.role, mesh);
    });
    return { root, parts, outlines: new Map<string, Outline>() };
  }, [scene]);
  useEffect(
    () => () => {
      parts.forEach((part) => part.material.dispose());
      outlines.forEach(({ line }) => {
        line.geometry.dispose();
        line.material.dispose();
      });
      for (const key of Object.keys(gl.domElement.dataset)) {
        if (key.startsWith('mbs')) delete gl.domElement.dataset[key];
      }
      if (gl.domElement.dataset.modelLoaded === 'mbs') delete gl.domElement.dataset.modelLoaded;
    },
    [parts, outlines, gl],
  );

  const labels = useMemo(
    () =>
      mbsVisibleParts(value, year).flatMap((id) => {
        const part = parts.get(labelRole(id, plate, value.roofPart));
        return !part || !visibleRole(part, plate, value.below)
          ? []
          : [{ id, title: mbsParts[id - 1].title, position: anchorAt(part, fraction) }];
      }),
    [value, year, parts, fraction, plate],
  );

  useLayoutEffect(() => {
    const roles: string[] = [];
    const pose: Record<string, number[]> = {};
    const picked = labelRole(value.component, plate, value.roofPart);
    parts.forEach((part, role) => {
      part.visible = visibleRole(part, plate, value.below);
      const outline = outlines.get(role);
      if (outline) outline.line.visible = false;
      if (!part.visible) return;
      roles.push(role);
      const { drawing_number: number, motion_delta: travel, roof_part: roof } = part.userData;
      part.position.set(0, 0, 0);
      if (travel) part.position.set(...(travel as MbsPoint)).multiplyScalar(fraction);
      if (part.morphTargetInfluences) part.morphTargetInfluences[0] = fraction;
      const selected =
        value.component > 0 &&
        number === value.component &&
        (plate === 'skyline' ? role === picked : true);
      const tracing = plate === 'skyline' && value.roofPart > 0;
      const traced = tracing && roof === value.roofPart;
      const dim = tracing && !traced && !selected;
      part.material.color.setScalar(dim ? 0.45 : 1);
      part.material.emissive.set(selected || traced ? '#9d663b' : '#000000');
      part.material.emissiveIntensity = selected ? 0.28 : 0.18;
      part.castShadow =
        !value.low &&
        ![
          'waterfront',
          'sample-base',
          'pool-water',
          'weight-arrow',
          'workshop-water',
          'edge-water',
          'lift-lines',
        ].includes(role);
      part.receiveShadow = !value.low;
      if (selected || traced) {
        let outline = outlines.get(role);
        if (!outline) {
          outline = makeOutline(part);
          outlines.set(role, outline);
        }
        outline.line.visible = true;
        if (outline.delta) {
          const attr = outline.line.geometry.getAttribute('position');
          for (let i = 0; i < outline.original.length; i++) {
            attr.array[i] = outline.original[i] + fraction * outline.delta[i];
          }
          attr.needsUpdate = true;
        }
      }
      if (travel || part.morphTargetInfluences) {
        pose[role] = travel ? part.position.toArray() : [part.morphTargetInfluences![0]];
      }
    });
    Object.assign(gl.domElement.dataset, {
      modelLoaded: 'mbs',
      mbsPlate: plate,
      mbsFocus: String(mbsStop(value, year)),
      mbsRoles: roles.join(' '),
      mbsQuality: value.low ? 'low' : 'full',
      mbsSelected: String(value.component),
      mbsFraction: fraction.toFixed(3),
      mbsRoofPart: String(value.roofPart),
      mbsPose: JSON.stringify(pose),
      mbsAnchors: JSON.stringify(
        Object.fromEntries(labels.map((label) => [label.id, label.position])),
      ),
    });
    invalidate();
  }, [plate, fraction, value, year, parts, outlines, labels, gl, invalidate]);
  return (
    <>
      <primitive object={root} />
      <SectionLabels
        exhibit="MBS"
        labels={labels}
        selected={value.component}
        onInspect={onInspect}
      />
    </>
  );
}
