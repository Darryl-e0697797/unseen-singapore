import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
  copyFileSync,
  readdirSync,
  chmodSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { progressSchema } from '../packages/workflow';
import {
  finalDecision,
  researchPackage,
  reviewPair,
  sha256,
  verifyDelegatedRecord,
  delegatedRecordErrors,
  type ReviewRole,
} from '../packages/workflow/agent-gate';
import {
  delegationFile,
  readDelegations,
  delegationRegistrySchema,
} from '../packages/workflow/delegations';
const mandate = readDelegations(process.cwd()).scopes.find(
  (scope) => scope.revision === 'power-r1',
)!;
import { researchSources } from '../packages/world';
import { applyReview } from '../scripts/agent-gate';
import { runReviewers } from '../scripts/agent-gate-runner';

// All receipts, approval records and model baselines used by these tests are disposable fixtures.
function fixture(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), 'unseen-gate-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const write = (path: string, value: string | object) => {
    const file = join(root, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value));
  };
  const revisions = progressSchema.parse(
    JSON.parse(readFileSync('content/workflow/progress.json', 'utf8')),
  );
  for (const row of revisions.projects.slice(
    revisions.projects.findIndex((p) => p.project_id === 'power'),
  )) {
    row.stage = row.project_id === 'power' ? 'awaiting-research-approval' : 'queued';
    row.acceptance = null;
    row.research_approval = null;
    row.accepted_build_commit = null;
    row.research_revision = row.project_id === 'power' ? 'power-r1' : null;
    if (row.stage === 'queued') row.start_authorisation = null;
    if (row.baseline_model_sha256 !== null) {
      row.baseline_model_sha256 = sha256('fixture model');
      write('apps/web/public/models/world-' + row.project_id + '.glb', 'fixture model');
    }
  }
  const register = 'content/workflow/progress.json';
  write(delegationFile, { version: 1, scopes: [mandate] });
  write(register, revisions);
  for (const name of readdirSync('content/workflow').filter(
    (name) =>
      name === 'approval-evidence.md' ||
      name === 'programme.json' ||
      name.endsWith('-claims.json') ||
      name.endsWith('-sources.json'),
  ))
    copyFileSync('content/workflow/' + name, join(root, 'content/workflow', name));
  write('content/workflow/upgrades.json', { version: 1, upgrades: [] });
  write('content/workflow/power-claims.json', {
    revision: 'power-r1',
    project_id: 'power',
    claims: [
      {
        claim_id: 'test-fixture',
        project_id: 'power',
        statement: 'Example claim for tests',
        phase: 'Example',
        accuracy_class: 'schematic',
        verification: 'illustrative',
        limitations: 'Synthetic',
        evidence: [{ source_id: researchSources[0].source_id, locator: 'Test section' }],
      },
    ],
  });
  write('content/workflow/power-sources.json', []);
  write('docs/briefs/power-RESEARCH.md', 'Synthetic research for the test');
  write('docs/briefs/power-BUILD-BRIEF.md', 'Synthetic build brief for the test');
  write('docs/briefs/power-r1-storyboard.svg', '<svg/>');
  const pkg = researchPackage(root, mandate.revision);
  const findings = [
    {
      area: 'claims',
      finding: 'Verified synthetic claim in the test dossier.',
      evidence: 'Test dossier §1',
      disposition: 'verified',
    },
    {
      area: 'access',
      finding: 'The example includes keyboard access checks.',
      evidence: 'Test brief §2',
      disposition: 'verified',
    },
  ];
  function issue(role: ReviewRole, changes: Record<string, unknown> = {}, reviewed = pkg) {
    write(reviewed.directory + '/' + role + '.json', {
      revision: reviewed.revision,
      digest: reviewed.digest,
      role,
      agent: '/root/test_' + role,
      summary: 'Independent test conclusion for ' + role,
      decision: role === 'authorisation' ? 'authorise' : 'approve',
      findings,
      ...(role === 'authorisation' ? { review_hashes: reviewPair(root, reviewed).hashes } : {}),
      ...changes,
    });
  }
  return { root, pkg, write, revisions, register, issue };
}

