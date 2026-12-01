import test from 'node:test';
import assert from 'node:assert/strict';
import progress from '../content/workflow/progress.json';
import programme from '../content/workflow/programme.json';
import claims from '../content/workflow/tuas-claims.json';
import sources from '../content/workflow/tuas-sources.json';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const workflowDirectory = new URL('../content/workflow/', import.meta.url);
function otherInputs(suffix: string) {
  return readdirSync(workflowDirectory)
    .filter((name) => name.endsWith(suffix) && !name.startsWith('tuas-'))
    .map((name) => JSON.parse(readFileSync(new URL(name, workflowDirectory), 'utf8')));
}
import { progressSchema, validateWorkflow } from '../packages/workflow';
import { workflowErrors } from '../packages/workflow/check-files';
import {
  projects,
  researchSources,
  projectSchema,
  runCommands,
  initialWorld,
  constructionStages,
  modelStage,
} from '../packages/world';
import { detailedExhibitSchema } from '../packages/world/detail';
const check = (p: unknown = progress, l: unknown = claims, s: unknown[] = sources, c = projects) =>
  validateWorkflow(
    p,
    [l, ...otherInputs('-claims.json')],
    [...researchSources, ...s, ...otherInputs('-sources.json').flat()],
    c,
  );
test('the current programme and research ledgers validate together', () =>
  assert.deepEqual(check(), []));
test('cannot build without approval or with stale approval', () => {
  const p = structuredClone(progress);
  p.projects[1].stage = 'building';
  p.projects[1].research_approval = null;
  assert.match(check(p).join(' '), /Gate A/);
  const approved = {
    ...p,
    projects: p.projects.map((x) =>
      x.project_id === 'tuas'
        ? {
            ...x,
            research_approval: {
              date: '2026-09-14',
              quote: 'test fixture only',
              evidence_file: 'fixture',
              revision: 'old',
            },
          }
        : x,
    ),
  };
  assert.match(check(approved).join(' '), /Gate A/);
});
test('parallel research, unauthorised advancement and order changes fail', () => {
  const p = structuredClone(progress);
  p.projects[1].stage = 'building';
  p.projects[2].stage = 'researching';
  p.projects[2].start_authorisation = null;
  const e = check(p).join(' ');
  assert.match(e, /More than one/);
  assert.match(e, /predecessor/);
  assert.match(e, /authorisation/);
  p.projects.reverse();
  assert.match(check(p).join(' '), /order/);
});
test('acceptance requires actual records and revision compatibility', () => {
  const p = structuredClone(progress);
  p.projects[1].stage = 'accepted';
  p.projects[1].acceptance = null;
  assert.match(check(p).join(' '), /acceptance/);
});
test('missing evidence and accuracy/provenance are rejected', () => {
  const l = structuredClone(claims);
  l.claims[0].evidence[0].source_id = 'missing';
  assert.match(check(progress, l).join(' '), /missing evidence/);
  assert.match(
    check(progress, {
      ...claims,
      claims: [{ ...claims.claims[0], accuracy_class: undefined }],
    }).join(' '),
    /Invalid claim/,
  );
  assert.match(
    check(progress, claims, [{ ...sources[0], licence: undefined }]).join(' '),
    /provenance/,
  );
});
const detail = () =>
  detailedExhibitSchema.parse({
    research_revision: 'tuas-r1',
    claim_ids: ['tuas-visual-mechanisms'],
    accuracy_class: 'schematic',
    components: [
      {
        id: 'caisson',
        title: 'Caisson',
        description: 'Illustrative',
        accuracy_class: 'schematic',
        claim_ids: ['tuas-caisson-function'],
      },
    ],
    stops: [
      {
        id: 'first',
        title: 'First',
        body: 'Inspect',
        camera: [1, 2, 3],
        target: [0, 0, 0],
        component_ids: ['caisson'],
        claim_ids: ['tuas-caisson-function'],
      },
    ],
    stages: Array.from({ length: 7 }, (_, i) => ({
      title: `Stage ${i}`,
      body: 'Illustrative',
      model_stage: i,
      accuracy_class: 'schematic',
      claim_ids: ['tuas-visual-mechanisms'],
    })),
  });
