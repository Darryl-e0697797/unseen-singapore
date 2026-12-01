'use client';
import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { Mesh, MeshStandardMaterial, type Vector3 } from 'three';
import type { WorldState } from '@unseen/world';
import { useModel } from './use-model';
import SectionLabels from './section-labels';
import {
  cavernLabels,
  cavernLift,
  cavernRoles,
  cavernStop,
  type CavernsControls,
} from './caverns-controls';

export default function CavernsScene({
  value,
  onInspect,
  mode,
  stage,
  year,
}: {
  value: CavernsControls;
  onInspect: (id: number) => void;
  mode: WorldState['mode'];
  stage: number;
  year: number;
}) {
  const { scene } = useModel('/models/world-caverns.glb');
  const { gl, invalidate } = useThree();
  const model = useMemo(() => {
    const result = scene.clone(true);
    result.traverse((obj) => {
      if (!(obj instanceof Mesh)) return;
      obj.userData.rest = obj.position.clone();
      obj.material = (obj.material as MeshStandardMaterial).clone();
      obj.receiveShadow = true;
    });
    return result;
  }, [scene]);
  useEffect(
    () => () => {
      model.traverse((obj) => {
        if (obj instanceof Mesh) (obj.material as MeshStandardMaterial).dispose();
      });
    },
    [model],
  );
  useEffect(() => {
    const roles = cavernRoles(value, mode, stage, year);
    model.traverse((obj) => {
      if (!(obj instanceof Mesh)) return;
      const role: string = obj.userData.role;
      obj.visible = roles.includes(role);
      obj.position.copy(obj.userData.rest as Vector3);
      obj.position.y += cavernLift(role, mode);
      obj.castShadow =
        !value.low &&
        !['direction', 'wet-rock', 'face-match', 'sample-match', 'seepage', 'inclusions'].includes(
          role,
        );
      const material = obj.material as MeshStandardMaterial;
      const selected = obj.visible && obj.userData.drawing_number === value.component;
      const specimen = cavernStop(value, mode) === 5 && role === value.material;
      material.emissive.set(selected || specimen ? '#71511b' : '#000000');
      material.emissiveIntensity = selected ? 0.5 : 0.32;
    });
    gl.domElement.setAttribute('data-model-loaded', 'caverns');
    gl.domElement.setAttribute('data-caverns-roles', roles.join(' '));
    gl.domElement.setAttribute('data-caverns-focus', String(cavernStop(value, mode)));
    gl.domElement.setAttribute('data-caverns-quality', value.low ? 'low' : 'full');
    invalidate();
  }, [model, gl, invalidate, value, mode, stage, year]);
  return (
    <group>
      <primitive object={model} />
      {year === 2026 && cavernStop(value, mode) === 5 && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[{ chip: -16, aggregate: 0, concrete: 16 }[value.material], 0.08, 0]}
          scale={[1, 0.8, 1]}
        >
          <ringGeometry args={[6.75, 7, 48]} />
          <meshBasicMaterial color="#edc986" />
        </mesh>
      )}
      <SectionLabels
        exhibit="Caverns"
        labels={cavernLabels(value, mode, stage, year)}
        selected={value.component}
        onInspect={onInspect}
      />
    </group>
  );
}
