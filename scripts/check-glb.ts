import { projects, constructionStages, modelStage } from '../packages/world';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Box3, Mesh } from 'three';

// Each selectable object has a distinct role. The three plates share a
// coordinate frame, while the cutback specimen uses its own illustrative scale.
const powerStageParts = [
  {
    plate: 'teaching base', stage: 0,
    parts: [['plinth', 0, 'drawing']],
  },
  {
    plate: 'street comparison', stage: 0,
    parts: [
      ['street-common', 1, 'street'], ['street-infill', 1, 'street'],
      ['street-markings', 0, 'street'], ['street-context', 0, 'drawing'],
      ['street-furniture', 0, 'drawing'], ['trench', 0, 'street'],
      ['barriers', 0, 'street'], ['street-bank', 0, 'drawing'],
    ],
  },
  {
    plate: 'civil teaching bay', stage: 0,
    parts: [['uncut-ground', 0, 'ground']],
  },
  {
    plate: 'civil teaching bay', stage: 1,
    parts: [
      ['ground-face', 0, 'ground'], ['shield', 0, 'bore'],
      ['cutter', 2, 'bore'], ['cutter-tools', 2, 'bore'],
    ],
  },
  {
    plate: 'civil teaching bay', stage: 2,
    parts: [['ring', 4, 'ring'], ['ring-open', 0, 'ring'], ['segment', 3, 'ring']],
  },
  {
    plate: 'civil teaching bay', stage: 3,
    parts: [
      ['bay-shell', 0, 'ring'], ['brackets', 5, 'support'],
      ['cable-installed', 0, 'renewal'], ['cable-replacement', 0, 'renewal'],
      ['bay-detail', 0, 'drawing'],
    ],
  },
  {
    plate: 'enlarged cable specimen', stage: 0,
    parts: [
      ['spec-core', 6, 'cable'], ['spec-insulation', 7, 'cable'],
      ['spec-jacket', 8, 'cable'], ['spec-stands', 0, 'drawing'],
    ],
  },
] as const;

const powerRoles = new Map(
  powerStageParts.flatMap(({ plate, stage, parts }) =>
    parts.map(([role, number, claim]) => [String(role), { plate, stage, number, claim }] as const),
  ),
);
const powerClaims = new Set<string>(
  JSON.parse(readFileSync('content/workflow/power-claims.json', 'utf8')).claims.map(
    (claim: { claim_id: string }) => claim.claim_id,
  ),
);

function checkPowerMechanism(parts: Map<string, Mesh>) {
  assert.deepEqual(new Set(parts.keys()), new Set(powerRoles.keys()), 'Power exhibit roles');
  for (const role of ['ring-open', 'segment']) {
    const geometry = parts.get(role)!.geometry;
    const positions = geometry.getAttribute('position');
    geometry.computeBoundingBox();
    const box = geometry.boundingBox!;
    assert(Math.abs(box.min.x + 5.25) < 0.01 && Math.abs(box.max.x + 2.70) < 0.01,
      'The segment and its receiving ring must occupy the same axial bay');
    for (let i = 0; i < positions.count; i++) {
      const y = positions.getY(i) - 6.2;
      const z = positions.getZ(i);
      const angle = (Math.atan2(y, z) * 180 / Math.PI + 360) % 360;
      const radius = Math.hypot(y, z);
      assert(radius >= 4.85 && radius <= 5.90, 'Lining segment radial fit');
      if (role === 'segment') {
        assert(angle >= 19 && angle <= 71, 'Seat the numbered part within the missing sector');
      } else {
        assert(angle < 19 || angle > 71, 'Keep the missing sector open');
      }
    }
  }
  const installed = parts.get('cable-installed')!.geometry;
  const replacement = parts.get('cable-replacement')!.geometry;
  assert(replacement.getAttribute('position').count > installed.getAttribute('position').count,
    'The physical replacement bands must survive export');
  installed.computeBoundingBox();
  replacement.computeBoundingBox();
  assert(Math.abs(installed.boundingBox!.min.x - replacement.boundingBox!.min.x) < .01);
  assert(Math.abs(installed.boundingBox!.max.x - replacement.boundingBox!.max.x) < .01);
  const cableEnds = ['spec-jacket', 'spec-insulation', 'spec-core'].map((role) => {
    const geometry = parts.get(role)!.geometry;
    geometry.computeBoundingBox();
    return geometry.boundingBox!.max.x;
  });
  assert(cableEnds[0] + 5 < cableEnds[1] && cableEnds[1] + 5 < cableEnds[2],
    'Each concentric cutback layer needs an exposed end');
}

