'use client';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { Mesh, MeshStandardMaterial, Vector3 } from 'three';
import type { WorldState } from '@unseen/world';
import SectionLabels from './section-labels';
import { useModel } from './use-model';
import {
  powerLabels,
  powerOffset,
  powerRoles,
  powerStop,
  selectedPowerPart,
  type PowerControls,
} from './power-controls';

type Mode = WorldState['mode'];

// Tween only after a visitor changes the segment position; demand rendering otherwise stays at rest.
function SegmentSeat({
  seated,
  animate,
  children,
}: {
  seated: boolean;
  animate: boolean;
  children: (seat: number) => React.ReactNode;
}) {
  const target = Number(seated);
  const [seat, setSeat] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    const from = current.current;
    const began = performance.now();
    const duration = Math.abs(target - from) * 480;
    let frame: number;
    const advance = (now: number) => {
      const progress = !animate || !duration ? 1 : Math.min(1, (now - began) / duration);
      const eased = progress * progress * (3 - 2 * progress);
      current.current = from + (target - from) * eased;
      setSeat(current.current);
      if (progress < 1) frame = requestAnimationFrame(advance);
    };
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [animate, target]);
  return children(animate ? seat : target);
}

type Props = {
  value: PowerControls;
  onInspect: (index: number) => void;
  mode: Mode;
  stage: number;
  year: number;
  reduceMotion: boolean;
};
function Plate({
  value,
  mode,
  stage,
  year,
  onInspect,
  seat,
}: Omit<Props, 'reduceMotion'> & { seat: number }) {
  const { scene } = useModel('/models/world-power.glb');
  const { gl, invalidate } = useThree();
  const root = useMemo(() => {
    const root = scene.clone(true);
    root.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      object.material = (object.material as MeshStandardMaterial).clone();
      object.userData.rest = object.position.clone();
      if (!object.geometry.boundingBox) object.geometry.computeBoundingBox();
      object.userData.centre = object.geometry.boundingBox!.getCenter(new Vector3());
    });
    return root;
  }, [scene]);
  useEffect(
    () => () => {
      root.traverse((part) => {
        if (part instanceof Mesh) (part.material as MeshStandardMaterial).dispose();
      });
    },
    [root],
  );
  const selected = selectedPowerPart(value, mode, year);
  const labels = powerLabels(value, mode, stage, year, seat);
  const focus = powerStop(value, mode, year);
  useLayoutEffect(() => {
    const roles = new Set(powerRoles(value, mode, stage, year));
    const visible = new Set<string>();
    let segmentOffset = '';
    const trackedPositions: Record<string, string> = {};
    const centre = new Vector3();
    root.traverse((part) => {
      if (!(part instanceof Mesh)) return;
      const { role, drawing_number, rest } = part.userData;
      part.visible = roles.has(role);
      if (!part.visible) return;
      visible.add(role);
      const [x, y, z] = powerOffset(role, mode, seat);
      part.position.set(rest.x + x, rest.y + y, rest.z + z);
      if (role === 'segment') segmentOffset = [x, y, z].map((n) => n.toFixed(2)).join(',');
      if (role === 'segment' || role === 'ring' || role === 'brackets' || role === 'spec-core') {
        part.localToWorld(centre.copy(part.userData.centre));
        trackedPositions[role] = centre
          .toArray()
          .map((n) => n.toFixed(2))
          .join(',');
      }
      part.castShadow = !value.low && role !== 'plinth';
      part.receiveShadow = !value.low;
      const material = part.material as MeshStandardMaterial;
      material.emissive.set(selected > 0 && drawing_number === selected ? '#a96938' : '#000000');
      material.emissiveIntensity = 0.5;
    });
    Object.assign(gl.domElement.dataset, {
      modelLoaded: 'power',
      powerFocus: String(focus),
      powerRoles: [...visible].join(' '),
      powerQuality: value.low ? 'low' : 'full',
      powerSelected: String(selected),
      powerMilestone: value.milestone,
      powerStage: String(stage),
      powerSeat: seat.toFixed(3),
      powerSegmentOffset: segmentOffset,
      powerSegmentPosition: trackedPositions.segment ?? '',
      powerRingPosition: trackedPositions.ring ?? '',
      powerBracketPosition: trackedPositions.brackets ?? '',
      powerCorePosition: trackedPositions['spec-core'] ?? '',
      powerRenewal: value.replacement ? 'replacement' : 'installed',
    });
    invalidate();
  }, [root, gl, invalidate, value, mode, stage, year, selected, focus, seat]);
  return (
    <group>
      <primitive object={root} />
      <SectionLabels exhibit="Power" labels={labels} selected={selected} onInspect={onInspect} />
    </group>
  );
}
export default function PowerScene(props: Props) {
  const assembling =
    props.year === 2026 && powerStop(props.value, props.mode) === 1 && props.stage === 2;
  return (
    <SegmentSeat
      seated={assembling && props.value.seated}
      animate={assembling && props.value.motion && !props.reduceMotion}
    >
      {(seat) => <Plate {...props} seat={seat} />}
    </SegmentSeat>
  );
}
