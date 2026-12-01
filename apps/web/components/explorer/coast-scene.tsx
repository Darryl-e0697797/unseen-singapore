'use client';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Box3, CurvePath, LineCurve3, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import type { WorldState } from '@unseen/world';
import {
  coastFrame,
  coastLabels,
  coastStop,
  coastTracePath,
  type CoastControls,
  type CoastPoint,
} from './coast-controls';
import SectionLabels from './section-labels';
import { useModel } from './use-model';

function FlowTrace({ points }: { points: CoastPoint[] }) {
  const marker = useRef<Mesh>(null);
  const { invalidate, gl } = useThree();
  const path = useMemo(() => {
    const curve = new CurvePath<Vector3>();
    for (let index = 1; index < points.length; index++) {
      curve.add(new LineCurve3(new Vector3(...points[index - 1]), new Vector3(...points[index])));
    }
    return curve;
  }, [points]);
  useEffect(() => {
    const resume = () => {
      if (!document.hidden) invalidate();
    };
    document.addEventListener('visibilitychange', resume);
    invalidate();
    return () => {
      document.removeEventListener('visibilitychange', resume);
      gl.domElement.removeAttribute('data-coast-tracer-position');
    };
  }, [invalidate, path, gl]);
  useFrame(({ clock, gl: renderer }) => {
    if (!marker.current || document.hidden) return;
    path.getPoint((clock.elapsedTime * 0.25) % 1, marker.current.position);
    renderer.domElement.setAttribute(
      'data-coast-tracer-position',
      marker.current.position
        .toArray()
        .map((c) => c.toFixed(3))
        .join(','),
    );
    invalidate();
  });
  return (
    <mesh ref={marker}>
      <sphereGeometry args={[0.49, 12, 8]} />
      <meshBasicMaterial color="#ffdf85" />
    </mesh>
  );
}

// A shaft has two Y coordinates at its end. An arrow tip has only one.
function tipDirection(mesh: Mesh) {
  const bounds = mesh.geometry.boundingBox!;
  const vertices = mesh.geometry.attributes.position;
  const heights: number[][] = [[], []];
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    if (Math.abs(x - bounds.min.x) < 0.001) heights[0].push(vertices.getY(i));
    if (Math.abs(x - bounds.max.x) < 0.001) heights[1].push(vertices.getY(i));
  }
  const width = heights.map((ys) => Math.max(...ys) - Math.min(...ys));
  return width[0] > width[1] ? 1 : -1;
}

export default function CoastScene({
  value,
  onInspect,
  mode,
  stage,
  year,
  reduceMotion,
}: {
  value: CoastControls;
  onInspect: (id: number) => void;
  mode: WorldState['mode'];
  stage: number;
  year: number;
  reduceMotion: boolean;
}) {
  const { scene } = useModel('/models/world-coast.glb');
  const { gl, invalidate } = useThree();
  const { root, meshes } = useMemo(() => {
    const root = scene.clone(true);
    const meshes: Mesh[] = [];
    root.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      object.material = (object.material as MeshStandardMaterial).clone();
      object.geometry.computeBoundingBox();
      if (['outflow', 'backflow'].includes(object.userData.role))
        object.userData.direction = tipDirection(object);
      meshes.push(object);
    });
    return { root, meshes };
  }, [scene]);
  useEffect(
    () => () => {
      meshes.forEach((mesh) => (mesh.material as MeshStandardMaterial).dispose());
    },
    [meshes],
  );
  const parts = useMemo(() => coastFrame(value, mode, stage, year), [value, mode, stage, year]);
  const labels = coastLabels(parts);
  const focus = coastStop(value, mode, year);
  const points = useMemo(() => coastTracePath(value, focus), [value, focus]);
  useLayoutEffect(() => {
    const roles: string[] = [];
    const levels: Record<string, string> = {};
    let angle = '',
      direction = '0';
    const worldBox = new Box3();
    root.traverse((mesh) => {
      if (!(mesh instanceof Mesh)) return;
      const { role, drawing_number } = mesh.userData;
      const pose = parts.get(role);
      mesh.visible = !!pose;
      if (!pose) return;
      roles.push(role);
      mesh.position.set(...pose.at);
      mesh.scale.set(...pose.scale);
      mesh.rotation.set(0, 0, pose.tilt);
      mesh.updateWorldMatrix(true, false);
      if (['sea-water', 'inland-water', 'reservoir'].includes(role))
        levels[role] = worldBox
          .copy(mesh.geometry.boundingBox!)
          .applyMatrix4(mesh.matrixWorld)
          .max.y.toFixed(3);
      if (role === 'gate') angle = String(mesh.rotation.z);
      if (role === 'outflow' || role === 'backflow') direction = String(mesh.userData.direction);
      const material = mesh.material as MeshStandardMaterial;
      material.emissive.set(
        value.component && drawing_number === value.component ? '#9c6841' : '#000000',
      );
      material.emissiveIntensity = 0.48;
      mesh.castShadow =
        !value.low &&
        [
          'trees',
          'park-detail',
          'rig',
          'grab',
          'gate',
          'gate-frame',
          'pump',
          'habitat',
          'future-path',
          'wall',
        ].includes(role);
      mesh.receiveShadow = !value.low;
    });
    Object.assign(gl.domElement.dataset, {
      modelLoaded: 'coast',
      coastRoles: roles.join(' '),
      coastFocus: String(focus),
      coastStage: String(stage),
      coastSea: levels['sea-water'] ?? '',
      coastInland: levels['inland-water'] ?? levels.reservoir ?? '',
      coastGate: angle,
      coastDirection: direction,
      coastSelected: String(value.component),
      coastQuality: value.low ? 'low' : 'full',
    });
    invalidate();
  }, [parts, root, gl, focus, stage, invalidate, value.component, value.low]);
  return (
    <>
      <primitive object={root} />
      <SectionLabels
        exhibit="Coast"
        labels={labels}
        selected={value.component}
        onInspect={onInspect}
      />
      {value.trace && !reduceMotion && year === 2026 && points.length > 1 && (
        <FlowTrace points={points} />
      )}
    </>
  );
}