test('all five input files and the user mandate are bound to this R1', (t) => {
  const { root, pkg, write } = fixture(t);
  assert.equal(pkg.files.length, 5);
  assert.throws(() => researchPackage(root, 'coast-r1'), /No delegated/);
  for (const f of pkg.files) {
    const before = readFileSync(join(root, f.path), 'utf8');
    write(f.path, before + '\n');
    assert.notEqual(researchPackage(root, 'power-r1').digest, pkg.digest);
    write(f.path, before);
  }
  write(mandate.evidence_file, '');
  assert.throws(() => researchPackage(root, 'power-r1'), /delegation evidence/);
});

test('reviewers and authoriser must be distinct, substantive and current', (t) => {
  const { root, pkg, issue } = fixture(t);
  issue('evidence');
  assert.throws(() => reviewPair(root, pkg), /experience.json/);
  issue('experience', { agent: '/root/test_evidence' });
  assert.throws(() => reviewPair(root, pkg), /distinct/);
  for (const agent of mandate.authors) {
    issue('experience', { agent });
    assert.throws(() => reviewPair(root, pkg), /package author/);
  }
  issue('experience', { decision: 'request-changes' });
  assert.throws(() => reviewPair(root, pkg), /requests changes/);
  issue('experience', { findings: [] });
  assert.throws(() => reviewPair(root, pkg));
  issue('experience', { digest: '0'.repeat(64) });
  assert.throws(() => reviewPair(root, pkg), /different role, revision or digest/);
  issue('experience');
  issue('authorisation', { agent: '/root/test_experience' });
  assert.throws(() => finalDecision(root, pkg), /distinct/);
  issue('authorisation');
  issue('evidence', { summary: 'A newer report replaces the original test receipt.' });
  assert.throws(() => finalDecision(root, pkg), /different evidence report/);
});

test('apply is scoped, idempotent and preserves other decisions; later edits fail validation', async (t) => {
  const { root, pkg, write, revisions, register, issue } = fixture(t);
  issue('evidence');
  issue('experience');
  issue('authorisation');
  const row = revisions.projects.find((p) => p.project_id === 'power')!;
  row.stage = 'researching';
  write(register, revisions);
  await assert.rejects(applyReview(root, 'power-r1', []), /must be awaiting/);
  row.stage = 'awaiting-research-approval';
  const next = revisions.projects.find((p) => p.project_id === 'coast')!;
  next.stage = 'researching';
  write(register, revisions);
  await assert.rejects(applyReview(root, 'power-r1', []), /More than one active/);
  next.stage = 'queued';
  write(register, revisions);
  const results = await Promise.all([
    applyReview(root, 'power-r1', []),
    applyReview(root, 'power-r1', []),
  ]);
  assert.equal(results.filter((s) => s.startsWith('Already recorded')).length, 1);
  const saved = progressSchema.parse(JSON.parse(readFileSync(join(root, register), 'utf8')));
  const accepted = saved.projects.find((p) => p.project_id === 'power')!;
  assert.equal(accepted.stage, 'building');
  assert.equal(accepted.research_approval?.quote, 'Independent test conclusion for authorisation');
  assert.deepEqual(accepted.acceptance, null);
  assert.deepEqual(
    saved.projects.filter((p) => p.project_id !== 'power'),
    revisions.projects.filter((p) => p.project_id !== 'power'),
  );
  const registry = readDelegations(root),
    prior = saved.projects.find((p) => p.project_id === 'newater')!;
  assert.deepEqual(
    delegatedRecordErrors({ ...accepted, research_approval: null }, registry, prior).length,
    1,
  );
  assert.deepEqual(
    delegatedRecordErrors(
      {
        ...accepted,
        acceptance: {
          date: '2026-11-30',
          quote: 'no',
          revision: 'power-r1',
          evidence_file: pkg.directory + '/authorisation.json',
        },
      },
      registry,
      prior,
    ).length,
    1,
  );
  verifyDelegatedRecord(root, accepted);
  issue('authorisation', { summary: 'Different authorisation on the same package.' });
  assert.throws(() => verifyDelegatedRecord(root, accepted), /differs/);
  write('docs/briefs/power-BUILD-BRIEF.md', 'Changed after authorisation');
  await assert.rejects(applyReview(root, 'power-r1', []));
});