const mbsStages = [
  ['waterfront', 'atrium', 'tower-3', 'tower-2', 'tower-1', 'north-cantilever', 'roof-t3', 'north-bridge', 'roof-t2', 'south-bridge', 'roof-t1', 'sky-pool', 'sky-gardens'],
  ['sample-base', 'bearing-seat', 'bearing-upper', 'bearing-span', 'weight-arrow'],
  ['pool-left', 'pool-right', 'pool-seal', 'pool-water', 'pool-datum'],
  ['lift-section', 'lift-lines', 'lift-gantry', 'workshop-rig', 'workshop-fixed', 'workshop-moving', 'workshop-seal', 'workshop-water'],
  ['edge-shell', 'edge-apron', 'edge-supports', 'edge-water'],
];
const mbsClaims = new Set<string>(
  JSON.parse(readFileSync('content/workflow/mbs-claims.json', 'utf8')).claims.map(
    (claim: { claim_id: string }) => claim.claim_id,
  ),
);
function checkMbsMechanisms(parts: Map<string, Mesh>) {
  assert.deepEqual(new Set(parts.keys()), new Set(mbsStages.flat()), 'All MBS teaching parts');
  const mesh = (role: string) => parts.get(role)!;
  const box = (role: string) => {
    const geometry = mesh(role).geometry;
    geometry.computeBoundingBox();
    return geometry.boundingBox!;
  };
  const near = (a: number, b: number) => Math.abs(a-b) < 0.001;
  const upper = box('bearing-upper'), seat = box('bearing-seat');
  assert(near(upper.min.y, seat.max.y), 'The bridge rests on its bearing seat');
  const slide = mesh('bearing-seat').userData.motion_delta;
  assert.deepEqual(slide, [4, 0, 0]);
  assert(seat.min.x + slide[0] < upper.max.x && seat.max.x + slide[0] > upper.min.x,
    'Contact must persist when the bearing registration marks separate');
  for (const role of ['pool-seal', 'pool-water', 'workshop-seal', 'workshop-water', 'lift-lines']) {
    const part = mesh(role);
    assert.equal(part.geometry.morphAttributes.position.length, 1, role + ' needs a physical second pose');
    assert.deepEqual(part.morphTargetInfluences, [0], role + ' must open in the registered neutral state');
  }
  const left = box('pool-left'), right = box('pool-right');
  const movement = mesh('pool-right').userData.motion_delta;
  assert.deepEqual(movement, [3, 0, 0]);
  const joint = mesh('pool-seal').geometry;
  const p = joint.getAttribute('position'), delta = joint.morphAttributes.position[0];
  const water = mesh('pool-water').geometry;
  const wp = water.getAttribute('position'), wd = water.morphAttributes.position[0];
  for (const t of [0, .5, 1]) {
    let x0 = Infinity, x1 = -Infinity, level = -Infinity;
    for (let i=0; i<p.count; i++) {
      const x = p.getX(i) + t*delta.getX(i);
      x0 = Math.min(x,x0); x1 = Math.max(x,x1);
    }
    for (let i=0; i<wp.count; i++) level = Math.max(level,wp.getY(i)+t*wd.getY(i));
    assert(near(x0,left.max.x) && near(x1,right.min.x+movement[0]*t), 'Both seal ends meet their shells');
    assert(near(level,5.89), 'The connected free surface stays level');
  }
  const roof = box('south-bridge'), lift = box('lift-section');
  const rise = mesh('lift-section').userData.motion_delta;
  assert.deepEqual(rise, [0, 29.62, 0]);
  assert(near(lift.min.x,roof.min.x) && near(lift.max.x,roof.max.x) && near(lift.min.y+rise[1],30.66),
    'The prefabricated section seats in the southern bridge gap');
  assert.equal(mesh('edge-supports').userData.pose_kind, 'fixed', 'The levelling supports stay still');
}

