'use client';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Billboard, Html } from '@react-three/drei';
import { Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import type { WorldState } from '@unseen/world';
import { useModel } from './use-model';
import SectionLabels from './section-labels';
import {
  newaterLabels,
  newaterLift,
  newaterRoles,
  newaterStop,
  tracerPath,
  type NewaterControls,
  type Point,
} from './newater-controls';

type Mode = WorldState['mode'];
function Tracer({
  value,
  mode,
  reduceMotion,
}: {
  value: NewaterControls;
  mode: Mode;
  reduceMotion: boolean;
}) {
  const group = useRef<Group>(null);
  const travel = useRef(1);
  const { gl, invalidate } = useThree();
  const stop = newaterStop(value, mode);
  const path = useMemo(
    () => tracerPath(stop, value.tracer).map((p) => new Vector3(...p)),
    [stop, value.tracer],
  );
  const animated = value.motion && !reduceMotion;
  useLayoutEffect(() => {
    travel.current = value.advanced && !animated ? 1 : 0;
    const start = path[value.advanced && !animated ? path.length - 1 : 0];
    group.current?.position.copy(start);
    gl.domElement.setAttribute('data-newater-marker', start.toArray().join(','));
    invalidate();
  }, [stop, value.advanced, value.tracer, animated, path, invalidate, gl]);
  useFrame((_, delta) => {
    if (!group.current || !value.advanced || !animated || travel.current >= 1) return;
    travel.current = Math.min(1, travel.current + Math.min(delta, 0.075) / 0.9);
    const progress = travel.current * (path.length - 1);
    const i = Math.min(path.length - 2, Math.floor(progress));
    group.current.position.lerpVectors(path[i], path[i + 1], progress - i);
    gl.domElement.setAttribute(
      'data-newater-marker',
      group.current.position
        .toArray()
        .map((n) => n.toFixed(2))
        .join(','),
    );
    invalidate();
  });
  const colour =
    stop === 3
      ? value.advanced
        ? '#e1daf1'
        : '#bc91ff'
      : value.tracer === 'salt'
        ? '#ffad57'
        : value.tracer === 'particle'
          ? '#614d3f'
          : '#77ffe4';
  return (
    <group ref={group}>
      <Billboard>
        <mesh renderOrder={7}>
          <torusGeometry args={[1.1, 0.06, 5, 28]} />
          <meshBasicMaterial color="#fff4d9" depthTest={false} depthWrite={false} />
        </mesh>
      </Billboard>
      <mesh>
        {stop === 3 ? (
          <torusGeometry args={[0.76, 0.19, 8, 20]} />
        ) : value.tracer === 'salt' ? (
          <octahedronGeometry args={[0.96]} />
        ) : value.tracer === 'particle' ? (
          <dodecahedronGeometry args={[0.84]} />
        ) : (
          <sphereGeometry args={[0.76, 16, 10]} />
        )}
        <meshStandardMaterial color={colour} emissive={colour} emissiveIntensity={0.25} />
      </mesh>
      {stop === 3 && value.advanced && (
        <mesh rotation={[0, 0, -Math.PI / 4]}>
          <boxGeometry args={[0.22, 1.95, 0.24]} />
          <meshBasicMaterial color={colour} />
        </mesh>
      )}
    </group>
  );
}

function Caption({ at, children, tone = '' }: { at: Point; children: string; tone?: string }) {
  return (
    <Html position={at} center zIndexRange={[4, 0]} style={{ pointerEvents: 'none' }}>
      <span className={'newater-map-caption ' + tone}>{children}</span>
    </Html>
  );
}
export default function NewaterScene({
  value,
  onInspect,
  mode,
  stage,
  year,
  reduceMotion,
}: {
  value: NewaterControls;
  onInspect: (id: number) => void;
  mode: Mode;
  stage: number;
  year: number;
  reduceMotion: boolean;
}) {
  const { scene } = useModel('/models/world-newater.glb');
  const { gl, invalidate } = useThree();
  const model = useMemo(() => {
    const root = scene.clone(true);
    root.traverse((obj) => {
      if (!(obj instanceof Mesh)) return;
      obj.userData.restY = obj.position.y;
      obj.material = (obj.material as MeshStandardMaterial).clone();
      obj.receiveShadow = true;
    });
    return root;
  }, [scene]);
  useEffect(
    () => () => {
      model.traverse((o) => {
        if (o instanceof Mesh) o.material.dispose();
      });
    },
    [model],
  );
  const roles = newaterRoles(value, mode, stage, year);
  const focus = newaterStop(value, mode);
  useLayoutEffect(() => {
    model.traverse((obj) => {
      if (!(obj instanceof Mesh)) return;
      const role = obj.userData.role;
      obj.visible = roles.includes(role);
      obj.castShadow = !value.low && role !== 'plinth';
      obj.position.y = obj.userData.restY + newaterLift(role, mode);
      const material = obj.material as MeshStandardMaterial;
      const selected = value.component > 0 && obj.userData.drawing_number === value.component;
      material.emissive.set(selected ? '#b28a38' : role === 'uv-lamps' ? '#7654ad' : '#000000');
      material.emissiveIntensity = selected ? 0.43 : 0.5;
    });
    Object.assign(gl.domElement.dataset, {
      modelLoaded: 'newater',
      newaterRoles: roles.join(' '),
      newaterFocus: String(focus),
      newaterQuality: value.low ? 'low' : 'full',
      newaterTracer: value.tracer,
      newaterAdvanced: String(value.advanced),
    });
    invalidate();
  }, [model, roles, gl, invalidate, mode, value, focus]);
  const tracing = year === 2026 && focus >= 1 && focus <= 3;
  return (
    <group>
      <primitive object={model} />
      {tracing && <Tracer value={value} mode={mode} reduceMotion={reduceMotion} />}
      {(year === 2050 || (year === 2026 && focus === 2)) && (
        <>
          <Caption at={[12.4, 4.6, -0.7]}>Permeate → UV</Caption>
          <Caption at={[-1.5, 6.7, 9.6]} tone="concentrate">
            Concentrate ↗
          </Caption>
        </>
      )}
      {year === 2026 && focus === 4 && <Caption at={[-26, 3.7, 0]}>NEWater</Caption>}
      {year === 2026 && focus === 4 && value.destination === 'home' && value.deliveryStep === 2 && (
        <Caption at={[25, 7, 0]} tone="blend">
          Home
        </Caption>
      )}
      {(year === 1958 || year === 1965) && (
        <Caption at={[0, 2, 0]}>Pre-project · NEWater came later</Caption>
      )}
      {year === 2000 && (
        <Caption at={[-6, 10, 0]}>Bedok demonstration · membrane specimens</Caption>
      )}
      <SectionLabels
        exhibit="NEWater"
        labels={newaterLabels(value, mode, stage, year)}
        selected={value.component}
        onInspect={onInspect}
      />
    </group>
  );
}