test('unattended runner launches separate review sessions before the final authorisation', async (t) => {
  const { root, pkg, write } = fixture(t);
  const mock = 'bin/codex';
  write(
    mock,
    `#!/usr/bin/env node
const fs=require('node:fs');
const {randomUUID}=require('node:crypto');
const args=process.argv;
if(!args.includes('read-only')||!args.includes('--ephemeral'))process.exit(2);
const schema=JSON.parse(fs.readFileSync(args[args.indexOf('--output-schema')+1]));
const props=schema.properties;
const role=props.role.const;
const receipt={revision:props.revision.const,digest:props.digest.const,role,
 decision:role==='authorisation'?'authorise':'approve',summary:'Synthetic independent session '+role,
 findings:['check A','check B'].map(area=>({area,finding:'Fixture only, reading the given package.',evidence:'Synthetic source 1',disposition:'verified'}))};
if(role==='authorisation')receipt.review_hashes=Object.fromEntries(Object.entries(props.review_hashes.properties).map(([k,v])=>[k,v.const]));
fs.writeFileSync(args[args.indexOf('-o')+1],JSON.stringify(receipt));
console.log(JSON.stringify({type:'thread.started',thread_id:randomUUID()}));`,
  );
  chmodSync(join(root, mock), 0o755);
  const previous = process.env.PATH;
  try {
    process.env.PATH = join(root, 'bin') + ':' + previous;
    await runReviewers(root, pkg);
    const decision = finalDecision(root, pkg);
    assert.match(decision.agent, /^codex:/);
    await runReviewers(root, pkg);
    assert.deepEqual(finalDecision(root, pkg), decision);
  } finally {
    process.env.PATH = previous;
  }
});

test('the versioned registry rejects ambiguous scopes, unknown projects and malformed author identities', (t) => {
  const { root, write } = fixture(t);
  for (const entry of [
    { ...mandate, project: 'other' },
    { ...mandate, revision: 'coast-r1' },
    { ...mandate, revision: '../../coast-r1' },
    { ...mandate, authors: [] },
    { ...mandate, authors: ['/root/actual', '/root/actual'] },
    { ...mandate, authors: ['someone posing as an author'] },
    { ...mandate, evidence_file: 'content/workflow/agent-reviews/a.json' },
  ])
    assert.equal(
      delegationRegistrySchema.safeParse({ version: 1, scopes: [entry] }).success,
      false,
    );
  assert.equal(delegationRegistrySchema.safeParse({ version: 2, scopes: [] }).success, false);
  write(delegationFile, { version: 1, scopes: [mandate, mandate] });
  assert.throws(() => researchPackage(root, 'power-r1'), /Duplicate delegation/);
  write(delegationFile, {
    version: 1,
    scopes: [mandate, { ...mandate, project: 'coast', revision: 'coast-r1' }],
  });
  assert.throws(() => researchPackage(root, 'coast-r1'), /cannot reuse the same user start/);
});