test('detailed content needs approved revision and resolvable claims', () => {
  const catalog = projects.map((p) =>
    p.project_id === 'tuas' ? projectSchema.parse({ ...p, detailed_exhibit: detail() }) : p,
  );
  const unapproved = structuredClone(progress);
  unapproved.projects[1].research_approval = null;
  assert.match(check(unapproved, claims, sources, catalog).join(' '), /Gate A/);
  catalog.find((p) => p.project_id === 'tuas')!.detailed_exhibit!.stages[0].claim_ids = ['missing'];
  assert.match(check(progress, claims, sources, catalog).join(' '), /missing\/wrong-project claim/);
});
test('project-specific stages work beyond five and invalid batches remain atomic', () => {
  const catalog = projects.map((p) =>
    p.project_id === 'tuas' ? projectSchema.parse({ ...p, detailed_exhibit: detail() }) : p,
  );
  const s = runCommands(
    initialWorld,
    [
      { type: 'focus', project: 'tuas' },
      { type: 'stage', stage: 6 },
    ],
    catalog,
  );
  assert.equal(s.stage, 6);
  assert.equal(constructionStages(catalog.find((p) => p.project_id === 'tuas')!).length, 7);
  assert.equal(
    modelStage(
      catalog.find((p) => p.project_id === 'tuas')!,
      6,
    ),
    6,
  );
  assert.equal(
    runCommands(
      initialWorld,
      [
        { type: 'focus', project: 'tuas' },
        { type: 'stage', stage: 7 },
      ],
      catalog,
    ),
    initialWorld,
  );
  assert.equal(runCommands(initialWorld, [{ type: 'stage', stage: 0 }], catalog), initialWorld);
  assert.equal(runCommands(s, [{ type: 'focus', project: 'mrt' }], catalog).stage, 8);
});

test('the five-exhibit release excludes deferred exhibits until selected for a later release', () => {
  const { follow_on, additional_projects, ...fiveExhibits } = programme;
  for (const id of ['caverns', 'newater', 'power', 'coast']) {
    const p = structuredClone(progress);
    p.projects = p.projects.filter((project) => !additional_projects.includes(project.project_id));
    p.projects.find((project) => project.project_id === id)!.stage = 'researching';
    assert.ok(
      validateWorkflow(p, [], [], projects, fiveExhibits).includes(
        id + ': outside selected programme',
      ),
    );
    assert.doesNotMatch(check(p).join(' '), /outside selected programme/);
  }
  assert.deepEqual(follow_on.projects, ['caverns', 'newater', 'power', 'coast']);
  const invalid = structuredClone(programme);
  invalid.follow_on.projects.push('mrt');
  assert.match(
    validateWorkflow(progress, [], [], projects, invalid).join(' '),
    /Invalid programme/,
  );
});
test('selecting the next four retains the research and predecessor gates', () => {
  const p = structuredClone(progress);
  const cavern = p.projects.find((project) => project.project_id === 'caverns')!;
  cavern.stage = 'building';
  cavern.research_approval = null;
  assert.match(check(p).join(' '), /caverns: Gate A approval missing/);
  const later = structuredClone(progress);
  later.projects.find((project) => project.project_id === 'caverns')!.stage = 'awaiting-acceptance';
  later.projects.find((project) => project.project_id === 'newater')!.stage = 'researching';
  assert.match(check(later).join(' '), /newater: predecessor not accepted/);
});