const manifest = JSON.parse(readFileSync('assets/processed/manifest.json', 'utf8'));
const results = [];
for (const name of ['dtss-section.glb', 'dtss-section-low.glb', 'axis-fixture.glb']) {
  const b = readFileSync(`apps/web/public/models/${name}`);
  assert.equal(b.toString('ascii', 0, 4), 'glTF');
  assert.equal(b.readUInt32LE(4), 2);
  assert.equal(b.readUInt32LE(8), b.length);
  assert(b.length < 2 * 1024 * 1024, 'GLB over budget');
  const gltf = await new GLTFLoader().parseAsync(
    b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
    '',
  );
  let triangles = 0,
    meshes = 0;
  gltf.scene.traverse((o) => {
    if (o instanceof Mesh) {
      meshes++;
      triangles += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3;
    }
  });
  assert(triangles < 20000, 'Asset triangle budget');
  const box = new Box3().setFromObject(gltf.scene);
  assert(!box.isEmpty());
  if (name === 'axis-fixture.glb') {
    for (const [id, v] of Object.entries({ east: [1, 0, 0], north: [0, 0, -1], up: [0, 1, 0] })) {
      const o = gltf.scene.getObjectByName(id);
      assert(o);
      o.position
        .toArray()
        .forEach((n, i) => assert(Math.abs(n - v[i]) < 1e-5, `Axis conversion failed: ${id}`));
    }
  } else {
    assert(box.min.y < -19 && box.max.y < 1, 'Vertical orientation mismatch');
    assert(
      Math.abs(box.min.x + 50) < 0.2 && Math.abs(box.max.x - 50) < 0.2,
      'Metre scale mismatch',
    );
    const entry = manifest.files.find((f: { file: string }) => f.file === name);
    assert(entry);
    assert.equal(entry.sha256, createHash('sha256').update(b).digest('hex'));
    assert.equal(entry.bytes, b.length);
  }
  results.push({
    file: name,
    bytes: b.length,
    triangles,
    meshes,
    bounds: { min: box.min.toArray(), max: box.max.toArray() },
  });
}
writeFileSync('assets/processed/geometry-report.json', JSON.stringify(results, null, 2) + '\n');
console.log(results);
const worldManifest = JSON.parse(readFileSync('assets/processed/world-manifest.json', 'utf8'));
const worldResults = [];
const coastClaims = new Set<string>(
  JSON.parse(readFileSync('content/workflow/coast-claims.json', 'utf8')).claims.map((c: {claim_id: string}) => c.claim_id),
);
for (const entry of worldManifest.files) {
  const b = readFileSync(`apps/web/public/models/${entry.file}`);
  assert.equal(createHash('sha256').update(b).digest('hex'), entry.sha256);
  assert.equal(b.length, entry.bytes);
  assert(
    b.length < (['dtss', 'tuas'].includes(entry.project_id) ? 2 * 1024 * 1024 : 512 * 1024),
    'Exhibit byte budget',
  );
  const gltf = await new GLTFLoader().parseAsync(
    b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
    '',
  );
  const project = projects.find((p) => p.project_id === entry.project_id)!;
  const expectedStages = new Set(constructionStages(project).map((_, i) => modelStage(project, i)));
  const stages = new Set<number>();
  const numberedParts = new Set<string>();
  const powerMeshes = new Map<string, Mesh>();
  const coastRoles = new Set<string>();
  const mbsMeshes = new Map<string, Mesh>();
  let triangles = 0,
    meshes = 0;
  gltf.scene.traverse((o) => {
    if (o instanceof Mesh) {
      const stage = o.userData.stage;
      assert(
        Number.isInteger(stage) && expectedStages.has(stage),
        `Invalid construction stage ${entry.file}`,
      );
      if (project.detailed_exhibit) {
        assert.equal(o.userData.research_revision, entry.project_id + '-r1');
        const requiredClaims = project.detailed_exhibit.stages[stage].claim_ids;
        if (entry.project_id === 'mbs') {
          const { role, drawing_number, component_id, drawing_anchor, claim_ids, pose_kind, scale_context } = o.userData;
          assert(mbsStages[stage].includes(role) && !mbsMeshes.has(role), 'Each MBS part needs a distinct role and evidence stage');
          assert(o.geometry.getAttribute('color') && scale_context, 'Original coloured teaching geometry');
          assert(['fixed', 'translate', 'morph'].includes(pose_kind));
          assert(Number.isInteger(drawing_number) && drawing_number >= 0 && drawing_number <= 9);
          assert(Array.isArray(claim_ids) && claim_ids.includes('mbs-drawing'));
          for (const id of claim_ids) assert(mbsClaims.has(id), 'Unknown MBS role evidence');
          const component = project.detailed_exhibit.components[drawing_number - 1];
          assert.equal(component_id, component?.id);
          if (component) {
            assert(drawing_anchor?.length === 3 && drawing_anchor.every(Number.isFinite));
            for (const id of component.claim_ids) assert(claim_ids.includes(id), 'Missing component evidence');
            numberedParts.add(component.id);
          }
          mbsMeshes.set(role,o);
        } else if (entry.project_id === 'coast') {
          const {role, drawing_number, component_id, claim_ids, scale_context} = o.userData;
          assert(role && !coastRoles.has(role), 'Each coastal mechanism needs its own role');
          coastRoles.add(role);
          const component = project.detailed_exhibit.components[drawing_number-1];
          assert(Number.isInteger(drawing_number) && drawing_number >= 0 && drawing_number <= 10);
          assert.equal(component_id, component?.id);
          if (component) numberedParts.add(component.id);
          assert(scale_context && Array.isArray(claim_ids) && claim_ids.includes('coast-drawing'));
          for (const id of claim_ids) assert(coastClaims.has(id), 'Unknown coast model claim');
          for (const id of component?.claim_ids ?? []) assert(claim_ids.includes(id));
        } else if (entry.project_id === 'power') {
          const { role, drawing_number, component_id, scale_context, claim_ids } = o.userData;
          assert(!powerMeshes.has(role), 'Power roles are independently addressable');
          const spec = powerRoles.get(role);
          assert(spec, `Unknown cable-tunnel geometry role ${role}`);
          assert.deepEqual([stage, drawing_number, scale_context], [spec.stage, spec.number, spec.plate]);
          assert(o.geometry.getAttribute('color'), 'The original materials need the exported colour palette');
          const component = project.detailed_exhibit.components[spec.number - 1];
          assert.equal(component_id, component?.id);
          if (component) numberedParts.add(component.id);
          const stageClaims = spec.plate === 'civil teaching bay' ? requiredClaims : [];
          const evidence = ['power-drawing', `power-${spec.claim}`, ...stageClaims, ...(component?.claim_ids ?? [])];
          assert.deepEqual(claim_ids, [...new Set(evidence)]);
          assert(claim_ids.every((id: string) => powerClaims.has(id)));
          powerMeshes.set(role, o);
        } else if (entry.project_id === 'newater') {
          const {drawing_number,component_id,scale_context,claim_ids,role} = o.userData;
          assert(typeof role === 'string' && ['treatment section','enlarged specimen','destination diagram','Changi teaching section','teaching base'].includes(scale_context));
          assert(Number.isInteger(drawing_number) && drawing_number >= 0 && drawing_number <= 10);
          const component = project.detailed_exhibit.components[drawing_number - 1];
          assert.equal(component_id,component?.id);
          if (component) numberedParts.add(component.id);
          const plateClaims=scale_context==='Changi teaching section'?requiredClaims:['newater-drawing'];
          assert.deepEqual(claim_ids,[...new Set([...plateClaims,...(component?.claim_ids ?? [])])]);
        } else if (entry.project_id === 'caverns') {
          const extras = o.userData;
          const part = project.detailed_exhibit.components[extras.drawing_number - 1];
          if (extras.role !== 'plinth') {
            assert(part && part.id === extras.component_id, 'Cavern geometry needs a matching drawing number');
            numberedParts.add(part.id);
          }
          assert.deepEqual(extras.claim_ids, [...new Set([...requiredClaims, ...(part?.claim_ids ?? [])])]);
          assert(['enlarged specimen','representative section','operating inset'].includes(extras.scale_context));
        } else if (entry.project_id === 'mrt') {
          const known = new Set(
            JSON.parse(readFileSync('content/workflow/mrt-claims.json', 'utf8')).claims.map(
              (c: { claim_id: string }) => c.claim_id,
            ),
          );
          assert(Array.isArray(o.userData.claim_ids));
          for (const id of requiredClaims)
            assert(o.userData.claim_ids.includes(id), 'Missing stage evidence');
          for (const id of o.userData.claim_ids) assert(known.has(id), 'Unknown model evidence');
          if (o.userData.role === 'monitor')
            assert(o.userData.claim_ids.includes('mrt-monitoring'));
          if (o.userData.role?.startsWith('freeze-') || o.userData.role === 'ice')
            assert(o.userData.claim_ids.includes('mrt-freeze'));
        } else assert.deepEqual(o.userData.claim_ids, requiredClaims);
        assert.equal(
          o.userData.accuracy_class,
          (['barrage', 'reclamation'].includes(entry.project_id) && o.userData.role === 'future') ||
            (entry.project_id === 'coast' && ['habitat','future-path'].includes(o.userData.role))
            ? 'envisioned'
            : 'schematic',
        );
      }
      stages.add(stage);
      meshes++;
      triangles += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3;
    }
  });
  assert.deepEqual([...stages].sort(), [...expectedStages].sort());
  assert.equal(triangles, entry.triangles);
  assert(meshes <= 35, 'Draw-call authoring budget');
  if (['caverns', 'newater', 'power', 'coast', 'mbs'].includes(entry.project_id))
    assert.deepEqual(numberedParts, new Set(project.detailed_exhibit!.components.map((p) => p.id)));
  if (entry.project_id === 'power') checkPowerMechanism(powerMeshes);
  if (entry.project_id === 'mbs') checkMbsMechanisms(mbsMeshes);
  if (entry.project_id === 'barrage') {
    const roles: Record<string, number> = {};
    gltf.scene.traverse((o) => {
      if (o instanceof Mesh)
        roles[o.userData.role] =
          (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3;
    });
    assert.equal(roles.gates, 9 * 12, 'Nine main crest gates');
    assert(
      roles.pumps > 0 && roles['section-gate'] > 0 && roles.impeller > 0,
      'Barrage mechanism geometry',
    );
  }
  // Three's conservative morph bounds pad both ends by the largest possible delta.
  // For the museum's recorded neutral pose, measure the actual transformed vertices.
  const box = new Box3().setFromObject(gltf.scene, entry.project_id === 'mbs');
  assert(
    Math.abs(box.min.x + 35) < 0.01 && Math.abs(box.max.x - 35) < 0.01,
    'Exhibit metre-scale plinth',
  );
  assert(Math.abs(box.min.y + 3.5) < 0.01, 'Blender/glTF vertical orientation');
  worldResults.push({
    file: entry.file,
    bytes: b.length,
    triangles,
    meshes,
    stages: [...stages].sort(),
    bounds: { min: box.min.toArray(), max: box.max.toArray() },
  });
}
writeFileSync(
  'assets/processed/world-geometry-report.json',
  JSON.stringify(worldResults, null, 2) + '\n',
);
console.log(
  `Validated ${worldResults.length} staged world exhibits; ${worldResults.reduce((n, r) => n + r.bytes, 0)} bytes total.`,
);