test('a second registered revision needs its own human start, accepted predecessor, eligible authors and signed package', async (t) => {
  const { root, pkg, write, revisions, register, issue } = fixture(t);
  const power = revisions.projects.find((p) => p.project_id === 'power')!;
  const coast = revisions.projects.find((p) => p.project_id === 'coast')!;
  const start = {
    question:
      'Fixture question about accepting the power build and authorising the coast research brief?',
    quote: 'Fixture user accepts the power build and authorises the coast research brief.',
    predecessor_commit: 'a'.repeat(40),
  };
  const scope = {
    project: 'coast',
    revision: 'coast-r1',
    authors: ['/root/coastal_writer'],
    evidence_file: mandate.evidence_file,
    delegation: mandate.delegation,
    start,
  };
  write(delegationFile, { version: 1, scopes: [mandate, scope] });
  write(
    mandate.evidence_file,
    readFileSync(join(root, mandate.evidence_file), 'utf8') +
      '\n## Fixture next project decision\n\n' +
      start.question +
      '\n\n> ' +
      start.quote +
      '\n',
  );
  const copy = (from: string, to: string) => write(to, readFileSync(join(root, from), 'utf8'));
  copy('docs/briefs/power-BUILD-BRIEF.md', 'docs/briefs/coast-BUILD-BRIEF.md');
  copy('docs/briefs/power-RESEARCH.md', 'docs/briefs/coast-RESEARCH.md');
  copy('docs/briefs/power-r1-storyboard.svg', 'docs/briefs/coast-r1-storyboard.svg');
  const ledger = JSON.parse(readFileSync(join(root, 'content/workflow/power-claims.json'), 'utf8'));
  ledger.project_id = 'coast';
  ledger.revision = 'coast-r1';
  ledger.claims[0].project_id = 'coast';
  ledger.claims[0].claim_id = 'coast-test-fixture';
  write('content/workflow/coast-claims.json', ledger);
  write('content/workflow/coast-sources.json', []);
  const coastPackage = researchPackage(root, 'coast-r1');
  assert.notEqual(pkg.digest, coastPackage.digest);
  assert.equal(researchPackage(root, 'power-r1').digest, pkg.digest);
  issue('evidence', { agent: '/root/coastal_writer' }, coastPackage);
  issue('experience', {}, coastPackage);
  assert.throws(() => reviewPair(root, coastPackage), /package author/);
  issue('evidence', {}, coastPackage);
  issue('authorisation', {}, coastPackage);
  await assert.rejects(applyReview(root, 'coast-r1', []), /active or recorded delegation/);
  coast.research_revision = 'coast-r1';
  coast.stage = 'awaiting-research-approval';
  coast.start_authorisation = null;
  write(register, revisions);
  await assert.rejects(
    applyReview(root, 'coast-r1', []),
    /matching human start and accepted predecessor/,
  );
  // Complete the first fixture's research gate, then record a distinct fictional human build/start decision.
  coast.research_revision = null;
  coast.stage = 'queued';
  write(register, revisions);
  issue('evidence');
  issue('experience');
  issue('authorisation');
  await applyReview(root, 'power-r1', []);
  const recorded = progressSchema.parse(JSON.parse(readFileSync(join(root, register), 'utf8')));
  const first = recorded.projects.find((p) => p.project_id === power.project_id)!;
  const second = recorded.projects.find((p) => p.project_id === coast.project_id)!;
  first.stage = 'accepted';
  first.acceptance = {
    date: '2026-11-30',
    revision: 'power-r1',
    quote: start.quote,
    evidence_file: scope.evidence_file,
  };
  first.accepted_build_commit = 'b'.repeat(40);
  second.stage = 'awaiting-research-approval';
  second.research_revision = scope.revision;
  second.start_authorisation = { ...first.acceptance, revision: null };
  write(register, recorded);
  await assert.rejects(applyReview(root, 'coast-r1', []), /accepted predecessor commit/);
  first.accepted_build_commit = start.predecessor_commit;
  write(register, recorded);
  await applyReview(root, 'coast-r1', []);
  const final = progressSchema.parse(JSON.parse(readFileSync(join(root, register), 'utf8')));
  const row = final.projects.find((p) => p.project_id === 'coast')!;
  assert.equal(row.stage, 'building');
  verifyDelegatedRecord(root, row);
  const old = first.research_approval!;
  assert.throws(
    () => verifyDelegatedRecord(root, { ...row, research_approval: old }),
    /different project or revision/,
  );
  const decision = row.research_approval!;
  assert('scope_sha256' in decision);
  const noScope = { ...decision };
  delete noScope.scope_sha256;
  assert.throws(
    () => verifyDelegatedRecord(root, { ...row, research_approval: noScope }),
    /scope_sha256/,
  );
  write(delegationFile, {
    version: 1,
    scopes: [mandate, { ...scope, authors: [...scope.authors, '/root/another_contributor'] }],
  });
  assert.throws(() => verifyDelegatedRecord(root, row), /scope_sha256/);
  verifyDelegatedRecord(root, first);
});