test('the original nine-entry programme validates on its own; additions require registration and keep their place', () => {
  const { additional_projects, ...originalProgramme } = programme;
  const original = {
    version: progress.version,
    projects: progress.projects.filter((p) => !additional_projects.includes(p.project_id)),
  };
  const ledgers = [claims, ...otherInputs('-claims.json')].filter(
    (l) => !additional_projects.includes(l.project_id),
  );
  const provenance = [...researchSources, ...sources, ...otherInputs('-sources.json').flat()];
  const review = (p: unknown, programmeInput: unknown) =>
    validateWorkflow(p, ledgers, provenance, projects, programmeInput);
  assert.equal(original.projects.length, 9);
  assert.deepEqual(review(original, originalProgramme), []);
  assert.match(review(progress, originalProgramme).join(), /order/);
  assert.match(review(original, programme).join(), /order/);
  assert.match(
    review(progress, { ...programme, additional_projects: ['coast'] }).join(),
    /Invalid programme/,
  );
  assert.match(
    review(progress, { ...programme, additional_projects: ['mbs', 'mbs'] }).join(),
    /Invalid programme/,
  );

  const rows = progressSchema.parse(progress);
  const mbs = rows.projects.find((p) => p.project_id === 'mbs')!;
  const coast = rows.projects.find((p) => p.project_id === 'coast')!;
  mbs.stage = 'researching';
  coast.stage = 'awaiting-acceptance';
  assert.match(review(rows, programme).join(), /mbs: predecessor not accepted/);
  assert.match(review(rows, programme).join(), /More than one active/);
  coast.baseline_model_sha256 = null;
  assert.equal(progressSchema.safeParse(rows).success, false);
  assert.equal(
    progressSchema.safeParse({
      ...progress,
      projects: progress.projects.map((p) =>
        p.project_id === 'mbs' ? { ...p, baseline_model_sha256: '0'.repeat(64) } : p,
      ),
    }).success,
    false,
  );
});

test('a new exhibit starts without a model and can enter building only after its own Gate A', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'unseen-new-exhibit-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const path of ['content/workflow', 'docs/briefs'])
    cpSync(path, join(root, path), { recursive: true });
  const modelDirectory = join(root, 'apps/web/public/models');
  mkdirSync(modelDirectory, { recursive: true });
  const model = join(modelDirectory, 'world-mbs.glb');
  const rows = progressSchema.parse(progress);
  const mbs = rows.projects.find((p) => p.project_id === 'mbs')!;
  const decision = {
    date: '2026-12-01',
    evidence_file: 'content/workflow/fixture-decisions.md',
    quote: 'Fixture: start the research',
    revision: null,
  };
  writeFileSync(
    join(root, decision.evidence_file),
    'Fixture: start the research\nFixture: approve mbs-r1',
  );
  Object.assign(mbs, {
    stage: 'researching',
    research_revision: 'mbs-r1',
    research_approval: null,
    acceptance: null,
    accepted_build_commit: null,
    start_authorisation: decision,
  });
  writeFileSync(
    join(root, 'content/workflow/mbs-claims.json'),
    JSON.stringify({
      project_id: 'mbs',
      revision: 'mbs-r1',
      claims: [{ ...claims.claims[0], project_id: 'mbs', claim_id: 'mbs-fixture' }],
    }),
  );
  const catalogueBeforeMbs = projects.filter((project) => project.project_id !== 'mbs');
  const check = (target?: string) => workflowErrors(root, rows, target, catalogueBeforeMbs).errors;
  assert.deepEqual(check(), []);
  for (const stage of ['researching', 'awaiting-research-approval'] as const) {
    mbs.stage = stage;
    assert.match(check('mbs').join(), /explicit Gate A approval required/);
    for (const candidate of [model, model + '.pack.gz']) {
      writeFileSync(candidate, '');
      assert.match(check().join(), /mbs: new model must be absent/);
      rmSync(candidate);
    }
  }
  mbs.stage = 'building';
  assert.match(check('mbs').join(), /Gate A approval missing or stale/);
  const powerApproval = rows.projects.find((p) => p.project_id === 'power')!.research_approval!;
  mbs.research_approval = { ...powerApproval, revision: 'mbs-r1' };
  assert.match(check('mbs').join(), /delegated authority is outside its revision or stage/);
  mbs.research_approval = {
    ...decision,
    quote: 'Fixture: approve mbs-r1',
    revision: 'mbs-r0',
  };
  assert.match(check('mbs').join(), /Gate A approval missing or stale/);
  mbs.research_approval.revision = 'mbs-r1';
  assert.deepEqual(check('mbs'), []);
  writeFileSync(model, 'fixture model created after Gate A');
  assert.deepEqual(check('mbs'), []);

  // A missing original starter must still fail even when the newly commissioned exhibit has no baseline.
  mbs.stage = 'queued';
  mbs.research_approval = null;
  rmSync(model);
  rows.projects.find((p) => p.project_id === 'coast')!.stage = 'queued';
  assert.match(check().join(), /coast: model changed before Gate A/);
});
